import React from 'react';
import { Link } from 'react-router-dom';
import './LeavePage.css';
import useLeaveRole from './hooks/useLeaveRole';
import EmployeeLeavePage from './employee/EmployeeLeavePage';
import ManagerLeavePage from './manager/ManagerLeavePage';
import HrLeavePage from './hr/HrLeavePage';
import AdminLeavePage from './admin/AdminLeavePage';

const LeavePage = () => {
  const {
    role,
    permissions,
    loading,
    error,
    hasPermission,
  } = useLeaveRole();

  if (loading) {
    return <div className="leave-loading">Loading leave workspace...</div>;
  }

  // No permissions at all
  if (permissions.size === 0) {
    return <div className="leave-empty-state">You do not have access to the leave module.</div>;
  }

  // Hierarchy: ADMIN > HR/MANAGE_LEAVE_TYPE > MANAGER/APPROVE_LEAVE > EMPLOYEE/APPLY_LEAVE
  // Only show ONE page based on highest priority role

  const isAdmin = role === 'ADMIN';
  const canManageLeaveType = hasPermission('MANAGE_LEAVE_TYPE');
  const canApproveLeave = hasPermission('APPROVE_LEAVE');
  const canApplyLeave = hasPermission('APPLY_LEAVE');

  return (
    <div className="leave-shell">
      {error && <div id="leave-error" className="leave-error">{error}</div>}

      {/* Show permission summary only for non-employee roles */}
      {(isAdmin || canManageLeaveType || canApproveLeave) && (
        <div className="leave-legend">
          <span className="leave-pill leave-pill-neutral">Role: {role}</span>
          <span className="leave-pill leave-pill-neutral">
            Permissions: {Array.from(permissions).join(', ')}
          </span>
          {isAdmin && (
            <Link
              to="/admin/permissions"
              className="leave-secondary-action"
            >
              Manage user permissions
            </Link>
          )}
        </div>
      )}

      {/* Hierarchy-based rendering: only show the highest priority page */}
      {isAdmin && <AdminLeavePage />}
      {!isAdmin && canManageLeaveType && <HrLeavePage />}
      {!isAdmin && !canManageLeaveType && canApproveLeave && <ManagerLeavePage />}
      {!isAdmin && !canManageLeaveType && !canApproveLeave && canApplyLeave && <EmployeeLeavePage />}
    </div>
  );
};

export default LeavePage;
