import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI, companyAPI, departmentAPI, projectAPI } from '../../../data/hrAPI';
import Button from '../../../components/yatin/Button';

function EmployeeDirectoryPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState({
    type: 'all', // all, company, department, project, unassigned
    id: '',
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [showDetails, setShowDetails] = useState(null);

  useEffect(() => {
    loadFilterData();
    loadEmployees();
  }, [currentPage, filter.type, filter.id, searchTerm]); 

  const loadFilterData = async () => {
    try {
      const [companiesData, departmentsData, projectsData] = await Promise.all([
        companyAPI.getAll(),
        departmentAPI.getAll(),
        projectAPI.getAll(),
      ]);
      setCompanies(companiesData);
      setDepartments(departmentsData);
      setProjects(projectsData);
    } catch (error) {
      console.error('Failed to load filter data:', error);
    }
  };

  const loadEmployees = async () => {
    try {
      setLoading(true);
      let data;

      const filterId = filter.id?.toString().trim();
      const pageSize = searchTerm ? 1000 : 10;
      const page = searchTerm ? 0 : currentPage;

      if ((filter.type === 'company' || filter.type === 'department' || filter.type === 'project') && !filterId) {
        data = await employeeAPI.getAll(page, pageSize);
      } else {
        switch (filter.type) {
          case 'company':
            data = await employeeAPI.getByCompany(filterId, page, pageSize);
            break;
          case 'department':
            data = await employeeAPI.getByDepartment(filterId, page, pageSize);
            break;
          case 'project':
            data = await employeeAPI.getByProject(filterId, page, pageSize);
            break;
          case 'unassigned':
            data = await employeeAPI.getUnassigned(page, pageSize);
            break;
          default:
            data = await employeeAPI.getAll(page, pageSize);
        }
      }

      setEmployees(data.content || data);
      setTotalPages(searchTerm ? 1 : (data.totalPages || 1));
    } catch (error) {
      console.error('Failed to load employees:', error);
      alert('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (type, id = '') => {
    if (!id) {
      setFilter({ type: 'all', id: '' });
    } else {
      setFilter({ type, id });
    }
    setCurrentPage(0);
  };

  const handleViewDetails = (employee) => {
    if (showDetails && showDetails.userId === employee.userId) {
      setShowDetails(null);
    } else {
      setShowDetails(employee);
    }
  };

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    return company ? company.name : 'N/A';
  };

  const getDepartmentName = (departmentId) => {
    const department = departments.find(d => d.id === departmentId);
    return department ? department.name : 'N/A';
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : 'N/A';
  };

  const getEmployeeName = employee => {
    if (!employee) return 'Employee';
    const fullName = [employee.firstName, employee.lastName].filter(Boolean).join(' ');
    return fullName || employee.username || `Employee #${employee.userId}`;
  };

  const filteredEmployees = employees.filter(employee => {
    // Search filter
    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      if (!getEmployeeName(employee).toLowerCase().includes(query)) {
        return false;
      }
    }
    
    // For unassigned filter, only show employees without companyId and without projectId
    if (filter.type === 'unassigned') {
      return !employee.companyId && !employee.projectId;
    }
    
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-slate-600">Loading employees...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Employee Directory</h1>
        <button
          onClick={() => navigate('/hr/employees/register')}
          className="rounded border border-slate-900 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          + Register New Employee
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-md border border-slate-300 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Filters</h2>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <input
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(0); }}
              placeholder="Search by name or username"
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-500"
            />
          </div>
          <Button
            label="All Employees"
            onClick={() => handleFilterChange('all')}
          />
          <Button
            label="Unassigned"
            onClick={() => handleFilterChange('unassigned')}
          />
          <select
            value={filter.type === 'company' ? filter.id : ''}
            onChange={(e) => handleFilterChange('company', e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 outline-none"
          >
            <option value="">Filter by Company</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
          <select
            value={filter.type === 'department' ? filter.id : ''}
            onChange={(e) => handleFilterChange('department', e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 outline-none"
          >
            <option value="">Filter by Department</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
          <select
            value={filter.type === 'project' ? filter.id : ''}
            onChange={(e) => handleFilterChange('project', e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 outline-none"
          >
            <option value="">Filter by Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee List */}
      <div className="rounded-md border border-slate-300 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Employees ({employees.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-200">
          {filteredEmployees.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No employees found</div>
          ) : (
            filteredEmployees.map((employee) => (
              <div key={employee.userId} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-medium text-slate-900">
                        {getEmployeeName(employee)}
                      </h3>
                      <span className={`rounded px-2 py-1 text-xs font-medium ${
                        employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                        employee.status === 'INACTIVE' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {employee.status}
                      </span>
                      <span className={`rounded px-2 py-1 text-xs font-medium ${
                        employee.employeeExperience === 'FRESHER' ? 'bg-blue-100 text-blue-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {employee.employeeExperience}
                      </span>
                      <span className={`rounded px-2 py-1 text-xs font-medium ${
                        employee.certificationStatus === 'CERTIFIED' ? 'bg-green-100 text-green-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {employee.certificationStatus}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="text-slate-600">
                        <span className="font-medium">ID:</span> {employee.employeeCode || employee.userId}
                      </div>
                      <div className="text-slate-600">
                        <span className="font-medium">Email:</span> {employee.email}
                      </div>
                      <div className="text-slate-600">
                        <span className="font-medium">Salary:</span> ₹{(employee.currentSalary || 0).toLocaleString()}
                      </div>
                      {employee.joiningDate && (
                        <div className="text-slate-600">
                          <span className="font-medium">Joined:</span> {new Date(employee.joiningDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-4 text-sm text-slate-500 pt-2 border-t border-slate-200">
                      <span>📦 {getCompanyName(employee.companyId)}</span>
                      <span>🏢 {getDepartmentName(employee.departmentId)}</span>
                      {employee.projectId && <span>🎯 {getProjectName(employee.projectId)}</span>}
                    </div>

                    {showDetails && showDetails.userId === employee.userId && (
                      <div className="mt-4 rounded border border-blue-200 bg-blue-50 p-4">
                        <h4 className="font-medium text-slate-900 mb-3">📋 Additional Information</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-slate-700">Email:</span>
                            <p className="text-slate-600">{employee.email || 'Not provided'}</p>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Experience:</span>
                            <p className="text-slate-600">{employee.employeeExperience}</p>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Status:</span>
                            <p className="text-slate-600">{employee.status}</p>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Certification:</span>
                            <p className="text-slate-600">{employee.certificationStatus}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <Button
                      label={showDetails && showDetails.userId === employee.userId ? '✕ Hide' : '👁 Details'}
                      onClick={() => handleViewDetails(employee)}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Page {currentPage + 1} of {totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  label="Previous"
                  onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                  disabled={currentPage === 0}
                />
                <Button
                  label="Next"
                  onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                  disabled={currentPage === totalPages - 1}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployeeDirectoryPage;