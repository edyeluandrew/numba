// NUMBA/frontend/src/pages/admin/AdminOrders.js
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  RefreshCw 
} from 'lucide-react';
import { adminOrderAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './AdminOrders.css';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  const orderStatuses = [
    { value: '', label: 'All Orders' },
    { value: 'pending', label: 'Pending', color: '#f39c12' },
    { value: 'confirmed', label: 'Confirmed', color: '#3498db' },
    { value: 'preparing', label: 'Preparing', color: '#9b59b6' },
    { value: 'ready', label: 'Ready', color: '#e67e22' },
    { value: 'served', label: 'Served', color: '#27ae60' },
    { value: 'completed', label: 'Completed', color: '#95a5a6' }
  ];

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await adminOrderAPI.getAll(params);
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdating(true);
      await adminOrderAPI.updateStatus(orderId, newStatus);
      
      // Update the order in the list
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order._id === orderId 
            ? { ...order, status: newStatus, [newStatus === 'served' ? 'servedAt' : 'updatedAt']: new Date() }
            : order
        )
      );
      
      toast.success(`Order status updated to ${newStatus}`);
      
      // Close modal if open
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.tableNumber.toString().includes(searchTerm) ||
      order.customerInfo?.phone?.includes(searchTerm);
    
    return matchesSearch;
  });

  const formatCurrency = (amount) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    const statusObj = orderStatuses.find(s => s.value === status);
    return statusObj?.color || '#6c757d';
  };

  const getNextStatus = (currentStatus) => {
    const statusFlow = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed'];
    const currentIndex = statusFlow.indexOf(currentStatus);
    return currentIndex < statusFlow.length - 1 ? statusFlow[currentIndex + 1] : null;
  };

  const OrderModal = ({ order, onClose, onUpdateStatus }) => {
    if (!order) return null;

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Order Details - {order.orderNumber}</h2>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
          
          <div className="modal-body">
            <div className="order-info-grid">
              <div className="order-info-section">
                <h3>Order Information</h3>
                <p><strong>Table:</strong> {order.tableNumber}</p>
                <p><strong>Status:</strong> 
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status}
                  </span>
                </p>
                <p><strong>Created:</strong> {formatTime(order.createdAt)}</p>
                <p><strong>Total:</strong> {formatCurrency(order.totalAmount)}</p>
              </div>
              
              <div className="order-info-section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {order.customerInfo?.name || 'N/A'}</p>
                <p><strong>Phone:</strong> {order.customerInfo?.phone || 'N/A'}</p>
                <p><strong>Email:</strong> {order.customerInfo?.email || 'N/A'}</p>
              </div>
            </div>

            <div className="order-items">
              <h3>Order Items</h3>
              <div className="items-list">
                {order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <div className="item-details">
                      <h4>{item.name}</h4>
                      <p>Quantity: {item.quantity}</p>
                      <p>Price: {formatCurrency(item.price)}</p>
                      {item.specialRequests && (
                        <p className="special-requests">
                          <strong>Special Requests:</strong> {item.specialRequests}
                        </p>
                      )}
                    </div>
                    <div className="item-total">
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="order-totals">
              <div className="total-line">
                <span>Subtotal:</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="total-line">
                <span>Service Charge:</span>
                <span>{formatCurrency(order.serviceCharge)}</span>
              </div>
              <div className="total-line">
                <span>Tax:</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
              <div className="total-line final-total">
                <span>Total:</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            {getNextStatus(order.status) && (
              <button
                className="btn btn-success"
                onClick={() => onUpdateStatus(order._id, getNextStatus(order.status))}
                disabled={updating}
              >
                {updating ? 'Updating...' : `Mark as ${getNextStatus(order.status)}`}
              </button>
            )}
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-orders">
      <div className="orders-header">
        <h1>Orders Management</h1>
        <button 
          className="btn btn-primary"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="orders-filters">
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search orders, table number, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="status-filters">
          {orderStatuses.map(status => (
            <button
              key={status.value}
              className={`filter-chip ${statusFilter === status.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(status.value)}
              style={status.color ? { borderColor: status.color } : {}}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <LoadingSpinner text="Loading orders..." />
      ) : (
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Table</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order._id}>
                  <td>
                    <span className="order-id">{order.orderNumber}</span>
                  </td>
                  <td>
                    <span className="table-number">Table {order.tableNumber}</span>
                  </td>
                  <td>
                    <div className="customer-info">
                      <div>{order.customerInfo?.name || 'Guest'}</div>
                      <div className="customer-phone">{order.customerInfo?.phone}</div>
                    </div>
                  </td>
                  <td>
                    <span className="item-count">{order.items.length} items</span>
                  </td>
                  <td>
                    <span className="order-total">{formatCurrency(order.totalAmount)}</span>
                  </td>
                  <td>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(order.status) }}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <span className="order-time">{formatTime(order.createdAt)}</span>
                  </td>
                  <td>
                    <div className="order-actions">
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                      {getNextStatus(order.status) && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => updateOrderStatus(order._id, getNextStatus(order.status))}
                          disabled={updating}
                        >
                          <CheckCircle size={16} />
                          Next
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="no-orders">
              <AlertCircle size={48} />
              <h3>No orders found</h3>
              <p>No orders match your current filters.</p>
            </div>
          )}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={updateOrderStatus}
        />
      )}
    </div>
  );
};

export default AdminOrders;