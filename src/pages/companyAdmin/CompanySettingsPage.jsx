import React, { useEffect, useMemo, useState } from 'react';
import { companyAdminAPI } from '../../data/companyAdminAPI';

function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active === t
            ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function SectionShell({ title, subtitle, children, action }) {
  return (
    <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function CardGrid({ children }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500">
      <div className="text-base font-medium text-slate-700">{title}</div>
      <p className="mt-2 text-sm">{description}</p>
    </div>
  );
}

function formatDepartmentLabel(dept) {
  if (!dept) return 'Unassigned';
  if (typeof dept === 'string') return dept;
  return dept.name || dept.Name || dept.departmentName || 'Unassigned';
}

function formatDate(value) {
  if (!value) return '-';
  return value.length >= 10 ? value.slice(0, 10) : value;
}

function getDesignationId(item) {
  return item.desigId || item.id;
}

function DepartmentsManager() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: '', code: '', status: 'ACTIVE' });

  async function load() {
    const data = await companyAdminAPI.getDepartments();
    setItems(data || []);
  }

  useEffect(() => { load(); }, []);

  function startEdit(item) {
    setEditingId(item.id);
    setDraft({ name: item.name || '', code: item.code || '', status: item.status || 'ACTIVE' });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({ name: '', code: '', status: 'ACTIVE' });
  }

  async function add() {
    await companyAdminAPI.createDepartment({ name, code });
    setName('');
    setCode('');
    load();
  }

  async function save(id) {
    await companyAdminAPI.updateDepartment(id, draft);
    cancelEdit();
    load();
  }

  return (
    <SectionShell
      title="Departments"
      subtitle="Create, review, and update the departments that belong to the current company."
      action={(
        <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Department name" className="min-w-44 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="min-w-32 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <button onClick={add} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Add</button>
        </div>
      )}
    >
      {items.length === 0 ? (
        <EmptyState title="No departments yet" description="Add a department using the form above. It will appear here as a card." />
      ) : (
        <CardGrid>
          {items.map((d) => (
            <article key={d.id} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm">
              {editingId === d.id ? (
                <div className="space-y-3">
                  <input value={draft.name} onChange={(e) => setDraft((s) => ({ ...s, name: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Department name" />
                  <input value={draft.code} onChange={(e) => setDraft((s) => ({ ...s, code: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Code" />
                  <select value={draft.status} onChange={(e) => setDraft((s) => ({ ...s, status: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                  <div className="flex gap-2">
                    <button onClick={() => save(d.id)} className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white">Save</button>
                    <button onClick={cancelEdit} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{d.name}</h3>
                      <p className="text-sm text-slate-500">{d.code || 'No code'}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${d.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'}`}>{d.status || 'ACTIVE'}</span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-white/80 p-3">
                      <dt className="text-slate-400">Company</dt>
                      <dd className="mt-1 font-medium text-slate-800">{d.companyName || 'Current company'}</dd>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3">
                      <dt className="text-slate-400">Department ID</dt>
                      <dd className="mt-1 font-medium text-slate-800">{d.id}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => startEdit(d)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-white">Edit</button>
                    <button onClick={async () => { await companyAdminAPI.deleteDepartment(d.id); load(); }} className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50">Delete</button>
                  </div>
                </>
              )}
            </article>
          ))}
        </CardGrid>
      )}
    </SectionShell>
  );
}

function ProjectsManager() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [depts, setDepts] = useState([]);
  const [deptId, setDeptId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: '', status: 'ACTIVE', departmentId: '', startDate: '', endDate: '' });

  async function load() {
    const [projects, departments] = await Promise.all([
      companyAdminAPI.getProjects(),
      companyAdminAPI.getDepartments(),
    ]);
    setItems(projects || []);
    setDepts(departments || []);
  }

  useEffect(() => { load(); }, []);

  function startEdit(item) {
    setEditingId(item.id);
    setDraft({
      name: item.name || '',
      status: item.status || 'ACTIVE',
      departmentId: item.departmentId || item.department?.id || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({ name: '', status: 'ACTIVE', departmentId: '', startDate: '', endDate: '' });
  }

  async function add() {
    await companyAdminAPI.createProject({
      name,
      departmentId: deptId || null,
      status,
      startDate: startDate || null,
      endDate: endDate || null,
    });
    setName('');
    setDeptId('');
    setStartDate('');
    setEndDate('');
    setStatus('ACTIVE');
    load();
  }

  async function save(id) {
    await companyAdminAPI.updateProject(id, {
      ...draft,
      departmentId: draft.departmentId || null,
      startDate: draft.startDate || null,
      endDate: draft.endDate || null,
    });
    cancelEdit();
    load();
  }

  return (
    <SectionShell
      title="Projects"
      subtitle="Manage projects and assign each project to a department in the current company."
      action={(
        <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" className="min-w-44 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <select value={deptId} onChange={(e) => setDeptId(e.target.value)} className="min-w-44 rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="">-- Department (optional) --</option>
            {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="min-w-40 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="min-w-40 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="min-w-40 rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="ON_HOLD">ON_HOLD</option>
          </select>
          <button onClick={add} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Add</button>
        </div>
      )}
    >
      {items.length === 0 ? (
        <EmptyState title="No projects yet" description="Add a project using the form above. Projects can be assigned to a department." />
      ) : (
        <CardGrid>
          {items.map((p) => (
            <article key={p.id} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm">
              {editingId === p.id ? (
                <div className="space-y-3">
                  <input value={draft.name} onChange={(e) => setDraft((s) => ({ ...s, name: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Project name" />
                  <select value={draft.departmentId} onChange={(e) => setDraft((s) => ({ ...s, departmentId: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <option value="">-- Department (optional) --</option>
                    {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <select value={draft.status} onChange={(e) => setDraft((s) => ({ ...s, status: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                  </select>
                  <input type="date" value={draft.startDate} onChange={(e) => setDraft((s) => ({ ...s, startDate: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  <input type="date" value={draft.endDate} onChange={(e) => setDraft((s) => ({ ...s, endDate: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  <div className="flex gap-2">
                    <button onClick={() => save(p.id)} className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white">Save</button>
                    <button onClick={cancelEdit} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{p.name}</h3>
                      <p className="text-sm text-slate-500">{formatDepartmentLabel(p.departmentName || p.department)}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'}`}>{p.status || 'ACTIVE'}</span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-white/80 p-3">
                      <dt className="text-slate-400">Department</dt>
                      <dd className="mt-1 font-medium text-slate-800">{formatDepartmentLabel(p.departmentName || p.department)}</dd>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3">
                      <dt className="text-slate-400">Start Date</dt>
                      <dd className="mt-1 font-medium text-slate-800">{formatDate(p.startDate)}</dd>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3">
                      <dt className="text-slate-400">End Date</dt>
                      <dd className="mt-1 font-medium text-slate-800">{formatDate(p.endDate)}</dd>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3">
                      <dt className="text-slate-400">Project ID</dt>
                      <dd className="mt-1 font-medium text-slate-800">{p.id}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => startEdit(p)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-white">Edit</button>
                    <button onClick={async () => { await companyAdminAPI.deleteProject(p.id); load(); }} className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50">Delete</button>
                  </div>
                </>
              )}
            </article>
          ))}
        </CardGrid>
      )}
    </SectionShell>
  );
}

function DesignationsManager() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [deptId, setDeptId] = useState('');
  const [depts, setDepts] = useState([]);
  const [level, setLevel] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ designationName: '', level: 1, departmentId: '' });

  async function load() {
    const [designations, departments] = await Promise.all([
      companyAdminAPI.getDesignations(),
      companyAdminAPI.getDepartments(),
    ]);
    setItems(designations || []);
    setDepts(departments || []);
  }

  useEffect(() => { load(); }, []);

  function startEdit(item) {
    setEditingId(getDesignationId(item));
    setDraft({
      designationName: item.designationName || item.DesignationName || '',
      level: item.level || 1,
      departmentId: item.departmentId || item.department?.id || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({ designationName: '', level: 1, departmentId: '' });
  }

  async function add() {
    await companyAdminAPI.createDesignation({ designationName: name, level: level, departmentId: deptId || null });
    setName('');
    setDeptId('');
    setLevel(1);
    load();
  }

  async function save(id) {
    await companyAdminAPI.updateDesignation(id, {
      ...draft,
      departmentId: draft.departmentId || null,
    });
    cancelEdit();
    load();
  }

  return (
    <SectionShell
      title="Designations"
      subtitle="Manage the titles that belong to a department within the current company."
      action={(
        <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Designation name" className="min-w-48 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">Level</label>
            <input type="number" min="1" value={level} onChange={(e) => setLevel(Number(e.target.value))} className="min-w-20 rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Hierarchical level" aria-label="Hierarchical level" title="Hierarchical level (1 = top)" />
          </div>
          <select value={deptId} onChange={(e) => setDeptId(e.target.value)} className="min-w-44 rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="">-- Department --</option>
            {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <button onClick={add} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Add</button>
        </div>
      )}
    >
      {items.length === 0 ? (
        <EmptyState title="No designations yet" description="Add the first designation using the form above." />
      ) : (
        <CardGrid>
          {items.map((s) => {
            const id = getDesignationId(s);
            return (
              <article key={id} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm">
                {editingId === id ? (
                  <div className="space-y-3">
                    <input value={draft.designationName} onChange={(e) => setDraft((d) => ({ ...d, designationName: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Designation name" />
                    <div>
                      <label className="text-sm text-slate-500 mb-1 block">Level</label>
                      <input type="number" min="1" value={draft.level} onChange={(e) => setDraft((d) => ({ ...d, level: Number(e.target.value) }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Level" />
                    </div>
                    <select value={draft.departmentId} onChange={(e) => setDraft((d) => ({ ...d, departmentId: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                      <option value="">-- Department --</option>
                      {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <div className="flex gap-2">
                      <button onClick={() => save(id)} className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white">Save</button>
                      <button onClick={cancelEdit} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{s.designationName || s.DesignationName}</h3>
                        <p className="text-sm text-slate-500">{formatDepartmentLabel(s.departmentName || s.department)}</p>
                      </div>
                      <span className="rounded-full bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">Level {s.level ?? 1}</span>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-white/80 p-3">
                        <dt className="text-slate-400">Department</dt>
                        <dd className="mt-1 font-medium text-slate-800">{formatDepartmentLabel(s.departmentName || s.department)}</dd>
                      </div>
                      <div className="rounded-xl bg-white/80 p-3">
                        <dt className="text-slate-400">Designation ID</dt>
                        <dd className="mt-1 font-medium text-slate-800">{id}</dd>
                      </div>
                    </dl>
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => startEdit(s)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-white">Edit</button>
                      <button onClick={async () => { await companyAdminAPI.deleteDesignation(id); load(); }} className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50">Delete</button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </CardGrid>
      )}
    </SectionShell>
  );
}

export default function CompanySettingsPage(){
  const tabs = ['Departments','Projects','Designations'];
  const [active,setActive]=useState(tabs[0]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-100">Company admin console</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Company Settings</h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-300 sm:text-base">
          Review the current company structure in card panels, edit items inline, and keep departments, projects, and designations organized from one place.
        </p>
      </div>

      <Tabs tabs={tabs} active={active} onChange={setActive} />

      <div className="mt-2">
        {active === 'Departments' && <DepartmentsManager />}
        {active === 'Projects' && <ProjectsManager />}
        {active === 'Designations' && <DesignationsManager />}
      </div>
    </div>
  );
}
