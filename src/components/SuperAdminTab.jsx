import React, { useState } from 'react';
import { Crown, Building2, CheckCircle2, AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatINR } from '../utils';

export default function SuperAdminTab({ societies, onNotify, onRefresh }) {
  const [extending, setExtending] = useState(null);
  const [months, setMonths] = useState(1);

  const handleSubscribe = async (id) => {
    try {
      await api.subscribeSociety(id, months);
      onNotify(`Extended subscription for ${months} month(s).`);
      onRefresh();
    } catch (err) {
      onNotify(err.message);
    }
    setExtending(null);
  };

  const totalActive = societies.filter(s => s.plan === 'active').length;
  const totalTrial = societies.filter(s => s.plan === 'trial').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Crown size={22} color="#d97706" style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Sequel Gem — NivasDesk Admin Panel
          </h1>
          <p className="page-sub">All registered societies, subscription plans, and revenue overview.</p>
        </div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="kpi-label">Total Societies</div>
          <div className="kpi-value">{societies.length}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Active Paid</div>
          <div className="kpi-value" style={{ color: '#059669' }}>{totalActive}</div>
        </div>
        <div className="card">
          <div className="kpi-label">On Trial</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{totalTrial}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Monthly Revenue (₹99/soc)</div>
          <div className="kpi-value">{formatINR(totalActive * 99)}</div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Society</th>
              <th>Admin Email</th>
              <th>Plan</th>
              <th>Trial / Paid Until</th>
              <th>Registered</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {societies.map(s => {
              const isActive = s.plan === 'active' && new Date(s.paidUntil) > new Date();
              const isTrial = s.plan === 'trial' && new Date(s.trialUntil) > new Date();
              return (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}><Building2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />{s.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{s.id}</div>
                  </td>
                  <td>{s.adminEmail}</td>
                  <td>
                    <span className={`badge ${isActive ? 'badge-green' : isTrial ? 'badge-blue' : 'badge-red'}`}>
                      {isActive ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />} {s.plan}
                    </span>
                  </td>
                  <td style={{ fontSize: 12 }}>{s.plan === 'active' ? s.paidUntil?.slice(0, 10) : s.trialUntil?.slice(0, 10)}</td>
                  <td style={{ fontSize: 12 }}>{s.createdAt?.slice(0, 10)}</td>
                  <td>
                    {extending === s.id ? (
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <select className="select" value={months} onChange={e => setMonths(Number(e.target.value))}>
                          {[1,2,3,6,12].map(m => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''} (₹{99*m})</option>)}
                        </select>
                        <button className="btn btn-success btn-sm" onClick={() => handleSubscribe(s.id)}>Confirm</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setExtending(null)}>Cancel</button>
                      </div>
                    ) : (
                      <button className="btn btn-primary btn-sm" onClick={() => setExtending(s.id)}>
                        <Plus size={13} /> Extend Plan
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
