
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import dagre from "@dagrejs/dagre";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
  getRepositoryStatistics,
  getFileAnalysis,
  getPythonFiles,
  getRepositoryDependencies,
  getDependencySummary,
  getRepositoryHealth,
  getRepositoryComplexity,
  getArchitectureSummary,
  explainCode,
} from "./api";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import "./App.css";

// Automatically arrange architecture graph nodes
function getLayoutedElements(nodes, edges) {
  const graph = new dagre.graphlib.Graph();

  graph.setDefaultEdgeLabel(() => ({}));

  graph.setGraph({
    rankdir: "TB",
    nodesep: 80,
    ranksep: 120,
    marginx: 60,
    marginy: 60,
  });

  const nodeWidth = 280;
  const nodeHeight = 80;

  nodes.forEach((node) => {
    graph.setNode(node.id, {
      width: nodeWidth,
      height: nodeHeight,
    });
  });

  edges.forEach((edge) => {
    graph.setEdge(edge.source, edge.target);
  });

  dagre.layout(graph);

  const layoutedNodes = nodes.map((node) => {
    const position = graph.node(node.id);

    return {
      ...node,
      position: {
        x: position.x - nodeWidth / 2,
        y: position.y - nodeHeight / 2,
      },
    };
  });

  return {
    nodes: layoutedNodes,
    edges,
  };
}

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileSearch, setFileSearch] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileDetails, setFileDetails] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [dependencySummary, setDependencySummary] = useState(null);
  const [dependencyData, setDependencyData] = useState(null);
  const [health, setHealth] = useState(null);
  const [complexity, setComplexity] = useState(null);
  const [architectureSummary, setArchitectureSummary] = useState(null);

  const [explanation, setExplanation] = useState(null);
  const [explanationLoading, setExplanationLoading] = useState(false);

  // Clear dashboard
  // Clear dashboard
function handleClear() {
  console.log("Clear button clicked");

  setRepoUrl("");
  setStats(null);
  setSelectedFile(null);
  setFileDetails(null);

  setNodes([]);
  setEdges([]);

  setDependencySummary(null);
  setDependencyData(null);

  setHealth(null);
  setComplexity(null);
  setArchitectureSummary(null);

  setExplanation(null);
  setExplanationLoading(false);

  setFileSearch("");
  setError("");

  setLoading(false);
  setFileLoading(false);
}

  // Analyze repository
  async function handleAnalyze() {
    try {
      setLoading(true);
      setError("");

      setStats(null);
      setSelectedFile(null);
      setFileDetails(null);
      setNodes([]);
      setEdges([]);
      setDependencySummary(null);
      setHealth(null);
      setComplexity(null);
      setArchitectureSummary(null);
      setExplanation(null);
      setExplanationLoading(false);
      setFileSearch("");

      const parts = repoUrl.trim().replace(/\/$/, "").split("/");
      const repo = parts[parts.length - 1].replace(/\.git$/, "");
      const owner = parts[parts.length - 2];

      if (!owner || !repo || !repoUrl.includes("github.com")) {
        throw new Error("Enter a valid GitHub repository URL.");
      }

      // Fetch repository statistics
      const statsData = await getRepositoryStatistics(owner, repo);
      setStats(statsData);

      // Fetch dependency summary
      const summaryData = await getDependencySummary(owner, repo);
      setDependencySummary(summaryData);

      // Fetch repository health
      const healthData = await getRepositoryHealth(owner, repo);
      setHealth(healthData);

      // Fetch repository complexity
      const complexityData = await getRepositoryComplexity(owner, repo);

      console.log("Complexity API Data:", complexityData);

      const complexityResult = complexityData.complexity_analysis;
      setComplexity(complexityResult);

      // Fetch architecture summary
      const architectureData = await getArchitectureSummary(owner, repo);
      setArchitectureSummary(architectureData);

      console.log("Architecture Summary:", architectureData);

      // Fetch Python files
      const filesData = await getPythonFiles(owner, repo);
      const pythonFiles = filesData.python_files;

      
const newNodes = pythonFiles.map((file, index) => {
  let nodeColor = "#172554";
  let borderColor = "#818cf8";
  let category = "Python File";

  if (file.includes("routes")) {
    nodeColor = "#164e63";
    borderColor = "#22d3ee";
    category = "API Routes";
  } else if (file.includes("services")) {
    nodeColor = "#14532d";
    borderColor = "#4ade80";
    category = "Service";
  } else if (file.includes("main.py")) {
    nodeColor = "#7c2d12";
    borderColor = "#fb923c";
    category = "Main File";
  }

  return {
    id: String(index + 1),
    position: {
      x: 0,
      y: 0,
    },
    data: {
      label: file,
      category,
    },
    style: {
      background: nodeColor,
      color: "white",
      padding: 12,
      borderRadius: 10,
      width: 280,
      minHeight: 80,
      whiteSpace: "normal",
      overflowWrap: "anywhere",
      textAlign: "center",
      fontSize: 13,
      fontWeight: 600,
      border: `2px solid ${borderColor}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
    },
  };
});

      // Fetch repository dependencies
     const dependencyResult = await getRepositoryDependencies(owner, repo);

setDependencyData(dependencyResult);
      const fileToNodeId = new Map(
        pythonFiles.map((file, index) => [file, String(index + 1)])
      );

      const moduleToFile = new Map(
        pythonFiles.map((file) => [
          file.split("/").pop().replace(".py", ""),
          file,
        ])
      );

      const newEdges = [];
      const addedEdges = new Set();

      dependencyResult.dependency_analysis.forEach((item) => {
        const sourceId = fileToNodeId.get(item.file);

        if (!sourceId) return;

        item.dependencies.forEach((dependency) => {
          const moduleName = dependency.split(".").pop();
          const targetFile = moduleToFile.get(moduleName);

          if (!targetFile) return;

          const targetId = fileToNodeId.get(targetFile);
          const edgeId = `${sourceId}-${targetId}`;

          if (sourceId !== targetId && !addedEdges.has(edgeId)) {
            addedEdges.add(edgeId);

            newEdges.push({
              id: edgeId,
              source: sourceId,
              target: targetId,
              animated: true,
              type: "smoothstep",
              style: {
                stroke: "#818cf8",
                strokeWidth: 2,
              },
              markerEnd: {
                type: "arrowclosed",
                color: "#818cf8",
              },
            });
          }
        });
      });

      // Automatically arrange nodes
      const layouted = getLayoutedElements(newNodes, newEdges);

      setNodes(layouted.nodes);
      setEdges(layouted.edges);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Analyze selected Python file
  async function handleFileClick(filePath) {
    try {
      setSelectedFile(filePath);
      setFileLoading(true);
      setFileDetails(null);
      setExplanation(null);
      setError("");

      const parts = repoUrl.trim().replace(/\/$/, "").split("/");
      const repo = parts[parts.length - 1].replace(/\.git$/, "");
      const owner = parts[parts.length - 2];

      const data = await getFileAnalysis(owner, repo, filePath);

      setFileDetails(data);

      console.log(
        "Selected File Details:",
        JSON.stringify(data, null, 2)
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setFileLoading(false);
    }
  }

  // Explain selected Python code using Gemini
  async function handleExplainCode() {
    try {
      if (!fileDetails?.source_code) {
        setError("Source code is not available.");
        return;
      }

      setExplanationLoading(true);
      setExplanation(null);
      setError("");

      const result = await explainCode(fileDetails.source_code);

      setExplanation(result);

    } catch (err) {
      setError(err.message);
    } finally {
      setExplanationLoading(false);
    }
  }

// Generate PDF Analysis Report

function handleDownloadReport() {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  const repoName =
    repoUrl.split("/").filter(Boolean).pop() || "Repository";

  const reportDate = new Date().toLocaleDateString();

  // Helper: add section headings
  function addHeading(title, y) {
    doc.setFontSize(15);
    doc.setTextColor(49, 75, 140);
    doc.text(title, 14, y);
    return y + 8;
  }

  // Helper: safely format values
  function formatValue(value) {
    if (value === null || value === undefined) return "N/A";
    if (Array.isArray(value)) return value.join(", ");
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  }

  // TITLE
  doc.setFontSize(23);
  doc.setTextColor(49, 75, 140);
  doc.text("RepoArch Simulator", 14, 22);

  doc.setFontSize(16);
  doc.setTextColor(40, 40, 40);
  doc.text("Complete Repository Analysis Report", 14, 34);

  doc.setFontSize(10);
  doc.text(`Repository: ${repoName}`, 14, 44);
  doc.text(`Generated: ${reportDate}`, 14, 51);

  let y = 65;

  // 1. REPOSITORY STATISTICS
  y = addHeading("1. Repository Statistics", y);

  const statistics = stats?.statistics ?? {};

  const statisticsRows = Object.entries(statistics).map(
    ([key, value]) => [
      key.replaceAll("_", " ").toUpperCase(),
      formatValue(value),
    ]
  );

  autoTable(doc, {
    startY: y,
    head: [["Metric", "Value"]],
    body: statisticsRows.length
      ? statisticsRows
      : [["No statistics available", "N/A"]],
    theme: "striped",
  });

  y = doc.lastAutoTable.finalY + 15;

  // 2. REPOSITORY HEALTH
  y = addHeading("2. Repository Health", y);

  const healthRows = health && typeof health === "object"
    ? Object.entries(health).map(([key, value]) => [
        key.replaceAll("_", " "),
        formatValue(value),
      ])
    : [["Health Status", formatValue(health)]];

  autoTable(doc, {
    startY: y,
    head: [["Health Metric", "Details"]],
    body: healthRows,
    theme: "striped",
  });

  y = doc.lastAutoTable.finalY + 15;

  // 3. CODE COMPLEXITY
  y = addHeading("3. Code Complexity Analysis", y);

  const complexityRows = complexity
    ? Object.entries(complexity).map(([key, value]) => [
        key.replaceAll("_", " ").toUpperCase(),
        formatValue(value),
      ])
    : [["No complexity data", "N/A"]];

  autoTable(doc, {
    startY: y,
    head: [["Metric", "Value"]],
    body: complexityRows,
    theme: "striped",
  });

  y = doc.lastAutoTable.finalY + 15;

  // 4. ARCHITECTURE SUMMARY
  doc.addPage();
  y = 20;
  y = addHeading("4. Architecture Summary", y);

  const architecture =
    architectureSummary?.architecture_summary;

  const architectureRows = architecture
    ? Object.entries(architecture).map(([key, value]) => [
        key.replaceAll("_", " ").toUpperCase(),
        formatValue(value),
      ])
    : [["Architecture Summary", "No data available"]];

  autoTable(doc, {
    startY: y,
    head: [["Category", "Details"]],
    body: architectureRows,
    styles: {
      overflow: "linebreak",
    },
    theme: "striped",
  });

  // 5. COMPLETE DEPENDENCY ANALYSIS
  y = doc.lastAutoTable.finalY + 15;
  y = addHeading("5. Dependency Analysis", y);

  const dependencyRows =
    dependencyData?.dependency_analysis?.map((item) => [
      item.file,
      item.dependencies.length,
      item.dependencies.join(", ") || "No dependencies",
    ]) ?? [];

  autoTable(doc, {
    startY: y,
    head: [["Python File", "Count", "Dependencies"]],
    body: dependencyRows.length
      ? dependencyRows
      : [["No data available", "0", "No dependencies"]],
    styles: {
      fontSize: 8,
      overflow: "linebreak",
    },
    columnStyles: {
      0: { cellWidth: 65 },
      1: { cellWidth: 18 },
      2: { cellWidth: "auto" },
    },
    theme: "striped",
  });

  // 6. SELECTED FILE AST ANALYSIS
  if (analysis) {
    doc.addPage();
    y = 20;
    y = addHeading("6. Selected File AST Analysis", y);

    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text(`File: ${selectedFile || "N/A"}`, 14, y);
    y += 10;

    const astRows = [
      ...["Functions", "Classes", "Imports"].map((category) => [
        category,
        (analysis[category.toLowerCase()] ?? []).length,
        (analysis[category.toLowerCase()] ?? []).join(", ") || "None",
      ]),
    ];

    autoTable(doc, {
      startY: y,
      head: [["AST Category", "Count", "Names"]],
      body: astRows,
      styles: {
        fontSize: 8,
        overflow: "linebreak",
      },
      theme: "striped",
    });
  }

  // 7. SELECTED SOURCE CODE
  if (fileDetails?.source_code) {
    doc.addPage();
    y = 20;
    y = addHeading("7. Selected Python Source Code", y);

    doc.setFont("courier", "normal");
    doc.setFontSize(7);
    doc.setTextColor(35, 35, 35);

    const sourceLines = fileDetails.source_code.split("\n");
    const maxWidth = pageWidth - 28;

    sourceLines.forEach((line, index) => {
      const wrappedLines = doc.splitTextToSize(
        `${index + 1}. ${line || " "}`,
        maxWidth
      );

      wrappedLines.forEach((wrappedLine) => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }

        doc.text(wrappedLine, 14, y);
        y += 4;
      });
    });
  }

  // 8. GEMINI EXPLANATION
  if (explanation) {
    doc.addPage();
    y = 20;
    y = addHeading("8. Gemini Code Explanation", y);

    const explanationText =
      typeof explanation === "string"
        ? explanation
        : explanation.explanation ??
          explanation.message ??
          JSON.stringify(explanation, null, 2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(40, 40, 40);

    const explanationLines = doc.splitTextToSize(
      explanationText,
      pageWidth - 28
    );

    explanationLines.forEach((line) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }

      doc.text(line, 14, y);
      y += 5;
    });
  }

  // PAGE NUMBERS
  const pageCount = doc.internal.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);

    doc.text(
      `RepoArch Simulator | Page ${page} of ${pageCount}`,
      14,
      290
    );
  }

  // DOWNLOAD
  doc.save("RepoArch-Complete-Analysis-Report.pdf");
}

  const summary = dependencySummary?.dependency_summary;
  const analysis = fileDetails?.analysis;

  // Search Python files
  const filteredNodes = nodes.filter((node) =>
    node.data.label.toLowerCase().includes(fileSearch.toLowerCase())
  );
  const highlightedNodes = filteredNodes.map((node) => ({
  ...node,
  style: {
    ...node.style,
    border: node.data.label === selectedFile
      ? "3px solid #facc15"
      : node.style.border,
    boxShadow: node.data.label === selectedFile
      ? "0 0 18px rgba(250, 204, 21, 0.8)"
      : node.style.boxShadow,
  },
}));

  const visibleNodeIds = new Set(
    filteredNodes.map((node) => node.id)
  );

  const filteredEdges = edges.filter(
    (edge) =>
      visibleNodeIds.has(edge.source) &&
      visibleNodeIds.has(edge.target)
  );

  return (
    <div className="dashboard">

      {/* Navbar */}
      <header className="navbar">
        <h2>🚀 RepoArch Simulator</h2>

        <span className="status">
          <span className="dot"></span>
          Backend Connected
        </span>
      </header>

      <main className="main-content">

        <h1>Repository Architecture Dashboard</h1>
        <p>Analyze and visualize your GitHub repository.</p>
        {/* PDF Report Button */}
<div style={{
  display: "flex",
  justifyContent: "flex-end",
  marginBottom: "20px",
}}>
  <button
    onClick={handleDownloadReport}
    disabled={!stats}
    style={{
      padding: "12px 20px",
      background: "#4f46e5",
      color: "white",
      border: "none",
      borderRadius: "8px",
      cursor: stats ? "pointer" : "not-allowed",
      fontWeight: "600",
      opacity: stats ? 1 : 0.5,
    }}
  >
    📄 Download Analysis Report
  </button>
</div>
        {/* Repository Search */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Enter GitHub repository URL..."
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />

          <button onClick={handleAnalyze} disabled={false}>
            {loading ? "Analyzing..." : "Analyze Repo"}
          </button>

         <button
  type="button"
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    handleClear();
  }}
  disabled={false}
  className="clear-button"
  style={{
    position: "relative",
    zIndex: 10,
    cursor: "pointer",
    background: "#DC2626",
    color: "white",
    border: "none",
    padding: "14px 25px",
    borderRadius: "8px"
  }}
>
  Clear
</button>
        </div>

        {error && (
          <p style={{ color: "#f87171" }}>{error}</p>
        )}

        {/* Repository Statistics */}
        <div className="stats">
          <div className="stat-card">
            <h3>Python Files</h3>
            <h2>{stats?.statistics?.total_python_files ?? 0}</h2>
          </div>

          <div className="stat-card">
            <h3>Functions</h3>
            <h2>{stats?.statistics?.total_functions ?? 0}</h2>
          </div>

          <div className="stat-card">
            <h3>Classes</h3>
            <h2>{stats?.statistics?.total_classes ?? 0}</h2>
          </div>

          <div className="stat-card">
            <h3>Dependencies</h3>
            <h2>{stats?.statistics?.total_dependencies ?? 0}</h2>
          </div>
        </div>

        {/* Code Complexity Analysis */}
        <section className="dependency-section">
          <div className="section-heading">
            <div>
              <h2>Code Complexity Analysis</h2>
              <p>Structural complexity insights for your repository</p>
            </div>

            <span className="overview-badge">
              {complexity ? "Analysis Complete" : "Waiting"}
            </span>
          </div>

          <div className="dependency-cards">
            <div className="dependency-card purple">
              <div className="card-icon">⚙️</div>
              <p>Complexity Score</p>
              <h2>{complexity?.complexity_score ?? 0}</h2>
            </div>

            <div className="dependency-card blue">
              <div className="card-icon">ƒ</div>
              <p>Total Functions</p>
              <h2>{complexity?.total_functions ?? 0}</h2>
            </div>

            <div className="dependency-card green">
              <div className="card-icon">📦</div>
              <p>Total Classes</p>
              <h2>{complexity?.total_classes ?? 0}</h2>
            </div>

            <div className="dependency-card blue">
              <div className="card-icon">🔗</div>
              <p>Total Imports</p>
              <h2>{complexity?.total_imports ?? 0}</h2>
            </div>
          </div>
        </section>

        {/* Repository Health */}
        <section className="dependency-section">
          <div className="section-heading">
            <div>
              <h2>Repository Health</h2>
              <p>Overall repository health analysis</p>
            </div>

            <span className="overview-badge">
              {health ? "Analysis Complete" : "Waiting"}
            </span>
          </div>

          <div className="dependency-cards">
            <div className="dependency-card green">
              <div className="card-icon">💚</div>
              <p>Health Status</p>
              <h2>
                {health
                  ? String(
                      health.status ??
                      health.health_status ??
                      "Available"
                    )
                  : "N/A"}
              </h2>
            </div>
          </div>
        </section>

        {/* Architecture Summary */}
        {architectureSummary?.architecture_summary && (
          <section className="architecture-summary">
            <h2>Architecture Summary</h2>

            <div className="architecture-summary-grid">

              <div className="architecture-summary-card">
                <h3>Files with Classes</h3>
                <h1>
                  {architectureSummary.architecture_summary.files_with_classes.length}
                </h1>

                {architectureSummary.architecture_summary.files_with_classes.map(
                  (file, index) => (
                    <p key={index}>{file}</p>
                  )
                )}
              </div>

              <div className="architecture-summary-card">
                <h3>Files with Functions</h3>
                <h1>
                  {architectureSummary.architecture_summary.files_with_functions.length}
                </h1>

                {architectureSummary.architecture_summary.files_with_functions.map(
                  (file, index) => (
                    <p key={index}>{file}</p>
                  )
                )}
              </div>

              <div className="architecture-summary-card">
                <h3>Files with Imports</h3>
                <h1>
                  {architectureSummary.architecture_summary.files_with_imports.length}
                </h1>

                {architectureSummary.architecture_summary.files_with_imports.map(
                  (file, index) => (
                    <p key={index}>{file}</p>
                  )
                )}
              </div>

            </div>
          </section>
        )}

        {/* Dependency Overview */}
        <section className="dependency-section">

          <div className="section-heading">
            <div>
              <h2>Dependency Overview</h2>
              <p>Repository dependency insights at a glance</p>
            </div>

            <span className="overview-badge">Live Analysis</span>
          </div>

          <div className="dependency-cards">

            <div className="dependency-card purple">
              <div className="card-icon">📁</div>
              <p>Total Python Files</p>
              <h2>{summary?.total_files ?? 0}</h2>
            </div>

            <div className="dependency-card blue">
              <div className="card-icon">🔗</div>
              <p>Total Dependencies</p>
              <h2>{summary?.total_dependencies ?? 0}</h2>
            </div>

            <div className="dependency-card green">
              <div className="card-icon">📊</div>
              <p>Files With Dependencies</p>
              <h2>{summary?.files_with_dependencies?.length ?? 0}</h2>
            </div>

          </div>

          <div className="dependency-details">

            <div className="details-heading">
              <div>
                <h3>File Dependency Details</h3>
                <p>Import count for each Python file</p>
              </div>
            </div>

            <div className="dependency-list">
              {summary?.files_with_dependencies?.map((item) => (
                <div className="dependency-item" key={item.file}>

                  <div className="file-info">
                    <span className="file-icon">PY</span>
                    <span>{item.file}</span>
                  </div>

                  <div className="dependency-count">
                    <strong>{item.dependency_count}</strong>
                    <span>imports</span>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </section>

        {/* Architecture Graph and File Inspector */}
        <section className="workspace">

          {/* Architecture Graph */}
          <div className="graph-panel">

            <div className="graph-heading">
              <div>
                <h2>Architecture Graph</h2>
                <p>Visual representation of repository structure</p>
              </div>

              
<div
  className="graph-legend"
  style={{
    display: "flex",
    flexWrap: "wrap",
    gap: "14px",
    marginTop: "12px",
  }}
>
  <span><i style={{ background: "#7c2d12", width: 12, height: 12, display: "inline-block", borderRadius: 3 }}></i> Main File</span>

  <span><i style={{ background: "#164e63", width: 12, height: 12, display: "inline-block", borderRadius: 3 }}></i> API Routes</span>

  <span><i style={{ background: "#14532d", width: 12, height: 12, display: "inline-block", borderRadius: 3 }}></i> Services</span>

  <span><i style={{ background: "#172554", width: 12, height: 12, display: "inline-block", borderRadius: 3 }}></i> Other Files</span>
</div>

            </div>

            {/* Graph Search */}
            <div style={{ width: "100%", minWidth: 0 }}>

              <input
                type="text"
                placeholder="Search Python files..."
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px",
                  marginBottom: "12px",
                  borderRadius: "8px",
                  border: "1px solid #475569",
                  background: "#1e293b",
                  color: "white",
                }}
              />

              {/* React Flow Graph */}
              <div
                style={{
                  width: "100%",
                  height: "560px",
                  minWidth: 0,
                  background: "#111827",
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
              >
                <ReactFlow
                  key={nodes.length}
                 nodes={highlightedNodes}
                  edges={filteredEdges}
                  fitView
                  fitViewOptions={{
                    padding: 0.1,
                    minZoom: 0.1,
                    maxZoom: 1.2,
                  }}
                  onNodeClick={(event, node) =>
                    handleFileClick(node.data.label)
                  }
                >
                  <Background
                    color="#334155"
                    gap={24}
                    size={1}
                    variant="dots"
                  />

                  <Controls
                    style={{
                      background: "#1e293b",
                      border: "1px solid #475569",
                    }}
                  />

                  <MiniMap
                    nodeColor="#6366f1"
                    maskColor="rgba(15, 23, 42, 0.7)"
                    style={{
                      background: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "10px",
                    }}
                  />
                </ReactFlow>
              </div>
            </div>
          </div>

          {/* File Inspector */}
          <div className="inspector-panel">

            <div className="inspector-heading">
              <div>
                <h2>File Inspector</h2>
                <p>Explore Python file analysis</p>
              </div>

              <span className="inspector-badge">AST Analysis</span>
            </div>

            {!selectedFile && (
              <p>
                Analyze a repository and click a file to view its details.
              </p>
            )}

            {selectedFile && (
              <>
                <h3>{selectedFile}</h3>

                {fileLoading && (
                  <p>Analyzing selected file...</p>
                )}

                {/* Gemini Explain Code Button */}
                {fileDetails?.source_code && (
                  <button
                    onClick={handleExplainCode}
                    disabled={explanationLoading || fileLoading}
                  >
                    {explanationLoading
                      ? "Explaining..."
                      : "✨ Explain Code with Gemini"}
                  </button>
                )}

                {/* AST Analysis */}
                {analysis && (
                  <div>
                    <p>
                      <strong>File:</strong> {fileDetails.file}
                    </p>

                    <h3>AST Analysis</h3>

                    <div className="ast-summary">

                      <div className="ast-card">
                        <h4>Functions</h4>
                        <h2>{analysis.functions?.length ?? 0}</h2>

                        {analysis.functions?.length > 0 ? (
                          analysis.functions.map((func) => (
                            <div className="ast-item" key={func}>
                              <span>ƒ</span> {func}
                            </div>
                          ))
                        ) : (
                          <p>No functions found</p>
                        )}
                      </div>

                      <div className="ast-card">
                        <h4>Classes</h4>
                        <h2>{analysis.classes?.length ?? 0}</h2>

                        {analysis.classes?.length > 0 ? (
                          analysis.classes.map((cls) => (
                            <div className="ast-item" key={cls}>
                              <span>C</span> {cls}
                            </div>
                          ))
                        ) : (
                          <p>No classes found</p>
                        )}
                      </div>

                      <div className="ast-card">
                        <h4>Imports</h4>
                        <h2>{analysis.imports?.length ?? 0}</h2>

                        {analysis.imports?.length > 0 ? (
                          analysis.imports.map((item) => (
                            <div className="ast-item" key={item}>
                              <span>↗</span> {item}
                            </div>
                          ))
                        ) : (
                          <p>No imports found</p>
                        )}
                      </div>

                    </div>
                  </div>
                )}

              </>
            )}
          </div>
        </section>
            {/* Full Width Source Code Viewer */}
{fileDetails?.source_code && (
  <section
    className="dependency-section"
    style={{
      width: "100%",
      boxSizing: "border-box",
      marginTop: "24px",
    }}
  >
    <div className="section-heading">
      <div>
        <h2>💻 Source Code Viewer</h2>
        <p>{selectedFile}</p>
      </div>

      <button
        onClick={() => {
          navigator.clipboard.writeText(fileDetails.source_code);
        }}
      >
        📋 Copy Code
      </button>
    </div>

    <div
      style={{
        maxHeight: "600px",
        overflow: "auto",
        borderRadius: "12px",
        marginTop: "16px",
      }}
    >
      <SyntaxHighlighter
        language="python"
        style={vscDarkPlus}
        showLineNumbers
        wrapLongLines
        customStyle={{
          margin: 0,
          padding: "24px",
          fontSize: "14px",
          borderRadius: "12px",
          background: "#0d1117",
        }}
      >
        {fileDetails.source_code}
      </SyntaxHighlighter>
    </div>
  </section>
)}

{/* Dependency Details Viewer */}

{/* Dependency Details Viewer */}
{dependencyData?.dependency_analysis && (
  <section
    className="dependency-section"
    style={{
      width: "100%",
      boxSizing: "border-box",
      marginTop: "24px",
    }}
  >
    <div className="section-heading">
      <div>
        <h2>🔗 Dependency Details Viewer</h2>
        <p>Explore imports and dependencies in every Python file.</p>
      </div>
    </div>

    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        marginTop: "20px",
      }}
    >
      {dependencyData.dependency_analysis.map((item) => (
        <div
          key={item.file}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            padding: "18px",
            background: "#172033",
            border: "1px solid #334155",
            borderRadius: "12px",
            width: "100%",
            boxSizing: "border-box",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              minWidth: 0,
            }}
          >
            <span
              style={{
                background: "#3730a3",
                color: "white",
                padding: "6px 10px",
                borderRadius: "7px",
                fontSize: "12px",
                flexShrink: 0,
              }}
            >
              PY
            </span>

            <strong
              style={{
                color: "#f8fafc",
                overflowWrap: "anywhere",
                fontSize: "14px",
              }}
            >
              {item.file}
            </strong>
          </div>

          <div>
            <strong style={{ color: "#cbd5e1" }}>
              {item.dependencies.length} dependencies
            </strong>

            {item.dependencies.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginTop: "12px",
                }}
              >
                {item.dependencies.map((dependency, index) => (
                  <span
                    key={`${item.file}-${index}`}
                    style={{
                      background: "#263449",
                      color: "#bfdbfe",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      fontSize: "13px",
                      overflowWrap: "anywhere",
                      maxWidth: "100%",
                      boxSizing: "border-box",
                    }}
                  >
                    🔹 {dependency}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ color: "#94a3b8", marginTop: "8px" }}>
                No dependencies found.
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  </section>
)}


        {/* Full Width Gemini Explanation */}
        {(explanationLoading || explanation) && (
          <section
            className="dependency-section"
            style={{
              width: "100%",
              boxSizing: "border-box",
              marginTop: "24px",
            }}
          >
            <div className="section-heading">
              <div>
                <h2>✨ Gemini Code Explanation</h2>
                <p>
                  AI-powered explanation of your selected Python file
                </p>
              </div>
            </div>

            {explanationLoading && (
              <div className="ast-card">
                <h3>Gemini is analyzing your code...</h3>
                <p>Please wait while your explanation is generated.</p>
              </div>
            )}

            {explanation && (
              <div className="ast-card">
                <div className="markdown-explanation">
                  <ReactMarkdown>
                    {typeof explanation === "string"
                      ? explanation
                      : explanation.explanation ??
                        explanation.message ??
                        JSON.stringify(explanation, null, 2)}
                  </ReactMarkdown>
                </div>
              </div>
            )}
          </section>
        )}

      </main>
    </div>
  );
}

export default App;
