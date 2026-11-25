import React, { useState } from 'react';
import { Plus, Pin, Vote, Calendar, FileText, Trash2, X } from 'lucide-react';

export default function CommunityTab({
  notices,
  polls,
  bookings,
  documents,
  units,
  isAdmin,
  currentFlat,
  onAddNotice,
  onAddPoll,
  onVotePoll,
  onAddBooking,
  onAddDocument,
  onDeleteDocument
}) {
  const [subtab, setSubtab] = useState('notices');
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);

  const [noticeForm, setNoticeForm] = useState({ title: '', category: 'Maintenance', body: '', pinned: true });
  const [pollForm, setPollForm] = useState({ question: '', opt1: '', opt2: '', opt3: '', closesOn: '2026-12-10' });
  const [bookForm, setBookForm] = useState({
    amenity: 'Terrace / Community Hall',
    flatNo: isAdmin ? 'A-101' : currentFlat,
    bookedBy: '',
    date: '2026-12-06',
    slot: 'Evening (5 PM – 10 PM)',
    purpose: ''
  });
  const [docForm, setDocForm] = useState({ title: '', category: 'Legal', refCode: '' });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notices, Polls, Bookings & Documents</h1>
          <p className="page-sub">
            Replace messy WhatsApp announcements with pinned notices, transparent resident voting, amenity calendar, and society records.
          </p>
        </div>
      </div>

      <div className="subtabs">
        <button className={`subtab ${subtab === 'notices' ? 'active' : ''}`} onClick={() => setSubtab('notices')}>
          Notice Board ({notices.length})
        </button>
        <button className={`subtab ${subtab === 'polls' ? 'active' : ''}`} onClick={() => setSubtab('polls')}>
          Resident Polls ({polls.length})
        </button>
        <button className={`subtab ${subtab === 'bookings' ? 'active' : ''}`} onClick={() => setSubtab('bookings')}>
          Amenity Bookings ({bookings.length})
        </button>
        <button className={`subtab ${subtab === 'docs' ? 'active' : ''}`} onClick={() => setSubtab('docs')}>
          Document Vault ({documents.length})
        </button>
      </div>

      {/* NOTICES */}
      {subtab === 'notices' && (
        <div>
          {isAdmin && (
            <div style={{ marginBottom: 14 }}>
              <button className="btn btn-primary" onClick={() => setShowNoticeModal(true)}>
                <Plus size={15} /> Post New Notice
              </button>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notices.map((n) => (
              <div key={n.id} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  {n.pinned && <span className="badge badge-blue"><Pin size={11} /> Pinned</span>}
                  <span className="badge badge-gray">{n.category}</span>
                  <span style={{ fontSize: 12, color: '#64748b', marginLeft: 'auto' }}>{n.date} • {n.postedBy}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{n.title}</div>
                <p style={{ margin: '6px 0 0', fontSize: 14, color: '#334155' }}>{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* POLLS */}
      {subtab === 'polls' && (
        <div>
          {isAdmin && (
            <div style={{ marginBottom: 14 }}>
              <button className="btn btn-primary" onClick={() => setShowPollModal(true)}>
                <Plus size={15} /> Create Resident Poll
              </button>
            </div>
          )}
          <div className="grid-2">
            {polls.map((poll) => {
              const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
              return (
                <div key={poll.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="badge badge-blue"><Vote size={12} /> Active Poll</span>
                    <span style={{ fontSize: 12, color: '#64748b' }}>Closes {poll.closesOn}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>{poll.question}</div>
                  {poll.options.map((opt) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    return (
                      <div key={opt.id} className="poll-option" onClick={() => onVotePoll(poll.id, opt.id)}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
                          <span>{opt.label}</span>
                          <span>{opt.votes} ({pct}%)</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>
                    Click any option to cast a vote • {totalVotes} total votes recorded
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BOOKINGS */}
      {subtab === 'bookings' && (
        <div>
          <div style={{ marginBottom: 14 }}>
            <button className="btn btn-primary" onClick={() => setShowBookModal(true)}>
              <Calendar size={15} /> Book Terrace / Clubhouse / Guest Bay
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Amenity</th>
                  <th>Date & Slot</th>
                  <th>Flat & Resident</th>
                  <th>Purpose</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 700 }}>{b.amenity}</td>
                    <td>
                      <div>{b.date}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{b.slot}</div>
                    </td>
                    <td>{b.flatNo} • {b.bookedBy}</td>
                    <td>{b.purpose}</td>
                    <td><span className="badge badge-green">{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DOCUMENTS */}
      {subtab === 'docs' && (
        <div>
          {isAdmin && (
            <div style={{ marginBottom: 14 }}>
              <button className="btn btn-primary" onClick={() => setShowDocModal(true)}>
                <Plus size={15} /> Add Society Document Record
              </button>
            </div>
          )}
          <div className="grid-2">
            {documents.map((doc) => (
              <div key={doc.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 9, background: '#eff6ff', color: '#1d4ed8', display: 'grid', placeItems: 'center' }}>
                    <FileText size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{doc.title}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {doc.category} • {doc.refCode} • Updated {doc.updatedAt}
                    </div>
                  </div>
                </div>
                {isAdmin && (
                  <button className="btn btn-danger-ghost" onClick={() => onDeleteDocument(doc.id)}>
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {showNoticeModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Post Society Notice</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowNoticeModal(false)}><X size={15} /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onAddNotice(noticeForm);
                setNoticeForm({ title: '', category: 'Maintenance', body: '', pinned: true });
                setShowNoticeModal(false);
              }}
            >
              <div className="form-grid">
                <div className="form-field full">
                  <label>Notice Title</label>
                  <input className="input" required value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <select className="select" value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}>
                    <option>Maintenance</option>
                    <option>Meeting</option>
                    <option>Rule</option>
                    <option>Event</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label>Message</label>
                  <textarea className="textarea" rows={3} required value={noticeForm.body} onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowNoticeModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Publish Notice</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPollModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Create Resident Poll</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowPollModal(false)}><X size={15} /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const opts = [pollForm.opt1, pollForm.opt2, pollForm.opt3].filter(Boolean);
                await onAddPoll({ question: pollForm.question, options: opts, closesOn: pollForm.closesOn });
                setPollForm({ question: '', opt1: '', opt2: '', opt3: '', closesOn: '2026-12-10' });
                setShowPollModal(false);
              }}
            >
              <div className="form-grid">
                <div className="form-field full">
                  <label>Question</label>
                  <input className="input" required value={pollForm.question} onChange={(e) => setPollForm({ ...pollForm, question: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Option 1</label>
                  <input className="input" required value={pollForm.opt1} onChange={(e) => setPollForm({ ...pollForm, opt1: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Option 2</label>
                  <input className="input" required value={pollForm.opt2} onChange={(e) => setPollForm({ ...pollForm, opt2: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Option 3 (Optional)</label>
                  <input className="input" value={pollForm.opt3} onChange={(e) => setPollForm({ ...pollForm, opt3: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPollModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Launch Poll</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBookModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Book Building Amenity</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowBookModal(false)}><X size={15} /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onAddBooking({ ...bookForm, flatNo: isAdmin ? bookForm.flatNo : currentFlat });
                setShowBookModal(false);
              }}
            >
              <div className="form-grid">
                <div className="form-field full">
                  <label>Amenity / Facility</label>
                  <select className="select" value={bookForm.amenity} onChange={(e) => setBookForm({ ...bookForm, amenity: e.target.value })}>
                    <option>Terrace / Community Hall</option>
                    <option>Clubhouse</option>
                    <option>Visitor Guest Parking Bay</option>
                    <option>Service Lift (Shifting)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Flat No</label>
                  <select className="select" disabled={!isAdmin} value={isAdmin ? bookForm.flatNo : currentFlat} onChange={(e) => setBookForm({ ...bookForm, flatNo: e.target.value })}>
                    {units.map((u) => <option key={u.id} value={u.flatNo}>{u.flatNo}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>Resident Name</label>
                  <input className="input" required value={bookForm.bookedBy} onChange={(e) => setBookForm({ ...bookForm, bookedBy: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Date</label>
                  <input className="input" type="date" required value={bookForm.date} onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Time Slot</label>
                  <select className="select" value={bookForm.slot} onChange={(e) => setBookForm({ ...bookForm, slot: e.target.value })}>
                    <option>Morning (8 AM – 1 PM)</option>
                    <option>Evening (5 PM – 10 PM)</option>
                    <option>Full Day</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label>Purpose</label>
                  <input className="input" placeholder="e.g., Family Get-Together or Flat Shifting" value={bookForm.purpose} onChange={(e) => setBookForm({ ...bookForm, purpose: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowBookModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDocModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Society Document</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowDocModal(false)}><X size={15} /></button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onAddDocument(docForm);
                setDocForm({ title: '', category: 'Legal', refCode: '' });
                setShowDocModal(false);
              }}
            >
              <div className="form-grid">
                <div className="form-field full">
                  <label>Document Title</label>
                  <input className="input" required placeholder="e.g., AGM Minutes November 2026" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <select className="select" value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}>
                    <option>Legal</option>
                    <option>Audit</option>
                    <option>Rules</option>
                    <option>Vendor</option>
                    <option>Meeting Minutes</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>File Ref Code</label>
                  <input className="input" placeholder="AGM-2026.pdf" value={docForm.refCode} onChange={(e) => setDocForm({ ...docForm, refCode: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDocModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Document</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
