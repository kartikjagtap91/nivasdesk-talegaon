import React, { useState, useEffect } from 'react';
import { Save, RotateCcw, Trash2 } from 'lucide-react';

export default function SettingsTab({ settings, onSaveSettings, onClearAll, onResetDemo }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSaveSettings(form);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Building Profile & Billing Settings</h1>
          <p className="page-sub">
            Customize this workspace for any residential society or commercial building in Talegaon Dabhade in 30 seconds.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={onResetDemo}>
            <RotateCcw size={15} /> Load Talegaon Demo Data
          </button>
          <button type="button" className="btn btn-danger-ghost" style={{ border: '1px solid #fecaca' }} onClick={onClearAll}>
            <Trash2 size={15} /> Clear All Lists (Start Empty)
          </button>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field full">
            <label>Society / Building Name</label>
            <input className="input" required value={form.societyName} onChange={(e) => setForm({ ...form, societyName: e.target.value })} />
          </div>
          <div className="form-field full">
            <label>Location / Address</label>
            <input className="input" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="form-field">
            <label>CHS Registration No.</label>
            <input className="input" value={form.registrationNo} onChange={(e) => setForm({ ...form, registrationNo: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Building UPI ID (Used in Maintenance QR Scanner)</label>
            <input className="input" required value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Bank Name & Branch</label>
            <input className="input" value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Opening Bank Balance (₹)</label>
            <input className="input" type="number" value={form.openingBankBalance} onChange={(e) => setForm({ ...form, openingBankBalance: Number(e.target.value) })} />
          </div>
          <div className="form-field">
            <label>Default Monthly Maintenance (₹)</label>
            <input className="input" type="number" value={form.defaultMaintenanceRate} onChange={(e) => setForm({ ...form, defaultMaintenanceRate: Number(e.target.value) })} />
          </div>
          <div className="form-field">
            <label>Default Sinking Fund / Flat (₹)</label>
            <input className="input" type="number" value={form.defaultSinkingFund} onChange={(e) => setForm({ ...form, defaultSinkingFund: Number(e.target.value) })} />
          </div>
          <div className="form-field">
            <label>Secretary Name</label>
            <input className="input" value={form.secretaryName} onChange={(e) => setForm({ ...form, secretaryName: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Treasurer Name</label>
            <input className="input" value={form.treasurerName} onChange={(e) => setForm({ ...form, treasurerName: e.target.value })} />
          </div>
        </div>
        <div className="modal-actions">
          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Save Building Settings
          </button>
        </div>
      </form>
    </div>
  );
}
