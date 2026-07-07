// ── single source of truth for all backend calls ────────────────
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
  try {
    return JSON.parse(text);
  } catch {
    return text; // return plain text if not JSON
  }
}

// Auth 
export const authAPI = {
  login: (username, password) =>
    req("POST", "/public/login", { username, password }),
};

//  Company 
export const companyAPI = {
  getAll:              ()           => req("GET",   "/hr/company"),
  getById:             (id)         => req("GET",   `/hr/company/${id}`),
  create:              (body)       => req("POST",  "/hr/company", body),
  createWithAdmin:     (body)       => req("POST",  "/hr/company/with-admin", body),
  update:              (id, body)   => req("PUT",   `/hr/company/${id}`, body),
  setStatus:           (id, status) => req("PATCH", `/hr/company/${id}/status?status=${status}`),
  getAllInvitations:   ()           => req("GET",   "/hr/company-admin/invitations"),
  getMyInvitations:    ()           => req("GET",   "/hr/company-admin/my-invitations"),
  resendInvitation:    (id)         => req("POST",  `/hr/company-admin/invitations/${id}/resend`),
};

// Department 
export const departmentAPI = {
  getAll:          ()           => req("GET",   "/hr/department"),
  getByCompany:    (companyId)  => req("GET",   `/hr/department/company/${companyId}`),
  getById:         (id)         => req("GET",   `/hr/department/${id}`),
  create:          (body)       => req("POST",  "/hr/department", body),
  update:          (id, body)   => req("PUT",   `/hr/department/${id}`, body),
  setStatus:       (id, status) => req("PATCH", `/hr/department/${id}/status?status=${status}`),
};

// Project
export const projectAPI = {
  getAll:       ()           => req("GET",   "/hr/project"),
  getByCompany: (companyId)  => req("GET",   `/hr/project/company/${companyId}`),
  getById:      (id)         => req("GET",   `/hr/project/${id}`),
  create:       (body)       => req("POST",  "/hr/project", body),
  update:       (id, body)   => req("PUT",   `/hr/project/${id}`, body),
  setStatus:    (id, status) => req("PATCH", `/hr/project/${id}/status?status=${status}`),
};

// Employee 
export const employeeAPI = {
  getAll:        (page=0, size=20) => req("GET", `/hr/employees?page=${page}&size=${size}`),
  getById:       (id)              => req("GET", `/hr/employees/${id}`),
  getByCompany:  (companyId, page=0, size=20) => req("GET", `/hr/employees/company/${companyId}?page=${page}&size=${size}`),
  getByDepartment: (deptId, page=0, size=20) => req("GET", `/hr/employees/department/${deptId}?page=${page}&size=${size}`),
  getByProject:  (projectId, page=0, size=20) => req("GET", `/hr/employees/project/${projectId}?page=${page}&size=${size}`),
  update:        (id, body)        => req("PUT", `/hr/employees/${id}`, body),
  softDelete:    (id)              => req("DELETE", `/hr/employees/${id}`),
  getEscalated:  (page=0, size=20) => req("GET", `/hr/employees/escalated?page=${page}&size=${size}`),
  getUnassigned: (page=0, size=20) => req("GET", `/hr/employees/unassigned?page=${page}&size=${size}`),
  getSalary:     (id)              => req("GET", `/hr/employees/${id}/salary`),
  getEligibleManagers: (companyId, departmentId, designationId) => 
    req("GET", `/hr/employees/eligible-managers?companyId=${companyId}&departmentId=${departmentId}&designationId=${designationId}`),
};

// Designation 
export const designationAPI = {
  getAll:    ()         => req("GET",   "/hr/designation"),
  getById:   (id)       => req("GET",   `/hr/designation/${id}`),
  create:    (body)     => req("POST",  "/hr/designation", body),
  update:    (id, body) => req("PUT",   `/hr/designation/${id}`, body),
};

// Allocation
// Two-step flow: deployToUnit first, then assign to project
export const allocationAPI = {
  // Step 1: deploy employee to company + department
  // POST /hr/deploy  params: employeeId, companyId, deptId
  deployToUnit: (employeeId, companyId, deptId) =>
    req("POST", `/hr/deploy?employeeId=${employeeId}&companyId=${companyId}&deptId=${deptId}`),

  // Step 2: assign deployed employee to a project
  // POST /hr/assign-project  params: employeeId, projectId
  assignToProject: (employeeId, projectId) =>
    req("POST", `/hr/assign-project?employeeId=${employeeId}&projectId=${projectId}`),

  // Deallocate: type = PROJECT | DEPARTMENT | COMPANY
  // POST /hr/deallocate  body: { employeeUserId, type }
  deallocate: (body) =>
    req("POST", "/hr/deallocate", body),

  // GET /hr/history/{employeeId}
  getHistory: (employeeId) =>
    req("GET", `/hr/history/${employeeId}`),
};

// Escalation 
// raise: { targetEmployeeUserId, comment }
// updateStatus: PUT /hr/escalation/{id}/status?status=RESOLVED
export const escalationAPI = {
  getAll:   (page=0, size=10) => req("GET",  `/hr/escalation?page=${page}&size=${size}`),
  raise:    (body)            => req("POST", "/hr/escalation", body),
  updateStatus: (id, status)  => req("PUT",  `/hr/escalation/${id}/status?status=${status}`),
  getForEmployee: (userId, page=0, size=10) =>
    req("GET", `/hr/escalation/employee/${userId}?page=${page}&size=${size}`),
};

//  Appraisal
// initiate: { employeeUserId, revisedSalary, remarks, appraisalYear }
export const appraisalAPI = {
  initiate:       (body)                   => req("POST", "/hr/appraisal", body),
  getByEmployee:  (userId, page=0, size=20) =>
    req("GET", `/hr/appraisal/employee/${userId}?page=${page}&size=${size}`),
};

//  Reports 
export const reportAPI = {
  getSummary:      ()            => req("GET", "/hr/reports/summary"),
  groupByCompany:  ()            => req("GET", "/hr/reports/group/company"),
  groupByDepartment: (companyId) =>
    req("GET", companyId ? `/hr/reports/group/department?companyId=${companyId}` : "/hr/reports/group/department"),
  groupByProject: (companyId, deptId) => {
    let url = "/hr/reports/group/project";
    const params = [];
    if (companyId) params.push(`companyId=${companyId}`);
    if (deptId)    params.push(`departmentId=${deptId}`);
    if (params.length) url += "?" + params.join("&");
    return req("GET", url);
  },
  groupByType:     ()            => req("GET", "/hr/reports/group/type"),
  groupByStatus:   ()            => req("GET", "/hr/reports/group/status"),
  getBusinessReport: ()          => req("GET", "/hr/reports/business"),
  countByCompany:  (id)          => req("GET", `/hr/reports/count/company/${id}`),
  countByDept:     (id)          => req("GET", `/hr/reports/count/department/${id}`),
};
