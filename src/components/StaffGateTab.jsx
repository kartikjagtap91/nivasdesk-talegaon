import React, { useState } from 'react';
import { Plus, CheckCircle2, LogOut, Droplets, ShieldCheck, X } from 'lucide-react';
import { formatINR } from '../utils';

export default function StaffGateTab({
  staff,
  gateLogs,
  units,
  isAdmin,
  onAddStaff,
  onUpdateStaff,
  onAddGateLog,
  onExitGateLog
}) {
  const [subtab, setSubtab] = useState('gate');
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showGateModal, setShowGateModal] = useState(false);
  const [staffForm, setStaffForm] = useState({ name: '', role: 'Security Guard', shift: '7 AM – 7 PM', phone: '', salary: 12000 });
  const [gateForm, setGateForm] = useState({ type: 'Water Tanker', name: '', flatNo: 'Society Tank', purpose: '' });

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    await onAddStaff(staffForm);
    setStaffForm({ name: '', role: 'Security Guard', shift: '7 AM – 7 PM', phone: '', salary: 12000 });
    setShowStaffModal(false);
  };

  const handleGateSubmit = async (e) => {
    e.preventDefault();
    await onAddGateLog(gateForm);
    setGateForm({ type: 'Visitor', name: '', flatNo: 'A-101', purpose: '' });
    setShowGateModal(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Staff, Security & Daily Gate Log</h1>
          <p className="page-sub">
            Track watchmen/housekeeping salaries alongside daily water tankers, technicians, and visitor entries.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {subtab === 'gate' ? (
            <button className="btn btn-primary" onClick={() => setShowGateModal(true)}>
              <Plus size={15} /> Log Gate Entry / Tanker
            </button>
          ) : (
            isAdmin && (
              <button className="btn btn-primary" onClick={() => setShowStaffModal(true)}>
                <Plus size={15} /> Add Building Staff
              </button>
            )
          )}
        </div>
      </div>

      <div className="subtabs">
        <button className={`subtab ${subtab === 'gate' ? 'active' : ''}`} onClick={() => setSubtab('gate')}>
          <Droplets size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Gate, Deliveries & Water Tankers ({gateLogs.length})
        </button>
        <button className={`subtab ${subtab === 'staff' ? 'active' : ''}`} onClick={() => setSubtab('staff')}>
          <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Building Staff & Salaries ({staff.length})
        </button>
      </div>

      {subtab === 'gate' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Name / Vehicle</th>
                <th>Flat / Area</th>
                <th>Purpose</th>
                <th>In / Out Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {gateLogs.map((g) => (
                <tr key={g.id}>
                  <td>
                    <span className={`badge ${g.type === 'Water Tanker' ? 'badge-blue' : g.type === 'Technician' ? 'badge-amber' : 'badge-gray'}`}>
                      {g.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{g.name}</td>
                  <td>{g.flatNo}</td>
                  <td>{g.purpose}</td>
                  <td style={{ fontSize: 12 }}>
                    In: <strong>{g.timeIn}</strong> {g.timeOut && `• Out: ${g.timeOut}`}
                  </td>
                  <td>
                    {g.status === 'Inside' ? (
                      <button className="btn btn-secondary btn-sm" onClick={() => onExitGateLog(g.id)}>
                        <LogOut size={13} /> Mark Exited
                      </button>
                    ) : (
                      <span className="badge badge-green">Exited</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>Role & Shift</th>
                <th>Phone</th>
                <th>Monthly Salary</th>
                <th>Status</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700 }}>{s.name}</td>
                  <td>
                    <div>{s.role}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{s.shift}</div>
                  </td>
                  <td>{s.phone}</td>
                  <td style={{ fontWeight: 600 }}>{formatINR(s.salary)}</td>
                  <td>
                    <span className={`badge ${s.salaryStatus === 'Paid' ? 'badge-green' : 'badge-amber'}`}>
                      {s.salaryStatus}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      {s.salaryStatus !== 'Paid' ? (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => onUpdateStaff(s.id, { salaryStatus: 'Paid' })}
                        >
                          <CheckCircle2 size={13} /> Mark Salary Paid
                        </button>
                      ) : (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => onUpdateStaff(s.id, { salaryStatus: 'Due' })}
                        >
                          Reset for Next Month
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showGateModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Log Gate Entry</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowGateModal(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleGateSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Entry Type</label>
                  <select className="select" value={gateForm.type} onChange={(e) => setGateForm({ ...gateForm, type: e.target.value })}>
                    <option>Water Tanker</option>
                    <option>Visitor</option>
                    <option>Delivery</option>
                    <option>Technician</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Visiting Flat / Area</label>
                  <select className="select" value={gateForm.flatNo} onChange={(e) => setGateForm({ ...gateForm, flatNo: e.target.value })}>
                    <option value="Society Tank">Society Tank</option>
                    <option value="Common Area">Common Area</option>
                    {units.map((u) => <option key={u.id} value={u.flatNo}>{u.flatNo}</option>)}
                  </select>
                </div>
                <div className="form-field full">
                  <label>Visitor Name / Tanker Vehicle No</label>
                  <input className="input" required placeholder="e.g., Sahyadri Tanker MH-14-XX-1234" value={gateForm.name} onChange={(e) => setGateForm({ ...gateForm, name: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Purpose / Notes</label>
                  <input className="input" placeholder="e.g., 10,000L Water Supply or Parcel" value={gateForm.purpose} onChange={(e) => setGateForm({ ...gateForm, purpose: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowGateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Record Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStaffModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Building Staff</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowStaffModal(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleStaffSubmit}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Full Name</label>
                  <input className="input" required value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Role</label>
                  <input className="input" required value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Shift Timing</label>
                  <input className="input" value={staffForm.shift} onChange={(e) => setStaffForm({ ...staffForm, shift: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input className="input" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Monthly Salary (₹)</label>
                  <input className="input" type="number" required value={staffForm.salary} onChange={(e) => setStaffForm({ ...staffForm, salary: Number(e.target.value) })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowStaffModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
