import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userService.getUserProfile()
      .then(setProfile)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner"></div><span>Loading profile...</span></div>;

  const data = profile || user;

  return (
    <div className="dashboard-page">
      <div className="dashboard-bg">
        <div className="dash-orb"></div>
      </div>
      <div className="container">
        <div className="dashboard-grid fade-in">
          {/* Profile Card */}
          <div className="profile-card card">
            <div className="profile-avatar">
              {data?.fullName?.charAt(0).toUpperCase()}
            </div>
            <h2 className="profile-name">{data?.fullName}</h2>
            <p className="profile-email">{data?.email}</p>
            <span className={`badge ${data?.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
              {data?.role}
            </span>
          </div>

          {/* Info Cards */}
          <div className="info-grid">
            <div className="info-card card">
              <div className="info-icon">🆔</div>
              <div>
                <p className="info-label">Account ID</p>
                <p className="info-value">#{data?.id}</p>
              </div>
            </div>
            <div className="info-card card">
              <div className="info-icon">✅</div>
              <div>
                <p className="info-label">Status</p>
                <span className="badge badge-active">Active</span>
              </div>
            </div>
            <div className="info-card card">
              <div className="info-icon">📅</div>
              <div>
                <p className="info-label">Member Since</p>
                <p className="info-value">
                  {data?.createdAt ? new Date(data.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                </p>
              </div>
            </div>
            <div className="info-card card">
              <div className="info-icon">🔐</div>
              <div>
                <p className="info-label">Access Level</p>
                <p className="info-value">{data?.role === 'ADMIN' ? 'Full Access' : 'Standard'}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="actions-card card">
            <h3>Quick Actions</h3>
            <div className="action-btns">
              <Link to="/products" className="btn btn-primary">Browse Products</Link>
              {isAdmin && <Link to="/admin" className="btn btn-secondary">Admin Panel</Link>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
