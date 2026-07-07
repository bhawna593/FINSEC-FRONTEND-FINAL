import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ApproverLeavePanel from '../shared/ApproverLeavePanel';
import LeaveTypeForm from './LeaveTypeForm';
import LeaveTypeCards from './LeaveTypeCards';
import AllRequestsTable from './AllRequestsTable';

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

const HrLeavePage = () => {
  const permissions = getPermissions();
  const canApplyLeave = permissions.has('APPLY_LEAVE');
  const canApproveLeave = permissions.has('APPROVE_LEAVE');
  const canManageLeaveType = permissions.has('MANAGE_LEAVE_TYPE');
  const showApproverWorkspace = canApplyLeave || canApproveLeave;

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20, totalPages: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [leaveTypeForm, setLeaveTypeForm] = useState(emptyLeaveTypeForm);
  const [leaveTypeFormSaving, setLeaveTypeFormSaving] = useState(false);

  const loadHrData = async (page = 0, status = statusFilter) => {
    const [typesResponse, requestsResponse] = await Promise.all([
      canManageLeaveType
        ? axios.get(`${API_BASE}/types`, getAuthHeaders())
        : Promise.resolve({ data: [] }),
      canApproveLeave
        ? axios.get(`${API_BASE}/requests`, {
          ...getAuthHeaders(),
          params: {
            page,
            size: pagination.size,
            ...(status ? { status } : {}),
          },
        })
        : Promise.resolve({ data: { content: [], totalPages: 0 } }),
    ]);

    setLeaveTypes(typesResponse.data || []);
    setRequests(requestsResponse.data.content || []);
    setPagination((previous) => ({
      ...previous,
      page,
      totalPages: requestsResponse.data.totalPages || 0,
    }));
  };

  const refresh = async (page = pagination.page, status = statusFilter) => {
    try {
      setLoading(true);
      setError('');
      await loadHrData(page, status);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Unable to load HR leave data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh(0, '');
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
      await refresh(pagination.page, statusFilter);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Failed to save leave type.'));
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

  const getStatusBadge = (status) => (
    <span className={`status-badge status-${String(status || '').toLowerCase()}`}>
      {status}
    </span>
  );

  return (
    <div className="space-y-8">
      {loading && <div className="leave-loading">Loading leave workspace...</div>}
      {error && <div className="leave-error">{error}</div>}

      {showApproverWorkspace && (
        <ApproverLeavePanel
          heroEyebrow="HR leave administration"
          heroTitle="Approve manager leave requests, manage leave types, and review all leave requests"
          heroSubtitle="HR can submit leave too. The shared approval queue shows manager requests, while the request table below shows the full organization history."
          queueLabel="Manager leave requests"
          queueDescription="Review leave requests raised by managers. The backend returns the manager queue for the logged-in HR user, and the same role can also see all requests below."
          selfApplyHeading="Apply for leave"
          selfApplyDescription="Submit your own leave requests as HR."
          selfRequestsHeading="My leave requests"
          selfRequestsDescription="Track and cancel your own leave requests while you manage the HR queue."
          canApplyLeave={canApplyLeave}
          canApproveLeave={canApproveLeave}
          queueSectionId="hr-approvals"
        />
      )}

      {!loading && canManageLeaveType && (
        <section className="leave-panel" id="hr-types">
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
        <AllRequestsTable
          requests={requests}
          statusFilter={statusFilter}
          onStatusChange={async (nextStatus) => {
            setStatusFilter(nextStatus);
            await refresh(0, nextStatus);
          }}
          pagination={pagination}
          onPrevPage={() => refresh(Math.max(pagination.page - 1, 0), statusFilter)}
          onNextPage={() => refresh(pagination.page + 1, statusFilter)}
          getStatusBadge={getStatusBadge}
        />
      )}
    </div>
  );
};

export default HrLeavePage;
