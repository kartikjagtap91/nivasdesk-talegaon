import React, { useState, useEffect } from 'react';
import { QrCode, CheckCircle2, ShieldCheck, Zap, Printer } from 'lucide-react';
import UpiQrBox from './UpiQrBox';
import { formatINR } from '../utils';

export default function QrPayVerifyTab({
  bills,
  settings,
  isAdmin,
  currentFlat,
  onVerifyUpi,
  onSimulateWebhook,
  onNotify,
  onNavigate
}) {
  const unpaidBills = bills.filter((b) => {
    const matchRole = isAdmin || b.flatNo === currentFlat;
    return matchRole && b.status !== 'Paid';
  });

  const paidRecent = bills.filter((b) => {
    const matchRole = isAdmin || b.flatNo === currentFlat;
    return matchRole && b.status === 'Paid';
  });

  const [selectedId, setSelectedId] = useState(unpaidBills[0]?.id || '');
  const [utr, setUtr] = useState('');
  const [lastVerifiedBill, setLastVerifiedBill] = useState(null);

  useEffect(() => {
    if (!unpaidBills.some((b) => b.id === selectedId)) {
      setSelectedId(unpaidBills[0]?.id || '');
    }
  }, [unpaidBills, selectedId]);

  const activeBill = unpaidBills.find((b) => b.id === selectedId) || null;

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!activeBill) return;
    const res = await onVerifyUpi(activeBill.id, utr);
    setUtr('');
    if (res?.bill) setLastVerifiedBill(res.bill);
  };

  const handleWebhookSim = async () => {
    if (!activeBill) return;
    const res = await onSimulateWebhook({
      billId: activeBill.id,
      amount: activeBill.total,
      transactionRef: `GW-${Date.now().toString().slice(-10)}`
    });
    if (res?.bill) setLastVerifiedBill(res.bill);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance Scanner & Payment Verification</h1>
          <p className="page-sub">
            All pending maintenance QR codes and instant payment verification in one place — scan, pay, verify UTR, and get your receipt.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate('billing')}>
          View All Bills Register
        </button>
      </div>

      {lastVerifiedBill && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            background: '#ecfdf5',
            borderColor: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={20} color="#059669" />
            <div>
              <strong>Payment Verified & Marked Paid!</strong> Flat {lastVerifiedBill.flatNo} ({lastVerifiedBill.month}) —{' '}
              {formatINR(lastVerifiedBill.total)} • Ref: <code>{lastVerifiedBill.transactionRef}</code>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Print Confirmation
          </button>
        </div>
      )}

      {unpaidBills.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <CheckCircle2 size={36} color="#059669" style={{ marginBottom: 8 }} />
          <h3 style={{ margin: '0 0 6px' }}>No Pending Maintenance Dues!</h3>
          <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 14px' }}>
            {bills.length === 0
              ? 'Add flats and generate monthly bills first to collect maintenance via QR scanner.'
              : 'All maintenance bills for the selected view are verified and paid.'}
          </p>
          <button className="btn btn-primary" onClick={() => onNavigate('billing')}>
            Go to Maintenance Billing
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {/* Left: Select Unpaid Flat / Bill */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">1. Select Pending Maintenance Bill ({unpaidBills.length})</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {unpaidBills.map((bill) => {
                const selected = bill.id === activeBill?.id;
                return (
                  <button
                    key={bill.id}
                    type="button"
                    onClick={() => setSelectedId(bill.id)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: selected ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      background: selected ? '#eff6ff' : '#ffffff',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        Flat {bill.flatNo} — {bill.residentName}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        Month: {bill.month} • Maint {formatINR(bill.maintenance)} + Sink {formatINR(bill.sinkingFund)} + Water {formatINR(bill.waterCharge)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, fontSize: 15 }}>{formatINR(bill.total)}</div>
                      <span className={`badge ${bill.status === 'Overdue' ? 'badge-red' : 'badge-amber'}`}>
                        {bill.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Live Scanner QR + Verification */}
          {activeBill && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">
                  <QrCode size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  2. Scan QR & Verify Payment — {activeBill.flatNo}
                </h3>
              </div>

              <UpiQrBox
                upiId={settings.upiId}
                payeeName={settings.societyName}
                amount={activeBill.total}
                note={`Maint-${activeBill.flatNo}-${activeBill.month}`}
                onNotify={onNotify}
              />

              <form onSubmit={handleVerifySubmit} style={{ marginTop: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                  3. Enter 12-Digit UPI UTR / Transaction ID to Verify & Mark Paid
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    className="input"
                    style={{ flex: 1, minWidth: 190 }}
                    required
                    placeholder="e.g., 631500918233"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                  />
                  <button type="submit" className="btn btn-success">
                    <ShieldCheck size={15} /> Verify & Mark Paid
                  </button>
                </div>
              </form>

              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 9,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                  color: '#475569'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span>
                    <strong>Live Auto-Verification Ready:</strong> Connect Razorpay / Cashfree / PhonePe webhook to{' '}
                    <code>POST /api/webhooks/upi</code> for zero-typing instant mark-paid.
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleWebhookSim}>
                    <Zap size={13} /> Test Auto-Webhook
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {paidRecent.length > 0 && (
        <div className="card" style={{ marginTop: 18 }}>
          <div className="card-header">
            <h3 className="card-title">Recently Verified Payments ({paidRecent.length})</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Flat</th>
                  <th>Resident</th>
                  <th>Month</th>
                  <th>Amount</th>
                  <th>Mode & Verified Ref</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {paidRecent.slice(0, 6).map((b) => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 700 }}>{b.flatNo}</td>
                    <td>{b.residentName}</td>
                    <td>{b.month}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(b.total)}</td>
                    <td>
                      <span className="badge badge-green">{b.paymentMode}</span>{' '}
                      <code style={{ fontSize: 12 }}>{b.transactionRef}</code>
                    </td>
                    <td>{b.paidAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
