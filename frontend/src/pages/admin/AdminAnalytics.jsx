// NUMBA/frontend/src/pages/admin/AdminAnalytics.js
import React, { useState, useEffect } from 'react';
import { 
  Calendar,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  Clock,
  Download,
  RefreshCw
} from 'lucide-react';
import { adminAnalyticsAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import './AdminAnalytics.css';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedDate]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await adminAnalyticsAPI.getDailySales(selectedDate);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  const exportReport = () => {
    if (!analytics) return;
    
    const reportData = {
      date: analytics.date,
      summary: analytics.summary,
      paymentMethods: analytics.paymentMethods,
      topItems: analytics.topItems,
      categoryPerformance: analytics.categoryPerformance
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `numba-sales-report-${selectedDate}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LoadingSpinner text="Loading analytics..." />;
  }

  if (!analytics) {
    return (
      <div className="analytics-error">
        <h2>No data available</h2>
        <p>Unable to load analytics data for the selected date.</p>
        <button className="btn btn-primary" onClick={fetchAnalytics}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-analytics">
      <div className="analytics-header">
        <h1>Sales Analytics</h1>
        <div className="header-controls">
          <div className="date-picker">
            <Calendar size={20} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="date-input"
            />
          </div>
          <button className="btn btn-outline" onClick={fetchAnalytics}>
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="btn btn-primary" onClick={exportReport}>
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      <div className="analytics-date">
        <h2>Report for {new Date(selectedDate).toLocaleDateString('en-US', { 
          weekday: 'long',
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</h2>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon revenue">
            <DollarSign size={32} />
          </div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <p className="stat-number">{formatCurrency(analytics.summary.totalSales)}</p>
            <span className="stat-label">Today's earnings</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orders">
            <ShoppingBag size={32} />
          </div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p className="stat-number">{analytics.summary.totalOrders}</p>
            <span className="stat-label">Completed orders</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon average">
            <TrendingUp size={32} />
          </div>
          <div className="stat-content">
            <h3>Average Order</h3>
            <p className="stat-number">{formatCurrency(analytics.summary.avgOrderValue)}</p>
            <span className="stat-label">Per order value</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon peak">
            <Clock size={32} />
          </div>
          <div className="stat-content">
            <h3>Peak Hour</h3>
            <p className="stat-number">
              {Object.entries(analytics.hourlyBreakdown || {})
                .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'}:00
            </p>
            <span className="stat-label">Busiest time</span>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Payment Methods */}
        <div className="analytics-card">
          <h3>Payment Methods</h3>
          <div className="payment-methods-chart">
            {Object.entries(analytics.paymentMethods || {}).map(([method, amount]) => {
              const percentage = (amount / analytics.summary.totalSales) * 100;
              return (
                <div key={method} className="payment-method-item">
                  <div className="payment-method-info">
                    <span className="method-name">{method.toUpperCase()}</span>
                    <span className="method-amount">{formatCurrency(amount)}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="percentage">{percentage.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Selling Items */}
        <div className="analytics-card">
          <h3>Top Selling Items</h3>
          <div className="top-items">
            {analytics.topItems?.slice(0, 10).map((item, index) => (
              <div key={item.name} className="top-item">
                <div className="item-rank">#{index + 1}</div>
                <div className="item-info">
                  <span className="item-name">{item.name}</span>
                  <span className="item-details">
                    {item.quantity} sold • {formatCurrency(item.revenue)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Performance */}
        <div className="analytics-card">
          <h3>Category Performance</h3>
          <div className="category-performance">
            {Object.entries(analytics.categoryPerformance || {}).map(([category, data]) => {
              const percentage = (data.revenue / analytics.summary.totalSales) * 100;
              return (
                <div key={category} className="category-item">
                  <div className="category-header">
                    <span className="category-name">{category}</span>
                    <span className="category-revenue">{formatCurrency(data.revenue)}</span>
                  </div>
                  <div className="category-details">
                    <span>{data.quantity} items sold</span>
                    <span>{percentage.toFixed(1)}% of total</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill category-progress"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hourly Breakdown */}
        <div className="analytics-card">
          <h3>Hourly Sales</h3>
          <div className="hourly-chart">
            {Array.from({ length: 24 }, (_, hour) => {
              const sales = analytics.hourlyBreakdown?.[hour] || 0;
              const maxSales = Math.max(...Object.values(analytics.hourlyBreakdown || {}));
              const height = maxSales > 0 ? (sales / maxSales) * 100 : 0;
              
              return (
                <div key={hour} className="hour-bar">
                  <div 
                    className="bar-fill"
                    style={{ height: `${height}%` }}
                    title={`${hour}:00 - ${formatCurrency(sales)}`}
                  ></div>
                  <span className="hour-label">
                    {hour.toString().padStart(2, '0')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;