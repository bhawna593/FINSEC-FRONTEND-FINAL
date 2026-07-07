import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LeaveBalanceCards from './LeaveBalanceCards';
import LeaveApplyForm from './LeaveApplyForm';
import LeaveRequestsTable from './LeaveRequestsTable';

const API_BASE = '/finsecure/hr';

const emptyLeaveForm = {
  leaveTypeId: '',
  startDate: '',
  endDate: '',
  reason: '',
};

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('jwtToken')}`,
  },
});

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return fallback;
};

const EmployeeLeavePage = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, size: 10, totalPages: 0 });
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState(emptyLeaveForm);

  const loadEmployeeData = async (page = 0) => {
    const [balanceResponse, typesResponse, requestsResponse] = await Promise.all([
      axios.get(`${API_BASE}/my/balance`, getAuthHeaders()),
      axios.get(`${API_BASE}/types`, getAuthHeaders()),
      axios.get(`${API_BASE}/my/requests`, {
        ...getAuthHeaders(),
        params: { page, size: pagination.size },
      }),
    ]);

    setBalances(balanceResponse.data || []);
    setLeaveTypes(typesResponse.data || []);
    setRequests(requestsResponse.data.content || []);
    setPagination((previous) => ({
      ...previous,
      page,
      totalPages: requestsResponse.data.totalPages || 0,
    }));
  };

  const refresh = async (page = pagination.page) => {
    try {
      setLoading(true);
      setError('');
      await loadEmployeeData(page);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Unable to load employee leave data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh(0);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await axios.post(`${API_BASE}/apply`, {
        leaveTypeId: Number(leaveForm.leaveTypeId),
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        reason: leaveForm.reason,
      }, getAuthHeaders());

      setLeaveForm(emptyLeaveForm);
      setShowApplyForm(false);
      await refresh(pagination.page);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Failed to apply for leave.'));
      scrollToError();
    }
  };

  const handleCancel = async (requestId) => {
    setError('');

    try {
      await axios.patch(`${API_BASE}/request/${requestId}/cancel`, null, getAuthHeaders());
      await refresh(pagination.page);
    } catch (apiError) {
      await refresh(pagination.page);
      setError(`Cancel failed: ${getErrorMessage(apiError, 'Failed to cancel leave request.')}`);
      scrollToError();
    }
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToError = () => {
    setTimeout(() => {
      const errorElement = document.getElementById('leave-error');
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const getStatusBadge = (status) => (
    <span className={`status-badge status-${String(status || '').toLowerCase()}`}>
      {status}
    </span>
  );

  return (
    <div className="space-y-8">
      {loading && <div className="leave-loading">Loading leave workspace...</div>}
      {error && <div id="leave-error" className="leave-error">{error}</div>}

      <section className="leave-hero" id="leave-overview">
        <div>
          <p className="leave-eyebrow">Employee leave workspace</p>
          <h1 className="leave-title">Apply, track, and cancel your leave requests</h1>
          <p className="leave-subtitle">
            Use the balance summary to choose the right leave type, then submit requests and monitor approval status.
          </p>
        </div>
        <div className="leave-quick-actions">
          <button type="button" className="leave-primary-action" onClick={() => {
            setShowApplyForm((value) => {
              if (!value) {
                // Schedule scroll after state updates and DOM renders
                setTimeout(() => scrollToSection('employee-apply'), 100);
              }
              return !value;
            });
          }}>
            {showApplyForm ? 'Hide apply form' : 'Apply for leave'}
          </button>
          <button type="button" className="leave-secondary-action" onClick={() => scrollToSection('employee-requests')}>
            View requests
          </button>
        </div>
      </section>

      {!loading && <LeaveBalanceCards balances={balances} />}

      {!loading && (
        <LeaveApplyForm
          visible={showApplyForm}
          leaveForm={leaveForm}
          leaveTypes={leaveTypes}
          balances={balances}
          onSubmit={handleSubmit}
          onCancel={() => setShowApplyForm(false)}
          onFieldChange={(field, value) => setLeaveForm((previous) => ({ ...previous, [field]: value }))}
        />
      )}

      {!loading && (
        <LeaveRequestsTable
          requests={requests}
          pagination={pagination}
          onCancel={handleCancel}
          onRefresh={() => refresh(pagination.page)}
          onPrevPage={() => refresh(Math.max(pagination.page - 1, 0))}
          onNextPage={() => refresh(pagination.page + 1)}
          getStatusBadge={getStatusBadge}
        />
      )}
    </div>
  );
};

export default EmployeeLeavePage;
