import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LeaveTypeForm from '../hr/LeaveTypeForm';
import LeaveTypeCards from '../hr/LeaveTypeCards';
import LeaveRequestCards from '../manager/LeaveRequestCards';
import LeaveActionPanel from '../manager/LeaveActionPanel';

const API_BASE = '/finsecure/hr';

const emptyLeaveTypeForm = {
  id: '',
  name: '',
  yearlyQuota: '',
  unpaid: false,
  validTill: '',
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

const toInputDate = (value) => (value ? String(value).slice(0, 10) : '');

const getPermissions = () => {
  try {
    const raw = localStorage.getItem('userPermissions');
    return new Set(raw ? JSON.parse(raw) : []);
  } catch (_error) {
    return new Set();
  }
};

const AdminLeavePage = () => {
  const permissions = getPermissions();
  const canManageLeaveType = permissions.has('MANAGE_LEAVE_TYPE');
  const canApproveLeave = permissions.has('APPROVE_LEAVE');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20, totalPages: 0 });
  const [pendingOnly, setPendingOnly] = useState(true);
  const [leaveTypeForm, setLeaveTypeForm] = useState(emptyLeaveTypeForm);
  const [leaveTypeFormSaving, setLeaveTypeFormSaving] = useState(false);
  const [actionTarget, setActionTarget] = useState(null);
  const [actionType, setActionType] = useState('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');

  const loadAdminData = async (page = 0, nextPendingOnly = pendingOnly) => {
    const [typesResponse, requestsResponse] = await Promise.all([
      canManageLeaveType
        ? axios.get(`${API_BASE}/types`, getAuthHeaders())
        : Promise.resolve({ data: [] }),
      canApproveLeave
        ? axios.get(`${API_BASE}/team/requests`, {
          ...getAuthHeaders(),
          params: {
            pendingOnly: nextPendingOnly,
            page,
            size: pagination.size,
          },
        })
        : Promise.resolve({ data: { content: [], totalPages: 0 } }),
    ]);

    setLeaveTypes(typesResponse.data || []);
    setRequests(requestsResponse.data.content || []);
    setPagination((previous) => ({
      ...previous,
      page,
      totalPages: nextPendingOnly ? 1 : requestsResponse.data.totalPages || 0,
    }));
  };

  const refresh = async (page = pagination.page, nextPendingOnly = pendingOnly) => {
    try {
      setLoading(true);
      setError('');
      await loadAdminData(page, nextPendingOnly);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Unable to load admin leave data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh(0, true);
  }, []);

  const handleLeaveTypeSubmit = async (event) => {
    event.preventDefault();
    setLeaveTypeFormSaving(true);

    const payload = {
      name: leaveTypeForm.name.trim(),
      yearlyQuota: Number(leaveTypeForm.yearlyQuota),
      unpaid: Boolean(leaveTypeForm.unpaid),
      validTill: leaveTypeForm.validTill || null,
    };

    try {
      if (leaveTypeForm.id) {
        await axios.put(`${API_BASE}/types/${leaveTypeForm.id}`, payload, getAuthHeaders());
      } else {
        await axios.post(`${API_BASE}/types`, payload, getAuthHeaders());
      }

      setLeaveTypeForm(emptyLeaveTypeForm);
      await refresh(pagination.page, pendingOnly);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Failed to save leave type.'));
      scrollToError();
    } finally {
      setLeaveTypeFormSaving(false);
    }
  };

  const startEditingLeaveType = (leaveType) => {
    setLeaveTypeForm({
      id: leaveType.id,
      name: leaveType.name || '',
      yearlyQuota: leaveType.yearlyQuota ?? '',
      unpaid: Boolean(leaveType.unpaid),
      validTill: toInputDate(leaveType.validTill),
    });
  };

  const resetLeaveTypeForm = () => {
    setLeaveTypeForm(emptyLeaveTypeForm);
  };

  const handleAction = async () => {
    if (!actionTarget) {
      return;
    }

    if (actionType === 'REJECTED' && !rejectionReason.trim()) {
      setError('Rejection reason is required when rejecting a leave request.');
      scrollToError();
      return;
    }

    try {
      await axios.patch(
        `${API_BASE}/request/${actionTarget.id}/action`,
        {
          action: actionType,
          rejectionReason: actionType === 'REJECTED' ? rejectionReason : null,
        },
        getAuthHeaders(),
      );

      setActionTarget(null);
      setActionType('APPROVED');
      setRejectionReason('');
      await refresh(pagination.page, pendingOnly);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Failed to process leave request.'));
      scrollToError();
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

      <section className="leave-hero" id="admin-overview">
        <div>
          <p className="leave-eyebrow">Admin leave administration</p>
          <h1 className="leave-title">Manage leave types and approve HR leave requests</h1>
          <p className="leave-subtitle">
            Admins handle leave-type master data and review the HR approval queue. Personal leave self-service is hidden here.
          </p>
        </div>
        <div className="leave-quick-actions">
          <button type="button" className="leave-primary-action" onClick={() => refresh(pagination.page, pendingOnly)}>
            Refresh data
          </button>
          {canApproveLeave && (
            <button type="button" className="leave-secondary-action" onClick={() => document.getElementById('admin-queue')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              Jump to queue
            </button>
          )}
        </div>
      </section>

      {!loading && canManageLeaveType && (
        <section className="leave-panel" id="admin-types">
          <div className="leave-panel-header">
            <div>
              <h2>Leave type master data</h2>
              <p>Create new leave types or update existing quotas and validity dates.</p>
            </div>
            <button type="button" className="leave-secondary-action" onClick={resetLeaveTypeForm}>Reset form</button>
          </div>

          <LeaveTypeForm
            leaveTypeForm={leaveTypeForm}
            leaveTypeFormSaving={leaveTypeFormSaving}
            onSubmit={handleLeaveTypeSubmit}
            onReset={resetLeaveTypeForm}
            onFieldChange={(field, value) => setLeaveTypeForm((previous) => ({ ...previous, [field]: value }))}
          />

          <LeaveTypeCards leaveTypes={leaveTypes} toInputDate={toInputDate} onEdit={startEditingLeaveType} />
        </section>
      )}

      {!loading && canApproveLeave && (
        <section className="leave-panel" id="admin-queue">
          <div className="leave-panel-header leave-panel-header-stack">
            <div>
              <h2>HR leave requests</h2>
              <p>Review leave requests raised by HR users. The backend returns the next-level approval queue for the logged-in admin.</p>
            </div>
            <label className="leave-toggle">
              <input
                type="checkbox"
                checked={pendingOnly}
                onChange={async (event) => {
                  const nextPendingOnly = event.target.checked;
                  setPendingOnly(nextPendingOnly);
                  await refresh(0, nextPendingOnly);
                }}
              />
              Pending only
            </label>
          </div>

          <LeaveRequestCards
            requests={requests}
            onApprove={(request) => {
              setActionTarget(request);
              setActionType('APPROVED');
              setRejectionReason('');
            }}
            onReject={(request) => {
              setActionTarget(request);
              setActionType('REJECTED');
            }}
            getStatusBadge={getStatusBadge}
          />

          <div className="leave-pagination">
            <button
              type="button"
              onClick={() => refresh(Math.max(pagination.page - 1, 0), pendingOnly)}
              disabled={pagination.page === 0 || pendingOnly}
            >
              Previous
            </button>
            <span>Page {pagination.page + 1} of {pagination.totalPages || 1}</span>
            <button
              type="button"
              onClick={() => refresh(pagination.page + 1, pendingOnly)}
              disabled={pendingOnly || pagination.page >= (pagination.totalPages || 1) - 1}
            >
              Next
            </button>
          </div>
        </section>
      )}

      <LeaveActionPanel
        actionTarget={actionTarget}
        actionType={actionType}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        onConfirm={handleAction}
        onCancel={() => setActionTarget(null)}
      />
    </div>
  );
};

export default AdminLeavePage;
