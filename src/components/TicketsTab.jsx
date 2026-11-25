import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

const TICKET_CATS = ['Plumbing', 'Electrical', 'Lift', 'Water', 'Parking', 'Security', 'Housekeeping', 'General'];

export default function TicketsTab({
  tickets,
  vendors,
  units,
  isAdmin,
  currentFlat,
  onAddTicket,
  onUpdateTicket,
  showModalExternal,
  onCloseExternalModal
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    flatNo: isAdmin ? 'A-101' : currentFlat,
    category: 'Plumbing',
    priority: 'Medium',
    title: '',
    description: ''
  });

  const modalOpen = showModal || showModalExternal;
  const closeModal = () => {
    setShowModal(false);
    if (onCloseExternalModal) onCloseExternalModal();
  };

  const filtered = tickets.filter((t) => statusFilter === 'All' || t.status === statusFilter);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAddTicket({ ...form, flatNo: isAdmin ? form.flatNo : currentFlat });
    setForm({ ...form, title: '', description: '' });
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Complaints & Repair Helpdesk</h1>
          <p className="page-sub">
            Log leakage, lift, electrical, or parking issues and assign directly to verified Talegaon vendors.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} /> Raise Complaint / Ticket
        </button>
      </div>

      <div className="toolbar">
        {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
          <button
            key={st}
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st} ({st === 'All' ? tickets.length : tickets.filter((t) => t.status === st).length})
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((t) => (
          <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="badge badge-blue">{t.flatNo}</span>
                <span className="badge badge-gray">{t.category}</span>
                <span className={`badge ${t.priority === 'Urgent' ? 'badge-red' : t.priority === 'Medium' ? 'badge-amber' : 'badge-gray'}`}>
                  {t.priority} Priority
                </span>
                <span style={{ fontSize: 12, color: '#64748b' }}>Reported {t.createdAt}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{t.title}</div>
              {t.description && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>{t.description}</p>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {isAdmin ? (
                <>
                  <select
                    className="select"
                    value={t.assignedVendor}
                    onChange={(e) => onUpdateTicket(t.id, { assignedVendor: e.target.value })}
                  >
                    <option value="Unassigned">Unassigned</option>
                    <option value="Security Desk">Security Desk</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.name}>{v.name}</option>
                    ))}
                  </select>
                  <select
                    className="select"
                    value={t.status}
                    onChange={(e) => onUpdateTicket(t.id, { status: e.target.value })}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </>
              ) : (
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${t.status === 'Resolved' ? 'badge-green' : t.status === 'In Progress' ? 'badge-blue' : 'badge-amber'}`}>
                    {t.status}
                  </span>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                    Assigned: {t.assignedVendor}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Raise Maintenance / Building Ticket</h3>
              <button className="btn btn-secondary btn-sm" onClick={closeModal}><X size={15} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Flat / Area</label>
                  {isAdmin ? (
                    <select className="select" value={form.flatNo} onChange={(e) => setForm({ ...form, flatNo: e.target.value })}>
                      <option value="Common Area">Common Area</option>
                      {units.map((u) => <option key={u.id} value={u.flatNo}>{u.flatNo}</option>)}
                    </select>
                  ) : (
                    <input className="input" disabled value={currentFlat} />
                  )}
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {TICKET_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field full">
                  <label>Issue Summary</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., Overhead tank overflowing or Wing A lift button stuck"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Priority</label>
                  <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>Urgent</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label>Details</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    placeholder="Floor, location, or best time for technician visit"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
