import React, { useState, useEffect } from 'react';
import { QrCode, CheckCircle2, ShieldCheck, Printer, Edit3, Clock } from 'lucide-react';
import UpiQrBox from './UpiQrBox';
import { formatINR } from '../utils';

export default function QrPayVerifyTab({
  bills,
  settings,
  isAdmin,
  currentFlat,
  onVerifyUpi,
  onConfirmPaid,
  onUpdateUpi,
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
  const [lastUpdatedBill, setLastUpdatedBill] = useState(null);
  const [editingUpi, setEditingUpi] = useState(false);
  const [upiDraft, setUpiDraft] = useState(settings.upiId || '');

  useEffect(() => {
    setUpiDraft(settings.upiId || '');
  }, [settings.upiId]);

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
    if (res?.bill) setLastUpdatedBill(res.bill);
  };

  const handleSaveUpi = async (e) => {
    e.preventDefault();
    if (!upiDraft.trim() || !upiDraft.includes('@')) {
      onNotify('Enter a valid UPI ID (e.g., treasurer@okaxis)');
      return;
    }
    await onUpdateUpi(upiDraft.trim());
    setEditingUpi(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance Scanner &amp; Payment Verification</h1>
          <p className="page-sub">
            Scan the building QR code, pay to the Treasurer&apos;s UPI ID, and submit your 12-digit UTR for verification.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate('billing')}>
          View All Bills Register
        </button>
      </div>

      {/* Treasurer UPI ID Banner (Admin can change inline) */}
      <div
        className="card"
        style={{
          marginBottom: 18,
          background: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Active Treasurer / Society UPI ID</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
            <code>{settings.upiId || 'Not configured'}</code>
            {settings.treasurerName ? <span style={{ fontSize: 12, fontWeight: 500, color: '#64748b', marginLeft: 8 }}>({settings.treasurerName})</span> : null}
          </div>
        </div>
        {isAdmin && !editingUpi && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingUpi(true)}>
            <Edit3 size={14} /> Change Treasurer UPI ID
          </button>
        )}
        {isAdmin && editingUpi && (
          <form onSubmit={handleSaveUpi} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              className="input"
              required
              placeholder="treasurer@okaxis"
              value={upiDraft}
              onChange={(e) => setUpiDraft(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">Save UPI</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingUpi(false); setUpiDraft(settings.upiId || ''); }}>Cancel</button>
          </form>
        )}
      </div>

      {lastUpdatedBill && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            background: lastUpdatedBill.status === 'Paid' ? '#ecfdf5' : '#fffbeb',
            borderColor: lastUpdatedBill.status === 'Paid' ? '#10b981' : '#f59e0b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {lastUpdatedBill.status === 'Paid' ? <CheckCircle2 size={20} color="#059669" /> : <Clock size={20} color="#d97706" />}
            <div>
              {lastUpdatedBill.status === 'Paid' ? (
                <>
                  <strong>Payment Confirmed &amp; Marked Paid!</strong> Flat {lastUpdatedBill.flatNo} ({lastUpdatedBill.month}) —{' '}
                  {formatINR(lastUpdatedBill.total)} • Ref: <code>{lastUpdatedBill.transactionRef}</code>
                </>
              ) : (
                <>
                  <strong>UTR Submitted for Treasurer Verification!</strong> Flat {lastUpdatedBill.flatNo} ({lastUpdatedBill.month}) —{' '}
                  UTR: <code>{lastUpdatedBill.submittedUtr}</code>. Treasurer will confirm shortly.
                </>
              )}
            </div>
          </div>
          {lastUpdatedBill.status === 'Paid' && (
            <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Print Confirmation
            </button>
          )}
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
                const badgeCls =
                  bill.status === 'Overdue' ? 'badge-red' :
                  bill.status === 'Pending Verification' ? 'badge-blue' : 'badge-amber';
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
                      {bill.submittedUtr && (
                        <div style={{ fontSize: 11, color: '#1d4ed8', marginTop: 2 }}>
                          Submitted UTR: <code>{bill.submittedUtr}</code>
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, fontSize: 15 }}>{formatINR(bill.total)}</div>
                      <span className={`badge ${badgeCls}`}>{bill.status}</span>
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
                  2. Scan QR &amp; Submit Payment — {activeBill.flatNo}
                </h3>
              </div>

              <UpiQrBox
                upiId={settings.upiId}
                payeeName={settings.societyName}
                amount={activeBill.total}
                note={`Maint-${activeBill.flatNo}-${activeBill.month}`}
                onNotify={onNotify}
              />

              {isAdmin && activeBill.status === 'Pending Verification' && activeBill.submittedUtr && (
                <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                  <div style={{ fontSize: 13, marginBottom: 8 }}>
                    Resident submitted UTR: <code>{activeBill.submittedUtr}</code>
                  </div>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={async () => {
                      const updated = await onConfirmPaid(activeBill.id, activeBill.submittedUtr);
                      if (updated) setLastUpdatedBill(updated);
                    }}
                  >
                    <CheckCircle2 size={14} /> Confirm &amp; Mark Paid
                  </button>
                </div>
              )}

              <form onSubmit={handleVerifySubmit} style={{ marginTop: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                  {isAdmin
                    ? '3. Enter 12-Digit UPI UTR to Verify & Mark Paid Immediately'
                    : '3. Enter 12-Digit UPI UTR / Transaction ID (Treasurer will confirm)'}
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
                    <ShieldCheck size={15} /> {isAdmin ? 'Verify & Mark Paid' : 'Submit UTR'}
                  </button>
                </div>
              </form>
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
                  <th>Mode &amp; Verified Ref</th>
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
