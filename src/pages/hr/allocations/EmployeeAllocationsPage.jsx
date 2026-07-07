import React, { useState, useEffect, useRef } from "react";
import { employeeAPI, allocationAPI, companyAPI, departmentAPI, projectAPI } from "../../../data/hrAPI";

const Badge = ({ label, color }) => (
  <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${color}`}>{label}</span>
);

const scrollInto = (ref) => {
  if (ref?.current) {
    ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};
const actionColor = a => {
  if (!a) return "bg-gray-100 text-gray-700";
  if (a.includes("DEPLOY")) return "bg-blue-100 text-blue-800";
  if (a.includes("ASSIGN")) return "bg-green-100 text-green-800";
  return "bg-red-100 text-red-800";
};

export default function EmployeeAllocationsPage() {
  const [employees,   setEmployees]   = useState([]);
  const [companies,   setCompanies]   = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects,    setProjects]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [showForm,    setShowForm]    = useState(false);
  const [step,        setStep]        = useState(1);
  const [form,        setForm]        = useState({ employeeId:"", companyId:"", deptId:"", projectId:"" });
  const [submitting,  setSubmitting]  = useState(false);
  const [empForStep2, setEmpForStep2] = useState(null);
  const [success,     setSuccess]     = useState("");
  const [dealloc,     setDealloc]     = useState({ show:false, employeeId:"", type:"PROJECT" });
  const [history,     setHistory]     = useState(null);
  const [showAllocated,  setShowAllocated]  = useState(false);
  const [showUnallocated, setShowUnallocated] = useState(true);
  const [filters, setFilters] = useState({ companyId: "", deptId: "", projectId: "" });
  const formRef = useRef(null);
  const allocatedRef = useRef(null);
  const unallocatedRef = useRef(null);

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      setLoading(true); setError("");
      const [e, c, d, p] = await Promise.all([
        employeeAPI.getAll(0,100), companyAPI.getAll(),
        departmentAPI.getAll(),    projectAPI.getAll(),
      ]);
      setEmployees(e.content || e);
      setCompanies(c); setDepartments(d); setProjects(p);
    } catch(e) { setError(e.message); }
    finally    { setLoading(false); }
  }

  const getName = (list, id, key="name") => list.find(x=>String(x.id)===String(id))?.[key] ?? "—";
  const getEmployeeName = emp => {
    if (!emp) return "Employee";
    const fullName = [emp.firstName, emp.lastName].filter(Boolean).join(" ");
    return fullName || emp.username || `Employee #${emp.userId}`;
  };
  const filteredDepts = departments.filter(d => String(d.companyId) === String(form.companyId));
  const currentEmp   = employees.find(e=>String(e.userId)===String(form.employeeId));
  const assignableProjs = projects.filter(p =>
    p.status==="ACTIVE" && currentEmp && String(p.companyId)===String(currentEmp.companyId)
  );
  const allocated = employees.filter(e =>
    e.companyId &&
    (!filters.companyId || String(e.companyId) === String(filters.companyId)) &&
    (!filters.deptId || String(e.departmentId) === String(filters.deptId)) &&
    (!filters.projectId || String(e.projectId) === String(filters.projectId))
  );
  const unallocated = employees.filter(e => !e.companyId);

  async function handleDeploy(e) {
    e.preventDefault();
    try {
      setSubmitting(true); setError("");
      await allocationAPI.deployToUnit(form.employeeId, form.companyId, form.deptId);
      await loadAll(); setStep(2);
    } catch(e) { setError(e.message); }
    finally    { setSubmitting(false); }
  }

  async function handleAssignProject(e) {
    e.preventDefault();
    try {
      setSubmitting(true); setError(""); setSuccess("");
      if (form.projectId) await allocationAPI.assignToProject(form.employeeId, form.projectId);
      setSuccess(empForStep2?.projectId ? "Project changed successfully! ✓" : "Project assigned successfully! ✓");
      await loadAll(); resetForm();
      setTimeout(() => setSuccess(""), 3000);
    } catch(e) { setError(e.message); }
    finally    { setSubmitting(false); }
  }

  function resetForm() {
    setShowForm(false); setStep(1);
    setForm({ employeeId:"", companyId:"", deptId:"", projectId:"" });
    setEmpForStep2(null);
  }

  async function handleDeallocate() {
    if (!window.confirm(`Deallocate (${dealloc.type})?`)) return;
    try {
      setSubmitting(true); setError("");
      await allocationAPI.deallocate({ employeeUserId: dealloc.employeeId, type: dealloc.type });
      setDealloc({ show:false, employeeId:"", type:"PROJECT" });
      await loadAll();
    } catch(e) { setError(e.message); }
    finally    { setSubmitting(false); }
  }

  async function viewHistory(emp) {
    try {
      const rows = await allocationAPI.getHistory(emp.userId);
      setHistory({ emp, rows });
    } catch(e) { setError(e.message); }
  }

  if (loading) return <div className="p-8 text-center text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Employee Allocations</h1>
        <button onClick={() => { setShowForm(!showForm); setStep(1); setError(""); }}
          className="rounded border border-slate-900 bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">
          {showForm ? "Cancel" : "Allocate Employee"}
        </button>
      </div>

      {error && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">{success}</div>}

      {/* Search Filters */}
      <div className="rounded border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Filter Employees</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Company</span>
            <select
              value={filters.companyId}
              onChange={e => setFilters({ ...filters, companyId: e.target.value, deptId: "", projectId: "" })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">All Companies</option>
              {companies.filter(c => c.status === "ACTIVE").map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Department</span>
            <select
              value={filters.deptId}
              onChange={e => setFilters({ ...filters, deptId: e.target.value, projectId: "" })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
              disabled={!filters.companyId}
            >
              <option value="">All Departments</option>
              {departments
                .filter(d => d.status === "ACTIVE" && (!filters.companyId || String(d.companyId) === String(filters.companyId)))
                .map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Project</span>
            <select
              value={filters.projectId}
              onChange={e => setFilters({ ...filters, projectId: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
              disabled={!filters.companyId}
            >
              <option value="">All Projects</option>
              {projects
                .filter(p => p.status === "ACTIVE" && (!filters.companyId || String(p.companyId) === String(filters.companyId)))
                .map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ companyId: "", deptId: "", projectId: "" })}
              className="rounded border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {showForm && step === 1 && (
        <div ref={formRef} className="rounded border border-blue-200 bg-blue-50 p-5">
          <h2 className="mb-1 font-semibold text-blue-900">Step 1 — Deploy to Company & Department</h2>
          <p className="mb-4 text-xs text-blue-700">Employee must be deployed to a company before project assignment.</p>
          <form onSubmit={handleDeploy} className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Employee (undeployed)</span>
              <select value={form.employeeId} onChange={e=>setForm({...form,employeeId:e.target.value})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm" required>
                <option value="">Select employee</option>
                {unallocated.map(e=>(
                  <option key={e.userId} value={e.userId}>{[e.firstName, e.lastName].filter(Boolean).join(' ') || e.username || `Employee #${e.userId}`} #{e.userId}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Company</span>
              <select value={form.companyId} onChange={e=>setForm({...form,companyId:e.target.value,deptId:""})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm" required>
                <option value="">Select company</option>
                {companies.filter(c=>c.status==="ACTIVE").map(c=>(
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Department</span>
              <select value={form.deptId} onChange={e=>setForm({...form,deptId:e.target.value})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                required disabled={!form.companyId}>
                <option value="">Select department</option>
                {filteredDepts.filter(d=>d.status==="ACTIVE").map(d=>(
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </label>
            <div className="md:col-span-3">
              <button type="submit" disabled={submitting}
                className="rounded bg-blue-700 px-5 py-2 text-sm text-white hover:bg-blue-600 disabled:opacity-50">
                {submitting ? "Deploying…" : "Deploy to Unit →"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showForm && step === 2 && (
        <div className="rounded border border-green-200 bg-green-50 p-5">
          <h2 className="mb-1 font-semibold text-green-900">Step 2 — {empForStep2?.projectId ? 'Change' : 'Assign to'} Project</h2>
          <p className="mb-4 text-xs text-green-700">Employee: <span className="font-medium">{getEmployeeName(empForStep2)}</span> • {empForStep2?.projectId ? 'Select a new project below' : 'Select a project in the same company below, or finish'}.</p>
          <form onSubmit={handleAssignProject} className="flex flex-wrap gap-4 items-end">
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Project</span>
              <select value={form.projectId} onChange={e=>setForm({...form,projectId:e.target.value})}
                className="rounded border border-slate-300 px-3 py-2 text-sm w-64">
                <option value="">{empForStep2?.projectId ? '— Select new project —' : '— Skip project assignment —'}</option>
                {assignableProjs.map(p=>(
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={submitting}
              className="rounded bg-green-700 px-5 py-2 text-sm text-white hover:bg-green-600 disabled:opacity-50">
              {submitting ? "Saving…" : form.projectId ? `${empForStep2?.projectId ? 'Change' : 'Assign'} Project ✓` : "Skip — Finish"}
            </button>
            <button type="button" onClick={resetForm}
              className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-700">
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Allocated table */}
      <div ref={allocatedRef} className="rounded border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Allocated Employees ({allocated.length})</h2>
          </div>
          <button onClick={() => setShowAllocated(prev => !prev)}
            className="rounded border border-slate-300 bg-slate-50 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100">
            {showAllocated ? "Hide" : "Show"}
          </button>
        </div>
        {showAllocated && (
          allocated.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">No allocated employees</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  {["Employee","Company","Department","Project","Actions"].map(h=>(
                    <th key={h} className="px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allocated.map(emp=>(
                  <tr key={emp.userId} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium">{getEmployeeName(emp)}</div>
                      <div className="text-xs text-slate-400">#{emp.userId} · {emp.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3">{getName(companies,emp.companyId)}</td>
                    <td className="px-4 py-3">{emp.departmentId ? getName(departments,emp.departmentId) : <span className="text-slate-400">—</span>}</td>
                    <td className="px-4 py-3">{emp.projectId ? getName(projects,emp.projectId) : <span className="text-slate-400">—</span>}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {emp.companyId && !emp.projectId && (
                          <button onClick={()=>{ setEmpForStep2(emp); setForm(f=>({...f,employeeId:emp.userId,companyId:emp.companyId})); setStep(2); setShowForm(true); setTimeout(()=>scrollInto(formRef),50); }}
                            className="rounded border border-green-500 px-2 py-1 text-xs text-green-700 hover:bg-green-50">
                            Assign Project
                          </button>
                        )}
                        {emp.companyId && emp.projectId && (
                          <button onClick={()=>{ setEmpForStep2(emp); setForm(f=>({...f,employeeId:emp.userId,companyId:emp.companyId,projectId:emp.projectId})); setStep(2); setShowForm(true); setTimeout(()=>scrollInto(formRef),50); }}
                            className="rounded border border-blue-500 px-2 py-1 text-xs text-blue-700 hover:bg-blue-50">
                            Change Project
                          </button>
                        )}
                        <button onClick={()=>setDealloc({show:true,employeeId:emp.userId,type:"PROJECT"})}
                          className="rounded border border-amber-500 px-2 py-1 text-xs text-amber-700 hover:bg-amber-50">
                          Remove Project
                        </button>
                        <button onClick={()=>setDealloc({show:true,employeeId:emp.userId,type:"COMPANY"})}
                          className="rounded border border-red-500 px-2 py-1 text-xs text-red-700 hover:bg-red-50">
                          Full Recall
                        </button>
                        <button onClick={()=>viewHistory(emp)}
                          className="rounded border border-slate-400 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50">
                          History
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )
        )}
      </div>

      {/* Unallocated */}
      {unallocated.length > 0 && !filters.companyId && !filters.deptId && !filters.projectId && (
        <div ref={unallocatedRef} className="rounded border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Unallocated Employees ({unallocated.length})</h2>
            </div>
            <button onClick={() => setShowUnallocated(prev => !prev)}
              className="rounded border border-slate-300 bg-slate-50 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100">
              {showUnallocated ? "Hide" : "Show"}
            </button>
          </div>
          {showUnallocated && (
            <div className="flex flex-wrap gap-2 p-4">
            {unallocated.map(emp=>(
              <div key={emp.userId} className="flex flex-col gap-2 rounded border border-slate-200 bg-slate-50 p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-medium">{getEmployeeName(emp)}</div>
                  <div className="text-xs text-slate-500">#{emp.userId} · {emp.employeeCode || "N/A"}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={()=>{ setForm(f=>({...f,employeeId:emp.userId})); setShowForm(true); setStep(1); setTimeout(()=>scrollInto(formRef), 50); }}
                    className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-500">Deploy</button>
                  <button onClick={()=>{ viewHistory(emp); scrollInto(unallocatedRef); }}
                    className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-100">History</button>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      )}

      {/* Dealloc modal */}
      {dealloc.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-80 rounded-lg border bg-white p-6 shadow-xl">
            <h3 className="mb-3 font-semibold">Confirm Deallocation</h3>
            <div className="mb-4 space-y-2 text-sm">
              {[
                {t:"PROJECT",   d:"removes project only"},
                {t:"DEPARTMENT",d:"removes dept + project"},
                {t:"COMPANY",   d:"removes company + dept + project"},
              ].map(({t,d})=>(
                <label key={t} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={dealloc.type===t} onChange={()=>setDealloc(x=>({...x,type:t}))}/>
                  <span className="font-medium">{t}</span>
                  <span className="text-slate-400 text-xs">— {d}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={handleDeallocate} disabled={submitting}
                className="rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-500 disabled:opacity-50">
                {submitting?"…":"Confirm"}
              </button>
              <button onClick={()=>setDealloc({show:false,employeeId:"",type:"PROJECT"})}
                className="rounded border border-slate-300 px-4 py-2 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* History modal */}
      {history && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-lg border bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-3">
              <h2 className="font-semibold">History — {getEmployeeName(history.emp)}</h2>
              <button onClick={()=>setHistory(null)} className="text-xl text-slate-400 hover:text-slate-700">×</button>
            </div>
            {history.rows.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No history</p>
            ) : (
              <div className="overflow-auto max-h-[60vh]">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs text-slate-500">
                    <tr>{["Action","Company","Dept","Project","Performed By","Date"].map(h=>(
                      <th key={h} className="px-4 py-3">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.rows.map((r,i)=>(
                      <tr key={i}>
                        <td className="px-4 py-3"><Badge label={r.action} color={actionColor(r.action)}/></td>
                        <td className="px-4 py-3">{r.companyId ? getName(companies,r.companyId) : "—"}</td>
                        <td className="px-4 py-3">{r.departmentId ? getName(departments,r.departmentId) : "—"}</td>
                        <td className="px-4 py-3">{r.projectId ? getName(projects,r.projectId) : "—"}</td>
                        <td className="px-4 py-3">{r.performerName || "—"}</td>
                        <td className="px-4 py-3 text-slate-500">{r.actionAt ? new Date(r.actionAt).toLocaleString() : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
