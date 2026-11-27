import React, { useEffect, useState, useCallback } from 'react';
import {
  Building2,
  LayoutDashboard,
  Receipt,
  IndianRupee,
  QrCode,
  Zap,
  Wrench,
  Users,
  UserPlus,
  ShieldCheck,
  Hammer,
  Megaphone,
  Settings,
  LogOut,
  Menu,
  X,
  Crown,
  AlertTriangle
} from 'lucide-react';
import { api } from './api';
import AuthScreen from './components/AuthScreen';
import SuperAdminTab from './components/SuperAdminTab';
import MembersTab from './components/MembersTab';
import OverviewTab from './components/OverviewTab';
import ExpensesTab from './components/ExpensesTab';
import BillingTab from './components/BillingTab';
import QrPayVerifyTab from './components/QrPayVerifyTab';
import LightBillsTab from './components/LightBillsTab';
import TicketsTab from './components/TicketsTab';
import FlatsTab from './components/FlatsTab';
import StaffGateTab from './components/StaffGateTab';
import VendorsTab from './components/VendorsTab';
import CommunityTab from './components/CommunityTab';
import SettingsTab from './components/SettingsTab';

// ─── helpers ──────────────────────────────────────────────────────────────────
function getStoredAuth() {
  try {
    const token   = localStorage.getItem('nd_token');
    const user    = JSON.parse(localStorage.getItem('nd_user') || 'null');
    const society = JSON.parse(localStorage.getItem('nd_society') || 'null');
    if (token && user) return { token, user, society };
  } catch (_) {}
  return null;
}

function clearAuth() {
  localStorage.removeItem('nd_token');
  localStorage.removeItem('nd_user');
  localStorage.removeItem('nd_society');
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  // Auth
  const [auth, setAuth] = useState(getStoredAuth);

  // App state (society data)
  const [state, setState]       = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  // UI state
  const [tab, setTab]                     = useState('overview');
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [toast, setToast]                 = useState('');
  const [planExpiredModal, setPlanExpiredModal] = useState(false);
  const [quickExpenseModal, setQuickExpenseModal] = useState(false);
  const [quickTicketModal, setQuickTicketModal]   = useState(false);

  // Superadmin data
  const [societies, setSocieties] = useState([]);

  // Role from JWT (admin, resident, superadmin)
  const userRole  = auth?.user?.role || 'resident';
  const isSuperAdmin = userRole === 'superadmin';
  const isAdmin      = userRole === 'admin' || isSuperAdmin;

  // Resident's flat
  const [currentFlat, setCurrentFlat] = useState(auth?.user?.flatNo || '');

  // ── Notify toast ────────────────────────────────────────────────────────────
  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3200);
  }, []);

  // ── Load society state ───────────────────────────────────────────────────────
  const loadState = useCallback(async () => {
    if (!auth || isSuperAdmin) return;
    setLoading(true);
    try {
      const data = await api.getState();
      setState(data);
      // Auto-pick resident's flat if not set yet
      if (!currentFlat && data.units?.length > 0) {
        setCurrentFlat(auth.user?.flatNo || data.units[0].flatNo);
      }
      setError('');
    } catch (err) {
      if (err.status === 402) setPlanExpiredModal(true);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [auth, isSuperAdmin, currentFlat]);

  // ── Load superadmin societies ────────────────────────────────────────────────
  const loadSocieties = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const data = await api.getAllSocieties();
      setSocieties(Array.isArray(data) ? data : (data.societies || []));
    } catch (err) {
      notify(err.message);
    }
  }, [isSuperAdmin, notify]);

  useEffect(() => {
    if (auth) {
      if (isSuperAdmin) loadSocieties();
      else loadState();
    }
  }, [auth, isSuperAdmin, loadState, loadSocieties]);

  // ── runAction wrapper ────────────────────────────────────────────────────────
  const runAction = async (fn, successMsg) => {
    try {
      const result = await fn();
      await loadState();
      if (successMsg) notify(successMsg);
      return result;
    } catch (err) {
      if (err.status === 402) {
        setPlanExpiredModal(true);
      } else {
        notify(err.message || 'Action failed');
      }
      throw err;
    }
  };

  // ── Auth handlers ────────────────────────────────────────────────────────────
  const handleAuthenticated = (res) => {
    localStorage.setItem('nd_token', res.token);
    localStorage.setItem('nd_user', JSON.stringify(res.user));
    if (res.society) localStorage.setItem('nd_society', JSON.stringify(res.society));
    setAuth({ token: res.token, user: res.user, society: res.society });
    setCurrentFlat(res.user?.flatNo || '');
    setTab('overview');
  };

  const handleLogout = () => {
    clearAuth();
    setAuth(null);
    setState(null);
    setTab('overview');
    setSocieties([]);
  };

  // ── Not logged in → show Auth screen ────────────────────────────────────────
  if (!auth) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  // ── Superadmin view ──────────────────────────────────────────────────────────
  if (isSuperAdmin) {
    return (
      <div className="app-shell">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon"><Crown size={20} /></div>
            <div>
              <div className="brand-name">NivasDesk</div>
              <div className="brand-sub">Sequel Gem Admin</div>
            </div>
          </div>
          <div className="nav-group-label">Super Admin</div>
          <div className="nav-list">
            <button className="nav-btn active">
              <Crown size={17} /><span>All Societies</span>
            </button>
          </div>
          <div className="sidebar-footer" style={{ marginTop: 'auto' }}>
            <span style={{ opacity: 0.7, fontSize: 11 }}>by Sequel Gem Corporation</span>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 6 }} onClick={handleLogout}>
              <LogOut size={13} /> Logout
            </button>
          </div>
        </aside>

        <div className="main-area">
          <header className="topbar">
            <div className="topbar-left">
              <h2 className="society-title">Sequel Gem Corporation — Admin Portal</h2>
              <div className="society-loc">NivasDesk Super Admin • Manage All Societies</div>
            </div>
            <div className="topbar-right">
              <span style={{ fontSize: 13, color: '#64748b' }}>
                Signed in as <strong>{auth.user.name || auth.user.email}</strong>
              </span>
            </div>
          </header>
          <main className="content">
            <SuperAdminTab
              societies={societies}
              onSubscribe={async (id, months) => {
                await api.subscribeSociety(id, months);
                await loadSocieties();
                notify(`Subscription extended by ${months} month(s)`);
              }}
              onRefresh={loadSocieties}
            />
          </main>
        </div>
      </div>
    );
  }

  // ── Loading / error ──────────────────────────────────────────────────────────
  if (loading && !state) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#64748b' }}>
        Loading NivasDesk…
      </div>
    );
  }

  if (error && !state) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
        <div className="card" style={{ maxWidth: 440, textAlign: 'center' }}>
          <h3>Could not connect to NivasDesk Server</h3>
          <p style={{ color: '#64748b', fontSize: 14 }}>{error}</p>
          <button className="btn btn-primary" onClick={loadState}>Retry Connection</button>
          <button className="btn btn-secondary" style={{ marginLeft: 8 }} onClick={handleLogout}>Logout</button>
        </div>
      </div>
    );
  }

  // ── Normal society user (admin / resident) ───────────────────────────────────
  const openTicketCount  = state?.tickets?.filter((t) => t.status !== 'Resolved').length || 0;
  const pendingBillsCount = state?.maintenanceBills?.filter((b) => b.status !== 'Paid').length || 0;
  const unpaidLightCount  = (state?.lightBills || []).filter((l) => l.status !== 'Paid').length || 0;

  // Plan expiry helpers
  const plan        = state?._plan || {};
  const isTrialMode = plan.planType === 'trial';
  const daysLeft    = plan.daysLeft ?? null;
  const showTrialWarning = isTrialMode && daysLeft !== null && daysLeft <= 7;

  const navPrimary = [
    { id: 'overview',    label: 'Dashboard',            icon: LayoutDashboard },
    { id: 'qrpay',      label: 'QR Pay & Verify',       icon: QrCode,         badge: pendingBillsCount || null },
    { id: 'billing',    label: 'Maintenance Dues',       icon: IndianRupee },
    { id: 'lightbills', label: 'MSEDCL Light Bills',     icon: Zap,            badge: unpaidLightCount || null },
    { id: 'expenses',   label: 'Expenses & Ledger',      icon: Receipt },
    { id: 'tickets',    label: 'Complaints & Repairs',   icon: Wrench,         badge: openTicketCount || null }
  ];

  const navCommunity = [
    { id: 'flats',     label: 'Flats & Parking',        icon: Users },
    { id: 'staff',     label: 'Staff & Gate Log',        icon: ShieldCheck },
    { id: 'vendors',   label: 'Vendors & AMCs',          icon: Hammer },
    { id: 'community', label: 'Notices, Polls & Docs',   icon: Megaphone },
    ...(isAdmin ? [
      { id: 'members',  label: 'Members',                icon: UserPlus },
      { id: 'settings', label: 'Building Settings',      icon: Settings }
    ] : [])
  ];

  const handleQuickAction = (kind) => {
    if (kind === 'expense') { setTab('expenses'); setQuickExpenseModal(true); }
    else if (kind === 'ticket') { setTab('tickets'); setQuickTicketModal(true); }
  };

  const selectTab = (id) => { setTab(id); setSidebarOpen(false); };

  const societyInfo = auth.society || {};

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Building2 size={20} /></div>
          <div>
            <div className="brand-name">NivasDesk</div>
            <div className="brand-sub">by Sequel Gem Corporation</div>
          </div>
          <button
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto', background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <div className="nav-group-label">Money, QR &amp; Light Bills</div>
        <div className="nav-list">
          {navPrimary.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => selectTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
              </button>
            );
          })}
        </div>

        <div className="nav-group-label" style={{ marginTop: 10 }}>Building &amp; Community</div>
        <div className="nav-list">
          {navCommunity.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => selectTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <strong style={{ fontSize: 12 }}>{societyInfo.name || state?.settings?.societyName || 'My Society'}</strong>
          {isAdmin && (state?.settings?.societyCode || societyInfo.societyCode) && (
            <span style={{ fontSize: 11, color: '#93c5fd', fontWeight: 700 }}>
              Code: {state?.settings?.societyCode || societyInfo.societyCode}
            </span>
          )}
          <span style={{ opacity: 0.7, fontSize: 11 }}>by Sequel Gem Corporation</span>
          <button className="btn btn-secondary btn-sm" style={{ marginTop: 6 }} onClick={handleLogout}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Menu size={18} />
            </button>
            <div>
              <h2 className="society-title">{state?.settings?.societyName || societyInfo.name || 'My Society'}</h2>
              <div className="society-loc">{state?.settings?.tagline || 'Talegaon, Pune'}</div>
            </div>
          </div>

          <div className="topbar-right">
            {/* Trial warning badge */}
            {showTrialWarning && (
              <span style={{
                background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa',
                borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600
              }}>
                ⏳ Trial: {daysLeft}d left
              </span>
            )}

            {/* Resident flat selector */}
            {!isAdmin && state?.units?.length > 0 && (
              <select
                className="select"
                value={currentFlat}
                onChange={(e) => setCurrentFlat(e.target.value)}
                title="Your Flat"
              >
                {state.units.map((u) => (
                  <option key={u.id} value={u.flatNo}>
                    Flat {u.flatNo} ({u.residentName})
                  </option>
                ))}
              </select>
            )}

            {/* User info */}
            <span style={{ fontSize: 12, color: '#64748b' }}>
              👤 <strong>{auth.user.name || auth.user.email}</strong>
              {' · '}
              <span style={{ textTransform: 'capitalize', color: isAdmin ? '#2563eb' : '#64748b' }}>
                {userRole}
              </span>
            </span>
          </div>
        </header>

        {/* Plan expiry warning banner */}
        {showTrialWarning && (
          <div style={{
            background: '#fff7ed', borderBottom: '1px solid #fed7aa',
            padding: '8px 24px', fontSize: 13, color: '#92400e', display: 'flex',
            alignItems: 'center', gap: 8
          }}>
            <AlertTriangle size={15} />
            <span>
              Your free trial ends in <strong>{daysLeft} day{daysLeft !== 1 ? 's' : ''}</strong>.
              Subscribe at ₹99/month — contact{' '}
              <a href="mailto:admin@sequelgem.com" style={{ color: '#c2410c' }}>admin@sequelgem.com</a>
            </span>
          </div>
        )}

        <main className="content">
          {tab === 'overview' && state && (
            <OverviewTab
              state={state}
              isAdmin={isAdmin}
              currentFlat={currentFlat}
              onNavigate={setTab}
              onQuickAction={handleQuickAction}
              onLoadDemo={() => runAction(() => api.resetDemo(), 'Loaded Talegaon sample building data')}
            />
          )}

          {tab === 'qrpay' && state && (
            <QrPayVerifyTab
              bills={state.maintenanceBills}
              settings={state.settings}
              isAdmin={isAdmin}
              currentFlat={currentFlat}
              onVerifyUpi={(id, utr) => runAction(() => api.verifyUpiBill(id, utr), isAdmin ? 'UTR verified! Bill marked Paid.' : 'UTR submitted for Treasurer confirmation.')}
              onConfirmPaid={(id, utr) => runAction(() => api.toggleBillPaid(id, { status: 'Paid', paymentMode: 'UPI-QR', transactionRef: utr }), 'Payment confirmed & marked Paid!')}
              onUpdateUpi={(upiId) => runAction(() => api.updateSettings({ upiId }), 'Treasurer UPI ID updated!')}
              onNotify={notify}
              onNavigate={setTab}
            />
          )}

          {tab === 'lightbills' && state && (
            <LightBillsTab
              lightBills={state.lightBills || []}
              settings={state.settings}
              isAdmin={isAdmin}
              onAddLightBill={(body) => runAction(() => api.addLightBill(body), 'MSEDCL light bill saved')}
              onPayLightBill={(id, body) => runAction(() => api.payLightBill(id, body), 'Light bill paid & added to Society Expenses!')}
              onDeleteLightBill={(id) => runAction(() => api.deleteLightBill(id), 'Light bill removed')}
              onNotify={notify}
            />
          )}

          {tab === 'expenses' && state && (
            <ExpensesTab
              expenses={state.expenses}
              isAdmin={isAdmin}
              onAddExpense={(body) => runAction(() => api.addExpense(body), 'Expense logged & residents updated')}
              onDeleteExpense={(id) => runAction(() => api.deleteExpense(id), 'Expense removed')}
              showModalExternal={quickExpenseModal}
              onCloseExternalModal={() => setQuickExpenseModal(false)}
            />
          )}

          {tab === 'billing' && state && (
            <BillingTab
              bills={state.maintenanceBills}
              settings={state.settings}
              isAdmin={isAdmin}
              currentFlat={currentFlat}
              onGenerateBills={(body) => runAction(() => api.generateBills(body))}
              onTogglePaid={(id, body) => runAction(() => api.toggleBillPaid(id, body), 'Payment recorded & receipt ready')}
              onDeleteBill={(id) => runAction(() => api.deleteBill(id), 'Bill deleted')}
              onOpenQrPay={() => setTab('qrpay')}
              onNotify={notify}
            />
          )}

          {tab === 'tickets' && state && (
            <TicketsTab
              tickets={state.tickets}
              vendors={state.vendors}
              units={state.units}
              isAdmin={isAdmin}
              currentFlat={currentFlat}
              onAddTicket={(body) => runAction(() => api.addTicket(body), 'Complaint ticket submitted')}
              onUpdateTicket={(id, body) => runAction(() => api.updateTicket(id, body), 'Ticket updated')}
              showModalExternal={quickTicketModal}
              onCloseExternalModal={() => setQuickTicketModal(false)}
            />
          )}

          {tab === 'flats' && state && (
            <FlatsTab
              units={state.units}
              isAdmin={isAdmin}
              onAddUnit={(body) => runAction(() => api.addUnit(body), 'Flat unit added')}
              onDeleteUnit={(id) => runAction(() => api.deleteUnit(id), 'Unit removed')}
            />
          )}

          {tab === 'staff' && state && (
            <StaffGateTab
              staff={state.staff}
              gateLogs={state.gateLogs}
              units={state.units}
              isAdmin={isAdmin}
              onAddStaff={(body) => runAction(() => api.addStaff(body), 'Staff member added')}
              onUpdateStaff={(id, body) => runAction(() => api.updateStaff(id, body), 'Staff status updated')}
              onAddGateLog={(body) => runAction(() => api.addGateLog(body), 'Gate entry recorded')}
              onExitGateLog={(id) => runAction(() => api.exitGateLog(id), 'Marked exited')}
            />
          )}

          {tab === 'vendors' && state && (
            <VendorsTab
              vendors={state.vendors}
              isAdmin={isAdmin}
              onAddVendor={(body) => runAction(() => api.addVendor(body), 'Vendor saved')}
              onDeleteVendor={(id) => runAction(() => api.deleteVendor(id), 'Vendor removed')}
            />
          )}

          {tab === 'community' && state && (
            <CommunityTab
              notices={state.notices}
              polls={state.polls}
              bookings={state.bookings}
              documents={state.documents}
              units={state.units}
              isAdmin={isAdmin}
              currentFlat={currentFlat}
              onAddNotice={(body) => runAction(() => api.addNotice(body), 'Notice published')}
              onAddPoll={(body) => runAction(() => api.addPoll(body), 'Poll launched')}
              onVotePoll={(id, optId) => runAction(() => api.votePoll(id, optId), 'Vote recorded')}
              onAddBooking={(body) => runAction(() => api.addBooking(body), 'Amenity booked')}
              onAddDocument={(body) => runAction(() => api.addDocument(body), 'Document saved')}
              onDeleteDocument={(id) => runAction(() => api.deleteDocument(id), 'Document removed')}
            />
          )}

          {tab === 'members' && isAdmin && (
            <MembersTab
              societyId={societyInfo.id}
              onNotify={notify}
            />
          )}

          {tab === 'settings' && isAdmin && state && (
            <SettingsTab
              settings={state.settings}
              onSaveSettings={(body) => runAction(() => api.updateSettings(body), 'Society settings saved')}
              onClearAll={() => runAction(() => api.clearAll(), 'All lists cleared! Ready for your real building.')}
              onResetDemo={() => runAction(() => api.resetDemo(), 'Loaded Talegaon sample society data')}
            />
          )}
        </main>
      </div>

      {/* ── Toast ── */}
      {toast && <div className="toast">{toast}</div>}

      {/* ── Plan Expired Modal ── */}
      {planExpiredModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999
        }}>
          <div className="card" style={{ maxWidth: 420, textAlign: 'center', padding: 32 }}>
            <AlertTriangle size={40} color="#f59e0b" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ marginBottom: 8 }}>Subscription Expired</h3>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>
              Your free trial or subscription has ended. Write operations are paused.<br /><br />
              Subscribe at <strong>₹99/month</strong> to continue using NivasDesk for{' '}
              <strong>{state?.settings?.societyName || 'your society'}</strong>.
            </p>
            <p style={{ marginBottom: 20 }}>
              📧 <a href="mailto:admin@sequelgem.com" style={{ color: '#2563eb', fontWeight: 600 }}>
                admin@sequelgem.com
              </a>
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => setPlanExpiredModal(false)}>
                Continue (Read Only)
              </button>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
            <div style={{ marginTop: 16, fontSize: 11, color: '#94a3b8' }}>
              NivasDesk by Sequel Gem Corporation
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
