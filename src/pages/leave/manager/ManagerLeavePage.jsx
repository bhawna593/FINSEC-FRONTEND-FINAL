import React from 'react';
import ApproverLeavePanel from '../shared/ApproverLeavePanel';

const ManagerLeavePage = () => (
  <ApproverLeavePanel
    heroEyebrow="Manager approval queue"
    heroTitle="Approve employee leave requests and manage your own leave"
    heroSubtitle="Managers can apply for leave too. Their own requests are handled like any employee request, while the queue shows employee leave submissions."
    queueLabel="Employee leave requests"
    queueDescription="Review employee-submitted requests from your company and department. The backend returns only the queue that the logged-in approver can action."
    selfApplyHeading="Apply for leave"
    selfApplyDescription="Submit your own leave requests as a manager user."
    selfRequestsHeading="My leave requests"
    selfRequestsDescription="Track and cancel your own leave requests while you manage the team queue."
    queueSectionId="manager-queue"
  />
);

export default ManagerLeavePage;
