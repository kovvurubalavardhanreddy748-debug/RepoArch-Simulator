
import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai

# Load environment variables
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path, override=True)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

MODEL_NAME = "gemini-3.8-flash"



def explain_code(source_code: str):

    if not source_code.strip():
        return {
            "message": "No code provided.",
            "explanation": ""
        }

    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is missing from .env")

    prompt = f"""
You are a Python programming teacher.

Explain this Python code in simple English.

Include:
1. Purpose of the code
2. Step-by-step explanation
3. Functions and classes
4. Important concepts

Keep the explanation clear and concise.

Python Code:
{source_code}
"""

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        return {
            "message": "Code explained successfully.",
            "total_lines": len(source_code.splitlines()),
            "explanation": response.text or "No explanation generated."
        }

    except Exception as e:
        raise RuntimeError(f"Gemini API error: {str(e)}")
