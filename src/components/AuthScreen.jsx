import React, { useState } from 'react';
import { Building2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { api } from '../api';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    societyName: '',
    tagline: 'Talegaon Dabhade, Pune',
    adminName: '',
    email: '',
    password: '',
    confirm: ''
  });
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(loginForm);
      localStorage.setItem('nd_token', res.token);
      localStorage.setItem('nd_user', JSON.stringify(res.user));
      localStorage.setItem('nd_society', JSON.stringify(res.society));
      onAuthenticated(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regForm.password !== regForm.confirm) {
      return setError('Passwords do not match.');
    }
    setLoading(true);
    try {
      const res = await api.registerSociety({
        societyName: regForm.societyName,
        tagline: regForm.tagline,
        adminName: regForm.adminName,
        email: regForm.email,
        password: regForm.password
      });
      localStorage.setItem('nd_token', res.token);
      localStorage.setItem('nd_user', JSON.stringify(res.user));
      localStorage.setItem('nd_society', JSON.stringify(res.society));
      onAuthenticated(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f4c33 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}
    >
      {/* Brand Header */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 60,
            height: 60,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #2563eb, #10b981)',
            marginBottom: 12,
            boxShadow: '0 8px 24px rgba(37, 99, 235, 0.4)'
          }}
        >
          <Building2 size={28} color="#fff" />
        </div>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
          NivasDesk
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>
          by <strong style={{ color: '#10b981' }}>Sequel Gem Corporation</strong>
        </p>
        <p style={{ margin: '8px 0 0', fontSize: 14, color: '#cbd5e1' }}>
          Smart Building & Society Management Platform
        </p>
      </div>

      {/* Auth Card */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: 18,
          width: '100%',
          maxWidth: 440,
          padding: 28,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}
      >
        {/* Tab Switch */}
        <div
          style={{
            display: 'flex',
            background: '#f1f5f9',
            borderRadius: 10,
            padding: 4,
            marginBottom: 22
          }}
        >
          <button
            type="button"
            style={{
              flex: 1, border: 'none', borderRadius: 8, padding: '9px 0', fontWeight: 700, fontSize: 14,
              background: mode === 'login' ? '#ffffff' : 'transparent',
              color: mode === 'login' ? '#1d4ed8' : '#64748b',
              cursor: 'pointer',
              boxShadow: mode === 'login' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none'
            }}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            style={{
              flex: 1, border: 'none', borderRadius: 8, padding: '9px 0', fontWeight: 700, fontSize: 14,
              background: mode === 'register' ? '#ffffff' : 'transparent',
              color: mode === 'register' ? '#059669' : '#64748b',
              cursor: 'pointer',
              boxShadow: mode === 'register' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none'
            }}
            onClick={() => { setMode('register'); setError(''); }}
          >
            Register Society
          </button>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: 9, padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-field" style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Email Address</label>
              <input
                className="input"
                type="email"
                required
                style={{ width: '100%' }}
                placeholder="secretary@mysociety.com"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 20, position: 'relative' }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Password</label>
              <input
                className="input"
                type={showPass ? 'text' : 'password'}
                required
                style={{ width: '100%', paddingRight: 42 }}
                placeholder="••••••••"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 10, top: 32, background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px 0', fontSize: 15 }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In to NivasDesk'}
            </button>
            <div style={{ textAlign: 'center', marginTop: 14, fontSize: 12, color: '#94a3b8' }}>
              Super-admin? Use your Sequel Gem credentials.
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="form-grid" style={{ marginBottom: 14 }}>
              <div className="form-field full" style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Society / Building Name *</label>
                <input className="input" required style={{ width: '100%' }} placeholder="e.g., Sahyadri Heights CHS" value={regForm.societyName} onChange={(e) => setRegForm({ ...regForm, societyName: e.target.value })} />
              </div>
              <div className="form-field full" style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Location (Optional)</label>
                <input className="input" style={{ width: '100%' }} placeholder="Talegaon Dabhade, Pune" value={regForm.tagline} onChange={(e) => setRegForm({ ...regForm, tagline: e.target.value })} />
              </div>
              <div className="form-field full" style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Your Name (Secretary / Admin) *</label>
                <input className="input" required style={{ width: '100%' }} placeholder="Rajesh Kulkarni" value={regForm.adminName} onChange={(e) => setRegForm({ ...regForm, adminName: e.target.value })} />
              </div>
              <div className="form-field full" style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Email Address *</label>
                <input className="input" type="email" required style={{ width: '100%' }} placeholder="secretary@mysociety.com" value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} />
              </div>
              <div className="form-field full" style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Password (min 6 chars) *</label>
                <input className="input" type="password" required style={{ width: '100%' }} placeholder="••••••••" value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} />
              </div>
              <div className="form-field full" style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Confirm Password *</label>
                <input className="input" type="password" required style={{ width: '100%' }} placeholder="••••••••" value={regForm.confirm} onChange={(e) => setRegForm({ ...regForm, confirm: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-success" style={{ width: '100%', padding: '11px 0', fontSize: 15 }} disabled={loading}>
              {loading ? 'Creating Society...' : '🏢 Register My Society (30 Days Free)'}
            </button>
            <div style={{ textAlign: 'center', marginTop: 10, fontSize: 12, color: '#64748b' }}>
              <Sparkles size={12} style={{ verticalAlign: 'middle' }} /> 30-day free trial. Then ₹99/month. No credit card needed to start.
            </div>
          </form>
        )}
      </div>

      <div style={{ marginTop: 20, fontSize: 12, color: '#475569', textAlign: 'center' }}>
        © 2026 Sequel Gem Corporation · NivasDesk · All Rights Reserved
      </div>
    </div>
  );
}
