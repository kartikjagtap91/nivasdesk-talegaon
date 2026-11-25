import React from 'react';
import {
  Wallet,
  TrendingUp,
  Receipt,
  Wrench,
  AlertTriangle,
  Plus,
  FileSpreadsheet,
  QrCode,
  Zap,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { formatINR } from '../utils';

export default function OverviewTab({ state, isAdmin, currentFlat, onNavigate, onQuickAction, onLoadDemo }) {
  const { settings, units, maintenanceBills, expenses, lightBills, tickets, vendors, monthlyTrend, notices } = state;

  const isEmpty =
    units.length === 0 &&
    expenses.length === 0 &&
    maintenanceBills.length === 0 &&
    lightBills.length === 0;

  const totalCollected = maintenanceBills
    .filter((b) => b.status === 'Paid')
    .reduce((sum, b) => sum + b.total, 0);
  const totalBilled = maintenanceBills.reduce((sum, b) => sum + b.total, 0);
  const pendingAmount = totalBilled - totalCollected;
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const currentBankBalance = Number(settings.openingBankBalance || 0) + totalCollected - totalExpenses;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved');
  const expiringAmcs = vendors.filter((v) => v.status === 'Expiring Soon');
  const unpaidLightCount = lightBills.filter((l) => l.status !== 'Paid').length;
  const collectionPct = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  const byCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});
  const categoryList = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  const myPendingBills = maintenanceBills.filter(
    (b) => b.flatNo === currentFlat && b.status !== 'Paid'
  );

  const maxTrend = Math.max(
    ...(monthlyTrend.length ? monthlyTrend.flatMap((m) => [m.income, m.expense]) : [10000]),
    10000
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isAdmin ? 'Building Command Center' : `Welcome, Flat ${currentFlat}`}
          </h1>
          <p className="page-sub">
            {isAdmin
              ? 'All building expenses, MSEDCL light bills, QR maintenance collection & repairs in one place.'
              : 'Pay maintenance via QR scanner, view transparent building expenses, raise tickets & vote.'}
          </p>
        </div>
      </div>

      {isEmpty && (
        <div
          className="card"
          style={{
            marginBottom: 20,
            background: 'linear-gradient(135deg, #eff6ff, #ecfdf5)',
            borderColor: '#93c5fd'
          }}
        >
          <h3 style={{ margin: '0 0 6px' }}>Clean Building Workspace Ready!</h3>
          <p style={{ margin: '0 0 14px', fontSize: 14, color: '#334155' }}>
            All lists are empty so you can add your real building data—or load the Talegaon sample society anytime to preview everything.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('settings')}>
              1. Set Building Name & UPI ID
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('flats')}>
              2. Add Your Flats
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('lightbills')}>
              3. Add MSEDCL Light Bill
            </button>
            <button className="btn btn-secondary" onClick={onLoadDemo}>
              <Sparkles size={15} /> Load Talegaon Demo Data
            </button>
          </div>
        </div>
      )}

      {!isAdmin && myPendingBills.length > 0 && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            borderColor: '#f59e0b',
            background: '#fffbeb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <strong>Pending Maintenance Due for {currentFlat}:</strong>{' '}
            {formatINR(myPendingBills.reduce((s, b) => s + b.total, 0))} ({myPendingBills.length} bill)
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('qrpay')}>
            Scan QR & Pay Now <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="btn btn-primary" onClick={() => onNavigate('qrpay')}>
          <QrCode size={15} /> Maintenance QR Pay & Verify
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('lightbills')}>
          <Zap size={15} /> MSEDCL Light Bills ({unpaidLightCount} unpaid)
        </button>
        {isAdmin && (
          <button className="btn btn-secondary" onClick={() => onQuickAction('expense')}>
            <Plus size={15} /> Log Building Expense
          </button>
        )}
        <button className="btn btn-secondary" onClick={() => onQuickAction('ticket')}>
          <Wrench size={15} /> Raise Repair Ticket
        </button>
        {isAdmin && (
          <button className="btn btn-secondary" onClick={() => onNavigate('billing')}>
            <FileSpreadsheet size={15} /> Generate Monthly Bills
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">
            <span>Society Cash & Bank</span>
            <Wallet size={16} color="#1d4ed8" />
          </div>
          <div className="kpi-value">{formatINR(currentBankBalance)}</div>
          <div className="kpi-meta">{settings.bankName || 'Set bank in Building Settings'}</div>
        </div>

        <div className="card">
          <div className="kpi-label">
            <span>Dues Collected</span>
            <TrendingUp size={16} color="#059669" />
          </div>
          <div className="kpi-value" style={{ color: '#059669' }}>
            {formatINR(totalCollected)}
          </div>
          <div className="progress-track" style={{ margin: '6px 0' }}>
            <div className="progress-fill" style={{ width: `${collectionPct}%` }} />
          </div>
          <div className="kpi-meta">
            {collectionPct}% collected • {formatINR(pendingAmount)} pending
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">
            <span>Total Expenses Logged</span>
            <Receipt size={16} color="#d97706" />
          </div>
          <div className="kpi-value">{formatINR(totalExpenses)}</div>
          <div className="kpi-meta">{expenses.length} bill entries</div>
        </div>

        <div className="card">
          <div className="kpi-label">
            <span>Tickets & Light Bills</span>
            <Wrench size={16} color="#dc2626" />
          </div>
          <div className="kpi-value">{openTickets.length} Open</div>
          <div className="kpi-meta">
            {unpaidLightCount} unpaid MSEDCL • {expiringAmcs.length} expiring AMC
          </div>
        </div>
      </div>

      {/* Charts & Breakdown */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Monthly Income vs. Expenses</h3>
            <span className="badge badge-blue">Transparency View</span>
          </div>
          {monthlyTrend.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13 }}>
              Monthly trend will populate as bills and expenses accumulate.
            </p>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 190, paddingTop: 12 }}>
                {monthlyTrend.map((m) => {
                  const incH = Math.max(12, Math.round((m.income / maxTrend) * 130));
                  const expH = Math.max(12, Math.round((m.expense / maxTrend) * 130));
                  return (
                    <div key={m.month} style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 5, height: 145 }}>
                        <div title={`Income: ${formatINR(m.income)}`} style={{ width: 14, height: incH, background: '#2563eb', borderRadius: '4px 4px 0 0' }} />
                        <div title={`Expense: ${formatINR(m.expense)}`} style={{ width: 14, height: expH, background: '#10b981', borderRadius: '4px 4px 0 0' }} />
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, color: '#64748b' }}>{m.month}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#64748b', marginTop: 8 }}>
                <span><strong style={{ color: '#2563eb' }}>■</strong> Collections</span>
                <span><strong style={{ color: '#10b981' }}>■</strong> Building Expenses</span>
              </div>
            </>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Where Building Money Goes</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('expenses')}>
              Full Ledger
            </button>
          </div>
          {categoryList.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13 }}>No expenses logged yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {categoryList.map(([cat, amt]) => {
                const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{cat}</span>
                      <span>
                        {formatINR(amt)} <span style={{ color: '#64748b' }}>({pct}%)</span>
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Operational Pulse */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Priority Repair Tickets</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('tickets')}>Manage All</button>
          </div>
          {openTickets.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13 }}>No open repair complaints.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {openTickets.slice(0, 4).map((t) => (
                <div key={t.id} style={{ padding: 10, borderRadius: 9, border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>[{t.flatNo}] {t.title}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{t.category} • Assigned: {t.assignedVendor}</div>
                  </div>
                  <span className={`badge ${t.priority === 'Urgent' ? 'badge-red' : 'badge-amber'}`}>{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">AMC Alerts & Pinned Notices</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('vendors')}>View AMCs</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {expiringAmcs.map((v) => (
              <div key={v.id} style={{ padding: 10, borderRadius: 9, background: '#fffbeb', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <AlertTriangle size={16} color="#d97706" />
                <div><strong>{v.name}</strong> ({v.service}) expires on <strong>{v.expiryDate}</strong></div>
              </div>
            ))}
            {notices.slice(0, 2).map((n) => (
              <div key={n.id} style={{ padding: 10, borderRadius: 9, border: '1px solid #e2e8f0', fontSize: 13 }}>
                <div style={{ fontWeight: 600 }}>{n.title}</div>
                <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>{n.body}</div>
              </div>
            ))}
            {expiringAmcs.length === 0 && notices.length === 0 && (
              <p style={{ color: '#64748b', fontSize: 13 }}>No active AMC alerts or notices.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
