import React, { useState } from 'react';
import { Plus, Search, Download, Trash2, X } from 'lucide-react';
import { formatINR, exportToCsv } from '../utils';

const CATEGORIES = [
  'Electricity (MSEDCL)',
  'Water Tanker',
  'Security & Staff',
  'Housekeeping',
  'Lift & DG AMC',
  'Repairs & Plumbing',
  'Garden & STP',
  'Other'
];

export default function ExpensesTab({ expenses, isAdmin, onAddExpense, onDeleteExpense, showModalExternal, onCloseExternalModal }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: CATEGORIES[0],
    title: '',
    vendor: '',
    amount: '',
    paymentMode: 'UPI',
    receiptNo: '',
    notes: ''
  });

  const modalOpen = showModal || showModalExternal;
  const closeModal = () => {
    setShowModal(false);
    if (onCloseExternalModal) onCloseExternalModal();
  };

  const filtered = expenses.filter((e) => {
    const matchesCat = catFilter === 'All' || e.category === catFilter;
    const q = search.toLowerCase();
    const matchesQ =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.vendor.toLowerCase().includes(q) ||
      e.receiptNo.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const totalShown = filtered.reduce((s, e) => s + e.amount, 0);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    await onAddExpense(form);
    setForm({
      date: new Date().toISOString().slice(0, 10),
      category: CATEGORIES[0],
      title: '',
      vendor: '',
      amount: '',
      paymentMode: 'UPI',
      receiptNo: '',
      notes: ''
    });
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Building Expenses & Transparency Ledger</h1>
          <p className="page-sub">
            Every rupee spent by the society with vendor details and bill references — visible to residents for zero disputes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={() => exportToCsv('society-expenses.csv', filtered)}
          >
            <Download size={15} /> Export Audit CSV
          </button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={15} /> Add Expense
            </button>
          )}
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            className="input"
            placeholder="Search by expense title, vendor, or receipt number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <div className="badge badge-blue" style={{ padding: '8px 12px', fontSize: 13 }}>
          Total Shown: {formatINR(totalShown)}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Expense Details</th>
              <th>Vendor</th>
              <th>Mode & Receipt</th>
              <th>Amount</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((exp) => (
              <tr key={exp.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{exp.date}</td>
                <td><span className="badge badge-gray">{exp.category}</span></td>
                <td>
                  <div style={{ fontWeight: 600 }}>{exp.title}</div>
                  {exp.notes && <div style={{ fontSize: 12, color: '#64748b' }}>{exp.notes}</div>}
                </td>
                <td>{exp.vendor}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{exp.paymentMode}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>#{exp.receiptNo}</div>
                </td>
                <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatINR(exp.amount)}</td>
                {isAdmin && (
                  <td>
                    <button
                      className="btn btn-danger-ghost"
                      title="Delete expense"
                      onClick={() => onDeleteExpense(exp.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', color: '#64748b', padding: 28 }}>
                  No expenses match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Log Building Expense</h3>
              <button className="btn btn-secondary btn-sm" onClick={closeModal}><X size={15} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Date</label>
                  <input
                    className="input"
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <select
                    className="select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field full">
                  <label>Expense Title</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., 2x 10,000L Water Tankers or Lift Sensor Repair"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Vendor / Payee</label>
                  <input
                    className="input"
                    placeholder="e.g., Sahyadri Water Suppliers"
                    value={form.vendor}
                    onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Amount (₹)</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    placeholder="2400"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Payment Mode</label>
                  <select
                    className="select"
                    value={form.paymentMode}
                    onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                  >
                    <option>UPI</option>
                    <option>NEFT</option>
                    <option>Cheque</option>
                    <option>Cash</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Bill / Receipt No.</label>
                  <input
                    className="input"
                    placeholder="Optional (auto-generated if blank)"
                    value={form.receiptNo}
                    onChange={(e) => setForm({ ...form, receiptNo: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label>Notes for Residents</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    placeholder="Optional context for transparency"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
