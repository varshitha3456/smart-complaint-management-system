import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, STATUS_COLORS, PRIORITY_COLORS, DEPT_COLORS } from '../utils/constants';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const getInitials = (name) =>
  name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
};

export default function SuperAdminDashboard() {
  const user = getUser();
  const token = user?.token;
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const [activeTab, setActiveTab] = useState('overview');
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/complaints`, authHeaders),
        axios.get(`${API_BASE_URL}/complaints/stats`, authHeaders)
      ]);
      setComplaints(cRes.data);
      setStats(sRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = complaints.filter(c => {
    const matchSearch =
      c.text?.toLowerCase().includes(search.toLowerCase()) ||
      c.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchDept = deptFilter === 'all' || c.department === deptFilter;
    return matchSearch && matchStatus && matchDept;
  });

  const pieData = stats ? [
    { name: 'Pending',   value: stats.pending,   color: '#f59e0b' },
    { name: 'Working',   value: stats.working,   color: '#4f8ef7' },
    { name: 'Completed', value: stats.completed, color: '#16a34a' }
  ] : [];

  const barData = stats?.byDepartment?.map(d => ({
    name: d._id,
    count: d.count,
    fill: DEPT_COLORS[d._id] || '#4f8ef7'
  })) || [];

  const logout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="app-layout">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="college-abbr">RGUKT-RKV</div>
          <div className="college-full">Rajiv Gandhi University of Knowledge Technologies</div>
          <span className="portal-tag">Super Admin</span>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">Super Admin</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Navigation</div>
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Overview
          </button>
          <button
            className={`nav-item ${activeTab === 'complaints' ? 'active' : ''}`}
            onClick={() => setActiveTab('complaints')}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            All Complaints
            {complaints.length > 0 && (
              <span style={{
                marginLeft: 'auto', background: 'var(--accent)', color: '#fff',
                fontSize: 10, fontWeight: 700, padding: '1px 7px', borderRadius: 99
              }}>{complaints.length}</span>
            )}
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={logout} style={{ color: '#fca5a5' }}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main-content">
        <div className="top-bar">
          <div>
            <div className="top-bar-title">
              {activeTab === 'overview' ? 'System Overview' : 'All Complaints'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </div>
          </div>
          <span style={{
            background: '#fef2f2', color: '#991b1b', fontSize: 12,
            fontWeight: 600, padding: '4px 14px', borderRadius: 99,
            border: '1px solid #fecaca'
          }}>
            Super Admin
          </span>
        </div>

        <div className="page-content">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-secondary)' }}>
              Loading...
            </div>
          ) : activeTab === 'overview' ? (

            // ── Overview Tab ──
            <>
              {/* Stats */}
              <div className="stats-grid">
                <div className="stat-card total">
                  <div className="stat-label">Total</div>
                  <div className="stat-value">{stats?.total || 0}</div>
                </div>
                <div className="stat-card pending">
                  <div className="stat-label">Pending</div>
                  <div className="stat-value">{stats?.pending || 0}</div>
                </div>
                <div className="stat-card working">
                  <div className="stat-label">Working</div>
                  <div className="stat-value">{stats?.working || 0}</div>
                </div>
                <div className="stat-card completed">
                  <div className="stat-label">Completed</div>
                  <div className="stat-value">{stats?.completed || 0}</div>
                </div>
                {stats?.avgRating && (
                  <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                    <div className="stat-label">Avg Rating</div>
                    <div className="stat-value" style={{ color: '#f59e0b' }}>
                      {stats.avgRating} ★
                    </div>
                  </div>
                )}
              </div>

              {/* Charts */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                <div className="card">
                  <div className="card-title" style={{ marginBottom: 16 }}>Status Breakdown</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={pieData} dataKey="value" nameKey="name"
                        cx="50%" cy="50%" outerRadius={75} label
                      >
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <div className="card-title" style={{ marginBottom: 16 }}>Complaints by Department</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData} margin={{ left: -20 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Department table */}
              <div className="card">
                <div className="card-title" style={{ marginBottom: 16 }}>Department Summary</div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)' }}>
                      <th style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Department</th>
                      <th style={{ textAlign: 'center', padding: '8px 12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Complaints</th>
                    </tr>
                  </thead>
                  <tbody>
                    {barData.map((d, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '11px 12px' }}>
                          <span style={{
                            display: 'inline-block', width: 10, height: 10,
                            borderRadius: '50%', background: d.fill, marginRight: 10
                          }} />
                          {d.name}
                        </td>
                        <td style={{ textAlign: 'center', padding: '11px 12px', fontWeight: 600 }}>
                          {d.count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>

          ) : (

            // ── All Complaints Tab ──
            <>
              {/* Filters */}
              <div className="filter-bar">
                <div className="search-wrap" style={{ flex: 1 }}>
                  <svg className="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
                  </svg>
                  <input
                    className="search-input"
                    placeholder="Search by name, email or complaint..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="working">Working</option>
                  <option value="completed">Completed</option>
                </select>
                <select className="filter-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
                  <option value="all">All Departments</option>
                  {['IT','HR','Finance','Maintenance','Administration','Academics','Hostel'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Complaint count */}
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Showing {filtered.length} of {complaints.length} complaints
              </div>

              {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
                  No complaints found
                </div>
              ) : (
                filtered.map(c => (
                  <div key={c._id} style={{
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 12, marginBottom: 16, overflow: 'hidden',
                    boxShadow: '0 1px 6px rgba(0,0,0,0.06)'
                  }}>
                    {/* Status colour strip */}
                    <div style={{
                      height: 4,
                      background:
                        c.status === 'completed' ? '#16a34a' :
                        c.status === 'working'   ? '#4f8ef7' : '#f59e0b'
                    }} />

                    <div style={{ padding: '16px 20px' }}>
                      {/* Badges + date */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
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
                          }}>{c.priority}</span>
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {new Date(c.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </span>
                      </div>

                      {/* Complaint text */}
                      <p style={{
                        fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6,
                        margin: '0 0 12px', padding: '10px 14px',
                        background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)'
                      }}>
                        {c.text}
                      </p>

                      {/* Student info */}
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '10px 14px', background: '#f8fafc',
                        borderRadius: 8, border: '1px solid var(--border)'
                      }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--accent), var(--navy-500))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0
                        }}>
                          {getInitials(c.user?.name)}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                            {c.user?.name}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {c.user?.email}
                          </div>
                        </div>
                        {c.adminRemark && (
                          <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                            "{c.adminRemark}"
                          </div>
                        )}
                      </div>

                      {/* Feedback if exists */}
                      {c.feedback?.rating && (
                        <div style={{
                          marginTop: 10, padding: '8px 14px', background: '#f0fdf4',
                          borderRadius: 8, border: '1px solid #bbf7d0',
                          display: 'flex', alignItems: 'center', gap: 10
                        }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#065f46' }}>Student Feedback:</span>
                          <span style={{ color: '#f59e0b', fontSize: 14 }}>
                            {'★'.repeat(c.feedback.rating)}{'☆'.repeat(5 - c.feedback.rating)}
                          </span>
                          {c.feedback.comment && (
                            <span style={{ fontSize: 12, color: '#475569', fontStyle: 'italic' }}>
                              "{c.feedback.comment}"
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}