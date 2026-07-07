import React, { useState, useEffect } from 'react';
import { departmentAPI, companyAPI } from '../../../data/hrAPI';
import Button from '../../../components/yatin/Button';

function DepartmentManagementPage() {
  const [departments, setDepartments] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    companyId: '',
    status: 'ACTIVE',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [departmentsData, companiesData] = await Promise.all([
        departmentAPI.getAll(),
        companyAPI.getAll(),
      ]);
      setDepartments(departmentsData);
      setCompanies(companiesData);
    } catch (error) {
      console.error('Failed to load data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDepartment) {
        await departmentAPI.update(editingDepartment.id, formData);
      } else {
        await departmentAPI.create(formData);
      }
      setShowForm(false);
      setEditingDepartment(null);
      setFormData({ name: '', code: '', companyId: '', status: 'ACTIVE' });
      loadData();
    } catch (error) {
      console.error('Failed to save department:', error);
      alert('Failed to save department');
    }
  };

  const handleEdit = (department) => {
    setEditingDepartment(department);
    setFormData({
      name: department.name,
      code: department.code || '',
      companyId: department.companyId,
      status: department.status || 'ACTIVE',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingDepartment(null);
    setFormData({ name: '', code: '', companyId: '', status: 'ACTIVE' });
  };

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    return company ? company.name : 'Unknown Company';
  };

  const filteredDepartments = departments.filter(d =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-slate-600">Loading departments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Department Management</h1>
        <Button
          label={showForm ? 'Cancel' : 'Add Department'}
          onClick={() => showForm ? resetForm() : setShowForm(true)}
        />
      </div>

      {showForm && (
        <div className="rounded-md border border-slate-300 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingDepartment ? 'Edit Department' : 'Add New Department'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Department Name *</span>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  required
                />
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Department Code *</span>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  required
                />
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Company *</span>
                <select
                  value={formData.companyId}
                  onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  required
                >
                  <option value="">Select Company</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Status</span>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </label>
            </div>
            <div className="flex gap-3">
              <Button label={editingDepartment ? 'Update' : 'Create'} onClick={handleSubmit} />
              <Button label="Cancel" onClick={resetForm} />
            </div>
          </form>
        </div>
      )}

      <div className="rounded-md border border-slate-300 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Departments ({filteredDepartments.length})</h2>
            <input
              type="text"
              placeholder="Search by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="divide-y divide-slate-200">
          {filteredDepartments.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No departments found</div>
          ) : (
            filteredDepartments.map((department) => (
              <div key={department.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-slate-900">{department.name}</h3>
                    <p className="text-sm text-slate-600">Code: {department.code}</p>
                    <p className="text-sm text-slate-500">
                      Company: {getCompanyName(department.companyId)}
                    </p>
                    <span className={`inline-block rounded px-2 py-1 text-xs font-medium ${
                      department.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {department.status}
                    </span>
                  </div>
                  <Button label="Edit" onClick={() => handleEdit(department)} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default DepartmentManagementPage;