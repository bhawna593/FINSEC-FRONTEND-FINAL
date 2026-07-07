import React, { useState, useEffect } from "react";
import { reportAPI, companyAPI, departmentAPI } from "../../../data/hrAPI";

const StatCard = ({ label, value, color="text-slate-900" }) => (
  <div className="rounded border border-slate-200 bg-white p-4">
    <p className="text-xs text-slate-500">{label}</p>
    <p className={`text-2xl font-bold ${color}`}>{value ?? "—"}</p>
  </div>
);

export default function ReportsPage() {
  const [summary,    setSummary]    = useState(null);
  const [companies,  setCompanies]  = useState([]);
  const [departments,setDepartments]= useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");

  // filters for department / project reports
  const [filterCompany, setFilterCompany] = useState("");
  const [filterDept,    setFilterDept]    = useState("");

  const [deptReport,    setDeptReport]    = useState([]);
  const [projectReport, setProjectReport] = useState([]);
  const [typeReport,    setTypeReport]    = useState({});
  const [statusReport,  setStatusReport]  = useState({});
  const [companyReport, setCompanyReport] = useState({});
  const [bizReport,     setBizReport]     = useState(null);

  useEffect(() => { init(); }, []);

  async function init() {
    try {
      setLoading(true); setError("");
      const [summ, comps, depts, typeR, statR, compR] = await Promise.all([
        reportAPI.getSummary(),
        companyAPI.getAll(),
        departmentAPI.getAll(),
        reportAPI.groupByType(),
        reportAPI.groupByStatus(),
        reportAPI.groupByCompany(),
      ]);
      setSummary(summ);
      setCompanies(comps);
      setDepartments(depts);
      setTypeReport(typeR);
      setStatusReport(statR);
      setCompanyReport(compR);
      // load all dept report initially
      const deptR = await reportAPI.groupByDepartment();
      setDeptReport(deptR);
    } catch(e) { setError(e.message); }
    finally    { setLoading(false); }
  }

  async function handleFilterDept() {
    try {
      setError("");
      const data = await reportAPI.groupByDepartment(filterCompany || null);
      setDeptReport(data);
    } catch(e) { setError(e.message); }
  }

  async function handleFilterProject() {
    try {
      setError("");
      const data = await reportAPI.groupByProject(filterCompany || null, filterDept || null);
      setProjectReport(data);
    } catch(e) { setError(e.message); }
  }

  async function loadBizReport() {
    try {
      setError("");
      const data = await reportAPI.getBusinessReport();
      setBizReport(data);
    } catch(e) { setError(e.message); }
  }

  const filteredDepts = departments.filter(d=>
    !filterCompany || String(d.companyId)===String(filterCompany)
  );

  if (loading) return <div className="p-8 text-center text-slate-500">Loading reports…</div>;

  return (
    <div className="space-y-8 p-6">
      <h1 className="text-2xl font-semibold text-slate-900">Business Reports</h1>

      {error && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {/* Summary dashboard */}
      {summary && (
        <section>
          <h2 className="mb-3 font-semibold text-slate-700">System Summary</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total Employees"    value={summary.totalEmployees}/>
            <StatCard label="Escalated"          value={summary.escalatedEmployees} color="text-red-600"/>
            <StatCard label="Open Escalations"   value={summary.openEscalations}    color="text-red-600"/>
            <StatCard label="In Progress"        value={summary.inProgressEscalations} color="text-amber-600"/>
            <StatCard label="Resolved"           value={summary.resolvedEscalations} color="text-green-600"/>
          </div>
        </section>
      )}

      {/* Employees by Company */}
      <section>
        <h2 className="mb-3 font-semibold text-slate-700">Employees by Company</h2>
        <div className="rounded border border-slate-200 bg-white overflow-hidden">
          {Object.entries(companyReport).length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No data</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 text-left">
                <tr><th className="px-4 py-3">Company</th><th className="px-4 py-3">Employees</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(companyReport).map(([name,count])=>(
                  <tr key={name} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 rounded bg-blue-500" style={{width:`${Math.min(Number(count)*4,200)}px`}}/>
                        <span>{count}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Employees by Employee Type */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-3 font-semibold text-slate-700">By Experience Type</h2>
          <div className="rounded border border-slate-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 text-left">
                <tr><th className="px-4 py-3">Type</th><th className="px-4 py-3">Count</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(typeReport).map(([type,count])=>(
                  <tr key={type}>
                    <td className="px-4 py-3">{type}</td>
                    <td className="px-4 py-3 font-medium">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-semibold text-slate-700">By Status</h2>
          <div className="rounded border border-slate-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 text-left">
                <tr><th className="px-4 py-3">Status</th><th className="px-4 py-3">Count</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(statusReport).map(([st,count])=>(
                  <tr key={st}>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-0.5 text-xs font-medium ${
                        st==="ACTIVE"?"bg-green-100 text-green-800":
                        st==="INACTIVE"?"bg-gray-100 text-gray-700":"bg-red-100 text-red-800"
                      }`}>{st}</span>
                    </td>
                    <td className="px-4 py-3 font-medium">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Department report with optional company filter */}
      <section>
        <h2 className="mb-3 font-semibold text-slate-700">Employees by Department</h2>
        <div className="mb-3 flex gap-3 items-end flex-wrap">
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Filter by Company</span>
            <select value={filterCompany} onChange={e=>setFilterCompany(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm w-52">
              <option value="">All companies</option>
              {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <button onClick={handleFilterDept}
            className="rounded border border-slate-700 bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-600">
            Apply Filter
          </button>
        </div>
        <div className="rounded border border-slate-200 bg-white overflow-hidden">
          {deptReport.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No data</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 text-left">
                <tr>
                  {Object.keys(deptReport[0] || {}).map(k=>(
                    <th key={k} className="px-4 py-3 capitalize">{k.replace(/([A-Z])/g," $1")}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptReport.map((row,i)=>(
                  <tr key={i} className="hover:bg-slate-50">
                    {Object.values(row).map((v,j)=>(
                      <td key={j} className="px-4 py-3">{String(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Project report with filters */}
      <section>
        <h2 className="mb-3 font-semibold text-slate-700">Employees by Project</h2>
        <div className="mb-3 flex gap-3 items-end flex-wrap">
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Company</span>
            <select value={filterCompany} onChange={e=>{ setFilterCompany(e.target.value); setFilterDept(""); }}
              className="rounded border border-slate-300 px-3 py-2 text-sm w-48">
              <option value="">All</option>
              {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-medium text-slate-700">
            <span>Department</span>
            <select value={filterDept} onChange={e=>setFilterDept(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm w-48">
              <option value="">All</option>
              {filteredDepts.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <button onClick={handleFilterProject}
            className="rounded border border-slate-700 bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-600">
            Load
          </button>
        </div>
        {projectReport.length > 0 && (
          <div className="rounded border border-slate-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 text-left">
                <tr>
                  {Object.keys(projectReport[0] || {}).map(k=>(
                    <th key={k} className="px-4 py-3 capitalize">{k.replace(/([A-Z])/g," $1")}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projectReport.map((row,i)=>(
                  <tr key={i} className="hover:bg-slate-50">
                    {Object.values(row).map((v,j)=>(
                      <td key={j} className="px-4 py-3">{String(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Company perspective business report */}
      <section>
        <div className="flex items-center gap-4 mb-3">
          <h2 className="font-semibold text-slate-700">Company Perspective Report</h2>
          <button onClick={loadBizReport}
            className="rounded border border-slate-600 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50">
            Load Report
          </button>
        </div>
        {bizReport && (
          <div className="space-y-4">
            {Object.entries(bizReport).map(([company, depts])=>(
              <div key={company} className="rounded border border-slate-200 bg-white p-4">
                <h3 className="font-semibold text-slate-900 mb-3">{company}</h3>
                {Object.entries(depts).map(([dept, employees])=>(
                  <div key={dept} className="mb-3 ml-4">
                    <p className="text-sm font-medium text-slate-700 mb-1">{dept}</p>
                    <div className="flex flex-wrap gap-1 ml-4">
                      {employees.map((emp,i)=>(
                        <span key={i} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{emp}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
