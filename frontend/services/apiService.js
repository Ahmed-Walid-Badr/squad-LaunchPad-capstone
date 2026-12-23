const BASE_API_URL = "http://localhost:5000/api";

async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${BASE_API_URL}${endpoint}`;

  const hasBody = options.body !== undefined && options.body !== null;

  const config = {
    ...options,
    headers: {
      Accept: "application/json",
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  };

  if (hasBody && typeof options.body === "object") {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, config);

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("Content-Type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const message =
      data?.error?.message ||
      `API Error ${response.status}: ${response.statusText || "Request failed"}`;
    const err = new Error(message);
    err.status = response.status;
    err.payload = data;
    throw err;
  }

  if (!isJson) {
    throw new Error("Unexpected response format: expected JSON");
  }

  return data;
}

export async function get(endpoint, options = {}) {
  return apiRequest(endpoint, { ...options, method: "GET" });
}

export async function post(endpoint, body, options = {}) {
  return apiRequest(endpoint, { ...options, method: "POST", body });
}

export async function put(endpoint, body, options = {}) {
  return apiRequest(endpoint, { ...options, method: "PUT", body });
}

export async function del(endpoint, options = {}) {
  return apiRequest(endpoint, { ...options, method: "DELETE" });
}

// =========================================================================
// CS Pathfinder (/tracks & /users/:id/progress)
// =========================================================================
export async function getTracks() {
  return get("/tracks");
}

export async function getTrackById(trackId) {
  return get(`/tracks/${trackId}`);
}

export async function getTrackSteps(trackId) {
  return get(`/tracks/${trackId}/steps`);
}

export async function getUserProgress(userId) {
  return get(`/users/${userId}/progress`);
}

export async function updateUserStepProgress(userId, stepId, status) {
  return put(`/users/${userId}/progress/${stepId}`, { status });
}

// =========================================================================
// Users (/users)
// =========================================================================
export async function createUser({ full_name, email, role }) {
  return post("/users", { full_name, email, role });
}

export async function getUserById(userId) {
  return get(`/users/${userId}`);
}

// =========================================================================
// Projects (/projects)
// =========================================================================
export async function getProjects(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return get(`/projects${query}`);
}

export async function getProjectById(projectId) {
  return get(`/projects/${projectId}`);
}

export async function createProject({ creator_id, title, status }) {
  const payload = { creator_id, title };
  if (status !== undefined) {
    payload.status = status;
  }
  return post("/projects", payload);
}

export async function updateProject(projectId, updates) {
  return put(`/projects/${projectId}`, updates);
}

export async function deleteProject(projectId) {
  return del(`/projects/${projectId}`);
}

// =========================================================================
// Applications (/projects/:id/applications, /users/:id/applications, /applications/:id)
// =========================================================================
export async function applyToProject(projectId, applicantId) {
  return post(`/projects/${projectId}/applications`, {
    applicant_id: applicantId,
  });
}

export async function getProjectApplications(projectId) {
  return get(`/projects/${projectId}/applications`);
}

export async function getUserApplications(userId) {
  return get(`/users/${userId}/applications`);
}

export async function updateApplicationStatus(applicationId, status) {
  return put(`/applications/${applicationId}`, { status });
}