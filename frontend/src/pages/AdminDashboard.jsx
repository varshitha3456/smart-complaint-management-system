import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, STATUS_COLORS, PRIORITY_COLORS } from '../utils/constants';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
};
const authHeaders = () => {
  const u = getUser();
  return { headers: { Authorization: `Bearer ${u?.token}` } };
};
const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const DEPT_COLORS = {
  IT: '#4f8ef7', HR: '#a855f7', Finance: '#f59e0b',
  Maintenance: '#ef4444', Administration: '#06b6d4',
  Academics: '#10b981', Hostel: '#f97316',
};

export default function AdminDashboard() {
  const user = getUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [updating, setUpdating] = useState(null);
  const [remarkInputs, setRemarkInputs] = useState({});
  const [statusInputs, setStatusInputs] = useState({});

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/complaints`, authHeaders()),
        axios.get(`${API_BASE_URL}/complaints/stats`, authHeaders())
      ]);
      setComplaints(cRes.data);
      setStats(sRes.data);
      const initStatuses = {};
      const initRemarks = {};
      cRes.data.forEach(c => {
        initStatuses[c._id] = c.status;
        initRemarks[c._id] = c.adminRemark || '';
      });
      setStatusInputs(initStatuses);
      setRemarkInputs(initRemarks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id) => {
    setUpdating(id);
    try {
      await axios.put(
        `${API_BASE_URL}/complaints/${id}`,
        { status: statusInputs[id], adminRemark: remarkInputs[id] },
        authHeaders()
      );
      await fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = complaints.filter(c => {
    const matchSearch =
      c.text?.toLowerCase().includes(search.toLowerCase()) ||
      c.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || c.priority === priorityFilter;
    return matchSearch && matchStatus && matchPriority;
  });

  const pieData = stats ? [
    { name: 'Pending',   value: stats.pending,   color: '#f59e0b' },
    { name: 'Working',   value: stats.working,   color: '#4f8ef7' },
    { name: 'Completed', value: stats.completed, color: '#16a34a' },
  ] : [];

  const barData = stats?.byDepartment?.map(d => ({
    name: d._id, count: d.count, fill: DEPT_COLORS[d._id] || '#4f8ef7'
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
          <span className="portal-tag">Complaint Portal</span>
        </div>
        <div className="sidebar-user">
          <div className="sidebar-avatar">{getInitials(user?.name)}</div>
          <div className="sidebar-user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">Admin · {user?.department}</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-label">Navigation</div>
          <button className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
            Overview
          </button>
          <button className={`nav-item ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="18" height="18">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            All Complaints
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

      {/* ── Main ── */}
      <main className="main-content">
        <div className="top-bar">
          <div>
            <div className="top-bar-title">
              {activeTab === 'overview' ? 'Dashboard Overview' : 'All Complaints'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <span style={{
            background: '#eff6ff', color: '#1e3a7a',
            fontSize: 12, fontWeight: 600,
            padding: '4px 14px', borderRadius: 99,
            border: '1px solid #bfdbfe'
          }}>
            {user?.department} Dept
          </span>
        </div>

        <div className="page-content">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>Loading...</div>
          ) : activeTab === 'overview' ? (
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
                    <div className="stat-value" style={{ color: '#f59e0b' }}>{stats.avgRating} ★</div>
                  </div>
                )}
              </div>

              {/* Charts */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
                <div className="card">
                  <div className="card-title" style={{ marginBottom: 16 }}>Status Breakdown</div>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="card">
                  <div className="card-title" style={{ marginBottom: 16 }}>Complaints by Department</div>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={barData}>
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent complaints preview */}
              <div className="card">
                <div className="card-title" style={{ marginBottom: 16 }}>Recent Complaints</div>
                {complaints.slice(0, 5).map(c => (
                  <div key={c._id} style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', padding: '10px 0',
                    borderBottom: '1px solid var(--border)'
                  }}>
                    <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
                      <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.text}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.user?.name} · {c.department}</div>
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px',
                      borderRadius: 99, flexShrink: 0,
                      background: STATUS_COLORS[c.status]?.bg,
                      color: STATUS_COLORS[c.status]?.text,
                      border: `1px solid ${STATUS_COLORS[c.status]?.border}`
                    }}>{c.status}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              {/* ── Filters ── */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                  <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: 'var(--text-muted)' }}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
                  </svg>
                  <input
                    style={{ width: '100%', padding: '10px 12px 10px 38px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, background: 'var(--surface)', boxSizing: 'border-box' }}
                    placeholder="Search by name, email or complaint..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <select style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, background: 'var(--surface)' }}
                  value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="working">Working</option>
                  <option value="completed">Completed</option>
                </select>
                <select style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, background: 'var(--surface)' }}
                  value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
                  <option value="all">All Priority</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              {/* ── Complaint Cards ── */}
              {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
                  No complaints found
                </div>
              ) : (
                filtered.map(c => (
                  <div key={c._id} style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    marginBottom: 16,
                    overflow: 'hidden',
                    boxShadow: '0 1px 6px rgba(0,0,0,0.06)'
                  }}>
                    {/* Colour strip */}
                    <div style={{
                      height: 4,
                      background:
                        c.status === 'completed' ? '#16a34a' :
                        c.status === 'working'   ? '#4f8ef7' : '#f59e0b'
                    }} />

                    <div style={{ padding: '16px 20px' }}>

                      {/* Row 1 — Badges + Date */}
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
                          }}>{c.priority} priority</span>
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>

                      {/* Row 2 — Complaint text */}
                      <p style={{
                        fontSize: 14, color: 'var(--text-primary)',
                        lineHeight: 1.6, margin: '0 0 12px',
                        padding: '10px 14px',
                        background: 'var(--bg)',
                        borderRadius: 8, border: '1px solid var(--border)'
                      }}>
                        {c.text}
                      </p>

                      {/* Row 3 — Student info */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, padding: '10px 14px', background: '#f8fafc', borderRadius: 8, border: '1px solid var(--border)' }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--accent), var(--navy-500))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0
                        }}>
                          {getInitials(c.user?.name)}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{c.user?.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.user?.email}</div>
                        </div>
                      </div>

                      {/* Row 4 — Admin actions */}
                      <div style={{
                        padding: '12px 14px',
                        background: '#f8fafc',
                        borderRadius: 8,
                        border: '1px solid var(--border)',
                        display: 'flex', flexDirection: 'column', gap: 10
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          Update Complaint
                        </div>
                        <input
                          placeholder="Add a remark..."
                          value={remarkInputs[c._id] || ''}
                          onChange={e => setRemarkInputs(prev => ({ ...prev, [c._id]: e.target.value }))}
                          style={{
                            width: '100%', padding: '9px 12px',
                            border: '1px solid var(--border)', borderRadius: 6,
                            fontSize: 13, background: '#fff', boxSizing: 'border-box', outline: 'none'
                          }}
                        />
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <select
                            value={statusInputs[c._id] || c.status}
                            onChange={e => setStatusInputs(prev => ({ ...prev, [c._id]: e.target.value }))}
                            style={{
                              flex: 1, padding: '9px 12px',
                              border: '1px solid var(--border)', borderRadius: 6,
                              fontSize: 13, background: '#fff', cursor: 'pointer'
                            }}
                          >
                            <option value="pending">Pending</option>
                            <option value="working">Working</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button
                            className="btn btn-primary"
                            style={{ padding: '9px 24px', flexShrink: 0 }}
                            onClick={() => handleUpdate(c._id)}
                            disabled={updating === c._id}
                          >
                            {updating === c._id ? 'Saving...' : 'Update'}
                          </button>
                        </div>
                      </div>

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