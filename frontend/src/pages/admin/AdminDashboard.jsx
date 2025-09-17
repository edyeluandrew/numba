// NUMBA/frontend/src/pages/admin/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  UtensilsCrossed, 
  TableProperties, 
  Users,
  TrendingUp,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Eye,
  ArrowRight
} from 'lucide-react';
import { adminOrderAPI, adminAnalyticsAPI, adminTableAPI } from '../../services/api';
import { formatCurrency, formatTime, getStatusColor } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    activeTables: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [tableStatus, setTableStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const today = new Date().toISOString().split('T')[0];
      
      const [ordersResponse, analyticsResponse, tableStatusResponse] = await Promise.all([
        adminOrderAPI.getAll({ limit: 10 }),
        adminAnalyticsAPI.getDailySales(today),
        adminAnalyticsAPI.getTableStatus()
      ]);

      setRecentOrders(ordersResponse.data.slice(0, 10));
      
      const analytics = analyticsResponse.data;
      const tableStatusData = tableStatusResponse.data;

      setStats({
        totalOrders: analytics.summary?.totalOrders || 0,
        pendingOrders: tableStatusData.orderStatus?.pending || 0,
        totalRevenue: analytics.summary?.totalSales || 0,
        activeTables: tableStatusData.activeTables || 0
      });

      setTableStatus(tableStatusData.tableStatus || {});

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (!isRefresh) {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardData(true);
    toast.success('Dashboard refreshed!');
  };

  const getOrderStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: '#f39c12', icon: Clock },
      confirmed: { color: '#3498db', icon: CheckCircle },
      preparing: { color: '#9b59b6', icon: UtensilsCrossed },
      ready: { color: '#e67e22', icon: AlertCircle },
      served: { color: '#27ae60', icon: CheckCircle },
      completed: { color: '#95a5a6', icon: CheckCircle }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span 
        className="status-badge"
        style={{ backgroundColor: config.color }}
      >
        <Icon size={12} />
        {status}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here's what's happening at Numba Hotel today.</p>
        </div>
        <button 
          className="refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw size={16} className={refreshing ? 'spinning' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card revenue">
          <div className="stat-icon">
            <DollarSign size={28} />
          </div>
          <div className="stat-content">
            <h3>Today's Revenue</h3>
            <p className="stat-number">{formatCurrency(stats.totalRevenue)}</p>
            <span className="stat-label">Total earnings</span>
          </div>
          <div className="stat-trend positive">
            <TrendingUp size={16} />
            +12%
          </div>
        </div>

        <div className="stat-card orders">
          <div className="stat-icon">
            <ShoppingBag size={28} />
          </div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p className="stat-number">{stats.totalOrders}</p>
            <span className="stat-label">Completed today</span>
          </div>
          <div className="stat-trend positive">
            <TrendingUp size={16} />
            +8%
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">
            <Clock size={28} />
          </div>
          <div className="stat-content">
            <h3>Pending Orders</h3>
            <p className="stat-number">{stats.pendingOrders}</p>
            <span className="stat-label">Need attention</span>
          </div>
          <div className={`stat-trend ${stats.pendingOrders > 5 ? 'negative' : 'neutral'}`}>
            <AlertCircle size={16} />
            {stats.pendingOrders > 5 ? 'High' : 'Normal'}
          </div>
        </div>

        <div className="stat-card tables">
          <div className="stat-icon">
            <TableProperties size={28} />
          </div>
          <div className="stat-content">
            <h3>Active Tables</h3>
            <p className="stat-number">{stats.activeTables}</p>
            <span className="stat-label">Currently occupied</span>
          </div>
          <div className="stat-trend neutral">
            <Users size={16} />
            {Math.round((stats.activeTables / 25) * 100)}%
          </div>
        </div>
      </div>

      {/* Table Status Overview */}
      <div className="table-overview">
        <h2>Table Status Overview</h2>
        <div className="table-status-grid">
          <div className="status-item available">
            <div className="status-count">{tableStatus.available || 0}</div>
            <div className="status-label">Available</div>
          </div>
          <div className="status-item occupied">
            <div className="status-count">{tableStatus.occupied || 0}</div>
            <div className="status-label">Occupied</div>
          </div>
          <div className="status-item reserved">
            <div className="status-count">{tableStatus.reserved || 0}</div>
            <div className="status-label">Reserved</div>
          </div>
          <div className="status-item cleaning">
            <div className="status-count">{tableStatus.cleaning || 0}</div>
            <div className="status-label">Cleaning</div>
          </div>
        </div>
        <Link to="/numba/qr/admin/tables" className="view-all-btn">
          Manage Tables <ArrowRight size={16} />
        </Link>
      </div>

      <div className="dashboard-grid">
        {/* Recent Orders */}
        <div className="dashboard-section recent-orders">
          <div className="section-header">
            <h2>Recent Orders</h2>
            <Link to="/numba/qr/admin/orders" className="view-all-link">
              View All Orders
            </Link>
          </div>

          <div className="orders-list">
            {recentOrders.length > 0 ? (
              recentOrders.map(order => (
                <div key={order._id} className="order-item">
                  <div className="order-info">
                    <div className="order-header">
                      <span className="order-id">{order.orderNumber}</span>
                      {getOrderStatusBadge(order.status)}
                    </div>
                    <div className="order-details">
                      <span className="table-info">Table {order.tableNumber}</span>
                      <span className="order-time">{formatTime(order.createdAt)}</span>
                    </div>
                    <div className="order-summary">
                      <span className="item-count">{order.items.length} items</span>
                      <span className="order-total">{formatCurrency(order.totalAmount)}</span>
                    </div>
                  </div>
                  <Link 
                    to="/numba/qr/admin/orders" 
                    className="view-order-btn"
                  >
                    <Eye size={16} />
                  </Link>
                </div>
              ))
            ) : (
              <div className="no-orders">
                <ShoppingBag size={48} />
                <h3>No orders yet</h3>
                <p>Orders will appear here as customers place them.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-section quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/numba/qr/admin/orders" className="action-card orders-action">
              <div className="action-icon">
                <ShoppingBag size={24} />
              </div>
              <div className="action-content">
                <h3>Manage Orders</h3>
                <p>View and update order status</p>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </Link>
            
            <Link to="/numba/qr/admin/menu" className="action-card menu-action">
              <div className="action-icon">
                <UtensilsCrossed size={24} />
              </div>
              <div className="action-content">
                <h3>Manage Menu</h3>
                <p>Add, edit, or remove items</p>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </Link>
            
            <Link to="/numba/qr/admin/tables" className="action-card tables-action">
              <div className="action-icon">
                <TableProperties size={24} />
              </div>
              <div className="action-content">
                <h3>Table Management</h3>
                <p>Monitor and reset tables</p>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </Link>
            
            <Link to="/numba/qr/admin/analytics" className="action-card analytics-action">
              <div className="action-icon">
                <TrendingUp size={24} />
              </div>
              <div className="action-content">
                <h3>View Analytics</h3>
                <p>Sales reports and insights</p>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;