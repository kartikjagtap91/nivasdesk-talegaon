import React, { useEffect, useState } from 'react';
import { UserPlus, Trash2, Users, RefreshCw } from 'lucide-react';
import { api } from '../api';

const ROLES = ['resident', 'admin'];

export default function MembersTab({ societyId, onNotify }) {
  const [members, setMembers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({
    name: '', email: '', password: '', role: 'resident', flatNo: ''
  });
  const [saving, setSaving]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getMembers();
      setMembers(data.members || []);
    } catch (err) {
      onNotify(err.message || 'Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      onNotify('Name, email and password are required'); return;
    }
    setSaving(true);
    try {
      await api.addMember({ ...form, societyId });
      onNotify(`Member ${form.name} added successfully`);
      setForm({ name: '', email: '', password: '', role: 'resident', flatNo: '' });
      setShowForm(false);
      await load();
    } catch (err) {
      onNotify(err.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove member ${name}? They will lose access to this society.`)) return;
    try {
      await api.deleteMember(id);
      onNotify(`${name} removed`);
      await load();
    } catch (err) {
      onNotify(err.message || 'Failed to remove member');
    }
  };

  const roleBadge = (role) => {
    const colors = { admin: '#2563eb', resident: '#16a34a', superadmin: '#7c3aed' };
    return (
      <span style={{
        background: colors[role] || '#64748b', color: '#fff',
        borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 600,
        textTransform: 'capitalize'
      }}>
        {role}
      </span>
    );
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>Society Members</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
            Manage who has access to this society's data
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            <UserPlus size={14} /> Add Member
          </button>
        </div>
      </div>

      {/* Add member form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h4 style={{ marginTop: 0, marginBottom: 16 }}>Add New Member</h4>
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <div>
                <label className="label">Full Name *</label>
                <input
                  className="input"
                  placeholder="Resident name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Email *</label>
                <input
                  className="input"
                  type="email"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Password *</label>
                <input
                  className="input"
                  type="password"
                  placeholder="Set a password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Flat No.</label>
                <input
                  className="input"
                  placeholder="e.g. A-201"
                  value={form.flatNo}
                  onChange={(e) => setForm({ ...form, flatNo: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Role</label>
                <select
                  className="select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Adding…' : 'Add Member'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Members list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Loading members…</div>
      ) : members.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <Users size={40} style={{ color: '#cbd5e1', marginBottom: 12 }} />
          <h3 style={{ color: '#64748b', marginBottom: 8 }}>No Members Yet</h3>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            Add residents and committee members so they can log in and view society data.
          </p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <UserPlus size={14} /> Add First Member
          </button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600 }}>Email</th>
                <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600 }}>Flat</th>
                <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600 }}>Role</th>
                <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600 }}></th>
              </tr>
            </thead>
            <tbody>
              {members.map((m, i) => (
                <tr
                  key={m.id}
                  style={{
                    borderBottom: i < members.length - 1 ? '1px solid #f1f5f9' : 'none',
                    background: i % 2 === 0 ? '#fff' : '#fafafa'
                  }}
                >
                  <td style={{ padding: '10px 16px', fontWeight: 600, fontSize: 14 }}>{m.name}</td>
                  <td style={{ padding: '10px 16px', color: '#64748b', fontSize: 13 }}>{m.email}</td>
                  <td style={{ padding: '10px 16px', fontSize: 13 }}>{m.flatNo || '—'}</td>
                  <td style={{ padding: '10px 16px' }}>{roleBadge(m.role)}</td>
                  <td style={{ padding: '10px 16px' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#dc2626', borderColor: '#fecaca' }}
                      onClick={() => handleDelete(m.id, m.name)}
                      title="Remove member"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: 16, fontSize: 12, color: '#94a3b8' }}>
        {members.length} member{members.length !== 1 ? 's' : ''} in this society •
        NivasDesk by Sequel Gem Corporation
      </div>
    </div>
  );
}
