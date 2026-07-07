const BASE = "/finsecure";

function getToken() {
  return localStorage.getItem("jwtToken") || "";
}

function headers() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  };
}

async function req(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || `${res.status}`);
  }
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
}

export const companyAdminAPI = {
  // Departments
  getDepartments: () => req("GET", "/company-admin/departments"),
  createDepartment: (body) => req("POST", "/company-admin/departments", body),
  updateDepartment: (id, body) => req("PUT", `/company-admin/departments/${id}`, body),
  deleteDepartment: (id) => req("DELETE", `/company-admin/departments/${id}`),

  // Projects
  getProjects: () => req("GET", "/company-admin/projects"),
  createProject: (body) => req("POST", "/company-admin/projects", body),
  updateProject: (id, body) => req("PUT", `/company-admin/projects/${id}`, body),
  deleteProject: (id) => req("DELETE", `/company-admin/projects/${id}`),

  // Designations
  getDesignations: () => req("GET", "/company-admin/designations"),
  createDesignation: (body) => req("POST", "/company-admin/designations", body),
  updateDesignation: (id, body) => req("PUT", `/company-admin/designations/${id}`, body),
  deleteDesignation: (id) => req("DELETE", `/company-admin/designations/${id}`),
};
