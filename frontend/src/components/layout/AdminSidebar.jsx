// NUMBA/frontend/src/components/layout/AdminSidebar.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  UtensilsCrossed, 
  TableProperties, 
  BarChart3,
  Settings,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './AdminSidebar.css';

const AdminSidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { path: '/numba/qr/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/numba/qr/admin/orders', label: 'Orders', icon: ShoppingBag },
    { path: '/numba/qr/admin/menu', label: 'Menu', icon: UtensilsCrossed },
    { path: '/numba/qr/admin/tables', label: 'Tables', icon: TableProperties },
    { path: '/numba/qr/admin/analytics', label: 'Analytics', icon: BarChart3 }
  ];

  const isActive = (path) => {
    if (path === '/numba/qr/admin') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onToggle} />}
      <aside className={`admin-sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <h2>Numba Admin</h2>
            <span>Restaurant Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul className="sidebar-menu">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`sidebar-link ${isActive(item.path) ? 'sidebar-link-active' : ''}`}
                    onClick={() => window.innerWidth <= 768 && onToggle()}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button 
            className="sidebar-link sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
