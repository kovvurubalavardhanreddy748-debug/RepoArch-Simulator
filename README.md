![RepoArch Simulator Banner](./assets/repoarch-banner.png)
# RepoArch Simulator

**GitHub Repository to Architecture Visualizer**
<br>
![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite)

## 📌 About the Project

**RepoArch Simulator** is a web-based GitHub Repository Architecture Visualizer that helps developers understand Python codebases quickly and easily.

Understanding an unfamiliar GitHub repository can be challenging, especially when it contains multiple files, classes, functions, and dependencies.

RepoArch Simulator simplifies this process by automatically analyzing public Python GitHub repositories and transforming their code structure into interactive architecture diagrams.

It combines Python AST-based code analysis, dependency mapping, repository statistics, complexity insights, and Google Gemini AI-powered code explanations in one platform.

**The goal is simple: Help developers understand complex Python repositories faster and more visually.**

## 🌐 Live Demo

- **Live Application:** https://repo-arch-simulator.vercel.app/
- **Backend API:** https://repoarch-simulator.onrender.com
- **API Documentation:** https://repoarch-simulator.onrender.com/docs

Try the live application by entering a public GitHub repository URL.

## 🚀 Features

- **GitHub Integration:** Analyze public GitHub repositories.
- **Python File Detection:** Automatically identify Python files in a repository.
- **AST Analysis:** Extract functions, classes, and import statements.
- **Architecture Visualization:** Display repository structure through interactive React Flow diagrams.
- **Dependency Analysis:** Identify relationships and dependencies between Python files.
- **Repository Statistics:** View useful repository analysis statistics.
- **Complexity Analysis:** Calculate a structural complexity score.
- **Repository Health Check:** Display repository health information.
- **Gemini AI Explanation:** Generate AI-powered explanations of Python source code.
- **PDF Reports:** Generate and download repository analysis reports.
- **Source Code Viewer:** Inspect Python source code with syntax highlighting.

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
├── screenshots/
│   ├── dashboard.webp
│   ├── analysis-loading.webp
│   ├── architecture-graph.webp
│   ├── gemini-explanation.webp
│   ├── gemini-explanation-details.webp
│   └── analysis-report.pdf
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python installed
- Node.js and npm installed
- Git installed
- Google Gemini API key (for AI-powered explanations)

### 1. Clone the Repository

```bash
git clone https://github.com/kovvurubalavardhanreddy748-debug/RepoArch-Simulator.git
cd RepoArch-Simulator
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in `backend/.env`.

Keep your API keys private and never upload your `.env` file to GitHub.

Start the backend server:

```bash
python -m uvicorn app.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:5173/
```

## 🔍 How to Use

1. Open the live application or run the project locally.
2. Enter a public GitHub repository URL.
3. Click **Analyze Repository**.
4. Explore repository statistics and detected Python files.
5. View the architecture graph and file dependencies.
6. Select a Python file to inspect its AST analysis and source code.
7. Use Gemini AI to generate an explanation of the selected code.
8. Download the repository analysis report as a PDF.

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
| `/explain-code` | Generate AI-powered code explanations |

For the complete API details, visit the [API Documentation](https://repoarch-simulator.onrender.com/docs).

## 🔐 Security

- Keep API keys and access tokens private.
- Never commit `.env` files.
- Avoid hardcoding credentials in source code.
- Use environment variables for sensitive configuration.
- Analyze only public repositories supported by the application.

## 🎯 Project Objective

The project aims to make Python repository analysis more accessible by combining static code analysis, dependency visualization, architecture diagrams, and AI-powered explanations in a single platform.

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

[**View Complete Analysis Report (PDF)**](https://raw.githubusercontent.com/kovvurubalavardhanreddy748-debug/RepoArch-Simulator/main/screenshots/analysis-report.pdf)