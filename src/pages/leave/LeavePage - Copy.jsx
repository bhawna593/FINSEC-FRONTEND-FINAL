import React from 'react';
import './LeavePage.css';
import useLeaveRole from './hooks/useLeaveRole';
import EmployeeLeavePage from './employee/EmployeeLeavePage';
import ManagerLeavePage from './manager/ManagerLeavePage';
import HrLeavePage from './hr/HrLeavePage';
import AdminLeavePage from './admin/AdminLeavePage';

const LeavePage = () => {
  const {
    accessRole,
    loading,
    error,
    detectRole,
  } = useLeaveRole();

  return (
    <div className="leave-shell">
      {loading && <div className="leave-loading">Loading leave workspace...</div>}
      {error && <div className="leave-error">{error}</div>}

      {!loading && accessRole !== 'UNKNOWN' && (
        <div className="leave-legend">
          <span className="leave-pill leave-pill-neutral">Detected role: {accessRole}</span>
          <button type="button" className="leave-secondary-action" onClick={detectRole}>Re-check role</button>
        </div>
      )}

      {!loading && accessRole === 'EMPLOYEE' && <EmployeeLeavePage />}
      {!loading && accessRole === 'MANAGER' && <ManagerLeavePage />}
      {!loading && accessRole === 'HR' && <HrLeavePage />}
      {!loading && accessRole === 'ADMIN' && <AdminLeavePage />}
      {!loading && accessRole === 'UNKNOWN' && !error && (
        <div className="leave-empty-state">You do not have access to the leave module.</div>
      )}
    </div>
  );
};

export default LeavePage;
