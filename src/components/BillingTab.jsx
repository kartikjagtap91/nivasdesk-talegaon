import React, { useState } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  MessageSquare,
  Printer,
  Copy,
  Download,
  Trash2,
  X,
  QrCode
} from 'lucide-react';
import { formatINR, buildWhatsAppReminder, exportToCsv } from '../utils';

export default function BillingTab({
  bills,
  settings,
  isAdmin,
  currentFlat,
  onGenerateBills,
  onTogglePaid,
  onDeleteBill,
  onOpenQrPay,
  onNotify
}) {
  const months = Array.from(new Set(bills.map((b) => b.month))).sort().reverse();
  const [selectedMonth, setSelectedMonth] = useState(months[0] || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showGenModal, setShowGenModal] = useState(false);
  const [genForm, setGenForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    sinkingFund: settings.defaultSinkingFund || 300,
    waterCharge: settings.waterChargePerUnit || 250
  });
  const [receiptBill, setReceiptBill] = useState(null);
  const [payModalBill, setPayModalBill] = useState(null);
  const [payMode, setPayMode] = useState('UPI');
  const [payRef, setPayRef] = useState('');

  const effectiveMonth = months.includes(selectedMonth) ? selectedMonth : months[0] || '';

  const visibleBills = bills.filter((b) => {
    const matchRole = isAdmin || b.flatNo === currentFlat;
    const matchMonth = !effectiveMonth || b.month === effectiveMonth;
    const matchStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchRole && matchMonth && matchStatus;
  });

  const paidSum = visibleBills.filter((b) => b.status === 'Paid').reduce((s, b) => s + b.total, 0);
  const dueSum = visibleBills.filter((b) => b.status !== 'Paid').reduce((s, b) => s + b.total, 0);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const res = await onGenerateBills(genForm);
    setSelectedMonth(genForm.month);
    setShowGenModal(false);
    onNotify(`Generated ${res.created} maintenance bills for ${genForm.month}`);
  };

  const handleConfirmPay = async (e) => {
    e.preventDefault();
    await onTogglePaid(payModalBill.id, {
      status: 'Paid',
      paymentMode: payMode,
      transactionRef: payRef || `${payMode}-${Date.now().toString().slice(-6)}`
    });
    setPayModalBill(null);
    setPayRef('');
  };

  const handleCopyReminder = async (bill) => {
    const text = buildWhatsAppReminder(bill, settings);
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`WhatsApp reminder copied for ${bill.flatNo}`);
    } catch {
      onNotify(`Reminder ready for ${bill.flatNo}`);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Monthly Maintenance Dues & Receipts</h1>
          <p className="page-sub">
            Generate monthly society bills in 1 click, collect via the unified QR Scanner ({settings.upiId}), and send instant WhatsApp reminders.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={onOpenQrPay}>
            <QrCode size={15} /> Open QR Scanner Hub
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => exportToCsv(`maintenance-${effectiveMonth || 'all'}.csv`, visibleBills)}
          >
            <Download size={15} /> Export Dues CSV
          </button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowGenModal(true)}>
              <FileSpreadsheet size={15} /> Generate Monthly Bills
            </button>
          )}
        </div>
      </div>

      <div className="toolbar">
        {months.length > 0 && (
          <select
            className="select"
            value={effectiveMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>Billing Month: {m}</option>
            ))}
          </select>
        )}
        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Overdue">Overdue</option>
        </select>
        <span className="badge badge-green" style={{ padding: '7px 12px', fontSize: 13 }}>
          Collected: {formatINR(paidSum)}
        </span>
        <span className="badge badge-amber" style={{ padding: '7px 12px', fontSize: 13 }}>
          Pending: {formatINR(dueSum)}
        </span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Flat</th>
              <th>Resident</th>
              <th>Breakdown (Maint + Sink + Water)</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleBills.map((bill) => (
              <tr key={bill.id}>
                <td style={{ fontWeight: 700 }}>{bill.flatNo}</td>
                <td>{bill.residentName}</td>
                <td style={{ fontSize: 12, color: '#64748b' }}>
                  {formatINR(bill.maintenance)} + {formatINR(bill.sinkingFund)} + {formatINR(bill.waterCharge)}
                  {bill.penalty > 0 && ` + ${formatINR(bill.penalty)} late`}
                </td>
                <td style={{ fontWeight: 700 }}>{formatINR(bill.total)}</td>
                <td>
                  <span
                    className={`badge ${
                      bill.status === 'Paid'
                        ? 'badge-green'
                        : bill.status === 'Overdue'
                        ? 'badge-red'
                        : 'badge-amber'
                    }`}
                  >
                    {bill.status}
                  </span>
                  {bill.paidAt && (
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                      {bill.paymentMode} • {bill.paidAt}
                    </div>
                  )}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {bill.status === 'Paid' ? (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setReceiptBill(bill)}
                      >
                        <Printer size={13} /> Receipt
                      </button>
                    ) : (
                      <>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={onOpenQrPay}
                        >
                          <QrCode size={13} /> Scan QR & Pay
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => setPayModalBill(bill)}
                            >
                              <CheckCircle2 size={13} /> Mark Paid
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleCopyReminder(bill)}
                              title="Copy WhatsApp payment reminder"
                            >
                              <MessageSquare size={13} /> Remind
                            </button>
                          </>
                        )}
                      </>
                    )}
                    {isAdmin && (
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => onDeleteBill(bill.id)}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {visibleBills.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 28 }}>
                  No maintenance bills yet. Add flats in Flats & Parking, then click Generate Monthly Bills.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Generate Monthly Bills Modal */}
      {showGenModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Generate Monthly Bills (All Flats)</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowGenModal(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleGenerate}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Billing Month (YYYY-MM)</label>
                  <input
                    className="input"
                    type="month"
                    required
                    value={genForm.month}
                    onChange={(e) => setGenForm({ ...genForm, month: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Sinking Fund / Flat (₹)</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={genForm.sinkingFund}
                    onChange={(e) => setGenForm({ ...genForm, sinkingFund: Number(e.target.value) })}
                  />
                </div>
                <div className="form-field">
                  <label>Water Charge / Occupied Flat (₹)</label>
                  <input
                    className="input"
                    type="number"
                    required
                    value={genForm.waterCharge}
                    onChange={(e) => setGenForm({ ...genForm, waterCharge: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowGenModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Bills</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Paid Modal */}
      {payModalBill && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Record Payment — Flat {payModalBill.flatNo}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setPayModalBill(null)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleConfirmPay}>
              <p style={{ margin: '0 0 12px', fontSize: 14 }}>
                Resident: <strong>{payModalBill.residentName}</strong> • Amount: <strong>{formatINR(payModalBill.total)}</strong>
              </p>
              <div className="form-grid">
                <div className="form-field">
                  <label>Payment Mode</label>
                  <select className="select" value={payMode} onChange={(e) => setPayMode(e.target.value)}>
                    <option>UPI</option>
                    <option>NEFT</option>
                    <option>Cheque</option>
                    <option>Cash</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>UTR / Transaction Reference</label>
                  <input
                    className="input"
                    placeholder="e.g., UPI-63150091"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setPayModalBill(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">Confirm Payment & Issue Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptBill && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header no-print">
              <h3>Official Society Payment Receipt</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setReceiptBill(null)}>
                <X size={15} />
              </button>
            </div>
            <div className="receipt-box">
              <div style={{ textAlign: 'center', marginBottom: 14 }}>
                <strong style={{ fontSize: 16 }}>{settings.societyName}</strong>
                <div style={{ fontSize: 12, color: '#64748b' }}>{settings.tagline}</div>
                {settings.registrationNo && (
                  <div style={{ fontSize: 11, color: '#64748b' }}>Reg No: {settings.registrationNo}</div>
                )}
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #cbd5e1', margin: '10px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span>Flat No: <strong>{receiptBill.flatNo}</strong></span>
                <span>Month: <strong>{receiptBill.month}</strong></span>
              </div>
              <div style={{ fontSize: 13, marginBottom: 10 }}>
                Received with thanks from: <strong>{receiptBill.residentName}</strong>
              </div>
              <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Monthly Maintenance</span><span>{formatINR(receiptBill.maintenance)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Sinking Fund</span><span>{formatINR(receiptBill.sinkingFund)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Water Charges</span><span>{formatINR(receiptBill.waterCharge)}</span>
                </div>
                {receiptBill.penalty > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Late Fee</span><span>{formatINR(receiptBill.penalty)}</span>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px solid #cbd5e1', margin: '6px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 15 }}>
                  <span>Total Paid</span><span>{formatINR(receiptBill.total)}</span>
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 12 }}>
                Mode: {receiptBill.paymentMode} • Ref: {receiptBill.transactionRef} • Paid on {receiptBill.paidAt}
              </div>
            </div>
            <div className="modal-actions no-print">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Receipt: ${settings.societyName} | Flat ${receiptBill.flatNo} | ${receiptBill.month} | Paid ${formatINR(receiptBill.total)} (${receiptBill.transactionRef})`
                  );
                  onNotify('Receipt summary copied');
                }}
              >
                <Copy size={14} /> Copy Text
              </button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                <Printer size={14} /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
