import React from 'react';

const LeaveApplyForm = ({
  visible,
  leaveForm,
  leaveTypes,
  balances = [],
  onSubmit,
  onCancel,
  onFieldChange,
  sectionId = 'employee-apply',
  heading = 'Apply for leave',
  description = 'Submit a request using one of the leave types configured by HR.',
}) => {
  if (!visible) {
    return null;
  }

  const selectedBalance = (balances || []).find((bal) => {
    const balId = bal?.leaveTypeId ?? (bal.leaveType && bal.leaveType.id);
    if (balId == null) return false;
    // compare numerically to avoid string/number mismatch
    return Number(balId) === Number(leaveForm?.leaveTypeId);
  });

  return (
    <section className="leave-panel" id={sectionId}>
      <div className="leave-panel-header">
        <div>
          <h2>{heading}</h2>
          <p>{description}</p>
        </div>
      </div>
      <form className="leave-form-grid" onSubmit={onSubmit}>
        <label className="leave-field">
          <span>Leave type</span>
          <select
            value={leaveForm.leaveTypeId}
            onChange={(event) => onFieldChange('leaveTypeId', event.target.value)}
            required
          >
            <option value="">Select a leave type</option>
            {leaveTypes.map((leaveType) => (
              <option key={leaveType.id} value={leaveType.id}>{leaveType.name}</option>
            ))}
          </select>

          {leaveForm.leaveTypeId && selectedBalance ? (
            <div className="leave-info">
              Remaining leaves for this type: <strong>{selectedBalance.remainingLeaves ?? 0}</strong>
            </div>
          ) : leaveForm.leaveTypeId ? (
            <div className="leave-info">Remaining leaves for this type: <strong>—</strong></div>
          ) : null}

        </label>
        <label className="leave-field">
          <span>Start date</span>
          <input
            type="date"
            value={leaveForm.startDate}
            onChange={(event) => onFieldChange('startDate', event.target.value)}
            required
          />
        </label>
        <label className="leave-field">
          <span>End date</span>
          <input
            type="date"
            value={leaveForm.endDate}
            onChange={(event) => onFieldChange('endDate', event.target.value)}
            required
          />
        </label>
        <label className="leave-field leave-field-full">
          <span>Reason</span>
          <textarea
            rows="4"
            value={leaveForm.reason}
            onChange={(event) => onFieldChange('reason', event.target.value)}
            required
          />
        </label>
        <div className="leave-form-actions leave-field-full">
          <button type="submit" className="leave-primary-action">Submit leave request</button>
          <button type="button" className="leave-secondary-action" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
};

export default LeaveApplyForm;
