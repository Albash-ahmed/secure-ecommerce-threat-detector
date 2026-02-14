import React from 'react';
import { useAuth } from '../utils/AuthContext';
import { User, Mail, Shield, Calendar } from 'lucide-react';

function Profile() {
  const { user } = useAuth();

  return (
    <div className="container">
      <h1 style={{ marginBottom: '2rem' }}>My Profile</h1>

      <div className="grid grid-2">
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: '100px',
              height: '100px',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}>
              <User size={50} color="white" />
            </div>
            <h2>{user?.username}</h2>
            <span className={`badge badge-${user?.role === 'admin' ? 'danger' : 'primary'}`}>
              {user?.role?.toUpperCase()}
            </span>
          </div>

          <div style={{ borderTop: '2px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Mail size={20} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email</div>
                <div style={{ fontWeight: '600' }}>Not set</div>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Shield size={20} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Account Type</div>
                <div style={{ fontWeight: '600' }}>{user?.role}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Calendar size={20} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Member Since</div>
                <div style={{ fontWeight: '600' }}>Demo Account</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Account Settings</h3>
          
          <div style={{ marginBottom: '2rem' }}>
            <button className="btn btn-secondary" style={{ width: '100%', marginBottom: '1rem' }}>
              Change Password
            </button>
            <button className="btn btn-secondary" style={{ width: '100%', marginBottom: '1rem' }}>
              Update Email
            </button>
            <button className="btn btn-secondary" style={{ width: '100%' }}>
              Security Settings
            </button>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
            <h4 style={{ marginBottom: '0.5rem' }}>Security Features</h4>
            <ul style={{ lineHeight: '2', color: 'var(--text-secondary)' }}>
              <li>✓ Advanced threat detection</li>
              <li>✓ Brute force protection</li>
              <li>✓ Input validation</li>
              <li>✓ Secure session management</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
