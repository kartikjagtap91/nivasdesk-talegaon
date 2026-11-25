import React, { useState } from 'react';
import { Zap, ExternalLink, CheckCircle2, Trash2, QrCode, X } from 'lucide-react';
import UpiQrBox from './UpiQrBox';
import { formatINR } from '../utils';

const MSEDCL_PORTAL_URL = 'https://wss.mahadiscom.in/wss/wss?uiActionName=getViewPayBill';

export default function LightBillsTab({
  lightBills,
  settings,
  isAdmin,
  onAddLightBill,
  onPayLightBill,
  onDeleteLightBill,
  onNotify
}) {
  const [form, setForm] = useState({
    consumerNo: '',
    buCode: '4654',
    meterLabel: 'Common Corridor & Lift Meter',
    billingMonth: new Date().toISOString().slice(0, 7),
    unitsConsumed: '',
    dueDate: '',
    amount: ''
  });
  const [payBill, setPayBill] = useState(null);
  const [payRef, setPayRef] = useState('');
  const [payMode, setPayMode] = useState('UPI');

  const handleOpenOfficial = () => {
    if (form.consumerNo) {
      navigator.clipboard?.writeText(form.consumerNo);
      onNotify(`Consumer No ${form.consumerNo} copied! Paste it on the MSEDCL portal.`);
    }
    window.open(MSEDCL_PORTAL_URL, '_blank', 'noopener,noreferrer');
  };

  const handleFillSample = () => {
    setForm({
      consumerNo: form.consumerNo || '170010928374',
      buCode: form.buCode || '4654',
      meterLabel: form.meterLabel || 'Common Corridor & Lift Meter',
      billingMonth: new Date().toISOString().slice(0, 7),
      unitsConsumed: '580',
      dueDate: '2026-12-05',
      amount: '6420'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAddLightBill(form);
    setForm({ ...form, consumerNo: '', unitsConsumed: '', amount: '' });
  };

  const handleConfirmPay = async (e) => {
    e.preventDefault();
    await onPayLightBill(payBill.id, { transactionRef: payRef, paymentMode: payMode });
    setPayBill(null);
    setPayRef('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">MSEDCL (Mahavitaran) Light Bills</h1>
          <p className="page-sub">
            Enter your building's 12-digit MSEDCL Consumer Number, view bill details, pay via UPI/BBPS, and auto-record into Expenses.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleOpenOfficial}>
          <ExternalLink size={15} /> Open Official MSEDCL Portal
        </button>
      </div>

      {/* Add / Lookup Light Bill Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h3 className="card-title">
            <Zap size={16} color="#d97706" style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Add / Look Up Building Electricity Bill
          </h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleFillSample}>
            Fill Sample MSEDCL Values
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>12-Digit MSEDCL Consumer Number</label>
              <input
                className="input"
                required
                placeholder="e.g., 170010928374"
                value={form.consumerNo}
                onChange={(e) => setForm({ ...form, consumerNo: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Billing Unit (BU) Code (Talegaon: 4654)</label>
              <input
                className="input"
                placeholder="4654"
                value={form.buCode}
                onChange={(e) => setForm({ ...form, buCode: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Meter Label (Common / Lift / Borewell)</label>
              <input
                className="input"
                required
                value={form.meterLabel}
                onChange={(e) => setForm({ ...form, meterLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Billing Month</label>
              <input
                className="input"
                type="month"
                value={form.billingMonth}
                onChange={(e) => setForm({ ...form, billingMonth: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Units Consumed (kWh)</label>
              <input
                className="input"
                type="number"
                placeholder="e.g., 580"
                value={form.unitsConsumed}
                onChange={(e) => setForm({ ...form, unitsConsumed: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Due Date</label>
              <input
                className="input"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Bill Amount (₹)</label>
              <input
                className="input"
                type="number"
                min="1"
                required
                placeholder="e.g., 6420"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              Note: Live one-click bill fetch requires an authorized BBPS API key (Setu/Razorpay/Cashfree). You can check the official portal above and save any bill here.
            </span>
            <button type="submit" className="btn btn-primary">
              Save & View Light Bill
            </button>
          </div>
        </form>
      </div>

      {/* Saved / Viewed Light Bills */}
      {lightBills.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 30, color: '#64748b' }}>
          No MSEDCL light bills added yet. Enter a Consumer Number above to view and pay a bill.
        </div>
      ) : (
        <div className="grid-2">
          {lightBills.map((bill) => (
            <div key={bill.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{bill.meterLabel}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    Consumer No: <strong>{bill.consumerNo}</strong> • BU: <strong>{bill.buCode}</strong>
                  </div>
                </div>
                <span className={`badge ${bill.status === 'Paid' ? 'badge-green' : 'badge-amber'}`}>
                  {bill.status}
                </span>
              </div>

              <div
                style={{
                  margin: '14px 0',
                  padding: 12,
                  borderRadius: 9,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 8,
                  fontSize: 13
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Bill Amount</div>
                  <strong style={{ fontSize: 17 }}>{formatINR(bill.amount)}</strong>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Units / Month</div>
                  <strong>{bill.unitsConsumed || 0} kWh</strong>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{bill.billingMonth}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Due Date</div>
                  <strong>{bill.dueDate}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {bill.status === 'Paid' ? (
                  <div style={{ fontSize: 12, color: '#059669', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <CheckCircle2 size={14} /> Paid on {bill.paidAt} • Ref: <code>{bill.transactionRef}</code> (Logged in Expenses)
                  </div>
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => setPayBill(bill)}>
                    <QrCode size={14} /> Pay Light Bill & Sync Expense
                  </button>
                )}

                {isAdmin && (
                  <button className="btn btn-danger-ghost btn-sm" onClick={() => onDeleteLightBill(bill.id)}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {payBill && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Pay MSEDCL Light Bill</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setPayBill(null)}><X size={15} /></button>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: '#475569' }}>
              Consumer <strong>{payBill.consumerNo}</strong> (BU {payBill.buCode}) — {payBill.meterLabel}
            </p>
            <UpiQrBox
              upiId={settings.upiId}
              payeeName="MSEDCL / Society Utility"
              amount={payBill.amount}
              note={`MSEDCL-${payBill.consumerNo}`}
              onNotify={onNotify}
            />
            <form onSubmit={handleConfirmPay} style={{ marginTop: 14 }}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Payment Mode</label>
                  <select className="select" value={payMode} onChange={(e) => setPayMode(e.target.value)}>
                    <option>UPI</option>
                    <option>BBPS / Mahavitaran</option>
                    <option>NEFT</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>UTR / Payment Ref No.</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., 631500918233"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setPayBill(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">Mark Paid & Add to Expenses</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
