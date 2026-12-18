from fastapi import APIRouter, HTTPException
from app.services.github_service import get_github_repo,get_github_tree
from app.services.ast_service import (
                                        analyze_python_code,
                                        generate_architecture_summary,
                                        generate_dependency_summary,
                                        calculate_complexity
)
from app.services.github_service import(get_github_repo,
                                        get_github_tree,
                                        get_github_file_content,
                                        get_all_python_files,
                                        analyze_all_python_files,
                                        analyze_repository_dependencies,
                                        generate_repository_statistics,
                                        check_repository_health
                                        )
from pydantic import BaseModel
from app.services.ai_service import explain_code
router = APIRouter()
class CodeRequest(BaseModel):
    source_code:str

@router.get("/github/{owner}/{repo}")
def github_repository(owner: str, repo: str):
    try:
        return get_github_repo(owner, repo)
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/github/{owner}/{repo}/tree")
def github_repository_tree(owner: str, repo: str):
    try:
        return get_github_tree(owner, repo)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/analyze-code")
def analyze_code(request:CodeRequest):
    result = analyze_python_code(request.source_code)
    return result



@router.get("/github/{owner}/{repo}/analyze")
def analyze_github_file(owner: str, repo: str, path: str = "readme.md"):
    try:
        source_code = get_github_file_content(owner, repo, path)

        result = analyze_python_code(source_code)

        return {
            "file": path,
            "source_code": source_code,
            "analysis": result
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/explain-code")
def explain_python_code(request: CodeRequest):
    result = explain_code(request.source_code)
    return result

@router.post("/full-analysis")
def full_analysis(request: CodeRequest):
    source_code = request.source_code

    ast_result = analyze_python_code(source_code)
    ai_result = explain_code(source_code)

    return {
        "ast_analysis": ast_result,
        "ai_explanation": ai_result
    }


@router.get("/github/{owner}/{repo}/full-analysis")
def full_repository_analysis(owner: str, repo: str):
    try:
        repo_data = get_github_repo(owner, repo)
        tree_data = get_github_tree(owner, repo)

        python_files = [    #this only selects .py files 
            item["path"]
            for item in tree_data["tree"]
            if item["type"] == "blob"
            and item["path"].endswith(".py")
        ]

        return {
            "repository": repo_data["full_name"],
            "description": repo_data["description"],
            "total_files": len(tree_data["tree"]),
            "total_python_files": len(python_files),
            "python_files": python_files
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/github/{owner}/{repo}/python-files")
def list_python_files(owner: str, repo: str):
    try:
        python_files = get_all_python_files(owner, repo)

        return {
            "repository": f"{owner}/{repo}",
            "total_python_files": len(python_files),
            "python_files": python_files
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/github/{owner}/{repo}/analyze-all")
def analyze_repository_python_files(owner: str, repo: str):
    try:
        results = analyze_all_python_files(owner, repo)

        return {
            "repository": f"{owner}/{repo}",
            "total_python_files": results["total_python_files"],
            "total_functions": results["total_functions"],
            "total_classes": results["total_classes"],
            "total_imports": results["total_imports"],
            "file_analysis": results["results"]
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/github/{owner}/{repo}/architecture-summary")
def repository_architecture_summary(owner: str, repo: str):
    try:
        results = analyze_all_python_files(owner, repo)

        summary = generate_architecture_summary(
            results["results"]
        )

        return {
            "repository": f"{owner}/{repo}",
            "architecture_summary": summary
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/github/{owner}/{repo}/dependencies")
def repository_dependencies(owner: str, repo: str):
    try:
        results = analyze_repository_dependencies(owner, repo)

        return {
            "repository": f"{owner}/{repo}",
            "dependency_analysis": results
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/github/{owner}/{repo}/dependency-summary")
def repository_dependency_summary(owner: str, repo: str):
    try:
        results = analyze_repository_dependencies(owner, repo)

        summary = generate_dependency_summary(results)

        return {
            "repository": f"{owner}/{repo}",
            "dependency_summary": summary
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/github/{owner}/{repo}/statistics")
def repository_statistics(owner: str, repo: str):
    try:
        statistics = generate_repository_statistics(owner, repo)

        return {
            "repository": f"{owner}/{repo}",
            "statistics": statistics
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/github/{owner}/{repo}/health")
def repository_health(owner: str, repo: str):
    try:
        result = check_repository_health(owner, repo)
        return result

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/github/{owner}/{repo}/complexity")
def repository_complexity(owner: str, repo: str):
    try:
        results = analyze_all_python_files(owner, repo)

        complexity = calculate_complexity(results["results"])

        return {
            "repository": f"{owner}/{repo}",
            "complexity_analysis": complexity
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))