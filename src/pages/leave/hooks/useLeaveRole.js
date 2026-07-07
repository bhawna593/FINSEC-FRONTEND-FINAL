import { useEffect, useState } from 'react';

const useLeaveRole = () => {
  const [permissions, setPermissions] = useState(new Set());
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPermissions = () => {
      try {
        const userRole = localStorage.getItem('userRole');
        const userPermissionsStr = localStorage.getItem('userPermissions');
        
        setRole(userRole || 'GUEST');
        
        if (userPermissionsStr) {
          const permissionArray = JSON.parse(userPermissionsStr);
          setPermissions(new Set(permissionArray || []));
        } else {
          setPermissions(new Set());
        }
        
        setError('');
      } catch (err) {
        console.error('Failed to load permissions:', err);
        setRole('GUEST');
        setPermissions(new Set());
        setError('Failed to load user permissions');
      } finally {
        setLoading(false);
      }
    };

    loadPermissions();
  }, []);

  const hasPermission = (permissionCode) => {
    return permissions.has(permissionCode);
  };

  return { 
    role,
    accessRole: role,
    permissions, 
    loading,
    error,
    hasPermission,
  };
};

export default useLeaveRole;
