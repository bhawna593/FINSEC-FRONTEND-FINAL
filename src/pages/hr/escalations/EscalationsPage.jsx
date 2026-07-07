import React, { useState, useEffect } from "react";
import { escalationAPI, employeeAPI } from "../../../data/hrAPI";

const STATUS_COLOR = {
  OPEN:        "bg-red-100 text-red-800",
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  RESOLVED:    "bg-green-100 text-green-800",
};

export default function EscalationsPage() {
  const [escalations, setEscalations] = useState([]);
  const [employees,   setEmployees]   = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [page,        setPage]        = useState(0);
  const [totalPages,  setTotalPages]  = useState(1);
  const [showForm,    setShowForm]    = useState(false);
  // Backend fields: targetEmployeeUserId, comment (min 10 chars)
  const [form, setForm] = useState({ targetEmployeeUserId: "", comment: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadAll(); }, [page]);

  async function loadAll() {
    try {
      setLoading(true); setError("");
      const [escData, empData] = await Promise.all([
        escalationAPI.getAll(page, 10),
        employeeAPI.getAll(0, 100),
      ]);
      setEscalations(escData.content || []);
      setTotalPages(escData.totalPages || 1);
      setEmployees(empData.content || empData);
    } catch(e) { setError(e.message); }
    finally    { setLoading(false); }
  }

  async function handleRaise(e) {
    e.preventDefault();
    if (form.comment.length < 10) {
      setError("Comment must be at least 10 characters"); return;
    }
    try {
      setSubmitting(true); setError("");
      await escalationAPI.raise({
        targetEmployeeUserId: Number(form.targetEmployeeUserId),
        comment: form.comment,
      });
      setShowForm(false);
      setForm({ targetEmployeeUserId:"", comment:"" });
      setPage(0); await loadAll();
    } catch(e) { setError(e.message); }
    finally    { setSubmitting(false); }
  }

  async function handleStatus(id, status) {
    try {
      setError("");
      await escalationAPI.updateStatus(id, status);
      await loadAll();
    } catch(e) { setError(e.message); }
  }

  const empName = id => {
    const e = employees.find(x => x.userId === id);
    return e ? `${e.firstName} ${e.lastName}` : `#${id}`;
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Escalations</h1>
        <button onClick={() => { setShowForm(!showForm); setError(""); }}
          className="rounded border border-slate-900 bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">
          {showForm ? "Cancel" : "Raise Escalation"}
        </button>
      </div>

      {error && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {showForm && (
        <div className="rounded border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Raise New Escalation</h2>
          <form onSubmit={handleRaise} className="space-y-4">
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Target Employee</span>
              <select value={form.targetEmployeeUserId}
                onChange={e=>setForm({...form,targetEmployeeUserId:e.target.value})}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm" required>
                <option value="">Select employee to escalate against</option>
                {employees.map(e=>(
                  <option key={e.userId} value={e.userId}>
                    {e.firstName} {e.lastName} #{e.userId}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-medium text-slate-700">
              <span>Comment <span className="text-slate-400 font-normal">(min 10 characters)</span></span>
              <textarea value={form.comment}
                onChange={e=>setForm({...form,comment:e.target.value})}
                rows={4} required
                placeholder="Describe the escalation reason in detail…"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm resize-none"/>
              <span className={`text-xs ${form.comment.length < 10 ? "text-red-500" : "text-green-600"}`}>
                {form.comment.length}/10 min characters
              </span>
            </label>
            <button type="submit" disabled={submitting || form.comment.length < 10}
              className="rounded bg-slate-900 px-5 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-50">
              {submitting ? "Raising…" : "Raise Escalation"}
            </button>
          </form>
        </div>
      )}

      <div className="rounded border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3">
          <h2 className="font-semibold text-slate-900">All Escalations</h2>
        </div>
        {escalations.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">No escalations found</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {escalations.map(esc => (
              <div key={esc.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[esc.status] || "bg-gray-100 text-gray-700"}`}>
                        {esc.status}
                      </span>
                      <span className="text-xs text-slate-500">#{esc.id}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      Against: {esc.targetEmployeeName || empName(esc.targetEmployeeUserId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Raised by: {esc.raisedByName || empName(esc.raisedByUserId)}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">{esc.comment}</p>
                    <p className="text-xs text-slate-400">
                      {esc.raisedAt && new Date(esc.raisedAt).toLocaleString()}
                      {esc.resolvedAt && ` · Resolved: ${new Date(esc.resolvedAt).toLocaleString()}`}
                    </p>
                  </div>
                  {esc.status !== "RESOLVED" && (
                    <div className="flex flex-col gap-1">
                      {esc.status === "OPEN" && (
                        <button onClick={()=>handleStatus(esc.id,"IN_PROGRESS")}
                          className="rounded border border-amber-500 px-3 py-1 text-xs text-amber-700 hover:bg-amber-50">
                          Mark In Progress
                        </button>
                      )}
                      <button onClick={()=>handleStatus(esc.id,"RESOLVED")}
                        className="rounded border border-green-600 px-3 py-1 text-xs text-green-700 hover:bg-green-50">
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3">
            <button disabled={page===0} onClick={()=>setPage(p=>p-1)}
              className="rounded border border-slate-300 px-3 py-1 text-sm disabled:opacity-40">← Prev</button>
            <span className="text-sm text-slate-500">Page {page+1} of {totalPages}</span>
            <button disabled={page>=totalPages-1} onClick={()=>setPage(p=>p+1)}
              className="rounded border border-slate-300 px-3 py-1 text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
