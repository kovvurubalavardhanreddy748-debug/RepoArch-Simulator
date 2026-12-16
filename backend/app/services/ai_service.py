
def explain_code(source_code: str):
    if not source_code.strip():
        return "No code provided."

    explanation = {
        "message": "Code received successfully.",
        "total_lines": len(source_code.splitlines()),
        "explanation": "This Python code is ready for analysis."
    }

    return explanation
