import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LeaveBalanceCards from '../employee/LeaveBalanceCards';
import LeaveApplyForm from '../employee/LeaveApplyForm';
import LeaveRequestsTable from '../employee/LeaveRequestsTable';
import LeaveRequestCards from '../manager/LeaveRequestCards';
import LeaveActionPanel from '../manager/LeaveActionPanel';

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

const ApproverLeavePanel = ({
  heroEyebrow,
  heroTitle,
  heroSubtitle,
  queueLabel,
  queueDescription,
  selfApplyHeading,
  selfApplyDescription,
  selfRequestsHeading,
  selfRequestsDescription,
  canApplyLeave = true,
  canApproveLeave = true,
  showQueueToggle = true,
  queueSectionId = 'approval-queue',
}) => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, size: 20, totalPages: 0 });
  const [pendingOnly, setPendingOnly] = useState(true);
  const [actionTarget, setActionTarget] = useState(null);
  const [actionType, setActionType] = useState('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');
  const [selfBalances, setSelfBalances] = useState([]);
  const [selfRequests, setSelfRequests] = useState([]);
  const [selfLeaveTypes, setSelfLeaveTypes] = useState([]);
  const [selfPagination, setSelfPagination] = useState({ page: 0, size: 10, totalPages: 0 });
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState(emptyLeaveForm);

  const loadApprovalQueue = async (page = 0, nextPendingOnly = pendingOnly) => {
    if (!canApproveLeave) {
      setRequests([]);
      setPagination((previous) => ({
        ...previous,
        page: 0,
        totalPages: 0,
      }));
      return;
    }

    const response = await axios.get(`${API_BASE}/team/requests`, {
      ...getAuthHeaders(),
      params: {
        pendingOnly: nextPendingOnly,
        page,
        size: pagination.size,
      },
    });

    setRequests(response.data.content || []);
    setPagination((previous) => ({
      ...previous,
      page,
      totalPages: nextPendingOnly ? 1 : response.data.totalPages || 0,
    }));
  };

  const loadSelfData = async (page = 0) => {
    if (!canApplyLeave) {
      setSelfBalances([]);
      setSelfLeaveTypes([]);
      setSelfRequests([]);
      setSelfPagination((previous) => ({
        ...previous,
        page: 0,
        totalPages: 0,
      }));
      return;
    }

    const [balanceResponse, typesResponse, requestsResponse] = await Promise.all([
      axios.get(`${API_BASE}/my/balance`, getAuthHeaders()),
      axios.get(`${API_BASE}/types`, getAuthHeaders()),
      axios.get(`${API_BASE}/my/requests`, {
        ...getAuthHeaders(),
        params: { page, size: selfPagination.size },
      }),
    ]);

    setSelfBalances(balanceResponse.data || []);
    setSelfLeaveTypes(typesResponse.data || []);
    setSelfRequests(requestsResponse.data.content || []);
    setSelfPagination((previous) => ({
      ...previous,
      page,
      totalPages: requestsResponse.data.totalPages || 0,
    }));
  };

  const refreshAll = async (page = pagination.page, nextPendingOnly = pendingOnly) => {
    try {
      setLoading(true);
      setError('');

      const loaders = [];
      if (canApproveLeave) {
        loaders.push(loadApprovalQueue(page, nextPendingOnly));
      }
      if (canApplyLeave) {
        loaders.push(loadSelfData(selfPagination.page));
      }

      await Promise.all(loaders);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Unable to load leave workspace.'));
    } finally {
      setLoading(false);
    }
  };

  const refreshSelf = async (page = selfPagination.page) => {
    try {
      setLoading(true);
      setError('');
      await loadSelfData(page);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Unable to load your leave requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll(0, true);
  }, []);

  const handleSelfSubmit = async (event) => {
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
      await refreshSelf(selfPagination.page);
    } catch (apiError) {
      setError(getErrorMessage(apiError, 'Failed to apply for leave.'));
      scrollToError();
    }
  };

  const handleSelfCancel = async (requestId) => {
    setError('');

    try {
      await axios.patch(`${API_BASE}/request/${requestId}/cancel`, null, getAuthHeaders());
      await refreshSelf(selfPagination.page);
    } catch (apiError) {
      await refreshSelf(selfPagination.page);
      setError(`Cancel failed: ${getErrorMessage(apiError, 'Failed to cancel leave request.')}`);
      scrollToError();
    }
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
      await refreshAll(pagination.page, pendingOnly);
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

      <section className="leave-hero" id={`${queueSectionId}-hero`}>
        <div>
          <p className="leave-eyebrow">{heroEyebrow}</p>
          <h1 className="leave-title">{heroTitle}</h1>
          <p className="leave-subtitle">{heroSubtitle}</p>
        </div>
        <div className="leave-quick-actions">
          {canApplyLeave && (
            <button type="button" className="leave-primary-action" onClick={() => {
              setShowApplyForm((value) => {
                if (!value) {
                  // Schedule scroll after state updates and DOM renders
                  setTimeout(() => {
                    document.getElementById(`${queueSectionId}-apply`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 100);
                }
                return !value;
              });
            }}>
              {showApplyForm ? 'Hide apply form' : selfApplyHeading}
            </button>
          )}
          {canApplyLeave && (
            <button type="button" className="leave-secondary-action" onClick={() => document.getElementById(`${queueSectionId}-requests`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              My requests
            </button>
          )}
          <button type="button" className="leave-primary-action" onClick={() => refreshAll(pagination.page, pendingOnly)}>
            Refresh data
          </button>
          {canApproveLeave && (
            <button type="button" className="leave-secondary-action" onClick={() => document.getElementById(queueSectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              Jump to queue
            </button>
          )}
        </div>
      </section>

      {!loading && canApplyLeave && <LeaveBalanceCards balances={selfBalances} />}

      {canApplyLeave && (
        <LeaveApplyForm
          visible={showApplyForm}
          leaveForm={leaveForm}
          leaveTypes={selfLeaveTypes}
          balances={selfBalances}
          onSubmit={handleSelfSubmit}
          onCancel={() => setShowApplyForm(false)}
          onFieldChange={(field, value) => setLeaveForm((previous) => ({ ...previous, [field]: value }))}
          sectionId={`${queueSectionId}-apply`}
          heading={selfApplyHeading}
          description={selfApplyDescription}
        />
      )}

      {!loading && canApplyLeave && (
        <LeaveRequestsTable
          requests={selfRequests}
          pagination={selfPagination}
          onCancel={handleSelfCancel}
          onRefresh={() => refreshSelf(selfPagination.page)}
          onPrevPage={() => refreshSelf(Math.max(selfPagination.page - 1, 0))}
          onNextPage={() => refreshSelf(selfPagination.page + 1)}
          getStatusBadge={getStatusBadge}
          sectionId={`${queueSectionId}-requests`}
          heading={selfRequestsHeading}
          description={selfRequestsDescription}
        />
      )}

      {!loading && canApproveLeave && (
        <section className="leave-panel" id={queueSectionId}>
          <div className="leave-panel-header leave-panel-header-stack">
            <div>
              <h2>{queueLabel}</h2>
              <p>{queueDescription}</p>
            </div>
            {showQueueToggle && (
              <label className="leave-toggle">
                <input
                  type="checkbox"
                  checked={pendingOnly}
                  onChange={async (event) => {
                    const nextPendingOnly = event.target.checked;
                    setPendingOnly(nextPendingOnly);
                    await refreshAll(0, nextPendingOnly);
                  }}
                />
                Pending only
              </label>
            )}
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
              onClick={() => refreshAll(Math.max(pagination.page - 1, 0), pendingOnly)}
              disabled={pagination.page === 0 || pendingOnly}
            >
              Previous
            </button>
            <span>Page {pagination.page + 1} of {pagination.totalPages || 1}</span>
            <button
              type="button"
              onClick={() => refreshAll(pagination.page + 1, pendingOnly)}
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

export default ApproverLeavePanel;
