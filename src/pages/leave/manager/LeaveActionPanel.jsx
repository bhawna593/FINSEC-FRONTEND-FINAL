import React from 'react';

const LeaveActionPanel = ({
  actionTarget,
  actionType,
  rejectionReason,
  setRejectionReason,
  onConfirm,
  onCancel,
}) => {
  if (!actionTarget) {
    return null;
  }

  return (
    <section className="leave-panel leave-action-panel">
      <div className="leave-panel-header">
        <div>
          <h2>{actionType === 'APPROVED' ? 'Approve request' : 'Reject request'}</h2>
          <p>
            {actionTarget.employeeName} - {actionTarget.leaveTypeName}
          </p>
        </div>
      </div>
      {actionType === 'REJECTED' && (
        <label className="leave-field leave-field-full">
          <span>Rejection reason</span>
          <textarea
            rows="4"
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            required
          />
        </label>
      )}
      <div className="leave-form-actions">
        <button type="button" className="leave-primary-action" onClick={onConfirm}>
          Confirm {actionType.toLowerCase()}
        </button>
        <button type="button" className="leave-secondary-action" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
};

export default LeaveActionPanel;
