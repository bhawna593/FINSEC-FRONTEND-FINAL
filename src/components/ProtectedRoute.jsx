import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('jwtToken');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If a specific role is required, check if user has it
  if (requiredRole) {
    if (Array.isArray(requiredRole)) {
      // Multiple roles allowed
      if (!requiredRole.includes(userRole)) {
        return (
          <div className="rounded border border-red-300 bg-red-50 p-6 text-center">
            <h2 className="mb-2 text-xl font-bold text-red-700">Access Denied</h2>
            <p className="text-red-600">
              You do not have permission to access this feature. Required roles: {requiredRole.join(', ')}
            </p>
          </div>
        );
      }
    } else {
      // Single role required
      if (userRole !== requiredRole) {
        return (
          <div className="rounded border border-red-300 bg-red-50 p-6 text-center">
            <h2 className="mb-2 text-xl font-bold text-red-700">Access Denied</h2>
            <p className="text-red-600">
              You do not have permission to access this feature. Required role: {requiredRole}
            </p>
          </div>
        );
      }
    }
  }

  return children;
}

export default ProtectedRoute;