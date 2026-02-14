import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { api } from '../services/api';
import { Shield, AlertTriangle, Activity, Users, Eye, Ban, BarChart3, LogOut, Home } from 'lucide-react';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterField, setFilterField] = useState('all');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is admin
    if (!user || user.role !== 'admin') {
      navigate('/unauthorized');
      return;
    }

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/admin/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const filterAlerts = (alerts) => {
    if (!alerts) return [];
    return alerts.filter(alert => {
      if (filterSeverity !== 'all' && alert.severity !== filterSeverity) return false;
      if (filterField !== 'all' && alert.field !== filterField) return false;
      return true;
    });
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ background: 'var(--admin-bg)' }}>
        <div className="spinner"></div>
        <p>Loading security dashboard...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={{ background: 'var(--admin-bg)', minHeight: '100vh', padding: '2rem' }}>
        <div className="alert alert-error">Failed to load dashboard data</div>
      </div>
    );
  }

  const filteredAlerts = filterAlerts(stats.recent_alerts);

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-brand">
          <Shield size={28} />
          <span>Security Hub</span>
        </div>

        <ul className="admin-nav">
          <li 
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <BarChart3 size={20} />
            <span>Overview</span>
          </li>
          <li 
            className={`admin-nav-item ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <AlertTriangle size={20} />
            <span>Security Logs</span>
          </li>
          <li 
            className={`admin-nav-item ${activeTab === 'brute-force' ? 'active' : ''}`}
            onClick={() => setActiveTab('brute-force')}
          >
            <Activity size={20} />
            <span>Brute Force</span>
          </li>
          <li 
            className={`admin-nav-item ${activeTab === 'blocked' ? 'active' : ''}`}
            onClick={() => setActiveTab('blocked')}
          >
            <Ban size={20} />
            <span>Blocked IPs</span>
          </li>
          <li 
            className={`admin-nav-item ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            <Eye size={20} />
            <span>User Activity</span>
          </li>
          <li 
            className={`admin-nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <Users size={20} />
            <span>Analytics</span>
          </li>
        </ul>

        <div style={{ marginTop: 'auto', padding: '1rem' }}>
          <button 
            onClick={() => navigate('/')} 
            className="btn btn-secondary" 
            style={{ width: '100%', marginBottom: '0.5rem' }}
          >
            <Home size={18} />
            <span>Back to Site</span>
          </button>
          <button 
            onClick={handleLogout} 
            className="btn btn-danger" 
            style={{ width: '100%' }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            <div className="admin-header">
              <h1 style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', color: 'var(--admin-primary)' }}>
                <Shield size={40} />
                Security Monitoring Dashboard
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>Real-time threat detection and analysis</p>
            </div>

            <div className="admin-stats-grid">
              <div className="admin-stat-card" style={{ borderLeft: '4px solid var(--admin-primary)' }}>
                <h3>Total Threats Detected</h3>
                <div className="value">{stats.total_attempts}</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  {stats.most_common_attack !== 'None' ? `Primary: ${stats.most_common_attack}` : 'No attacks detected'}
                </p>
              </div>

              <div className="admin-stat-card" style={{ borderLeft: '4px solid var(--warning)' }}>
                <h3>Blocked IP Addresses</h3>
                <div className="value">{stats.blocked_ips?.length || 0}</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  Currently active blocks
                </p>
              </div>

              <div className="admin-stat-card" style={{ borderLeft: '4px solid var(--info)' }}>
                <h3>Total Users</h3>
                <div className="value">{stats.total_users}</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  Registered accounts
                </p>
              </div>

              <div className="admin-stat-card" style={{ borderLeft: '4px solid var(--secondary)' }}>
                <h3>Total Orders</h3>
                <div className="value">{stats.total_orders}</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  Revenue: ${parseFloat(stats.total_revenue || 0).toFixed(2)}
                </p>
              </div>
            </div>

            {stats.attack_types && Object.keys(stats.attack_types).length > 0 && (
              <div className="card">
                <h2 style={{ marginBottom: '1.5rem', color: 'var(--admin-primary)' }}>Attack Type Distribution</h2>
                <div className="grid grid-3">
                  {Object.entries(stats.attack_types).map(([type, count]) => (
                    <div key={type} style={{ 
                      padding: '1rem', 
                      background: 'var(--bg-tertiary)', 
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '4px solid var(--admin-primary)'
                    }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                        {type}
                      </div>
                      <div style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--admin-primary)' }}>{count}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Security Logs Tab */}
        {activeTab === 'security' && (
          <>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--admin-primary)' }}>Security Threat Logs</h2>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div className="filters">
                <div className="filter-group">
                  <label>Severity Level</label>
                  <select
                    className="form-control"
                    value={filterSeverity}
                    onChange={(e) => setFilterSeverity(e.target.value)}
                  >
                    <option value="all">All Severities</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Target Field</label>
                  <select
                    className="form-control"
                    value={filterField}
                    onChange={(e) => setFilterField(e.target.value)}
                  >
                    <option value="all">All Fields</option>
                    <option value="username">Username</option>
                    <option value="password">Password</option>
                    <option value="email">Email</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredAlerts.length === 0 ? (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-state-icon">✅</div>
                  <h3>No security logs available</h3>
                  <p>All systems operating normally</p>
                </div>
              </div>
            ) : (
              <div>
                {filteredAlerts.map((alert, index) => (
                  <div
                    key={index}
                    className="card"
                    style={{ 
                      marginBottom: '1rem',
                      borderLeft: `4px solid ${alert.severity === 'HIGH' ? 'var(--danger)' : alert.severity === 'MEDIUM' ? 'var(--warning)' : 'var(--info)'}`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <div>
                        <h3 style={{ color: 'var(--admin-primary)', marginBottom: '0.25rem' }}>{alert.attack_type}</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                          Rule: {alert.rule_id} • {new Date(alert.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <span 
                        className="badge" 
                        style={{ 
                          background: alert.severity === 'HIGH' ? 'rgba(239, 68, 68, 0.2)' : alert.severity === 'MEDIUM' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                          color: alert.severity === 'HIGH' ? 'var(--danger)' : alert.severity === 'MEDIUM' ? 'var(--warning)' : 'var(--info)'
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>

                    <div className="grid grid-4" style={{ gap: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>IP ADDRESS</div>
                        <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{alert.ip_address}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>TARGET FIELD</div>
                        <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{alert.field}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>OWASP CATEGORY</div>
                        <div style={{ fontWeight: '500', fontSize: '0.85rem', color: 'var(--text-primary)' }}>{alert.owasp_category}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>ENDPOINT</div>
                        <div style={{ fontWeight: '500', fontSize: '0.85rem', color: 'var(--text-primary)' }}>{alert.endpoint}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Brute Force Tab */}
        {activeTab === 'brute-force' && (
          <>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--admin-primary)' }}>Brute Force Attack Monitor</h2>
            {stats.brute_force_events && stats.brute_force_events.length > 0 ? (
              stats.brute_force_events.map((event, index) => (
                <div key={index} className="card" style={{ marginBottom: '1rem', borderLeft: '4px solid var(--danger)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ color: 'var(--danger)' }}>Brute Force Attack Detected</h3>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-4" style={{ gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>IP ADDRESS</div>
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{event.ip_address}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>FAILED ATTEMPTS</div>
                      <div style={{ fontWeight: '500', color: 'var(--danger)' }}>{event.failed_attempts}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>BLOCK DURATION</div>
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{event.block_duration_seconds}s</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>BLOCK NUMBER</div>
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>#{event.block_number}</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-state-icon">🛡️</div>
                  <h3>No brute force attempts detected</h3>
                  <p>System is secure</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Blocked IPs Tab */}
        {activeTab === 'blocked' && (
          <>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--admin-primary)' }}>Active IP Blocks</h2>
            {stats.blocked_ips && stats.blocked_ips.length > 0 ? (
              <div className="grid grid-3">
                {stats.blocked_ips.map((block, index) => (
                  <div key={index} className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                    <h3 style={{ fontFamily: 'monospace', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{block.ip}</h3>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      Time Remaining: <strong style={{ color: 'var(--warning)' }}>{block.remaining_seconds}s</strong>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Block Count: <strong style={{ color: 'var(--text-primary)' }}>#{block.block_count}</strong>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-state-icon">✅</div>
                  <h3>No active IP blocks</h3>
                  <p>All IPs are currently allowed</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* User Activity Tab */}
        {activeTab === 'activity' && (
          <>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--admin-primary)' }}>User Login Activity</h2>
            <div className="grid grid-2">
              <div className="card">
                <h3 style={{ marginBottom: '1rem', color: 'var(--secondary)' }}>✅ Successful Logins</h3>
                {stats.login_success && stats.login_success.length > 0 ? (
                  stats.login_success.slice(0, 10).map((login, index) => (
                    <div key={index} style={{ 
                      padding: '0.75rem', 
                      background: 'var(--bg-tertiary)', 
                      borderRadius: 'var(--radius-sm)',
                      marginBottom: '0.5rem',
                      borderLeft: '4px solid var(--secondary)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{login.username}</strong>
                        <span 
                          className="badge" 
                          style={{ 
                            background: 'rgba(16, 185, 129, 0.2)', 
                            color: 'var(--secondary)' 
                          }}
                        >
                          {login.user_type}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {login.ip_address} • {new Date(login.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>No successful logins yet</p>
                )}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: '1rem', color: 'var(--warning)' }}>⚠️ Failed Login Attempts</h3>
                {stats.login_failed && stats.login_failed.length > 0 ? (
                  stats.login_failed.slice(0, 10).map((login, index) => (
                    <div key={index} style={{ 
                      padding: '0.75rem', 
                      background: 'var(--bg-tertiary)', 
                      borderRadius: 'var(--radius-sm)',
                      marginBottom: '0.5rem',
                      borderLeft: '4px solid var(--warning)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{login.username}</strong>
                        <span 
                          className="badge" 
                          style={{ 
                            background: 'rgba(245, 158, 11, 0.2)', 
                            color: 'var(--warning)' 
                          }}
                        >
                          FAILED
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {login.ip_address} • {new Date(login.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>No failed login attempts</p>
                )}
              </div>
            </div>
          </>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--admin-primary)' }}>Security Analytics</h2>
            
            {stats.severity_distribution && Object.keys(stats.severity_distribution).length > 0 && (
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Severity Distribution</h3>
                <div className="grid grid-3">
                  {Object.entries(stats.severity_distribution).map(([severity, count]) => (
                    <div key={severity} style={{ 
                      padding: '1.5rem', 
                      background: 'var(--bg-tertiary)', 
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'center',
                      borderLeft: `4px solid ${severity === 'HIGH' ? 'var(--danger)' : severity === 'MEDIUM' ? 'var(--warning)' : 'var(--info)'}`
                    }}>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{severity}</div>
                      <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{count}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stats.field_distribution && Object.keys(stats.field_distribution).length > 0 && (
              <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>Target Field Distribution</h3>
                <div className="grid grid-3">
                  {Object.entries(stats.field_distribution).map(([field, count]) => (
                    <div key={field} style={{ 
                      padding: '1.5rem', 
                      background: 'var(--bg-tertiary)', 
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'center',
                      borderLeft: '4px solid var(--admin-secondary)'
                    }}>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{field}</div>
                      <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{count}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
