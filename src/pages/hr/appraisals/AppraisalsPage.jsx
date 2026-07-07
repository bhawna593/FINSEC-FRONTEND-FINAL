import React, { useState, useEffect } from "react";
import { appraisalAPI, employeeAPI } from "../../../data/hrAPI";

export default function AppraisalsPage() {
  const [employees,  setEmployees]  = useState([]);
  const [appraisals, setAppraisals] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [selected,   setSelected]   = useState(""); // employeeId for history
  const [showForm,   setShowForm]   = useState(false);
  // Backend fields: employeeUserId, revisedSalary, remarks, appraisalYear
  const [form, setForm] = useState({
    employeeUserId: "", revisedSalary: "", remarks: "", appraisalYear: new Date().getFullYear()
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadEmployees(); }, []);
  useEffect(() => { if (selected) loadAppraisals(selected); }, [selected]);

  async function loadEmployees() {
    try {
      setLoading(true);
      const data = await employeeAPI.getAll(0, 100);
      setEmployees(data.content || data);
    } catch(e) { setError(e.message); }
    finally    { setLoading(false); }
  }

  async function loadAppraisals(userId) {
    try {
      setLoading(true); setError("");
      const data = await appraisalAPI.getByEmployee(userId, 0, 20);
      setAppraisals(data.content || data);
    } catch(e) { setError(e.message); }
    finally    { setLoading(false); }
  }

  async function handleInitiate(e) {
    e.preventDefault();
    try {
      setSubmitting(true); setError("");
      await appraisalAPI.initiate({
        employeeUserId: Number(form.employeeUserId),
        revisedSalary:  Number(form.revisedSalary),
        remarks:        form.remarks,
        appraisalYear:  Number(form.appraisalYear),
      });
      setShowForm(false);
      setForm({ employeeUserId:"", revisedSalary:"", remarks:"", appraisalYear: new Date().getFullYear() });
      if (selected) await loadAppraisals(selected);
    } catch(e) { setError(e.message); }
    finally    { setSubmitting(false); }
  }

  const empName = id => {
    const e = employees.find(x => String(x.userId) === String(id));
    return e ? `${e.firstName} ${e.lastName}` : `#${id}`;
  };

  const selectedEmp = employees.find(e => String(e.userId) === String(selected));

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Appraisals</h1>
        <button onClick={()=>{ setShowForm(!showForm); setError(""); }}
          className="rounded border border-slate-900 bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">
          {showForm ? "Cancel" : "Initiate Appraisal"}
        </button>
      </div>

      {error && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {/* Initiate form */}
      {showForm && (
        <div className="rounded border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Initiate Salary Appraisal</h2>
          <form onSubmit={handleInitiate} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Employee</span>
              <select value={form.employeeUserId}
                onChange={e=>setForm({...form,employeeUserId:e.target.value})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm" required>
                <option value="">Select employee</option>
                {employees.map(e=>(
                  <option key={e.userId} value={e.userId}>
                    {e.firstName} {e.lastName} — Current ₹{e.currentSalary?.toLocaleString() || "N/A"}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Revised Salary (₹)</span>
              <input type="number" min="0" step="1000" value={form.revisedSalary}
                onChange={e=>setForm({...form,revisedSalary:e.target.value})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                placeholder="e.g. 75000" required/>
            </label>
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Appraisal Year</span>
              <input type="number" value={form.appraisalYear}
                onChange={e=>setForm({...form,appraisalYear:e.target.value})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm" required/>
            </label>
            <label className="block space-y-1 text-sm font-medium text-slate-700 md:col-span-2">
              <span>Remarks</span>
              <textarea value={form.remarks}
                onChange={e=>setForm({...form,remarks:e.target.value})}
                rows={3} placeholder="Performance summary, reason for revision…"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm resize-none"/>
            </label>
            {/* Show previous salary if employee selected */}
            {form.employeeUserId && (
              <div className="rounded bg-blue-50 border border-blue-200 px-4 py-3 text-sm md:col-span-2">
                <span className="font-medium text-blue-900">Current salary: </span>
                <span className="text-blue-800">
                  ₹{employees.find(e=>String(e.userId)===String(form.employeeUserId))?.currentSalary?.toLocaleString() || "N/A"}
                </span>
                {form.revisedSalary && (
                  <span className="ml-4">
                    <span className="font-medium text-blue-900">→ New salary: </span>
                    <span className="text-green-700 font-medium">₹{Number(form.revisedSalary).toLocaleString()}</span>
                  </span>
                )}
              </div>
            )}
            <div className="md:col-span-2">
              <button type="submit" disabled={submitting}
                className="rounded bg-slate-900 px-5 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-50">
                {submitting ? "Processing…" : "Initiate Appraisal"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View history by employee */}
      <div className="rounded border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold text-slate-900">View Appraisal History</h2>
        <div className="flex items-center gap-3">
          <select value={selected} onChange={e=>setSelected(e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm w-72">
            <option value="">Select employee to view history</option>
            {employees.map(e=>(
              <option key={e.userId} value={e.userId}>{e.username || getEmployeeName(e)} #{e.userId}</option>
            ))}
          </select>
          {selected && (
            <span className="text-sm text-slate-500">
              Current salary: ₹{selectedEmp?.currentSalary?.toLocaleString() || "N/A"}
            </span>
          )}
        </div>
      </div>

      {/* Appraisal history table */}
      {selected && (
        <div className="rounded border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3">
            <h2 className="font-semibold text-slate-900">
              History — {empName(selected)}
            </h2>
          </div>
          {loading ? (
            <p className="p-4 text-sm text-slate-500">Loading…</p>
          ) : appraisals.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">No appraisals found for this employee</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500">
                  <tr>
                    {["Year","Previous Salary","Revised Salary","Change","Remarks","Date","Initiated By"].map(h=>(
                      <th key={h} className="px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appraisals.map(a=>(
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium">{a.appraisalYear}</td>
                      <td className="px-4 py-3">₹{a.previousSalary?.toLocaleString()}</td>
                      <td className="px-4 py-3 font-medium text-green-700">₹{a.revisedSalary?.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        {a.previousSalary && a.revisedSalary && (
                          <span className={a.revisedSalary >= a.previousSalary ? "text-green-600" : "text-red-600"}>
                            {a.revisedSalary >= a.previousSalary ? "+" : ""}
                            {(((a.revisedSalary - a.previousSalary)/a.previousSalary)*100).toFixed(1)}%
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{a.remarks || "—"}</td>
                      <td className="px-4 py-3 text-slate-500">{a.appraisalDate || "—"}</td>
                      <td className="px-4 py-3 text-slate-500">#{a.initiatedByHrUserId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
