# Permission-Based Leave Management System

## Overview
The leave management system has been refactored from **role-based** to **permission-based** access control. This allows for fine-grained control where admins can dynamically assign permissions to users (e.g., delegate leave type management to a manager if HR is unavailable).

## Changes Made

### 1. **Backend Permission System**
- **Permission.java**: Entity with permission codes (`APPLY_LEAVE`, `APPROVE_LEAVE`, `MANAGE_LEAVE_TYPE`)
- **AppUser.java**: ManyToMany relationship with Permission
- **JWTResponseDTO**: Now includes `permissions` Set<String>
- **CommonController**: Login endpoint returns user permissions
- **AdminController**: 
  - `GET /finsecure/admin/users/permissions` - Get all users with permissions
  - `GET /finsecure/admin/users/{userId}/permissions` - Get specific user permissions
  - `PUT /finsecure/admin/users/{userId}/permissions` - Update user permissions

### 2. **Frontend Changes**

#### **LoginPage.jsx** (Already Updated)
- Stores `userRole` and `userPermissions` in localStorage after login
- Login endpoint returns both role and permissions

#### **useLeaveRole.js** (Refactored)
- **Before**: Probed endpoints to detect role (endpoint-driven)
- **After**: Reads permissions directly from localStorage (permission-driven)
- Returns:
  - `role`: User's role (EMPLOYEE, MANAGER, HR, ADMIN)
  - `permissions`: Set<string> of permission codes
  - `hasPermission(code)`: Helper to check specific permission
  - `loading`: Whether permissions are loaded
  - `error`: Any loading errors

#### **LeavePage.jsx** (Updated)
- Routes components based on permissions instead of role
- Shows:
  - `EmployeeLeavePage` if user has `APPLY_LEAVE`
  - `ManagerLeavePage` if user has only `APPROVE_LEAVE` (no `MANAGE_LEAVE_TYPE`)
  - `HrLeavePage` if user has `MANAGE_LEAVE_TYPE`
  - `AdminLeavePage` if user is ADMIN role

#### **New: PermissionConfigPage.jsx**
- Admin-only configuration page
- Displays grid of all users with their:
  - User ID
  - Username
  - Role
  - Current permissions (checkboxes)
- Admin can toggle permissions and save changes
- Shows confirmation after successful update
- Indicates changes take effect on user's next login

#### **New: permissionUtils.js**
- Utility functions for permission checking:
  - `hasPermission(code)`: Check single permission
  - `hasAnyPermission(codes)`: Check if user has any of the permissions
  - `hasAllPermissions(codes)`: Check if user has all permissions
  - `isAdmin()`: Check if user is admin
  - `PERMISSION_CODES`: Enum of available permissions

#### **App.jsx** (Updated)**
- Added import for `PermissionConfigPage`
- Added navigation link to `/admin/permissions`
- Added route: `<Route path="admin/permissions" element={<ProtectedRoute><PermissionConfigPage /></ProtectedRoute>} />`
- Updated logout to clear: `jwtToken`, `userRole`, `userPermissions`

## Available Permissions

| Code | Description |
|------|---|
| `APPLY_LEAVE` | User can apply for leave |
| `APPROVE_LEAVE` | User can approve leave requests |
| `MANAGE_LEAVE_TYPE` | User can create and update leave types |

## Default Permission Assignments

| Role | Permissions |
|------|---|
| EMPLOYEE | APPLY_LEAVE |
| MANAGER | APPLY_LEAVE, APPROVE_LEAVE |
| HR | APPLY_LEAVE, APPROVE_LEAVE, MANAGE_LEAVE_TYPE |
| ADMIN | APPLY_LEAVE, APPROVE_LEAVE, MANAGE_LEAVE_TYPE |

## How to Use

### For Users
1. **Login**: User credentials authenticate and permissions are stored
2. **Access Leave Module**: Components show/hide based on assigned permissions
3. **Next Login**: If admin changed permissions, user sees updated interface on next login

### For Admin
1. **Navigate to Admin Panel**: Click "ADMIN" in header → "User permission management"
2. **View All Users**: Grid shows all users with their current permissions
3. **Change Permissions**: Toggle checkboxes to add/remove permissions
4. **Save Changes**: Click "Save" button to update
5. **Confirmation**: User will see changes on their next login

## Component Visibility Rules

**EmployeeLeavePage** shows if user has:
- `APPLY_LEAVE` permission
- Displays: Leave balance, apply form, my requests

**ManagerLeavePage** shows if user has:
- `APPROVE_LEAVE` permission (but NOT `MANAGE_LEAVE_TYPE`)
- Displays: Self-service leave (apply, balance, requests) + Approval queue

**HrLeavePage** shows if user has:
- `MANAGE_LEAVE_TYPE` permission (implies HR tier)
- Displays: Leave type management + Self-service + Approval queue

**AdminLeavePage** shows if user has:
- Role = ADMIN
- Displays: Leave type management + HR leave approval queue (NO self-service)

## Example Scenarios

### Scenario 1: HR is unavailable
- Admin accesses Admin panel
- Finds Manager user "Alice"
- Toggles: APPLY_LEAVE + APPROVE_LEAVE + **MANAGE_LEAVE_TYPE** (new)
- Alice now has leave type management capability alongside manager duties

### Scenario 2: Employee needs approval authority
- Admin wants employee "Bob" to approve leaves from their team
- Toggles: APPLY_LEAVE + **APPROVE_LEAVE** (new)
- Bob can now approve leave requests while still being an EMPLOYEE role
- Bob sees Manager-like approval queue

### Scenario 3: Restrict an admin user
- Admin removes all permissions from a user
- User sees: "You do not have access to the leave module"

## API Integration Points

### Frontend Calls Backend
```javascript
// Get all users with permissions (Admin only)
GET /finsecure/admin/users/permissions
Authorization: Bearer {jwtToken}

// Update user's permissions (Admin only)
PUT /finsecure/admin/users/{userId}/permissions
Authorization: Bearer {jwtToken}
Body: ["APPLY_LEAVE", "MANAGE_LEAVE_TYPE"]
```

### Login Flow
```javascript
// Frontend login
POST /finsecure/public/login
Body: { username, password }

// Response includes permissions
Response: {
  token: "jwt...",
  username: "john",
  role: "MANAGER",
  permissions: ["APPLY_LEAVE", "APPROVE_LEAVE"],
  isValid: true
}

// Frontend stores
localStorage.jwtToken = token
localStorage.userRole = role
localStorage.userPermissions = JSON.stringify(permissions)
```

## Migration Notes

- **Old system**: Detected role via endpoint probing
- **New system**: Permissions come from JWT/login response
- **Benefit**: No more N+1 API calls on every page load
- **Benefit**: Dynamic permission assignment without code changes
- **Security**: Permissions stored locally; backend controls actual access via `@PreAuthorize`

## Testing Checklist

- [ ] Admin can access permission configuration page
- [ ] Admin can view all users and their permissions
- [ ] Admin can toggle permissions and save
- [ ] User sees updated components after re-login
- [ ] Employee with only APPLY_LEAVE sees employee page
- [ ] Manager with APPLY_LEAVE + APPROVE_LEAVE sees manager page
- [ ] HR with MANAGE_LEAVE_TYPE sees HR page
- [ ] Logout clears all stored permissions
- [ ] No permissions shows "no access" message
- [ ] Permission combinations work correctly (e.g., manager with MANAGE_LEAVE_TYPE)

## Files Modified/Created

**Created:**
- `src/pages/admin/PermissionConfigPage.jsx` - Admin configuration UI
- `src/utils/permissionUtils.js` - Permission helper functions

**Modified:**
- `src/pages/leave/hooks/useLeaveRole.js` - Permission-based instead of endpoint probing
- `src/pages/leave/LeavePage.jsx` - Route based on permissions
- `src/App.jsx` - Add admin route, clear permissions on logout
- `src/pages/login/LoginPage.jsx` - Already stores permissions (no change needed)

**Untouched but can be enhanced:**
- Leave components (EmployeeLeavePage, ManagerLeavePage, HrLeavePage, AdminLeavePage) - Current logic works with new permission system
