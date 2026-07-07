import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const AcceptInvitationPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validating, setValidating] = useState(true);
  const [invitationData, setInvitationData] = useState(null);
  const [step, setStep] = useState('validate'); // validate -> form -> success

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });

  // Validate invitation token on page load
  useEffect(() => {
    validateInvitation();
  }, [token]);

  const validateInvitation = async () => {
    try {
      setValidating(true);
      setLoading(true);

      // Call backend to validate invitation token
      const response = await axios.get(
        `http://localhost:8080/finsecure/public/invitation/validate/${token}`
      );

      if (response.data.valid || response.data.invitationId) {
        setInvitationData(response.data);
        setStep('form');
      } else {
        setError('Invalid or expired invitation link');
        setStep('error');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error ||
                          'Failed to validate invitation. The link may be expired or invalid.';
      setError(errorMessage);
      setStep('error');
      console.error('Validation error:', err);
    } finally {
      setValidating(false);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      setError('Username is required');
      return false;
    }
    if (!formData.password.trim()) {
      setError('Password is required');
      return false;
    }
    if (!formData.confirmPassword.trim()) {
      setError('Please confirm your password');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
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
      setLoading(true);
      setError(null);

      const acceptData = {
        invitationToken: token,
        username: formData.username,
        password: formData.password
      };

      const response = await axios.post(
        'http://localhost:8080/finsecure/public/invitation/accept',
        acceptData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success || response.data.adminId) {
        setStep('success');
        // Optionally redirect to login after a few seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error ||
                          'Failed to accept invitation. Please try again.';
      setError(errorMessage);
      console.error('Accept invitation error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'error') {
    return (
      <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px' }}>
        <div style={{
          border: '1px solid #d32f2f',
          borderRadius: '8px',
          padding: '40px',
          textAlign: 'center',
          backgroundColor: '#ffebee'
        }}>
          <h1 style={{ color: '#d32f2f', marginBottom: '20px' }}>✗ Invitation Invalid</h1>
          <p style={{ fontSize: '16px', color: '#666', marginBottom: '30px' }}>
            {error}
          </p>
          <button
            onClick={() => navigate('/login')}
            style={{
              padding: '12px 24px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px' }}>
        <div style={{
          border: '1px solid #4caf50',
          borderRadius: '8px',
          padding: '40px',
          textAlign: 'center',
          backgroundColor: '#f1f8f4'
        }}>
          <h1 style={{ color: '#2e7d32', marginBottom: '20px' }}>✓ Registration Complete!</h1>
          <p style={{ fontSize: '16px', color: '#666', marginBottom: '20px' }}>
            Your account has been successfully created. You can now login with your username and password.
          </p>
          <div style={{
            backgroundColor: '#fff3cd',
            border: '1px solid #ffc107',
            borderRadius: '4px',
            padding: '15px',
            marginBottom: '30px',
            color: '#856404'
          }}>
            <p style={{ margin: 0, fontSize: '14px' }}>
              <strong>Note:</strong> Redirecting to login page in a few seconds...
            </p>
          </div>
          <button
            onClick={() => navigate('/login')}
            style={{
              padding: '12px 24px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Go to Login Now
          </button>
        </div>
      </div>
    );
  }

  if (loading && validating) {
    return (
      <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', textAlign: 'center' }}>
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '40px',
          backgroundColor: '#f5f5f5'
        }}>
          <p style={{ fontSize: '18px', color: '#666' }}>
            Validating your invitation...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px' }}>
      <h1 style={{ color: '#1976d2', marginBottom: '30px', textAlign: 'center' }}>
        Complete Your Registration
      </h1>

      <div style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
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

        {invitationData && (
          <div style={{
            backgroundColor: '#e3f2fd',
            border: '1px solid #90caf9',
            borderRadius: '4px',
            padding: '15px',
            marginBottom: '30px',
            color: '#1565c0'
          }}>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>
              <strong>Company:</strong> {invitationData.companyName}
            </p>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>
              <strong>Role:</strong> Company Admin
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Username *
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="e.g., rajesh.kumar"
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
            <small style={{ color: '#999', marginTop: '5px', display: 'block' }}>
              This will be your login username
            </small>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="At least 8 characters"
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
            <small style={{ color: '#999', marginTop: '5px', display: 'block' }}>
              Use a strong password with letters, numbers, and symbols
            </small>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Confirm Password *
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Re-enter your password"
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: loading ? '#ccc' : '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
            onMouseOver={(e) => {
              if (!loading) e.target.style.backgroundColor = '#1565c0';
            }}
            onMouseOut={(e) => {
              if (!loading) e.target.style.backgroundColor = '#1976d2';
            }}
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          marginTop: '20px',
          color: '#666',
          fontSize: '14px'
        }}>
          Already have an account? <a href="/login" style={{ color: '#1976d2', textDecoration: 'none' }}>Login here</a>
        </p>
      </div>
    </div>
  );
};

export default AcceptInvitationPage;
