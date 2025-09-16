// NUMBA/frontend/src/components/layout/AdminHeader.js
import React from 'react';
import { Menu, Bell, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './AdminHeader.css';

const AdminHeader = ({ onToggleSidebar }) => {
  const { admin } = useAuth();

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button 
          className="sidebar-toggle-btn"
          onClick={onToggleSidebar}
        >
          <Menu size={20} />
        </button>
        <h1 className="page-title">Admin Dashboard</h1>
      </div>

      <div className="admin-header-right">
        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-badge">3</span>
        </button>
        
        <div className="admin-profile">
          <div className="admin-avatar">
            <User size={20} />
          </div>
          <div className="admin-info">
            <span className="admin-name">{admin?.username || 'Admin'}</span>
            <span className="admin-role">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;