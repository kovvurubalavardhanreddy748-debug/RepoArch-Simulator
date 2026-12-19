# RepoArch Simulator

**GitHub Repository to Architecture Visualizer**

RepoArch Simulator is a web-based application that analyzes Python GitHub repositories and automatically generates architecture visualizations, dependency insights, code analysis, and AI-powered explanations.

## 🌐 Live Demo

**Live Application:** https://repo-arch-simulator.vercel.app/

**Backend API:** https://repoarch-simulator.onrender.com

**API Documentation:** https://repoarch-simulator.onrender.com/docs



Try the live application by entering a public GitHub repository URL.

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
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   ├── github_service.py
│   │   │   ├── ast_service.py
│   │   │   └── ai_service.py
│   │   ├── main.py
│   │   └── routes.py
│   └── requirements.txt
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
cd RepoArch-Simulator
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in `backend/.env`. Keep your API keys private.

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend API: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173/

## 🔍 How to Use

1. Open the live application or run it locally.
2. Enter a GitHub repository URL.
3. Click **Analyze Repository**.
4. Explore repository statistics and Python files.
5. View the architecture graph and dependencies.
6. Select a Python file to inspect its AST analysis and source code.
7. Use Gemini AI to explain the selected code.
8. Download the analysis report as a PDF.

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

## 📸 Project Screenshots

### 1. Repository Architecture Dashboard

![Dashboard](./screenshots/dashboard.webp)

### 2. Repository Analysis Loading

![Analysis Loading](./screenshots/analysis-loading.webp)

### 3. Architecture Graph and File Inspector

![Architecture Graph](./screenshots/architecture-graph.webp)

### 4. Gemini Code Explanation

![Gemini Explanation](./screenshots/gemini-explanation.webp)

### 5. Gemini Explanation Details

![Gemini Explanation Details](./screenshots/gemini-explanation-details.webp)

## 📄 Complete Analysis Report

[View Complete Analysis Report (PDF)](https://raw.githubusercontent.com/kovvurubalavardhanreddy748-debug/RepoArch-Simulator/main/screenshots/analysis-report.pdf)