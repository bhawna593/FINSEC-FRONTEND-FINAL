import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'

import AssetsPage from './pages/assets/AssetsPage'
import BankManagementPage from './pages/finance/BankManagementPage'
import CardManagementPage from './pages/finance/CardManagementPage'
import FinancePage from './pages/finance/FinancePage'
import HrPage from './pages/hr/HrPage'
import CompanyManagementPage from './pages/hr/companies/CompanyManagementPage'
import DepartmentManagementPage from './pages/hr/departments/DepartmentManagementPage'
import ProjectManagementPage from './pages/hr/projects/ProjectManagementPage'
import EmployeeDirectoryPage from './pages/hr/employees/EmployeeDirectoryPage'
import EmployeeRegistrationPage from './pages/hr/employees/EmployeeRegistrationPage'
import EmployeeAllocationsPage from './pages/hr/allocations/EmployeeAllocationsPage'
import EscalationsPage from './pages/hr/escalations/EscalationsPage'
import AppraisalsPage from './pages/hr/appraisals/AppraisalsPage'
import HrReportsPage from './pages/hr/reports/ReportsPage'
import InsurancePage from './pages/insurance/InsurancePage'
import InvestmentManagementPage from './pages/finance/InvestmentManagementPage'
import LoginPage from './pages/login/LoginPage'
import LeavePage from './pages/leave/LeavePage'
import ProfilePage from './pages/profile/ProfilePage'
import PermissionConfigPage from './pages/admin/PermissionConfigPage'
import ReportsPage from './pages/finance/ReportsPage'
import SalaryProcessingPage from './pages/finance/SalaryProcessingPage'
import TimesheetPage from './pages/timesheet/TimesheetPage'
import TrainingPage from './pages/training/TrainingPage'
import ProtectedRoute from './components/ProtectedRoute'
import AcceptInvitationPage from './pages/AcceptInvitationPage'
import CompanySettingsPage from './pages/companyAdmin/CompanySettingsPage'

function App() {
  const location = useLocation()
  const hasToken = Boolean(localStorage.getItem('jwtToken'))
  const userRole = localStorage.getItem('userRole')
  const isAdmin = userRole === 'ADMIN'
  const isHR = userRole === 'HR'
  const isCompanyAdmin = userRole === 'COMPANY_ADMIN'
  const isHROrAdmin = isAdmin || isHR
  const showLogoutButton = hasToken && location.pathname !== '/login'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-1 flex-wrap gap-2">
            <Link to="/leave" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              LEAVE
            </Link>
            <Link to="/hr" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              HR
            </Link>
            <Link to="/finance" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              FINANCE
            </Link>
            <Link to="/training" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              TRAINING
            </Link>
            <Link to="/timesheet" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              TIMESHEET
            </Link>
            <Link to="/assets" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              ASSETS
            </Link>
            <Link to="/insurance" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              INSURANCE
            </Link>
            <Link to="/profile" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              PROFILE
            </Link>
            {isAdmin && (
              <Link to="/admin/permissions" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 bg-blue-50 border-blue-300 text-blue-700">
                ADMIN
              </Link>
            )}
            {isCompanyAdmin && (
              <Link to="/company/settings" className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 bg-green-50 border-green-300 text-green-700">
                COMPANY SETTINGS
              </Link>
            )}
          </nav>

          {showLogoutButton && (
            <Link
              to="/login"
              className="rounded border border-slate-900 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              onClick={() => {
                localStorage.removeItem('jwtToken');
                localStorage.removeItem('userRole');
                localStorage.removeItem('userPermissions');
              }}
            >
              Logout
            </Link>
          )}
          {!hasToken && (
            <Link
              to="/login"
              className="rounded border border-slate-900 bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Login
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="hr" element={<ProtectedRoute><HrPage /></ProtectedRoute>} />
          <Route path="hr/companies" element={<ProtectedRoute><CompanyManagementPage /></ProtectedRoute>} />
          <Route path="hr/departments" element={<ProtectedRoute><DepartmentManagementPage /></ProtectedRoute>} />
          <Route path="hr/projects" element={<ProtectedRoute><ProjectManagementPage /></ProtectedRoute>} />
          <Route path="hr/employees" element={<ProtectedRoute><EmployeeDirectoryPage /></ProtectedRoute>} />
          <Route path="hr/employees/register" element={<ProtectedRoute><EmployeeRegistrationPage /></ProtectedRoute>} />
          <Route path="hr/allocations" element={<ProtectedRoute><EmployeeAllocationsPage /></ProtectedRoute>} />
          <Route path="hr/escalations" element={<ProtectedRoute><EscalationsPage /></ProtectedRoute>} />
          <Route path="hr/appraisals" element={<ProtectedRoute><AppraisalsPage /></ProtectedRoute>} />
          <Route path="hr/reports" element={<ProtectedRoute><HrReportsPage /></ProtectedRoute>} />
          <Route path="finance" element={<ProtectedRoute><FinancePage /></ProtectedRoute>} />
          <Route path="finance/bank-management" element={<ProtectedRoute><BankManagementPage /></ProtectedRoute>} />
          <Route path="finance/investment-management" element={<ProtectedRoute><InvestmentManagementPage /></ProtectedRoute>} />
          <Route path="finance/card-management" element={<ProtectedRoute><CardManagementPage /></ProtectedRoute>} />
          <Route path="finance/salary-processing" element={<ProtectedRoute><SalaryProcessingPage /></ProtectedRoute>} />
          <Route path="finance/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
          <Route path="training" element={<ProtectedRoute><TrainingPage /></ProtectedRoute>} />
          <Route path="timesheet" element={<ProtectedRoute><TimesheetPage /></ProtectedRoute>} />
          <Route path="assets" element={<ProtectedRoute><AssetsPage /></ProtectedRoute>} />
          <Route path="insurance" element={<ProtectedRoute><InsurancePage /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="leave" element={<ProtectedRoute><LeavePage /></ProtectedRoute>} />
          <Route path="admin/permissions" element={<ProtectedRoute><PermissionConfigPage /></ProtectedRoute>} />
          <Route path="company/settings" element={<ProtectedRoute requiredRole={'COMPANY_ADMIN'}><CompanySettingsPage /></ProtectedRoute>} />
          <Route path="login" element={<LoginPage />} />
          <Route path="accept-invite/:token" element={<AcceptInvitationPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
