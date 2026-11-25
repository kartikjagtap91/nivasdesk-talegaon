import React, { useState } from 'react';
import { Plus, Search, Trash2, Car, Phone, X } from 'lucide-react';
import { formatINR } from '../utils';

export default function FlatsTab({ units, isAdmin, onAddUnit, onDeleteUnit }) {
  const [search, setSearch] = useState('');
  const [wingFilter, setWingFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    flatNo: '',
    wing: 'A',
    type: '2 BHK',
    areaSqFt: 980,
    occupancy: 'Owner',
    residentName: '',
    phone: '',
    parkingSlot: '',
    members: 3,
    monthlyBase: 2200
  });

  const wings = Array.from(new Set(units.map((u) => u.wing))).sort();
  const filtered = units.filter((u) => {
    const matchWing = wingFilter === 'All' || u.wing === wingFilter;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      u.flatNo.toLowerCase().includes(q) ||
      u.residentName.toLowerCase().includes(q) ||
      u.parkingSlot.toLowerCase().includes(q);
    return matchWing && matchQ;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAddUnit(form);
    setForm({
      flatNo: '',
      wing: 'A',
      type: '2 BHK',
      areaSqFt: 980,
      occupancy: 'Owner',
      residentName: '',
      phone: '',
      parkingSlot: '',
      members: 3,
      monthlyBase: 2200
    });
    setShowModal(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Flats, Residents & Parking Directory</h1>
          <p className="page-sub">
            Central directory of all apartment units, owner/tenant status, allotted parking bays, and base maintenance rates.
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={15} /> Add Flat / Unit
          </button>
        )}
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            className="input"
            placeholder="Search flat (A-101), resident name, or parking slot..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="select" value={wingFilter} onChange={(e) => setWingFilter(e.target.value)}>
          <option value="All">All Wings ({units.length})</option>
          {wings.map((w) => <option key={w} value={w}>Wing {w}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Flat No</th>
              <th>Type & Area</th>
              <th>Resident / Owner</th>
              <th>Occupancy</th>
              <th>Parking Slot</th>
              <th>Base Maint.</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id}>
                <td style={{ fontWeight: 700 }}>{u.flatNo}</td>
                <td>
                  <div>{u.type}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{u.areaSqFt} sq.ft</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{u.residentName}</div>
                  {u.phone && (
                    <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Phone size={11} /> {u.phone}
                    </div>
                  )}
                </td>
                <td>
                  <span className={`badge ${u.occupancy === 'Owner' ? 'badge-green' : u.occupancy === 'Tenant' ? 'badge-blue' : 'badge-gray'}`}>
                    {u.occupancy}
                  </span>
                </td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13 }}>
                    <Car size={14} color="#64748b" /> {u.parkingSlot}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{formatINR(u.monthlyBase)}/mo</td>
                {isAdmin && (
                  <td>
                    <button className="btn btn-danger-ghost" onClick={() => onDeleteUnit(u.id)}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Flat / Commercial Unit</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Flat / Unit No</label>
                  <input className="input" required placeholder="e.g., B-301" value={form.flatNo} onChange={(e) => setForm({ ...form, flatNo: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Wing</label>
                  <input className="input" placeholder="A" value={form.wing} onChange={(e) => setForm({ ...form, wing: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Configuration</label>
                  <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option>1 BHK</option>
                    <option>2 BHK</option>
                    <option>3 BHK</option>
                    <option>Shop / Office</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Occupancy</label>
                  <select className="select" value={form.occupancy} onChange={(e) => setForm({ ...form, occupancy: e.target.value })}>
                    <option>Owner</option>
                    <option>Tenant</option>
                    <option>Vacant</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label>Resident / Owner Name</label>
                  <input className="input" required placeholder="Full name" value={form.residentName} onChange={(e) => setForm({ ...form, residentName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Phone Number</label>
                  <input className="input" placeholder="10-digit mobile" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Parking Slot</label>
                  <input className="input" placeholder="e.g., P-B5 (4W)" value={form.parkingSlot} onChange={(e) => setForm({ ...form, parkingSlot: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Monthly Base Maintenance (₹)</label>
                  <input className="input" type="number" value={form.monthlyBase} onChange={(e) => setForm({ ...form, monthlyBase: Number(e.target.value) })} />
                </div>
                <div className="form-field">
                  <label>Area (sq.ft)</label>
                  <input className="input" type="number" value={form.areaSqFt} onChange={(e) => setForm({ ...form, areaSqFt: Number(e.target.value) })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Unit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
