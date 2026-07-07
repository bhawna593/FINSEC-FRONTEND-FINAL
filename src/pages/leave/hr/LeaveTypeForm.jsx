import React from 'react';

const LeaveTypeForm = ({
  leaveTypeForm,
  leaveTypeFormSaving,
  onSubmit,
  onReset,
  onFieldChange,
}) => (
  <form className="leave-form-grid" onSubmit={onSubmit}>
    <label className="leave-field">
      <span>Name</span>
      <input
        value={leaveTypeForm.name}
        onChange={(event) => onFieldChange('name', event.target.value)}
        required
      />
    </label>
    <label className="leave-field">
      <span>Yearly quota</span>
      <input
        type="number"
        min="0"
        value={leaveTypeForm.yearlyQuota}
        onChange={(event) => onFieldChange('yearlyQuota', event.target.value)}
        required
      />
    </label>
    <label className="leave-field">
      <span>Valid till</span>
      <input
        type="date"
        value={leaveTypeForm.validTill}
        onChange={(event) => onFieldChange('validTill', event.target.value)}
      />
    </label>
    <label className="leave-field leave-checkbox-field">
      <input
        type="checkbox"
        checked={leaveTypeForm.unpaid}
        onChange={(event) => onFieldChange('unpaid', event.target.checked)}
      />
      <span>Unpaid leave</span>
    </label>
    <div className="leave-form-actions leave-field-full">
      <button type="submit" className="leave-primary-action" disabled={leaveTypeFormSaving}>
        {leaveTypeFormSaving ? 'Saving...' : leaveTypeForm.id ? 'Update leave type' : 'Create leave type'}
      </button>
      <button type="button" className="leave-secondary-action" onClick={onReset}>
        Clear
      </button>
    </div>
  </form>
);

export default LeaveTypeForm;
