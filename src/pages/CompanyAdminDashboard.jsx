import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CompanyAdminDashboard = () => {
  const [companyDetails, setCompanyDetails] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invitesLoading, setInvitesLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCompanyDetails();
    fetchInvitations();
  }, []);

  const fetchCompanyDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Not authenticated. Please log in first.');
        setLoading(false);
        return;
      }

      const response = await axios.get(
        'http://localhost:8080/finsecure/company-admin/company-details',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCompanyDetails(response.data);
      setError(null);
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Failed to load company details. You may not have permission to view this.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchInvitations = async () => {
    try {
      setInvitesLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        setInvitations([]);
        return;
      }

      const response = await axios.get(
        'http://localhost:8080/finsecure/company-admin/invitations',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setInvitations(response.data || []);
    } catch (err) {
      setInvitations([]);
    } finally {
      setInvitesLoading(false);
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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Loading your company details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        backgroundColor: '#ffebee',
        color: '#d32f2f',
        padding: '20px',
        borderRadius: '4px',
        textAlign: 'center'
      }}>
        <h3>Error</h3>
        <p>{error}</p>
        <button
          onClick={fetchCompanyDetails}
          style={{
            padding: '10px 20px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '10px'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ color: '#1976d2', marginBottom: '30px' }}>Company Admin Dashboard</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {/* User Profile Card */}
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '20px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#333', marginBottom: '15px' }}>Your Profile</h3>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Full Name:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.firstName} {companyDetails?.lastName}
            </p>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Username:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.username}
            </p>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Email:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.email}
            </p>
          </div>
          <div>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Role:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              <span style={{
                display: 'inline-block',
                padding: '4px 8px',
                backgroundColor: '#ff9800',
                color: 'white',
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                {companyDetails?.role}
              </span>
            </p>
          </div>
        </div>

        {/* Company Details Card */}
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '20px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#333', marginBottom: '15px' }}>Your Company</h3>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Company Name:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.companyName}
            </p>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Company Code:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.companyCode}
            </p>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontWeight: 'bold', color: '#666' }}>Company ID:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.companyId}
            </p>
          </div>
          <div>
            <label style={{ fontWeight: 'bold', color: '#666' }}>User ID:</label>
            <p style={{ margin: '5px 0', fontSize: '15px' }}>
              {companyDetails?.userId}
            </p>
          </div>
        </div>
      </div>

      {/* Additional Info Card */}
      <div style={{
        border: '1px solid #e3f2fd',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        backgroundColor: '#f5f9ff'
      }}>
        <h3 style={{ color: '#1976d2', marginBottom: '15px' }}>Important Information</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>As Company Admin, you have exclusive access to your company's information.</li>
          <li>You can manage company settings and view company-specific data.</li>
          <li>For additional permissions or support, contact your HR administrator.</li>
          <li>Keep your credentials secure and do not share your login information.</li>
        </ul>
      </div>

      <div style={{
        marginTop: '20px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        backgroundColor: '#ffffff'
      }}>
        <h3 style={{ color: '#333', marginBottom: '15px' }}>Invitation History</h3>
        <p style={{ color: '#666', marginTop: 0, marginBottom: '15px' }}>
          Sent invitations for your company are listed here without showing the token.
        </p>

        {invitesLoading ? (
          <p>Loading invitation history...</p>
        ) : invitations.length === 0 ? (
          <p style={{ color: '#777' }}>No invitations found for this company.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f5f5', textAlign: 'left' }}>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Email</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Status</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Created</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Expires</th>
                  <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>Accepted</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((item) => (
                  <tr key={item.invitationId}>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ marginTop: '30px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button
          onClick={fetchCompanyDetails}
          style={{
            padding: '10px 20px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#1565c0'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#1976d2'}
        >
          Refresh
        </button>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/login';
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#da190b'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#f44336'}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default CompanyAdminDashboard;
