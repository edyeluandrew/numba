// NUMBA/frontend/src/pages/customer/CheckoutPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Wallet, ArrowLeft } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { orderAPI, paymentAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    tableNumber,
    customerInfo,
    updateCustomerInfo,
    getSubtotal,
    getTax,
    getServiceCharge,
    getFinalTotal,
    resetCart
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const paymentMethods = [
    { id: 'mtn', name: 'MTN Mobile Money', icon: Smartphone, color: '#ffcc00' },
    { id: 'airtel', name: 'Airtel Money', icon: Smartphone, color: '#ff0000' },
    { id: 'malika', name: 'Malika Wallet', icon: Wallet, color: '#1a73e8' },
    { id: 'dfcu', name: 'DFCU Bank', icon: CreditCard, color: '#00aa44' },
    { id: 'visa', name: 'Visa Card', icon: CreditCard, color: '#1a1f71' },
    { id: 'equity', name: 'Equity Bank', icon: CreditCard, color: '#e31e24' },
    { id: 'stanbic', name: 'Stanbic Bank', icon: CreditCard, color: '#0072ce' },
    { id: 'cash', name: 'Pay at Table (Cash)', icon: Wallet, color: '#28a745' }
  ];

  const handleCustomerInfoChange = (field, value) => {
    updateCustomerInfo({ [field]: value });
  };

  const handleSubmitOrder = async () => {
    // Validation
    if (!customerInfo.phone) {
      toast.error('Please enter your phone number');
      return;
    }

    if (!selectedPaymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    if (!tableNumber) {
      toast.error('Please select a table');
      navigate('/table-select');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      navigate('/menu');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderData = {
        tableNumber,
        items: cartItems.map(item => ({
          menuItemId: item._id,
          quantity: item.quantity,
          specialRequests: item.specialRequests || ''
        })),
        customerInfo: {
          ...customerInfo,
          phone: phoneNumber || customerInfo.phone
        },
        paymentMethod: selectedPaymentMethod
      };

      const orderResponse = await orderAPI.create(orderData);
      const order = orderResponse.data;

      // Handle payment based on method
      if (selectedPaymentMethod === 'cash') {
        // For cash payment, just mark order as created
        toast.success('Order placed successfully! Pay at your table.');
        resetCart();
        navigate(`/order-status/${order._id}`);
      } else {
        // Initiate electronic payment
        const paymentData = {
          orderId: order._id,
          amount: getFinalTotal(),
          phoneNumber: phoneNumber || customerInfo.phone,
          paymentMethod: selectedPaymentMethod,
          customerInfo
        };

        const paymentResponse = await paymentAPI.initiate(paymentData);
        
        if (paymentResponse.data.success) {
          toast.success('Payment initiated! Please check your phone.');
          resetCart();
          navigate(`/order-status/${order._id}`);
        } else {
          toast.error(paymentResponse.data.error || 'Payment failed');
        }
      }
    } catch (error) {
      console.error('Order/Payment error:', error);
      toast.error(error.response?.data?.error || 'Failed to process order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/menu');
    return null;
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="checkout-header">
          <button 
            className="back-btn"
            onClick={() => navigate('/cart')}
          >
            <ArrowLeft size={20} />
            Back to Cart
          </button>
          <h1>Checkout</h1>
        </div>

        <div className="checkout-content">
          <div className="checkout-form">
            {/* Customer Information */}
            <div className="form-section">
              <h2>Customer Information</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Name (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={customerInfo.name}
                    onChange={(e) => handleCustomerInfoChange('name', e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={phoneNumber || customerInfo.phone}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+256 700 000 000"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (Optional)</label>
                  <input
                    type="email"
                    className="form-control"
                    value={customerInfo.email}
                    onChange={(e) => handleCustomerInfoChange('email', e.target.value)}
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="form-section">
              <h2>Payment Method</h2>
              <div className="payment-methods">
                {paymentMethods.map(method => {
                  const Icon = method.icon;
                  return (
                    <div
                      key={method.id}
                      className={`payment-method ${selectedPaymentMethod === method.id ? 'selected' : ''}`}
                      onClick={() => setSelectedPaymentMethod(method.id)}
                    >
                      <div 
                        className="payment-icon"
                        style={{ backgroundColor: method.color }}
                      >
                        <Icon size={24} />
                      </div>
                      <span>{method.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <div className="summary-card">
              <h2>Order Summary</h2>
              
              <div className="table-info">
                <strong>Table {tableNumber}</strong>
              </div>

              <div className="order-items">
                {cartItems.map(item => (
                  <div key={`${item._id}-${item.specialRequests || ''}`} className="summary-item">
                    <div className="item-info">
                      <span className="item-name">{item.name}</span>
                      <span className="item-quantity">x{item.quantity}</span>
                    </div>
                    <span className="item-price">
                      UGX {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="summary-totals">
                <div className="summary-line">
                  <span>Subtotal</span>
                  <span>UGX {getSubtotal().toLocaleString()}</span>
                </div>
                <div className="summary-line">
                  <span>Service Charge (10%)</span>
                  <span>UGX {getServiceCharge().toLocaleString()}</span>
                </div>
                <div className="summary-line">
                  <span>Tax (18%)</span>
                  <span>UGX {getTax().toLocaleString()}</span>
                </div>
                <div className="summary-line total">
                  <span>Total</span>
                  <span>UGX {getFinalTotal().toLocaleString()}</span>
                </div>
              </div>

              <button 
                className="place-order-btn"
                onClick={handleSubmitOrder}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;