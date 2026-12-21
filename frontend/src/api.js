
const API_BASE_URL = "https://repoarch-simulator.onrender.com";
export async function getRepositoryStatistics(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/statistics`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch repository statistics");
  }

  return await response.json();
}

export async function getFileAnalysis(owner, repo, path) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/analyze?path=${encodeURIComponent(path)}`
  );

  if (!response.ok) {
    throw new Error("Failed to analyze selected file");
  }

  return await response.json();
}


export async function getPythonFiles(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/python-files`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch Python files");
  }

  return await response.json();
}



export async function getRepositoryDependencies(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/dependencies`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch repository dependencies");
  }

  return await response.json();
}

export async function getDependencySummary(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/dependency-summary`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch dependency summary");
  }

  return await response.json();
}

export async function getRepositoryHealth(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/health`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch repository health");
  }

  return await response.json();
}

export async function getRepositoryComplexity(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/complexity`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch repository complexity");
  }

  return await response.json();
}


export async function getArchitectureSummary(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/architecture-summary`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch architecture summary");
  }

  return await response.json();
}



export async function explainCode(sourceCode) {
  const response = await fetch(`${API_BASE_URL}/explain-code`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source_code: sourceCode,
    }),
  });

 if (!response.ok) {
  const errorText = await response.text();
  console.error("Explain Code response:", errorText);
  throw new Error(`Failed to explain code (${response.status})`);
}

  return await response.json();
}

export async function getDashboardData(owner, repo) {
  const response = await fetch(
    `${API_BASE_URL}/github/${owner}/${repo}/dashboard`
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || "Failed to analyze repository"
    );
  }

  return await response.json();
}