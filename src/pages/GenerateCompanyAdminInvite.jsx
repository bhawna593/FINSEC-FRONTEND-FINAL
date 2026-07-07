import React, { useState, useEffect } from 'react';
import axios from 'axios';

const GenerateCompanyAdminInvite = () => {
  const [companies, setCompanies] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [formData, setFormData] = useState({
    companyId: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [invitationsLoading, setInvitationsLoading] = useState(true);
  const [resendingId, setResendingId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [invitation, setInvitation] = useState(null);

  useEffect(() => {
    fetchCompanies();
    fetchInvitations();
  }, []);

  const fetchCompanies = async () => {
    try {
      setCompaniesLoading(true);
      const token = localStorage.getItem('token');

      const response = await axios.get(
        'http://localhost:8080/finsecure/hr/companies',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCompanies(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load companies. Please ensure you are logged in as HR.');
    } finally {
      setCompaniesLoading(false);
    }
  };

  const fetchInvitations = async () => {
    try {
      setInvitationsLoading(true);
      const token = localStorage.getItem('token');

      const response = await axios.get(
        'http://localhost:8080/finsecure/hr/company-admin/my-invitations',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setInvitations(response.data || []);
    } catch (err) {
      setError((prev) => prev || 'Failed to load invitation history.');
    } finally {
      setInvitationsLoading(false);
    }
  };

  const handleResend = async (invitationId) => {
    try {
      setResendingId(invitationId);
      setError(null);
      setSuccess(null);
      const token = localStorage.getItem('token');

      const response = await axios.post(
        `http://localhost:8080/finsecure/hr/company-admin/invitations/${invitationId}/resend`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data?.success) {
        setSuccess(response.data.message);
        fetchInvitations();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend invitation.');
    } finally {
      setResendingId(null);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.companyId || !formData.email) {
      setError('Please select a company and enter an email');
      return;
    }

    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const token = localStorage.getItem('token');

      const response = await axios.post(
        'http://localhost:8080/finsecure/hr/company-admin/invite',
        {
          companyId: parseInt(formData.companyId),
          email: formData.email
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setInvitation(response.data);
        setSuccess(response.data.message);
        // Reset form
        setFormData({
          companyId: '',
          email: ''
        });
        fetchInvitations();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Failed to generate invitation. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleString();
  };

  const getStatusStyle = (status) => {
    if (status === 'USED') {
      return { backgroundColor: '#e8f5e9', color: '#2e7d32' };
    }
    if (status === 'EXPIRED') {
      return { backgroundColor: '#ffebee', color: '#c62828' };
    }
    return { backgroundColor: '#fff3e0', color: '#ef6c00' };
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ color: '#1976d2', marginBottom: '30px' }}>
        Generate Company Admin Invitation
      </h1>

      <div style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <h2 style={{ color: '#333', marginBottom: '20px', fontSize: '18px' }}>
          Create New Invitation
        </h2>

        {error && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#d32f2f',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '20px',
            borderLeft: '4px solid #d32f2f'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: '#e8f5e9',
            color: '#2e7d32',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '20px',
            borderLeft: '4px solid #4caf50'
          }}>
            {success}
          </div>
        )}

        {companiesLoading ? (
          <p>Loading companies...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                Select Company *
              </label>
              <select
                name="companyId"
                value={formData.companyId}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                <option value="">-- Select a company --</option>
                {companies && companies.length > 0 ? (
                  companies.map(company => (
                    <option key={company.id} value={company.id}>
                      {company.name} ({company.code})
                    </option>
                  ))
                ) : (
                  <option disabled>No companies available</option>
                )}
              </select>
              <small style={{ color: '#999', marginTop: '5px', display: 'block' }}>
                The company for which this person will be the admin
              </small>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter company admin email"
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
              <small style={{ color: '#999', marginTop: '5px', display: 'block' }}>
                An invitation link will be sent to this email address
              </small>
            </div>

            <button
              type="submit"
              disabled={loading || !formData.companyId || !formData.email}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: (loading || !formData.companyId || !formData.email) ? '#ccc' : '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: (loading || !formData.companyId || !formData.email) ? 'not-allowed' : 'pointer'
              }}
              onMouseOver={(e) => {
                if (!(loading || !formData.companyId || !formData.email)) {
                  e.target.style.backgroundColor = '#1565c0';
                }
              }}
              onMouseOut={(e) => {
                if (!(loading || !formData.companyId || !formData.email)) {
                  e.target.style.backgroundColor = '#1976d2';
                }
              }}
            >
              {loading ? 'Generating Invitation...' : 'Generate & Send Invitation'}
            </button>
          </form>
        )}
      </div>

      {invitation && (
        <div style={{
          border: '1px solid #e3f2fd',
          borderRadius: '8px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          backgroundColor: '#f5f9ff'
        }}>
          <h3 style={{ color: '#1976d2', marginBottom: '15px' }}>Invitation Details</h3>
          
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Recipient Email:</label>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>{invitation.email}</p>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Company:</label>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>{invitation.companyId}</p>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Expires At:</label>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>
              {new Date(invitation.expiresAt).toLocaleString()}
            </p>
          </div>

          <div style={{
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '10px',
            marginTop: '15px',
            wordBreak: 'break-all'
          }}>
            <label style={{ fontWeight: 'bold', color: '#666', display: 'block', marginBottom: '8px' }}>
              Invitation Token (for reference):
            </label>
            <code style={{ fontSize: '12px', color: '#333' }}>
              {invitation.invitationToken}
            </code>
          </div>

          <p style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: '#fff3cd',
            border: '1px solid #ffc107',
            borderRadius: '4px',
            color: '#856404'
          }}>
            The invitation email has been sent to the recipient. They have 7 days to accept and complete their registration.
          </p>
        </div>
      )}

      {/* Information Card */}
      <div style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '20px',
        marginTop: '20px',
        backgroundColor: '#f5f5f5'
      }}>
        <h3 style={{ color: '#333', marginBottom: '15px' }}>How It Works</h3>
        <ol style={{ lineHeight: '1.8', paddingLeft: '20px' }}>
          <li>Select the company for which you want to create an admin</li>
          <li>Enter the email address of the person who will be the company admin</li>
          <li>An invitation email will be sent to that address</li>
          <li>The recipient will click the link in the email to set their password</li>
          <li>They can then log in as Company Admin and view company details</li>
        </ol>
      </div>

      <div style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '20px',
        marginTop: '20px',
        backgroundColor: '#ffffff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
      }}>
        <h3 style={{ color: '#1976d2', marginBottom: '15px' }}>Sent Invitations</h3>
        <p style={{ color: '#666', marginTop: 0, marginBottom: '15px' }}>
          Latest invitation requests sent from this account are shown below without the token.
        </p>

        {invitationsLoading ? (
          <p>Loading invitation history...</p>
        ) : invitations.length === 0 ? (
          <p style={{ color: '#777' }}>No invitations have been sent yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f9ff', textAlign: 'left' }}>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Company</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Email</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Status</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Created</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Expires</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Accepted</th>
                      <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((item) => (
                  <tr key={item.invitationId}>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{item.companyName || item.companyId}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{item.email}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 8px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        ...getStatusStyle(item.status)
                      }}>
                        {item.status || 'PENDING'}
                      </span>
                    </td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{formatDateTime(item.createdAt)}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{formatDateTime(item.expiresAt)}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{formatDateTime(item.acceptedAt)}</td>
                    <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>
                      {item.status === 'EXPIRED' ? (
                        <button
                          type="button"
                          onClick={() => handleResend(item.invitationId)}
                          disabled={resendingId === item.invitationId}
                          style={{
                            padding: '8px 12px',
                            backgroundColor: resendingId === item.invitationId ? '#ccc' : '#1976d2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: resendingId === item.invitationId ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {resendingId === item.invitationId ? 'Resending...' : 'Resend'}
                        </button>
                      ) : (
                        <span style={{ color: '#888', fontSize: '13px' }}>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenerateCompanyAdminInvite;
