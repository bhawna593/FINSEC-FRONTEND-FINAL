import React, { useState, useEffect } from 'react';
import { employeeAPI, companyAPI, departmentAPI, designationAPI } from '../../../data/hrAPI';
import Button from '../../../components/yatin/Button';
import './EmployeeRegistrationPage.css';

function EmployeeRegistrationPage() {
  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    employeeCode: '',
    companyId: '',
    departmentId: '',
    designationId: '',
    managerId: '',
    joiningDate: '',
    currentSalary: 0,
    employeeExperience: 'FRESHER',
    certificationStatus: 'NON_CERTIFIED',
    status: 'ACTIVE',
  });

  // Dropdown options
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [eligibleManagers, setEligibleManagers] = useState([]);

  // UI states
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loadingManagers, setLoadingManagers] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Load departments when company changes
  useEffect(() => {
    if (formData.companyId) {
      loadDepartments(formData.companyId);
      setFormData(prev => ({ ...prev, departmentId: '', managerId: '' }));
    }
  }, [formData.companyId]);

  // Load eligible managers when company, department, or designation changes
  useEffect(() => {
    if (formData.companyId && formData.departmentId && formData.designationId) {
      loadEligibleManagers();
    } else {
      setEligibleManagers([]);
    }
  }, [formData.companyId, formData.departmentId, formData.designationId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [companiesData, designationsData] = await Promise.all([
        companyAPI.getAll(),
        designationAPI.getAll(),
      ]);
      setCompanies(companiesData);
      setDesignations(designationsData);
    } catch (error) {
      console.error('Failed to load initial data:', error);
      setErrorMessage('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async (companyId) => {
    try {
      const data = await departmentAPI.getByCompany(companyId);
      setDepartments(data || []);
    } catch (error) {
      console.error('Failed to load departments:', error);
      setErrorMessage('Failed to load departments');
    }
  };

  const loadEligibleManagers = async () => {
    try {
      setLoadingManagers(true);
      const data = await employeeAPI.getEligibleManagers(
        formData.companyId,
        formData.departmentId,
        formData.designationId
      );
      setEligibleManagers(data || []);
      setFormData(prev => ({ ...prev, managerId: '' })); // Reset manager when filters change
    } catch (error) {
      console.error('Failed to load eligible managers:', error);
      setErrorMessage('Failed to load eligible managers');
      setEligibleManagers([]);
    } finally {
      setLoadingManagers(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'currentSalary' ? (value === '' ? '' : parseFloat(value) || 0) : value,
    }));
  };

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setErrorMessage('First name is required');
      return false;
    }
    if (!formData.lastName.trim()) {
      setErrorMessage('Last name is required');
      return false;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMessage('Valid email is required');
      return false;
    }
    if (!formData.employeeCode.trim()) {
      setErrorMessage('Employee code is required');
      return false;
    }
    if (!formData.companyId) {
      setErrorMessage('Company is required');
      return false;
    }
    if (!formData.departmentId) {
      setErrorMessage('Department is required');
      return false;
    }
    if (!formData.designationId) {
      setErrorMessage('Designation is required');
      return false;
    }
    if (!formData.joiningDate) {
      setErrorMessage('Joining date is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');
      setSuccessMessage('');

      // Prepare payload
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        employeeCode: formData.employeeCode.trim(),
        companyId: parseInt(formData.companyId),
        departmentId: parseInt(formData.departmentId),
        designationId: parseInt(formData.designationId),
        managerId: formData.managerId ? parseInt(formData.managerId) : null,
        joiningDate: formData.joiningDate,
        currentSalary: formData.currentSalary === '' ? 0 : formData.currentSalary,
        employeeExperience: formData.employeeExperience,
        certificationStatus: formData.certificationStatus,
        status: formData.status,
      };

      // Call API to create/update employee
      // Note: Backend should have a POST /hr/employees endpoint for registration
      const response = await fetch('/finsecure/hr/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('jwtToken')}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(err.message || `Error: ${response.status}`);
      }

      const result = await response.json();
      setSuccessMessage(`Employee registered successfully! ID: ${result.userId}`);
      
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        employeeCode: '',
        companyId: '',
        departmentId: '',
        designationId: '',
        managerId: '',
        joiningDate: '',
        currentSalary: 0,
        employeeExperience: 'FRESHER',
        certificationStatus: 'NON_CERTIFIED',
        status: 'ACTIVE',
      });
      setEligibleManagers([]);
    } catch (error) {
      console.error('Registration error:', error);
      setErrorMessage(error.message || 'Failed to register employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      employeeCode: '',
      companyId: '',
      departmentId: '',
      designationId: '',
      managerId: '',
      joiningDate: '',
      currentSalary: 0,
      employeeExperience: 'FRESHER',
      certificationStatus: 'NON_CERTIFIED',
      status: 'ACTIVE',
    });
    setErrorMessage('');
    setSuccessMessage('');
    setEligibleManagers([]);
  };

  if (loading) {
    return <div className="registration-container"><p>Loading form data...</p></div>;
  }

  const getDesignationName = (id) => {
    const designation = designations.find(d => d.desigId === parseInt(id));
    return designation ? designation.designationName : 'N/A';
  };

  const getDesignationLevel = (id) => {
    const designation = designations.find(d => d.desigId === parseInt(id));
    return designation ? designation.level : 0;
  };

  return (
    <div className="registration-container">
      <div className="registration-card">
        <h1>Employee Registration</h1>
        
        {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form onSubmit={handleSubmit}>
          {/* Personal Information Section */}
          <fieldset className="form-section">
            <legend>Personal Information</legend>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter first name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last Name *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter last name"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="employeeCode">Employee Code *</label>
                <input
                  type="text"
                  id="employeeCode"
                  name="employeeCode"
                  value={formData.employeeCode}
                  onChange={handleInputChange}
                  placeholder="Enter employee code"
                  required
                />
              </div>
            </div>
          </fieldset>

          {/* Organization Assignment Section */}
          <fieldset className="form-section">
            <legend>Organization Assignment</legend>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="companyId">Company *</label>
                <select
                  id="companyId"
                  name="companyId"
                  value={formData.companyId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">-- Select Company --</option>
                  {companies.map(company => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="departmentId">Department *</label>
                <select
                  id="departmentId"
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleInputChange}
                  required
                  disabled={!formData.companyId}
                >
                  <option value="">-- Select Department --</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Designation & Hierarchy Section */}
          <fieldset className="form-section">
            <legend>Designation & Reporting</legend>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="designationId">Designation *</label>
                <select
                  id="designationId"
                  name="designationId"
                  value={formData.designationId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">-- Select Designation --</option>
                  {designations.map(designation => (
                    <option key={designation.desigId} value={designation.desigId}>
                      {designation.designationName} (Level: {designation.level})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="managerId">Manager / Supervisor</label>
                <select
                  id="managerId"
                  name="managerId"
                  value={formData.managerId}
                  onChange={handleInputChange}
                  disabled={!formData.designationId || loadingManagers}
                >
                  <option value="">-- Select Manager --</option>
                  {loadingManagers ? (
                    <option disabled>Loading managers...</option>
                  ) : eligibleManagers.length === 0 ? (
                    <option disabled>No eligible managers available</option>
                  ) : (
                    eligibleManagers.map(manager => (
                      <option key={manager.userId} value={manager.userId}>
                        {manager.firstName} {manager.lastName} ({manager.employeeCode})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
            {formData.designationId && (
              <div className="designation-info">
                <small>
                  Current Designation: <strong>{getDesignationName(formData.designationId)}</strong> (Level: {getDesignationLevel(formData.designationId)})
                </small>
              </div>
            )}
          </fieldset>

          {/* Employment Details Section */}
          <fieldset className="form-section">
            <legend>Employment Details</legend>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="joiningDate">Joining Date *</label>
                <input
                  type="date"
                  id="joiningDate"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="currentSalary">Current Salary (₹)</label>
                <input
                  type="number"
                  id="currentSalary"
                  name="currentSalary"
                  value={formData.currentSalary}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="employeeExperience">Employee Experience *</label>
                <select
                  id="employeeExperience"
                  name="employeeExperience"
                  value={formData.employeeExperience}
                  onChange={handleInputChange}
                  required
                >
                  <option value="FRESHER">Fresher</option>
                  <option value="EXPERIENCED">Experienced</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="certificationStatus">Certification Status</label>
                <select
                  id="certificationStatus"
                  name="certificationStatus"
                  value={formData.certificationStatus}
                  onChange={handleInputChange}
                >
                  <option value="NON_CERTIFIED">Non-Certified</option>
                  <option value="CERTIFIED">Certified</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status">Status *</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="TERMINATED">Terminated</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Form Actions */}
          <div className="form-actions">
            <Button 
              type="submit" 
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? 'Registering...' : 'Register Employee'}
            </Button>
            <Button 
              type="button" 
              onClick={handleReset}
              disabled={submitting}
              className="btn-secondary"
            >
              Reset
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeRegistrationPage;
