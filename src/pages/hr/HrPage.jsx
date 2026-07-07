import React from 'react';
import { Link } from 'react-router-dom';

function HrPage() {
  // Pretend this comes from login/authentication
  // const userRole = 'HR';

  return (
    <div className="space-y-8 p-6">
      {/* Organization Management */}
      <div className="rounded-md border border-slate-300 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Organization Management
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/hr/companies"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Company Management
          </Link>
          <Link
            to="/hr/departments"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Department Management
          </Link>
          <Link
            to="/hr/projects"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Project Management
          </Link>
        </div>
      </div>

      {/* Employee Management */}
      <div className="rounded-md border border-slate-300 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Employee Management
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/hr/employees"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Employee Directory
          </Link>
          <Link
            to="/hr/allocations"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Employee Allocations
          </Link>
        </div>
      </div>

      {/* HR Operations */}
      <div className="rounded-md border border-slate-300 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          HR Operations
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/hr/escalations"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Escalations
          </Link>
          <Link
            to="/hr/appraisals"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Appraisals
          </Link>
          <Link
            to="/hr/reports"
            className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Reports
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HrPage;
