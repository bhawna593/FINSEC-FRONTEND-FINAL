/**
 * Utility functions for permission management
 */

export const PERMISSION_CODES = {
  APPLY_LEAVE: 'APPLY_LEAVE',
  APPROVE_LEAVE: 'APPROVE_LEAVE',
  MANAGE_LEAVE_TYPE: 'MANAGE_LEAVE_TYPE',
};

/**
 * Get all user permissions from localStorage
 * @returns {Set<string>} Set of permission codes
 */
export const getUserPermissions = () => {
  try {
    const permissionsStr = localStorage.getItem('userPermissions');
    if (permissionsStr) {
      const permissionArray = JSON.parse(permissionsStr);
      return new Set(permissionArray || []);
    }
    return new Set();
  } catch (error) {
    console.error('Error parsing permissions:', error);
    return new Set();
  }
};

/**
 * Check if user has a specific permission
 * @param {string} permissionCode - Permission code to check
 * @returns {boolean}
 */
export const hasPermission = (permissionCode) => {
  const permissions = getUserPermissions();
  return permissions.has(permissionCode);
};

/**
 * Check if user has any of the provided permissions
 * @param {string[]} permissionCodes - Array of permission codes
 * @returns {boolean}
 */
export const hasAnyPermission = (permissionCodes) => {
  const permissions = getUserPermissions();
  return permissionCodes.some((code) => permissions.has(code));
};

/**
 * Check if user has all of the provided permissions
 * @param {string[]} permissionCodes - Array of permission codes
 * @returns {boolean}
 */
export const hasAllPermissions = (permissionCodes) => {
  const permissions = getUserPermissions();
  return permissionCodes.every((code) => permissions.has(code));
};

/**
 * Get user role from localStorage
 * @returns {string|null}
 */

export const getUserRole = () => {
  return localStorage.getItem('userRole');
};

/**
 * Check if user is admin (can be checked by role or permission)
 * @returns {boolean}
 */
export const isAdmin = () => {
  return getUserRole() === 'ADMIN';
};
