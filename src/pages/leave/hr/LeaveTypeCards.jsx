import React from 'react';

const LeaveTypeCards = ({ leaveTypes, toInputDate, onEdit }) => {
  if (leaveTypes.length === 0) {
    return <div className="leave-empty-state">No leave types have been configured yet.</div>;
  }

  return (
    <div className="leave-grid-cards">
      {leaveTypes.map((leaveType) => (
        <article key={leaveType.id} className="leave-request-card">
          <div className="leave-request-card-head">
            <div>
              <h3>{leaveType.name}</h3>
              <p>{leaveType.validTill ? `Valid till ${toInputDate(leaveType.validTill)}` : 'No expiry set'}</p>
            </div>
            <span className={leaveType.unpaid ? 'leave-pill leave-pill-warning' : 'leave-pill leave-pill-success'}>
              {leaveType.unpaid ? 'Unpaid' : 'Paid'}
            </span>
          </div>
          <div className="leave-card-meta">
            <span>Quota: {leaveType.yearlyQuota}</span>
          </div>
          <div className="leave-card-actions">
            <button type="button" className="leave-primary-action" onClick={() => onEdit(leaveType)}>
              Edit
            </button>
          </div>
        </article>
      ))}
    </div>
  );
};

export default LeaveTypeCards;
