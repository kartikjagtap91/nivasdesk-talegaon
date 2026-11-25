import React, { useState } from 'react';
import { Plus, Phone, Trash2, AlertTriangle, X } from 'lucide-react';
import { formatINR } from '../utils';

export default function VendorsTab({ vendors, isAdmin, onAddVendor, onDeleteVendor }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    service: '',
    phone: '',
    contractType: 'Annual AMC',
    monthlyOrAnnualCost: '',
    expiryDate: '2027-12-31'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAddVendor(form);
    setForm({ name: '', service: '', phone: '', contractType: 'Annual AMC', monthlyOrAnnualCost: '', expiryDate: '2027-12-31' });
    setShowModal(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vendors & AMC Contract Tracker</h1>
          <p className="page-sub">
            Trusted Talegaon plumbers, electricians, water tanker suppliers, and lift/fire AMC renewal tracking.
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={15} /> Add Vendor / AMC
          </button>
        )}
      </div>

      <div className="grid-3">
        {vendors.map((v) => (
          <div key={v.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{v.name}</div>
                <div style={{ fontSize: 13, color: '#64748b' }}>{v.service}</div>
              </div>
              <span className={`badge ${v.status === 'Expiring Soon' ? 'badge-amber' : 'badge-green'}`}>
                {v.status === 'Expiring Soon' && <AlertTriangle size={11} />} {v.status}
              </span>
            </div>

            <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4, color: '#334155' }}>
              <div>Contract: <strong>{v.contractType}</strong></div>
              <div>Rate / Cost: <strong>{formatINR(v.monthlyOrAnnualCost)}</strong></div>
              <div>Renewal / Valid Till: <strong>{v.expiryDate}</strong></div>
              {v.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={13} color="#1d4ed8" /> <strong>{v.phone}</strong>
                </div>
              )}
            </div>

            {isAdmin && (
              <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-danger-ghost btn-sm" onClick={() => onDeleteVendor(v.id)}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Vendor / AMC Contract</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Vendor / Company Name</label>
                  <input className="input" required placeholder="e.g., Maval Borewell & Pump Services" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Service Provided</label>
                  <input className="input" required placeholder="e.g., Water Motor & Borewell Repair" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Phone Number</label>
                  <input className="input" placeholder="98XXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Contract Type</label>
                  <select className="select" value={form.contractType} onChange={(e) => setForm({ ...form, contractType: e.target.value })}>
                    <option>Annual AMC</option>
                    <option>Monthly Retainer</option>
                    <option>On-Demand</option>
                    <option>Per-Visit</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Contract Cost (₹)</label>
                  <input className="input" type="number" value={form.monthlyOrAnnualCost} onChange={(e) => setForm({ ...form, monthlyOrAnnualCost: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Expiry / Renewal Date</label>
                  <input className="input" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
