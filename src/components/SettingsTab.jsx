import React, { useState, useEffect } from 'react';
import { Save, RotateCcw, Trash2, KeyRound } from 'lucide-react';

export default function SettingsTab({ settings, onSaveSettings, onClearAll, onResetDemo }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSaveSettings(form);
  };

  const handleResetConfirm = () => {
    if (window.confirm('Replace current society data with Talegaon Demo Data? Any existing bills/expenses in this society will be overwritten.')) {
      onResetDemo();
    }
  };

  const handleClearConfirm = () => {
    if (window.confirm('Clear all lists (flats, bills, expenses, tickets) to start fresh? This cannot be undone.')) {
      onClearAll();
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Building Profile, Society Code &amp; UPI Settings</h1>
          <p className="page-sub">
            Only the Committee Head / Treasurer can change these settings.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleResetConfirm}>
            <RotateCcw size={15} /> Load Demo Data
          </button>
          <button type="button" className="btn btn-danger-ghost" style={{ border: '1px solid #fecaca' }} onClick={handleClearConfirm}>
            <Trash2 size={15} /> Clear All Lists
          </button>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field full">
            <label>Society / Building Name</label>
            <input className="input" required value={form.societyName || ''} onChange={(e) => setForm({ ...form, societyName: e.target.value })} />
          </div>
          <div className="form-field">
            <label>
              <KeyRound size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Society Code (Share with Residents to Enter without Signup)
            </label>
            <input
              className="input"
              required
              style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}
              value={form.societyCode || ''}
              onChange={(e) => setForm({ ...form, societyCode: e.target.value.toUpperCase() })}
            />
          </div>
          <div className="form-field">
            <label>Treasurer / Building UPI ID (Used in Maintenance QR Scanner)</label>
            <input className="input" required placeholder="treasurer@okaxis" value={form.upiId || ''} onChange={(e) => setForm({ ...form, upiId: e.target.value })} />
          </div>
          <div className="form-field full">
            <label>Location / Address</label>
            <input className="input" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="form-field">
            <label>CHS Registration No.</label>
            <input className="input" value={form.registrationNo || ''} onChange={(e) => setForm({ ...form, registrationNo: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Bank Name &amp; Branch</label>
            <input className="input" value={form.bankName || ''} onChange={(e) => setForm({ ...form, bankName: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Opening Bank Balance (₹)</label>
            <input className="input" type="number" value={form.openingBankBalance ?? 0} onChange={(e) => setForm({ ...form, openingBankBalance: Number(e.target.value) })} />
          </div>
          <div className="form-field">
            <label>Default Monthly Maintenance (₹)</label>
            <input className="input" type="number" value={form.defaultMaintenanceRate ?? 0} onChange={(e) => setForm({ ...form, defaultMaintenanceRate: Number(e.target.value) })} />
          </div>
          <div className="form-field">
            <label>Default Sinking Fund / Flat (₹)</label>
            <input className="input" type="number" value={form.defaultSinkingFund ?? 0} onChange={(e) => setForm({ ...form, defaultSinkingFund: Number(e.target.value) })} />
          </div>
          <div className="form-field">
            <label>Secretary / Head Name</label>
            <input className="input" value={form.secretaryName || ''} onChange={(e) => setForm({ ...form, secretaryName: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Treasurer Name</label>
            <input className="input" value={form.treasurerName || ''} onChange={(e) => setForm({ ...form, treasurerName: e.target.value })} />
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
