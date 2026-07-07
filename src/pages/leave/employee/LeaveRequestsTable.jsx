import React from 'react';

const LeaveRequestsTable = ({
  requests,
  pagination,
  onCancel,
  onRefresh,
  onPrevPage,
  onNextPage,
  getStatusBadge,
  sectionId = 'employee-requests',
  heading = 'My leave requests',
  description = 'Track the status of your submitted leave requests and cancel pending ones.',
}) => (
  <section className="leave-panel" id={sectionId}>
    <div className="leave-panel-header">
      <div>
        <h2>{heading}</h2>
        <p>{description}</p>
      </div>
      <button type="button" className="leave-secondary-action" onClick={onRefresh}>Refresh</button>
    </div>

    <div className="leave-table-wrap">
      <table className="leave-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Dates</th>
            <th>Days</th>
            <th>Status</th>
            <th>Reason</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.length > 0 ? requests.map((request) => (
            <tr key={request.id}>
              <td>{request.leaveTypeName}</td>
              <td>{request.startDate} to {request.endDate}</td>
              <td>{request.numberOfDays}</td>
              <td>{getStatusBadge(request.status)}</td>
              <td>{request.reason}</td>
              <td>
                {request.status === 'PENDING' ? (
                  <button type="button" className="leave-danger-action" onClick={() => onCancel(request.id)}>
                    Cancel
                  </button>
                ) : (
                  '-'
                )}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="6" className="leave-table-empty">No leave requests found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    <div className="leave-pagination">
      <button
        type="button"
        onClick={onPrevPage}
        disabled={pagination.page === 0}
      >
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

export default LeaveRequestsTable;
