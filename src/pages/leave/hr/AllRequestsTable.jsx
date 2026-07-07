import React from 'react';

const AllRequestsTable = ({
  requests,
  statusFilter,
  onStatusChange,
  pagination,
  onPrevPage,
  onNextPage,
  getStatusBadge,
}) => (
  <section className="leave-panel" id="hr-requests">
    <div className="leave-panel-header leave-panel-header-stack">
      <div>
        <h2>All leave requests</h2>
        <p>Use the status filter to focus on pending, approved, or rejected requests.</p>
      </div>
      <label className="leave-field leave-status-filter">
        <span>Status filter</span>
        <select value={statusFilter} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </label>
    </div>

    <div className="leave-table-wrap">
      <table className="leave-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Leave type</th>
            <th>Dates</th>
            <th>Status</th>
            <th>Actioned by</th>
          </tr>
        </thead>
        <tbody>
          {requests.length > 0 ? requests.map((request) => (
            <tr key={request.id}>
              <td>{request.employeeName}</td>
              <td>{request.leaveTypeName}</td>
              <td>{request.startDate} to {request.endDate}</td>
              <td>{getStatusBadge(request.status)}</td>
              <td>{request.actionedByName || '-'}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan="5" className="leave-table-empty">No leave requests found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    <div className="leave-pagination">
      <button type="button" onClick={onPrevPage} disabled={pagination.page === 0}>
        Previous
      </button>
      <span>Page {pagination.page + 1} of {pagination.totalPages || 1}</span>
      <button
        type="button"
        onClick={onNextPage}
        disabled={pagination.page >= (pagination.totalPages || 1) - 1}
      >
        Next
      </button>
    </div>
  </section>
);

export default AllRequestsTable;
