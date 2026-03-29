import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, STATUS_COLORS, PRIORITY_COLORS } from '../utils/constants';

const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
};
const authHeaders = () => {
  const u = getUser();
  return { headers: { Authorization: `Bearer ${u?.token}` } };
};
const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const steps = ['pending', 'working', 'completed'];
const labels = { pending: 'Submitted', working: 'In Progress', completed: 'Resolved' };
const colors = { pending: '#f59e0b', working: '#4f8ef7', completed: '#16a34a' };

const StatusTimeline = ({ statusHistory }) => {
  const historyMap = {};
  statusHistory?.forEach(h => { historyMap[h.status] = h; });
  const last = [...(statusHistory || [])].sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))[0];
  const currentIdx = steps.indexOf(last?.status || 'pending');

  return (
    <div style={{
      margin: '10px 0',
      padding: '16px 20px',
      background: '#f8fafc',
      borderRadius: 10,
      border: '1px solid var(--border)',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      <div style={{
        fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)',
        marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.8px'
      }}>
        Status Timeline
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', width: '100%' }}>
        {steps.map((step, i) => {
          const done = i <= currentIdx;
          const h = historyMap[step];
          return (
            <div key={step} style={{
              display: 'flex', alignItems: 'center',
              flex: i < steps.length - 1 ? 1 : 'none'
            }}>
              {/* Step circle + label */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 90 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: done ? colors[step] : '#e2e8f4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 15, color: done ? '#fff' : '#94a3b8',
                  fontWeight: 700, marginBottom: 8,
                  border: `2px solid ${done ? colors[step] : '#e2e8f4'}`,
                  boxShadow: done ? `0 0 0 4px ${colors[step]}22` : 'none',
                  transition: 'all 0.2s'
                }}>
                  {done ? '✓' : i + 1}
                </div>
                <div style={{
                  fontSize: 12, fontWeight: 600,
                  color: done ? colors[step] : '#94a3b8',
                  textAlign: 'center', marginBottom: 2
                }}>
                  {labels[step]}
                </div>
                {h ? (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>
                    {new Date(h.changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: '#cbd5e1', textAlign: 'center' }}>—</div>
                )}
              </div>

              {/* Connector line */}
              {i < steps.length - 1 && (
                <div style={{
                  flex: 1, height: 2,
                  margin: '0 6px',
                  marginBottom: 40,
                  background: i < currentIdx ? colors[steps[i + 1]] : '#e2e8f4',
                  borderRadius: 2,
                  transition: 'background 0.3s'
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StarRating = ({ complaintId, existingFeedback, onFeedbackSubmit }) => {
  const [rating, setRating] = useState(existingFeedback?.rating || 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(existingFeedback?.comment || '');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(!!existingFeedback?.rating);

  const submit = async () => {
    if (!rating) return;
    setSubmitting(true);
    try {
      await axios.post(
        `${API_BASE_URL}/complaints/${complaintId}/feedback`,
        { rating, comment },
        authHeaders()
      );
      setDone(true);
      onFeedbackSubmit?.();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div style={{
        fontSize: 13, color: '#16a34a',
        padding: '10px 14px', background: '#f0fdf4',
        borderRadius: 8, border: '1px solid #bbf7d0', marginTop: 12,
        display: 'flex', alignItems: 'center', gap: 8
      }}>
        <span style={{ fontSize: 18 }}>★</span>
        You rated this {existingFeedback?.rating || rating} out of 5 — Thank you for your feedback!
      </div>
    );
  }

  return (
    <div style={{
      marginTop: 14, padding: '14px 16px',
      background: '#fffbeb', borderRadius: 10,
      border: '1px solid #fde68a'
    }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#92400e', marginBottom: 10 }}>
        ⭐ Rate this resolution
      </div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            style={{
              fontSize: 28, cursor: 'pointer',
              color: star <= (hover || rating) ? '#f59e0b' : '#e2e8f4',
              transition: 'color 0.15s, transform 0.1s',
              transform: star <= (hover || rating) ? 'scale(1.15)' : 'scale(1)',
              display: 'inline-block'
            }}
          >★</span>
        ))}
      </div>
      <input
        type="text"
        placeholder="Optional comment..."
        value={comment}
        onChange={e => setComment(e.target.value)}
        style={{
          width: '100%', padding: '9px 12px',
          border: '1px solid #fde68a', borderRadius: 6,
          fontSize: 13, marginBottom: 12, background: '#fff',
          boxSizing: 'border-box', outline: 'none'
        }}
      />
      <button
        onClick={submit}
        disabled={!rating || submitting}
        style={{
          padding: '8px 20px',
          background: rating ? '#f59e0b' : '#e2e8f4',
          color: rating ? '#fff' : '#94a3b8',
          border: 'none', borderRadius: 6,
          fontSize: 13, fontWeight: 600,
          cursor: rating ? 'pointer' : 'not-allowed',
          transition: 'background 0.15s'
        }}
      >
        {submitting ? 'Submitting...' : 'Submit Feedback'}
      </button>
    </div>
  );
};

export default function UserDashboard() {
  const user = getUser();
  const [activeTab, setActiveTab] = useState('submit');
  const [complaints, setComplaints] = useState([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (activeTab === 'track') fetchComplaints();
  }, [activeTab]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE_URL}/complaints`, authHeaders());
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      await axios.post(`${API_BASE_URL}/complaints`, { text }, authHeaders());
      setSubmitSuccess('Complaint submitted! Our team will review it shortly.');
      setText('');
      setTimeout(() => setSubmitSuccess(''), 5000);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="college-abbr">RGUKT-RKV</div>
          <div className="college-full">Rajiv Gandhi University of Knowledge Technologies</div>
          <span className="portal-tag">Complaint Portal</span>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">Student</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Navigation</div>

          <button
            className={`nav-item ${activeTab === 'submit' ? 'active' : ''}`}
            onClick={() => setActiveTab('submit')}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Submit Complaint
          </button>

          <button
            className={`nav-item ${activeTab === 'track' ? 'active' : ''}`}
            onClick={() => setActiveTab('track')}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Track Complaints
            {complaints.length > 0 && (
              <span style={{
                marginLeft: 'auto', background: 'var(--accent)',
                color: '#fff', fontSize: 10, fontWeight: 700,
                padding: '1px 7px', borderRadius: 99
              }}>
                {complaints.length}
              </span>
            )}
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={logout} style={{ color: '#fca5a5' }}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <div className="top-bar">
          <div>
            <div className="top-bar-title">
              {activeTab === 'submit' ? 'Submit a Complaint' : 'Track Your Complaints'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        <div className="page-content">

          {/* ── Submit Tab ── */}
          {activeTab === 'submit' && (
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              <div className="card">
                <div className="card-title" style={{ marginBottom: 6 }}>Describe your issue</div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
                  Our AI will automatically classify your complaint and route it to the correct department.
                </p>

                {submitSuccess && (
                  <div className="alert alert-success" style={{ marginBottom: 16 }}>{submitSuccess}</div>
                )}
                {submitError && (
                  <div className="alert alert-error" style={{ marginBottom: 16 }}>{submitError}</div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Your Complaint</label>
                    <textarea
                      className="form-control"
                      rows={5}
                      placeholder="Describe your issue in detail... (e.g. WiFi not working in Block B lab since morning)"
                      value={text}
                      onChange={e => setText(e.target.value)}
                      required
                      style={{ resize: 'vertical' }}
                    />
                  </div>

                  <div style={{
                    fontSize: 12, color: 'var(--text-secondary)',
                    marginBottom: 16, padding: '10px 14px',
                    background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe'
                  }}>
                    💡 Your complaint will be automatically classified into the correct department using AI.
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: 14 }}
                    disabled={submitting || !text.trim()}
                  >
                    {submitting ? 'Submitting...' : 'Submit Complaint'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ── Track Tab ── */}
          {activeTab === 'track' && (
            <>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
                  Loading...
                </div>
              ) : complaints.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>No complaints yet</div>
                  <div style={{ fontSize: 13 }}>Submit your first complaint to see it tracked here.</div>
                </div>
              ) : (
                <div style={{ maxWidth: 760, margin: '0 auto' }}>
                  {complaints.map(c => (
                    <div key={c._id} style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      marginBottom: 20,
                      overflow: 'hidden',
                      boxShadow: '0 1px 6px rgba(0,0,0,0.06)'
                    }}>
                      {/* Colour strip at top */}
                      <div style={{
                        height: 4,
                        background:
                          c.status === 'completed' ? '#16a34a' :
                          c.status === 'working'   ? '#4f8ef7' : '#f59e0b'
                      }} />

                      <div style={{ padding: '18px 22px' }}>

                        {/* Row 1 — Badges + Date */}
                        <div style={{
                          display: 'flex', justifyContent: 'space-between',
                          alignItems: 'center', marginBottom: 12,
                          flexWrap: 'wrap', gap: 8
                        }}>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <span className="dept-badge">{c.department}</span>
                            <span className="badge" style={{
                              background: STATUS_COLORS[c.status]?.bg,
                              color: STATUS_COLORS[c.status]?.text,
                              border: `1px solid ${STATUS_COLORS[c.status]?.border}`
                            }}>{c.status}</span>
                            <span className="badge" style={{
                              background: PRIORITY_COLORS[c.priority]?.bg,
                              color: PRIORITY_COLORS[c.priority]?.text,
                              border: `1px solid ${PRIORITY_COLORS[c.priority]?.border}`
                            }}>{c.priority} priority</span>
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {new Date(c.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric'
                            })}
                          </span>
                        </div>

                        {/* Row 2 — Complaint text */}
                        <p style={{
                          fontSize: 14, color: 'var(--text-primary)',
                          lineHeight: 1.6, margin: '0 0 14px',
                          padding: '10px 14px',
                          background: 'var(--bg)',
                          borderRadius: 8, border: '1px solid var(--border)'
                        }}>
                          {c.text}
                        </p>

                        {/* Row 3 — Status Timeline */}
                        {c.statusHistory?.length > 0 && (
                          <StatusTimeline statusHistory={c.statusHistory} />
                        )}

                        {/* Row 4 — Admin remark */}
                        {c.adminRemark && (
                          <div style={{
                            fontSize: 13, color: '#166534',
                            padding: '10px 14px',
                            background: '#f0fdf4', borderRadius: 8,
                            border: '1px solid #bbf7d0',
                            marginTop: 12,
                            display: 'flex', gap: 8, alignItems: 'flex-start'
                          }}>
                            <span style={{ fontWeight: 700, flexShrink: 0 }}>Admin:</span>
                            <span>{c.adminRemark}</span>
                          </div>
                        )}

                        {/* Row 5 — Star rating (only for completed) */}
                        {c.status === 'completed' && (
                          <StarRating
                            complaintId={c._id}
                            existingFeedback={c.feedback}
                            onFeedbackSubmit={fetchComplaints}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

        </div>
      </main>
    </div>
  );
}