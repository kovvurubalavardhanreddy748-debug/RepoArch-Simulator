# RepoArch Simulator

**GitHub Repository to Architecture Visualizer**

RepoArch Simulator is a web-based application that analyzes Python GitHub repositories and automatically generates architecture visualizations, dependency insights, code analysis, and AI-powered explanations.

## 🚀 Features

- **GitHub Integration:** Connect and analyze GitHub repositories.
- **Python File Detection:** Automatically identify Python files.
- **AST Analysis:** Extract functions, classes, and imports.
- **Architecture Visualization:** Display repository structure and dependencies using interactive React Flow diagrams.
- **Dependency Analysis:** Identify imports and dependencies between files.
- **Repository Statistics:** Display repository analysis statistics.
- **Complexity Analysis:** Calculate a structural complexity score.
- **Repository Health Check:** Check repository health information.
- **Gemini AI Explanation:** Generate AI-powered explanations of Python source code.
- **PDF Reports:** Download comprehensive repository analysis reports.
- **Source Code Viewer:** View Python source code with syntax highlighting.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- React Flow
- Dagre
- React Markdown
- jsPDF

### Backend
- Python
- FastAPI
- Uvicorn
- GitHub API
- Python AST
- Google Gemini API

## 📁 Project Structure

```text
RepoArch/
│
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   ├── github_service.py
│   │   │   ├── ast_service.py
│   │   │   └── ai_service.py
│   │   ├── main.py
│   │   └── routes.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── api.js
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kovvurubalavardhanreddy748-debug/RepoArch-Simulator.git
```

```bash
cd RepoArch-Simulator
```

### 2. Backend Setup

```bash
cd backend
```

Create and activate a Python virtual environment, then install dependencies:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install requirements:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in `backend/.env` according to the backend services.

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend API:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend:

http://localhost:5173/

## 🔍 How to Use

1. Start the backend and frontend servers.
2. Open the application in your browser.
3. Enter a GitHub repository URL.
4. Click **Analyze Repository**.
5. Explore repository statistics and Python files.
6. View the architecture graph and dependencies.
7. Select a Python file to inspect its AST analysis and source code.
8. Use Gemini AI to explain the selected code.
9. Download the analysis report as a PDF.

## 🔗 API Endpoints

| Endpoint | Description |
|---|---|
| `/github/{owner}/{repo}` | Repository information |
| `/github/{owner}/{repo}/tree` | Repository file tree |
| `/github/{owner}/{repo}/python-files` | List Python files |
| `/github/{owner}/{repo}/analyze-all` | Analyze Python files |
| `/github/{owner}/{repo}/statistics` | Repository statistics |
| `/github/{owner}/{repo}/health` | Repository health |
| `/github/{owner}/{repo}/dependencies` | Dependency analysis |
| `/github/{owner}/{repo}/dependency-summary` | Dependency summary |
| `/github/{owner}/{repo}/architecture-summary` | Architecture summary |
| `/github/{owner}/{repo}/complexity` | Complexity analysis |
| `/analyze-code` | Analyze submitted Python code |
| `/explain-code` | Generate AI code explanation |

## 🔐 Security

- Keep API keys and tokens private.
- Never commit `.env` files.
- Keep credentials out of source code and GitHub.
- Use environment variables for sensitive configuration.

## 🎯 Project Objective

The main objective of RepoArch Simulator is to simplify understanding of Python GitHub repositories by automatically analyzing source code, identifying dependencies, visualizing architecture, and providing AI-powered explanations.

## 👨‍💻 Author

Developed as a Python-based GitHub Repository Architecture Visualization project.

---

**RepoArch Simulator — Understand Your Repository Architecture Visually.**