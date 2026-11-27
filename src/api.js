const BASE = '';

function getToken() {
  return localStorage.getItem('nd_token');
}

async function request(url, options = {}) {
  const token = getToken();
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.planExpired = data.planExpired;
    throw err;
  }
  return data;
}

function sid() {
  const s = JSON.parse(localStorage.getItem('nd_society') || 'null');
  return s?.id || null;
}

export const api = {
  // Auth
  getSocietiesList: () => request('/api/auth/societies-list'),
  memberEnter: (body) => request('/api/auth/member-enter', { method: 'POST', body: JSON.stringify(body) }),
  registerSociety: (body) => request('/api/auth/register-society', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  addMember: (body) => request('/api/auth/add-member', { method: 'POST', body: JSON.stringify(body) }),
  getMembers: () => request(`/api/auth/members?societyId=${sid()}`),
  deleteMember: (id) => request(`/api/auth/members/${id}?societyId=${sid()}`, { method: 'DELETE' }),

  // Society state
  getState: () => request(`/api/societies/${sid()}/state`),
  updateSettings: (body) => request(`/api/societies/${sid()}/settings`, { method: 'PUT', body: JSON.stringify(body) }),
  clearAll: () => request(`/api/societies/${sid()}/clear`, { method: 'POST' }),
  resetDemo: () => request(`/api/societies/${sid()}/reset`, { method: 'POST' }),

  // Superadmin
  getAllSocieties: () => request('/api/super/societies'),
  subscribeSociety: (id, months) => request(`/api/societies/${id}/subscribe`, { method: 'POST', body: JSON.stringify({ months }) }),

  // Expenses
  addExpense: (body) => request('/api/expenses', { method: 'POST', body: JSON.stringify(body) }),
  deleteExpense: (id) => request(`/api/expenses/${id}`, { method: 'DELETE' }),

  // Light Bills
  addLightBill: (body) => request('/api/light-bills', { method: 'POST', body: JSON.stringify(body) }),
  payLightBill: (id, body) => request(`/api/light-bills/${id}/pay`, { method: 'POST', body: JSON.stringify(body) }),
  deleteLightBill: (id) => request(`/api/light-bills/${id}`, { method: 'DELETE' }),

  // Maintenance Bills
  generateBills: (body) => request('/api/bills/generate', { method: 'POST', body: JSON.stringify(body) }),
  toggleBillPaid: (id, body) => request(`/api/bills/${id}/pay`, { method: 'PATCH', body: JSON.stringify(body) }),
  verifyUpiBill: (id, utr) => request(`/api/bills/${id}/verify-upi`, { method: 'POST', body: JSON.stringify({ utr }) }),
  deleteBill: (id) => request(`/api/bills/${id}`, { method: 'DELETE' }),

  // Tickets
  addTicket: (body) => request('/api/tickets', { method: 'POST', body: JSON.stringify(body) }),
  updateTicket: (id, body) => request(`/api/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTicket: (id) => request(`/api/tickets/${id}`, { method: 'DELETE' }),

  // Units
  addUnit: (body) => request('/api/units', { method: 'POST', body: JSON.stringify(body) }),
  deleteUnit: (id) => request(`/api/units/${id}`, { method: 'DELETE' }),

  // Vendors
  addVendor: (body) => request('/api/vendors', { method: 'POST', body: JSON.stringify(body) }),
  deleteVendor: (id) => request(`/api/vendors/${id}`, { method: 'DELETE' }),

  // Staff & Gate
  addStaff: (body) => request('/api/staff', { method: 'POST', body: JSON.stringify(body) }),
  updateStaff: (id, body) => request(`/api/staff/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteStaff: (id) => request(`/api/staff/${id}`, { method: 'DELETE' }),
  addGateLog: (body) => request('/api/gate-logs', { method: 'POST', body: JSON.stringify(body) }),
  exitGateLog: (id) => request(`/api/gate-logs/${id}/exit`, { method: 'PATCH' }),
  deleteGateLog: (id) => request(`/api/gate-logs/${id}`, { method: 'DELETE' }),

  // Community
  addNotice: (body) => request('/api/notices', { method: 'POST', body: JSON.stringify(body) }),
  deleteNotice: (id) => request(`/api/notices/${id}`, { method: 'DELETE' }),
  addPoll: (body) => request('/api/polls', { method: 'POST', body: JSON.stringify(body) }),
  votePoll: (id, optionId) => request(`/api/polls/${id}/vote`, { method: 'POST', body: JSON.stringify({ optionId }) }),
  deletePoll: (id) => request(`/api/polls/${id}`, { method: 'DELETE' }),
  addBooking: (body) => request('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  deleteBooking: (id) => request(`/api/bookings/${id}`, { method: 'DELETE' }),
  addDocument: (body) => request('/api/documents', { method: 'POST', body: JSON.stringify(body) }),
  deleteDocument: (id) => request(`/api/documents/${id}`, { method: 'DELETE' })
};
