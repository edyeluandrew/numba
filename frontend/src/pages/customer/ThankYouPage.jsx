// NUMBA/frontend/src/pages/customer/ThankYouPage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  CheckCircle, 
  Heart, 
  Star, 
  Phone, 
  Mail, 
  MapPin,
  Share2,
  Download,
  Home
} from 'lucide-react';
import { orderAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './ThankYouPage.css';

const ThankYouPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await orderAPI.getById(orderId);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Numba Hotel Kabale',
          text: 'I just had an amazing dining experience at Numba Hotel Kabale!',
          url: window.location.origin,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.origin);
      toast.success('Restaurant link copied to clipboard!');
    }
  };

  const handleDownloadReceipt = () => {
    if (!order) return;
    
    // Create a simple receipt content
    const receiptContent = `
NUMBA HOTEL KABALE
Receipt

Order Number: ${order.orderNumber}
Date: ${new Date(order.createdAt).toLocaleDateString()}
Time: ${new Date(order.createdAt).toLocaleTimeString()}
Table: ${order.tableNumber}

Items:
${order.items.map(item => 
  `${item.name} x${item.quantity} - UGX ${(item.price * item.quantity).toLocaleString()}`
).join('\n')}

Subtotal: UGX ${order.subtotal.toLocaleString()}
Service Charge: UGX ${order.serviceCharge.toLocaleString()}
Tax: UGX ${order.tax.toLocaleString()}
Total: UGX ${order.totalAmount.toLocaleString()}

Payment Method: ${order.paymentMethod?.toUpperCase() || 'N/A'}
Payment Status: ${order.paymentStatus?.toUpperCase() || 'N/A'}

Thank you for dining with us!
Contact: +256 757 004478
Email: arcadialodgesuganda@gmail.com
    `;

    const element = document.createElement('a');
    const file = new Blob([receiptContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `numba-receipt-${order.orderNumber}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleRatingSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    try {
      // In a real app, you'd send this to your feedback API
      console.log('Feedback submitted:', { orderId, rating, feedback });
      toast.success('Thank you for your feedback!');
      setShowFeedback(false);
    } catch (error) {
      toast.error('Failed to submit feedback');
    }
  };

  const formatCurrency = (amount) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  if (loading) {
    return <LoadingSpinner text="Loading order details..." />;
  }

  if (!order) {
    return (
      <div className="thank-you-error">
        <h2>Order Not Found</h2>
        <p>We couldn't find your order details.</p>
        <Link to="/" className="btn btn-primary">
          Go to Homepage
        </Link>
      </div>
    );
  }

  return (
    <div className="thank-you-page">
      <div className="container">
        {/* Success Animation */}
        <div className="success-animation">
          <div className="checkmark-circle">
            <CheckCircle size={64} />
          </div>
          <div className="celebration-icons">
            <Heart className="floating-icon icon-1" size={24} />
            <Star className="floating-icon icon-2" size={20} />
            <Heart className="floating-icon icon-3" size={18} />
            <Star className="floating-icon icon-4" size={22} />
          </div>
        </div>

        {/* Main Content */}
        <div className="thank-you-content">
          <h1>Thank You!</h1>
          <p className="success-message">
            Your order has been successfully placed and payment confirmed!
          </p>
          
          <div className="order-summary-card">
            <h2>Order Summary</h2>
            <div className="order-info">
              <div className="info-row">
                <span className="label">Order Number:</span>
                <span className="value">{order.orderNumber}</span>
              </div>
              <div className="info-row">
                <span className="label">Table:</span>
                <span className="value">Table {order.tableNumber}</span>
              </div>
              <div className="info-row">
                <span className="label">Total Amount:</span>
                <span className="value total-amount">{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="info-row">
                <span className="label">Payment Status:</span>
                <span className={`value payment-status ${order.paymentStatus}`}>
                  {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="order-items-card">
            <h3>Items Ordered</h3>
            <div className="items-list">
              {order.items.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    <p>Quantity: {item.quantity}</p>
                    {item.specialRequests && (
                      <p className="special-note">Note: {item.specialRequests}</p>
                    )}
                  </div>
                  <div className="item-price">
                    {formatCurrency(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <Link 
              to={`/order-status/${orderId}`}
              className="btn btn-primary"
            >
              Track Order Status
            </Link>
            
            <button 
              className="btn btn-outline"
              onClick={handleDownloadReceipt}
            >
              <Download size={16} />
              Download Receipt
            </button>
            
            <button 
              className="btn btn-secondary"
              onClick={handleShare}
            >
              <Share2 size={16} />
              Share Experience
            </button>
          </div>

          {/* Feedback Section */}
          <div className="feedback-section">
            {!showFeedback ? (
              <button 
                className="feedback-prompt"
                onClick={() => setShowFeedback(true)}
              >
                <Star size={20} />
                Rate Your Experience
              </button>
            ) : (
              <div className="feedback-form">
                <h3>How was your experience?</h3>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star ${rating >= star ? 'active' : ''}`}
                      onClick={() => setRating(star)}
                    >
                      <Star size={24} />
                    </button>
                  ))}
                </div>
                <textarea
                  className="feedback-textarea"
                  placeholder="Tell us about your experience (optional)"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                />
                <div className="feedback-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowFeedback(false)}
                  >
                    Maybe Later
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={handleRatingSubmit}
                  >
                    Submit Feedback
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Next Steps */}
          <div className="next-steps">
            <h3>What's Next?</h3>
            <div className="steps-grid">
              <div className="step-item">
                <div className="step-icon">1</div>
                <div className="step-content">
                  <h4>Order Confirmation</h4>
                  <p>Our kitchen has received your order and will start preparing it shortly.</p>
                </div>
              </div>
              <div className="step-item">
                <div className="step-icon">2</div>
                <div className="step-content">
                  <h4>Preparation</h4>
                  <p>Your delicious meal is being prepared with care by our skilled chefs.</p>
                </div>
              </div>
              <div className="step-item">
                <div className="step-icon">3</div>
                <div className="step-content">
                  <h4>Ready to Serve</h4>
                  <p>We'll notify you when your order is ready and serve it to your table.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="contact-card">
            <h3>Need Assistance?</h3>
            <p>Our friendly staff is here to help you with any questions.</p>
            <div className="contact-methods">
              <div className="contact-item">
                <Phone size={18} />
                <span>+256 757 004478</span>
              </div>
              <div className="contact-item">
                <Mail size={18} />
                <span>arcadialodgesuganda@gmail.com</span>
              </div>
              <div className="contact-item">
                <MapPin size={18} />
                <span>Kabale, Western Region, Uganda</span>
              </div>
            </div>
          </div>

          {/* Back to Home */}
          <div className="back-home">
            <Link to="/" className="btn btn-outline btn-lg">
              <Home size={20} />
              Back to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThankYouPage;