import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../leave/LeavePage.css';

const AVAILABLE_PERMISSIONS = [
  { code: 'APPLY_LEAVE', label: 'Apply for Leave' },
  { code: 'APPROVE_LEAVE', label: 'Approve Leave Requests' },
  { code: 'MANAGE_LEAVE_TYPE', label: 'Manage Leave Types' },
];

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('jwtToken')}`,
  },
});

const PermissionConfigPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [hasChanged, setHasChanged] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(
        '/finsecure/admin/users/permissions',
        getAuthHeaders()
      );
      // Convert permissions array to Set for each user
      const usersWithSets = (response.data || []).map(user => ({
        ...user,
        permissions: new Set(user.permissions || [])
      }));
      setUsers(usersWithSets);
    } catch (apiError) {
      const message = apiError?.response?.data || 'Failed to load users.';
      setError(typeof message === 'string' ? message : JSON.stringify(message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.userId.toString().includes(searchQuery)
  );

  const saveUserPermissions = async () => {
    if (!selectedUser) return;
    
    try {
      await axios.put(
        `/finsecure/admin/users/${selectedUser.userId}/permissions`,
        Array.from(selectedUser.permissions),
        getAuthHeaders()
      );

      setSuccess(`Permissions updated for ${selectedUser.username}. Changes take effect on next login.`);
      setHasChanged(false);

      setTimeout(() => setSuccess(''), 5000);
    } catch (apiError) {
      const message = apiError?.response?.data || 'Failed to update permissions.';
      setError(typeof message === 'string' ? message : JSON.stringify(message));
    }
  };

  const handlePermissionChange = (selectedPerms) => {
    setSelectedUser({
      ...selectedUser,
      permissions: new Set(selectedPerms),
    });
    setHasChanged(true);
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setSearchQuery('');
    setHasChanged(false);
  };

  if (loading) {
    return <div className="leave-loading">Loading users...</div>;
  }

  return (
    <div className="leave-shell">
      <section className="leave-hero" id="permission-config-hero">
        <div>
          <p className="leave-eyebrow">Admin configuration</p>
          <h1 className="leave-title">User permission management</h1>
          <p className="leave-subtitle">
            Search for an employee and assign or revoke their permissions.
          </p>
        </div>
      </section>

      {error && <div id="leave-error" className="leave-error">{error}</div>}
      {success && <div className="leave-success">{success}</div>}

      <section className="leave-panel">
        <div className="leave-panel-header">
          <div>
            <h2>Search employee</h2>
            <p>Type an employee name  to search and configure permissions.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Search Column */}
          <div className="lg:col-span-1">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Employee Name 
              </label>
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Search Results */}
            {searchQuery && filteredUsers.length > 0 && (
              <div className="mt-4 border border-slate-200 rounded divide-y max-h-96 overflow-y-auto">
                {filteredUsers.map((user) => (
                  <button
                    key={user.userId}
                    onClick={() => handleSelectUser(user)}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-blue-50 transition ${
                      selectedUser?.userId === user.userId ? 'bg-blue-100' : ''
                    }`}
                  >
                    <div className="font-medium text-slate-900">{user.username}</div>
                    <div className="text-xs text-slate-500">ID: {user.userId} • Role: {user.role}</div>
                  </button>
                ))}
              </div>
            )}

            {searchQuery && filteredUsers.length === 0 && (
              <div className="mt-4 p-4 text-sm text-slate-500 bg-slate-50 rounded">
                No users found.
              </div>
            )}
          </div>

          {/* Employee Details Column */}
          <div className="lg:col-span-2">
            {selectedUser ? (
              <div className="border border-slate-200 rounded-lg p-6 bg-slate-50">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    {selectedUser.username}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600">User ID:</span>
                      <p className="font-medium text-slate-900">{selectedUser.userId}</p>
                    </div>
                    <div>
                      <span className="text-slate-600">Role:</span>
                      <p className="font-medium text-slate-900">{selectedUser.role}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Current Permissions
                  </label>
                  
                  {selectedUser.permissions.size > 0 ? (
                    <div className="flex flex-wrap gap-2 mb-6 p-3 bg-white rounded border border-slate-200">
                      {AVAILABLE_PERMISSIONS.map((perm) => (
                        selectedUser.permissions.has(perm.code) && (
                          <span
                            key={perm.code}
                            className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800"
                          >
                            ✔️ {perm.label}
                          </span>
                        )
                      ))}
                    </div>
                  ) : (
                    <div className="mb-6 p-3 bg-slate-100 rounded border border-slate-200 text-xs text-slate-600">
                      No permissions assigned yet.
                    </div>
                  )}

                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Select Permissions
                  </label>
                  <select
                    multiple
                    value={Array.from(selectedUser.permissions || [])}
                    onChange={(event) => {
                      const selectedPerms = Array.from(event.target.selectedOptions, (option) => option.value);
                      handlePermissionChange(selectedPerms);
                    }}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    style={{ minHeight: '150px' }}
                  >
                    {AVAILABLE_PERMISSIONS.map((perm) => (
                      <option key={perm.code} value={perm.code}>
                        {selectedUser.permissions.has(perm.code) ? '✔️ ' : '  '}{perm.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs text-slate-500">
                    Hold Ctrl (or Cmd) to select multiple permissions.
                  </p>
                </div>

                <div className="mt-6 flex gap-3">
                  {hasChanged ? (
                    <>
                      <button
                        type="button"
                        onClick={saveUserPermissions}
                        className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Save permissions
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(users.find((u) => u.userId === selectedUser.userId));
                          setHasChanged(false);
                        }}
                        className="rounded bg-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-400"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <span className="text-sm text-slate-500 py-2">All changes saved</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-slate-300 rounded-lg p-12 text-center bg-slate-50">
                <p className="text-slate-500">
                  Search for an employee to manage their permissions.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PermissionConfigPage;
