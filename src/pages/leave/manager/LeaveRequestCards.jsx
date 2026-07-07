import React from 'react';

const LeaveRequestCards = ({ requests, onApprove, onReject, getStatusBadge }) => {
  if (requests.length === 0) {
    return <div className="leave-empty-state">No leave requests are available for your queue.</div>;
  }

  return (
    <div className="leave-grid-cards">
      {requests.map((request) => (
        <article key={request.id} className="leave-request-card">
          <div className="leave-request-card-head">
            <div>
              <h3>{request.employeeName}</h3>
              <p>{request.employeeCode}</p>
            </div>
            {getStatusBadge(request.status)}
          </div>
          <div className="leave-card-meta">
            <span>{request.leaveTypeName}</span>
            <span>{request.startDate} to {request.endDate}</span>
            <span>{request.numberOfDays} day(s)</span>
          </div>
          <p className="leave-card-text">{request.reason}</p>
          {request.rejectionReason && (
            <p className="leave-card-note">Rejection reason: {request.rejectionReason}</p>
          )}
          <div className="leave-card-actions">
            {request.status === 'PENDING' ? (
              <>
                <button type="button" className="leave-primary-action" onClick={() => onApprove(request)}>
                  Approve
                </button>
                <button type="button" className="leave-danger-action" onClick={() => onReject(request)}>
                  Reject
                </button>
              </>
            ) : (
              <span className="leave-muted">Already actioned</span>
            )}
          </div>
        </article>
      ))}
    </div>
  );
};

export default LeaveRequestCards;
