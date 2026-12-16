import requests
import base64
import os
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path, override=True)


GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
print("GitHub token loaded:",bool(GITHUB_TOKEN))

HEADERS = {
    "Authorization": f"Bearer {GITHUB_TOKEN}",
    "Accept": "application/vnd.github+json"
}
auth_test = requests.get(
    "https://api.github.com/user",
    headers=HEADERS,
    timeout=15
)

print("GitHub authentication status:", auth_test.status_code)

if auth_test.status_code == 200:
    print("Authenticated as:", auth_test.json()["login"])
else:
    print("GitHub error:", auth_test.json().get("message"))
from app.services.ast_service import (analyze_python_code,extract_dependencies,generate_dependency_summary)

def get_github_repo(owner: str, repo: str):
    url = f"https://api.github.com/repos/{owner}/{repo}"

    response = requests.get(
        url,
        headers=HEADERS,
        timeout=15
    )

    if response.status_code != 200:
        raise Exception(
            f"GitHub API Error: {response.status_code} - {response.text}"
        )

    return response.json()


def get_github_tree(owner: str, repo: str): #creates a fun named and its create a rep username and repo name 
    repo_data = get_github_repo(owner, repo) #we will call the fun above due to it fetches the details above from github

    branch = repo_data["default_branch"]  #it contains a branches in github repiratory like main,master etc...

    url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/{branch}?recursive=1"  #creates github api url

    response = requests.get(url,headers=HEADERS, timeout=15)

    if response.status_code != 200:
        raise Exception("Unable to fetch repository structure")

    return response.json()

#to read the actual code inside files
def get_github_file_content(owner: str, repo: str, path: str):
    url = f"https://api.github.com/repos/{owner}/{repo}/contents/{path}"

    response = requests.get(url,headers=HEADERS, timeout=15)

    if response.status_code != 200:
        raise Exception("Unable to fetch file content")

    file_data = response.json()

    content = base64.b64decode(file_data["content"]).decode("utf-8")

    return content


def get_all_python_files(owner: str, repo: str):
    tree_data = get_github_tree(owner, repo)

    python_files = [
        item["path"]
        for item in tree_data["tree"]
        if item["type"] == "blob" #selects files only
        and item["path"].endswith(".py")
    ]

    return python_files





def analyze_all_python_files(owner: str, repo: str): #if suppose they given 100 of files it helps to summarize the all the data automatically
    python_files = get_all_python_files(owner, repo)

    results = []

    total_functions = 0
    total_classes = 0
    total_imports = 0

    for file_path in python_files:
        try:
            source_code = get_github_file_content(
                owner, repo, file_path
            )

            analysis = analyze_python_code(source_code)

            total_functions += len(analysis.get("functions", []))
            total_classes += len(analysis.get("classes", []))
            total_imports += len(analysis.get("imports", []))

            results.append({
                "file": file_path,
                "analysis": analysis
            })

        except Exception as e:
            results.append({
                "file": file_path,
                "error": str(e)
            })

    return {
        "total_python_files": len(python_files),
        "total_functions": total_functions,
        "total_classes": total_classes,
        "total_imports": total_imports,
        "results": results
    }


def analyze_repository_dependencies(owner: str, repo: str):
    python_files = get_all_python_files(owner, repo)

    results = []

    for file_path in python_files:
        try:
            source_code = get_github_file_content(
                owner, repo, file_path
            )

            dependencies = extract_dependencies(source_code)

            results.append({
                "file": file_path,
                "dependencies": dependencies
            })

        except Exception as e:
            results.append({
                "file": file_path,
                "error": str(e)
            })

    return results

def generate_repository_statistics(owner: str, repo: str):
    analysis = analyze_all_python_files(owner, repo)

    dependencies = analyze_repository_dependencies(owner, repo)

    dependency_summary = generate_dependency_summary(dependencies)

    return {
        "total_python_files": analysis["total_python_files"],
        "total_functions": analysis["total_functions"],
        "total_classes": analysis["total_classes"],
        "total_imports": analysis["total_imports"],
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