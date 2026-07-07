import React from 'react';

const LeaveBalanceCards = ({ balances }) => {
  if (balances.length === 0) {
    return <div className="leave-empty-state">No leave balance data is available.</div>;
  }

  return (
    <section className="leave-summary-grid">
      {balances.map((balance) => (
        <article key={balance.leaveTypeId} className="leave-summary-card">
          <div className="leave-summary-card-head">
            <h2>{balance.leaveTypeName}</h2>
            <span className={balance.unpaid ? 'leave-pill leave-pill-warning' : 'leave-pill leave-pill-success'}>
              {balance.unpaid ? 'Unpaid' : 'Paid'}
            </span>
          </div>
          <p className="leave-validity">Valid till {balance.validTill || 'open ended'}</p>
          <div className="leave-stat-grid">
            <div><strong>{balance.totalLeaves}</strong><span>Total</span></div>
            <div><strong>{balance.usedLeaves}</strong><span>Used</span></div>
            <div><strong>{balance.remainingLeaves}</strong><span>Remaining</span></div>
          </div>
        </article>
      ))}
    </section>
  );
};

export default LeaveBalanceCards;
