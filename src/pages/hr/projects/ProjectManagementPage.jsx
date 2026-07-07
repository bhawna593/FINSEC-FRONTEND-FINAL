import React, { useState, useEffect, useRef } from 'react';
import { projectAPI, companyAPI, departmentAPI } from '../../../data/hrAPI';
import Button from '../../../components/yatin/Button';

function ProjectManagementPage() {
  const [projects, setProjects] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    companyId: '',
    departmentId: '',
    startDate: '',
    endDate: '',
    status: 'ACTIVE',
  });
  const formRef = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [projectsData, companiesData, departmentsData] = await Promise.all([
        projectAPI.getAll(),
        companyAPI.getAll(),
        departmentAPI.getAll(),
      ]);
      setProjects(projectsData);
      setCompanies(companiesData);
      setDepartments(departmentsData);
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
      if (editingProject) {
        await projectAPI.update(editingProject.id, formData);
      } else {
        await projectAPI.create(formData);
      }
      setShowForm(false);
      setEditingProject(null);
      setFormData({
        name: '',
        companyId: '',
        departmentId: '',
        startDate: '',
        endDate: '',
        status: 'ACTIVE',
      });
      loadData();
    } catch (error) {
      console.error('Failed to save project:', error);
      alert('Failed to save project');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      companyId: project.companyId,
      departmentId: project.departmentId,
      startDate: project.startDate ? project.startDate.split('T')[0] : '',
      endDate: project.endDate ? project.endDate.split('T')[0] : '',
      status: project.status || 'ACTIVE',
    });
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingProject(null);
    setFormData({
      name: '',
      companyId: '',
      departmentId: '',
      startDate: '',
      endDate: '',
      status: 'ACTIVE',
    });
  };

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    return company ? company.name : 'Unknown Company';
  };

  const getDepartmentName = (departmentId) => {
    const department = departments.find(d => d.id === departmentId);
    return department ? department.name : 'Unknown Department';
  };

  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredDepartments = departments.filter(dept => dept.companyId === formData.companyId);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-slate-600">Loading projects...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Project Management</h1>
        <Button
          label={showForm ? 'Cancel' : 'Add Project'}
          onClick={() => showForm ? resetForm() : setShowForm(true)}
        />
      </div>

      {showForm && (
        <div ref={formRef} className="rounded-md border border-slate-300 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingProject ? 'Edit Project' : 'Add New Project'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Project Name</span>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  required
                />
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
                  <option value="COMPLETED">Completed</option>
                </select>
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Company</span>
                <select
                  value={formData.companyId}
                  onChange={(e) => setFormData({ ...formData, companyId: e.target.value, departmentId: '' })}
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
                <span>Department</span>
                <select
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  required
                  disabled={!formData.companyId}
                >
                  <option value="">Select Department</option>
                  {filteredDepartments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Start Date</span>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                />
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>End Date</span>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                />
              </label>
            </div>
            <div className="flex gap-3">
              <Button label={editingProject ? 'Update' : 'Create'} onClick={handleSubmit} />
              <Button label="Cancel" onClick={resetForm} />
            </div>
          </form>
        </div>
      )}

      <div className="rounded-md border border-slate-300 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Projects ({filteredProjects.length})</h2>
            <input
              type="text"
              placeholder="Search by project name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <div className="text-4xl mb-4">📋</div>
            <p>No projects found</p>
            <p className="text-sm mt-2">Create your first project to get started</p>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <div key={project.id} className="rounded-lg border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-2">{project.name}</h3>
                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                          project.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                          project.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                      <Button
                        label="Edit"
                        onClick={() => handleEdit(project)}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-slate-600">
                        <div className="w-4 h-4 mr-2 text-slate-400">🏢</div>
                        <span className="font-medium">Company:</span>
                        <span className="ml-1">{getCompanyName(project.companyId)}</span>
                      </div>

                      <div className="flex items-center text-sm text-slate-600">
                        <div className="w-4 h-4 mr-2 text-slate-400">📁</div>
                        <span className="font-medium">Department:</span>
                        <span className="ml-1">{getDepartmentName(project.departmentId)}</span>
                      </div>

                      {(project.startDate || project.endDate) && (
                        <div className="flex items-start text-sm text-slate-600">
                          <div className="w-4 h-4 mr-2 text-slate-400 mt-0.5">📅</div>
                          <div className="flex-1">
                            <span className="font-medium">Timeline:</span>
                            <div className="mt-1 space-y-1">
                              {project.startDate && (
                                <div className="text-xs">Start: {new Date(project.startDate).toLocaleDateString()}</div>
                              )}
                              {project.endDate && (
                                <div className="text-xs">End: {new Date(project.endDate).toLocaleDateString()}</div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectManagementPage;