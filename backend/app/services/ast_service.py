import ast


def analyze_python_code(source_code: str):
    try:
        tree = ast.parse(source_code)

        result = {
            "functions": [],
            "classes": [],
            "imports": []
        }

        for node in ast.walk(tree):

            if isinstance(node, ast.FunctionDef):
                result["functions"].append(node.name)

            elif isinstance(node, ast.ClassDef):
                result["classes"].append(node.name)

            elif isinstance(node, ast.Import):
                for name in node.names:
                    result["imports"].append(name.name)

            elif isinstance(node, ast.ImportFrom):
                result["imports"].append(node.module)

        return result

    except SyntaxError as e:
        return {"error": str(e)}


def generate_architecture_summary(analysis_results): #checks every analyzed py file 
    summary = {
        "files_with_classes": [],
        "files_with_functions": [],
        "files_with_imports": []
    }

    for item in analysis_results:
        if "analysis" not in item:
            continue

        analysis = item["analysis"]
        file_path = item["file"]

        if analysis.get("classes"):
            summary["files_with_classes"].append(file_path)

        if analysis.get("functions"):
            summary["files_with_functions"].append(file_path)

        if analysis.get("imports"):
            summary["files_with_imports"].append(file_path)

    return summary

def extract_dependencies(source_code: str):
    try:
        tree = ast.parse(source_code)

        dependencies = []

        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for name in node.names:
                    dependencies.append(name.name)

            elif isinstance(node, ast.ImportFrom):
                if node.module:
                    dependencies.append(node.module)

        return dependencies

    except SyntaxError as e:
        return {"error": str(e)}

def generate_dependency_summary(dependency_results):
    summary = {
        "total_files": 0,
        "total_dependencies": 0,
        "files_with_dependencies": []
    }

    for item in dependency_results:
        if "dependencies" not in item:
            continue

        dependencies = item["dependencies"]

        summary["total_files"] += 1
        summary["total_dependencies"] += len(dependencies)

        if dependencies:
            summary["files_with_dependencies"].append({
                "file": item["file"],
                "dependency_count": len(dependencies)
            })

    return summary

def calculate_complexity(analysis_results):
    total_functions = 0
    total_classes = 0
    total_imports = 0

    for item in analysis_results:
        if "analysis" not in item:
            continue

        analysis = item["analysis"]

        total_functions += len(analysis.get("functions", []))
        total_classes += len(analysis.get("classes", []))
        total_imports += len(analysis.get("imports", []))

    complexity_score = (
        total_functions +
        (total_classes * 2) +
        total_imports
    )

    return {
        "total_functions": total_functions,
        "total_classes": total_classes,
        "total_imports": total_imports,
        "complexity_score": complexity_score
    }