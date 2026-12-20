
import requests
import base64
import os
import time
import threading

from copy import deepcopy
from urllib.parse import quote
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

from dotenv import load_dotenv

from app.services.ast_service import (
    analyze_python_code,
    extract_dependencies,
    generate_dependency_summary
)


# Load environment variables
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path)

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")


# GitHub API headers
HEADERS = {
    "Accept": "application/vnd.github+json"
}

if GITHUB_TOKEN:
    HEADERS["Authorization"] = f"Bearer {GITHUB_TOKEN}"


BASE_URL = "https://api.github.com"

# Cache duration: 5 minutes
CACHE_TTL = 300

# Maximum simultaneous file-processing tasks
MAX_WORKERS = 8


# General cache
_cache = {}
_cache_lock = threading.Lock()


# Separate analysis locks for different repositories
_analysis_cache = {}
_analysis_locks = {}
_analysis_locks_guard = threading.Lock()


def get_cached(key):
    with _cache_lock:
        item = _cache.get(key)

        if item and time.time() - item["time"] < CACHE_TTL:
            return deepcopy(item["data"])

        if item:
            del _cache[key]

    return None


def set_cached(key, data):
    with _cache_lock:
        _cache[key] = {
            "time": time.time(),
            "data": deepcopy(data)
        }


def get_analysis_lock(key):
    with _analysis_locks_guard:
        if key not in _analysis_locks:
            _analysis_locks[key] = threading.Lock()

        return _analysis_locks[key]


def github_request(url):
    response = requests.get(
        url,
        headers=HEADERS,
        timeout=30
    )

    if response.status_code == 403:
        try:
            message = response.json().get("message", "")
        except ValueError:
            message = response.text

        if "rate limit" in message.lower():
            reset = response.headers.get("X-RateLimit-Reset")

            raise Exception(
                "GitHub API rate limit exceeded. "
                f"Reset timestamp: {reset}. "
                "Please try again after the quota resets."
            )

        raise Exception(f"GitHub API access denied: {message}")

    if response.status_code != 200:
        raise Exception(
            f"GitHub API Error: {response.status_code} - {response.text}"
        )

    return response.json()


def get_github_repo(owner: str, repo: str):
    key = f"repo:{owner}/{repo}"

    cached = get_cached(key)

    if cached is not None:
        return cached

    url = f"{BASE_URL}/repos/{owner}/{repo}"
    data = github_request(url)

    set_cached(key, data)

    return data


def get_github_tree(owner: str, repo: str):
    key = f"tree:{owner}/{repo}"

    cached = get_cached(key)

    if cached is not None:
        return cached

    repo_data = get_github_repo(owner, repo)

    branch = repo_data["default_branch"]

    url = (
        f"{BASE_URL}/repos/{owner}/{repo}"
        f"/git/trees/{quote(branch, safe='')}?recursive=1"
    )

    tree_data = github_request(url)

    set_cached(key, tree_data)

    return tree_data


def get_github_file_content(owner: str, repo: str, path: str):
    key = f"file:{owner}/{repo}/{path}"

    cached = get_cached(key)

    if cached is not None:
        return cached

    encoded_path = quote(path, safe="/")

    url = (
        f"{BASE_URL}/repos/{owner}/{repo}"
        f"/contents/{encoded_path}"
    )

    file_data = github_request(url)

    if file_data.get("encoding") != "base64":
        raise Exception(f"Unsupported file encoding: {path}")

    content = base64.b64decode(
        file_data["content"]
    ).decode("utf-8")

    set_cached(key, content)

    return content


def get_all_python_files(owner: str, repo: str):
    tree_data = get_github_tree(owner, repo)

    python_files = [
        item["path"]
        for item in tree_data.get("tree", [])
        if item.get("type") == "blob"
        and item.get("path", "").endswith(".py")
    ]

    return python_files


def _process_python_file(args):
    owner, repo, file_path = args

    try:
        source_code = get_github_file_content(
            owner,
            repo,
            file_path
        )

        analysis = analyze_python_code(source_code)
        dependencies = extract_dependencies(source_code)

        return {
            "file": file_path,
            "analysis": analysis,
            "dependencies": dependencies
        }

    except Exception as e:
        return {
            "file": file_path,
            "error": str(e)
        }


def _build_repository_analysis(owner: str, repo: str):
    python_files = get_all_python_files(owner, repo)

    file_analysis = []
    dependency_analysis = []

    total_functions = 0
    total_classes = 0
    total_imports = 0

    if not python_files:
        return {
            "total_python_files": 0,
            "total_functions": 0,
            "total_classes": 0,
            "total_imports": 0,
            "results": [],
            "dependencies": []
        }

    # Process multiple files concurrently.
    tasks = [
        (owner, repo, file_path)
        for file_path in python_files
    ]

    with ThreadPoolExecutor(
        max_workers=min(MAX_WORKERS, len(tasks))
    ) as executor:

        processed_files = list(
            executor.map(_process_python_file, tasks)
        )

    # Preserve the original file order.
    for item in processed_files:

        if "error" in item:
            error = item["error"]

            # Stop the analysis if GitHub quota is exhausted.
            if "rate limit exceeded" in error.lower():
                raise Exception(error)

            file_analysis.append({
                "file": item["file"],
                "error": error
            })

            dependency_analysis.append({
                "file": item["file"],
                "error": error
            })

            continue

        analysis = item["analysis"]
        dependencies = item["dependencies"]

        file_analysis.append({
            "file": item["file"],
            "analysis": analysis
        })

        dependency_analysis.append({
            "file": item["file"],
            "dependencies": dependencies
        })

        total_functions += len(
            analysis.get("functions", [])
        )

        total_classes += len(
            analysis.get("classes", [])
        )

        total_imports += len(
            analysis.get("imports", [])
        )

    return {
        "total_python_files": len(python_files),
        "total_functions": total_functions,
        "total_classes": total_classes,
        "total_imports": total_imports,
        "results": file_analysis,
        "dependencies": dependency_analysis
    }


def get_repository_analysis(owner: str, repo: str):
    key = f"analysis:{owner}/{repo}"

    # Different repositories can be analyzed independently.
    lock = get_analysis_lock(key)

    with lock:
        with _analysis_locks_guard:
            cached = _analysis_cache.get(key)

        if cached and time.time() - cached["time"] < CACHE_TTL:
            return deepcopy(cached["data"])

        result = _build_repository_analysis(owner, repo)

        with _analysis_locks_guard:
            _analysis_cache[key] = {
                "time": time.time(),
                "data": deepcopy(result)
            }

        return result


def analyze_all_python_files(owner: str, repo: str):
    result = get_repository_analysis(owner, repo)

    return {
        "total_python_files": result["total_python_files"],
        "total_functions": result["total_functions"],
        "total_classes": result["total_classes"],
        "total_imports": result["total_imports"],
        "results": result["results"]
    }


def analyze_repository_dependencies(owner: str, repo: str):
    result = get_repository_analysis(owner, repo)

    return result["dependencies"]


def generate_repository_statistics(owner: str, repo: str):
    result = get_repository_analysis(owner, repo)

    dependency_summary = generate_dependency_summary(
        result["dependencies"]
    )

    return {
        "total_python_files": result["total_python_files"],
        "total_functions": result["total_functions"],
        "total_classes": result["total_classes"],
        "total_imports": result["total_imports"],
        "total_dependencies": dependency_summary["total_dependencies"]
    }


def check_repository_health(owner: str, repo: str):
    statistics = generate_repository_statistics(owner, repo)

    health = {
        "has_python_files": statistics["total_python_files"] > 0,
        "has_functions": statistics["total_functions"] > 0,
        "has_classes": statistics["total_classes"] > 0,
        "has_imports": statistics["total_imports"] > 0
    }

    return {
        "repository": f"{owner}/{repo}",
        "health_checks": health,
        "statistics": statistics
    }
