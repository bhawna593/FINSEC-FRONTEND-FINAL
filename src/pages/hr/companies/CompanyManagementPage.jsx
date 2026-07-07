import React, { useState, useEffect, useRef } from 'react';
import { companyAPI } from '../../../data/hrAPI';
import Button from '../../../components/yatin/Button';

function CompanyManagementPage() {
  const [companies, setCompanies] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invitationsLoading, setInvitationsLoading] = useState(true);
  const [invitationError, setInvitationError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [invitationResult, setInvitationResult] = useState(null);
  const [resendingId, setResendingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    restrictsInvestment: false,
    status: 'ACTIVE',
    adminEmail: ''
  });
  const formRef = useRef(null);

  useEffect(() => {
    loadCompanies();
    loadInvitations();
  }, []);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const data = await companyAPI.getAll();
      setCompanies(data);
    } catch (error) {
      console.error('Failed to load companies:', error);

      const errorMsg = error.response?.data?.message ||"Something went wrong";

      alert(error.message);

      
    } finally {
      setLoading(false);
    }
  };

  const loadInvitations = async () => {
    try {
      setInvitationsLoading(true);
      setInvitationError('');

      let data = await companyAPI.getMyInvitations();
      if (!Array.isArray(data) || data.length === 0) {
        data = await companyAPI.getAllInvitations();
      }

      setInvitations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load invitations:', error);
      setInvitations([]);
      setInvitationError(error.message || 'Failed to load invitations.');
    } finally {
      setInvitationsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCompany) {
        await companyAPI.update(editingCompany.id, formData);
      } else {
        const resp = await companyAPI.createWithAdmin(formData);
        if (resp && resp.invitationToken) {
          setInvitationResult(resp);
        }
      }
      setShowForm(false);
      setEditingCompany(null);
      setFormData({ name: '', code: '', restrictsInvestment: false, status: 'ACTIVE', adminEmail: '' });
      loadCompanies();
      loadInvitations();
    } catch (error) {
      console.error('Failed to save company:', error);

     

      alert(error.message);


    }
  };

  const handleResend = async (invitationId) => {
    try {
      setResendingId(invitationId);
      await companyAPI.resendInvitation(invitationId);
      await loadInvitations();
    } catch (error) {
      console.error('Failed to resend invitation:', error);
      alert(error.message);
    } finally {
      setResendingId(null);
    }
  };

  const formatDateTime = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleString();
  };

  const getStatusClass = (status) => {
    if (status === 'USED') return 'bg-green-100 text-green-800';
    if (status === 'EXPIRED') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name,
      code: company.code,
      restrictsInvestment: company.restrictsInvestment || false,
      status: company.status || 'ACTIVE',
      adminEmail: '' // Admin email is not editable here, so we leave it blank
    });
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingCompany(null);
    setFormData({ name: '', code: '', restrictsInvestment: false, status: 'ACTIVE' });
  };

  const filteredCompanies = companies.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-slate-600">Loading companies...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Company Management</h1>
        <Button
          label={showForm ? 'Cancel' : 'Add Company'}
          onClick={() => showForm ? resetForm() : setShowForm(true)}
        />
      </div>

      {showForm && (
        <div ref={formRef} className="rounded-md border border-slate-300 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {editingCompany ? 'Edit Company' : 'Add New Company'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Company Name *</span>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  required
                />
              </label>
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Company Code *</span>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  placeholder="e.g. ICICI-001"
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
                </select>
              </label>
              <label className="flex items-center space-x-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={formData.restrictsInvestment}
                  onChange={(e) => setFormData({ ...formData, restrictsInvestment: e.target.checked })}
                  className="rounded border border-slate-300"
                />
                <span>Restricts Investment</span>
              </label>
              {/* Admin Details */}
              <label className="block space-y-2 text-sm font-medium text-slate-700">
                <span>Company Admin Email *</span>
                <input
                  type="email"
                  value={formData.adminEmail}
                  onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 outline-none"
                  placeholder="admin@company.com"
                />
              </label>
              {/* Future fields for admin first/last name can be added here if needed */}
            </div>
            <div className="flex gap-3">
              <Button label={editingCompany ? 'Update' : 'Create'} onClick={handleSubmit} />
              <Button label="Cancel" onClick={resetForm} />
            </div>
          </form>
        </div>
      )}

      {invitationResult && (
        <div className="rounded-md border border-green-300 bg-green-50 p-6">
          <h3 className="text-lg font-semibold text-green-800">Invitation Sent</h3>
          <p className="text-sm text-green-700">An invitation has been sent to {invitationResult.adminEmail}</p>
          <div className="mt-3 text-sm text-slate-700">
            <p>Company: {invitationResult.companyName} (ID: {invitationResult.companyId})</p>
           
          </div>
        </div>
      )}

      <div className="rounded-md border border-slate-300 bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Sent Invitations</h2>
            <p className="text-sm text-slate-500">Invitations created by your account, including their current status.</p>
          </div>
          <button
            type="button"
            onClick={loadInvitations}
            className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {invitationsLoading ? (
          <div className="py-6 text-sm text-slate-500">Loading invitations...</div>
        ) : invitationError ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {invitationError}
          </div>
        ) : invitations.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
            No invitations found for your account yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-3 py-3">Company</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Created</th>
                  <th className="px-3 py-3">Expires</th>
                  <th className="px-3 py-3">Accepted</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((item) => (
                  <tr key={item.invitationId} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-3 py-3 font-medium text-slate-900">{item.companyName || item.companyId}</td>
                    <td className="px-3 py-3 text-slate-700">{item.email}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(item.status)}`}>
                        {item.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{formatDateTime(item.createdAt)}</td>
                    <td className="px-3 py-3 text-slate-700">{formatDateTime(item.expiresAt)}</td>
                    <td className="px-3 py-3 text-slate-700">{formatDateTime(item.acceptedAt)}</td>
                    <td className="px-3 py-3">
                      {item.status === 'EXPIRED' ? (
                        <button
                          type="button"
                          onClick={() => handleResend(item.invitationId)}
                          disabled={resendingId === item.invitationId}
                          className="rounded border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {resendingId === item.invitationId ? 'Resending...' : 'Resend'}
                        </button>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-md border border-slate-300 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Companies ({filteredCompanies.length})</h2>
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
          {filteredCompanies.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No companies found</div>
          ) : (
            filteredCompanies.map((company) => (
              <div key={company.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-slate-900">{company.name}</h3>
                    <p className="text-sm text-slate-600">Code: {company.code}</p>
                    <div className="flex gap-4 text-sm text-slate-500">
                      <span className={`rounded px-2 py-1 ${company.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {company.status}
                      </span>
                      {company.restrictsInvestment && (
                        <span className="rounded bg-yellow-100 px-2 py-1 text-yellow-800">
                          Restricts Investment
                        </span>
                      )}
                    </div>
                  </div>
                  <Button label="Edit" onClick={() => handleEdit(company)} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default CompanyManagementPage;