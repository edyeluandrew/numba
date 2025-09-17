// NUMBA/frontend/src/pages/customer/OrderStatus.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Clock, 
  CheckCircle, 
  Truck, 
  UtensilsCrossed,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { orderAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './OrderStatus.css';

const OrderStatus = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrder();
    
    // Set up polling for real-time updates
    const interval = setInterval(fetchOrder, 30000); // Poll every 30 seconds
    
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrder = async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      
      const response = await orderAPI.getById(orderId);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Failed to load order status');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchOrder(true);
  };

  const formatCurrency = (amount) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: {
        icon: Clock,
        color: '#f39c12',
        title: 'Order Received',
        description: 'Your order has been received and is being reviewed'
      },
      confirmed: {
        icon: CheckCircle,
        color: '#3498db',
        title: 'Order Confirmed',
        description: 'Your order has been confirmed and will be prepared shortly'
      },
      preparing: {
        icon: UtensilsCrossed,
        color: '#9b59b6',
        title: 'Being Prepared',
        description: 'Our kitchen is preparing your delicious meal'
      },
      ready: {
        icon: Truck,
        color: '#e67e22',
        title: 'Ready for Service',
        description: 'Your order is ready! Our staff will serve it shortly'
      },
      served: {
        icon: CheckCircle,
        color: '#27ae60',
        title: 'Served',
        description: 'Your order has been served. Enjoy your meal!'
      },
      completed: {
        icon: CheckCircle,
        color: '#95a5a6',
        title: 'Completed',
        description: 'Thank you for dining with us!'
      }
    };
    
    return statusMap[status] || statusMap.pending;
  };

  const getProgressPercentage = (status) => {
    const statusOrder = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed'];
    const currentIndex = statusOrder.indexOf(status);
    return ((currentIndex + 1) / statusOrder.length) * 100;
  };

  if (loading) {
    return <LoadingSpinner text="Loading order status..." />;
  }

  if (!order) {
    return (
      <div className="order-not-found">
        <h2>Order Not Found</h2>
        <p>The order you're looking for doesn't exist or may have been cancelled.</p>
        <Link to="/" className="btn btn-primary">
          Go to Homepage
        </Link>
      </div>
    );
  }

  const statusInfo = getStatusInfo(order.status);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="order-status">
      <div className="container">
        <div className="status-header">
          <Link to="/" className="back-btn">
            <ArrowLeft size={20} />
            Back to Home
          </Link>
          
          <div className="header-content">
            <h1>Order Status</h1>
            <p>Order #{order.orderNumber}</p>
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

        <div className="status-content">
          {/* Current Status */}
          <div className="status-card">
            <div className="status-icon" style={{ backgroundColor: statusInfo.color }}>
              <StatusIcon size={32} />
            </div>
            <div className="status-info">
              <h2>{statusInfo.title}</h2>
              <p>{statusInfo.description}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="progress-container">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${getProgressPercentage(order.status)}%`,
                  backgroundColor: statusInfo.color
                }}
              ></div>
            </div>
            <div className="progress-steps">
              <div className="step active">Received</div>
              <div className={`step ${['confirmed', 'preparing', 'ready', 'served', 'completed'].includes(order.status) ? 'active' : ''}`}>
                Confirmed
              </div>
              <div className={`step ${['preparing', 'ready', 'served', 'completed'].includes(order.status) ? 'active' : ''}`}>
                Preparing
              </div>
              <div className={`step ${['ready', 'served', 'completed'].includes(order.status) ? 'active' : ''}`}>
                Ready
              </div>
              <div className={`step ${['served', 'completed'].includes(order.status) ? 'active' : ''}`}>
                Served
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className="order-details">
            <div className="details-grid">
              <div className="detail-card">
                <h3>Order Information</h3>
                <div className="detail-item">
                  <MapPin size={16} />
                  <span>Table {order.tableNumber}</span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span>Ordered at {formatTime(order.createdAt)}</span>
                </div>
                {order.estimatedDeliveryTime && (
                  <div className="detail-item">
                    <UtensilsCrossed size={16} />
                    <span>Est. Ready: {formatTime(order.estimatedDeliveryTime)}</span>
                  </div>
                )}
              </div>

              {order.customerInfo && (
                <div className="detail-card">
                  <h3>Customer Information</h3>
                  {order.customerInfo.name && (
                    <div className="detail-item">
                      <span>Name: {order.customerInfo.name}</span>
                    </div>
                  )}
                  {order.customerInfo.phone && (
                    <div className="detail-item">
                      <Phone size={16} />
                      <span>{order.customerInfo.phone}</span>
                    </div>
                  )}
                  {order.customerInfo.email && (
                    <div className="detail-item">
                      <Mail size={16} />
                      <span>{order.customerInfo.email}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="order-items">
              <h3>Order Items</h3>
              <div className="items-list">
                {order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p>Quantity: {item.quantity}</p>
                      {item.specialRequests && (
                        <p className="special-requests">
                          Note: {item.specialRequests}
                        </p>
                      )}
                    </div>
                    <div className="item-price">
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-summary">
                <div className="summary-line">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="summary-line">
                  <span>Service Charge:</span>
                  <span>{formatCurrency(order.serviceCharge)}</span>
                </div>
                <div className="summary-line">
                  <span>Tax:</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <div className="summary-line total">
                  <span>Total:</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Status */}
          <div className="payment-status">
            <h3>Payment Status</h3>
            <div className={`payment-badge ${order.paymentStatus}`}>
              {order.paymentStatus === 'paid' ? (
                <CheckCircle size={16} />
              ) : (
                <Clock size={16} />
              )}
              <span>{order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}</span>
            </div>
            {order.paymentMethod && (
              <p>Payment Method: {order.paymentMethod.toUpperCase()}</p>
            )}
          </div>

          {/* Help Section */}
          <div className="help-section">
            <h3>Need Help?</h3>
            <p>If you have any questions about your order, please contact us:</p>
            <div className="contact-info">
              <div className="contact-item">
                <Phone size={16} />
                <span>+256 757 004478</span>
              </div>
              <div className="contact-item">
                <Mail size={16} />
                <span>arcadialodgesuganda@gmail.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderStatus;