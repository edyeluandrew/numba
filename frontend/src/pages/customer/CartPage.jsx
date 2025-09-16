// NUMBA/frontend/src/pages/customer/CartPage.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import toast from 'react-hot-toast';
import './CartPage.css';

const CartPage = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    tableNumber,
    updateQuantity,
    removeFromCart,
    clearCart,
    getSubtotal,
    getTax,
    getServiceCharge,
    getFinalTotal,
    getItemCount
  } = useCart();

  const handleQuantityChange = (itemId, specialRequests, newQuantity) => {
    updateQuantity(itemId, specialRequests, newQuantity);
  };

  const handleRemoveItem = (itemId, specialRequests) => {
    removeFromCart(itemId, specialRequests);
  };

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      clearCart();
    }
  };

  const handleProceedToCheckout = () => {
    if (!tableNumber) {
      toast.error('Please select a table first');
      navigate('/table-select');
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart">
            <ShoppingCart size={64} className="empty-cart-icon" />
            <h2>Your cart is empty</h2>
            <p>Add some delicious items from our menu to get started!</p>
            <Link to="/menu" className="btn btn-primary btn-lg">
              Browse Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <Link to="/menu" className="back-btn">
            <ArrowLeft size={20} />
            Continue Shopping
          </Link>
          <h1>Your Cart ({getItemCount()} items)</h1>
          <button 
            className="clear-cart-btn"
            onClick={handleClearCart}
          >
            <Trash2 size={16} />
            Clear Cart
          </button>
        </div>

        <div className="cart-content">
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={`${item._id}-${item.specialRequests || ''}`} className="cart-item">
                <div className="item-image">
                  <img 
                    src={item.image?.urls?.small || item.image?.secure_url || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=225&fit=crop'}
                    alt={item.name}
                  />
                </div>
                
                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p className="item-price">UGX {item.price.toLocaleString()}</p>
                  {item.specialRequests && (
                    <p className="special-requests">
                      <strong>Special Requests:</strong> {item.specialRequests}
                    </p>
                  )}
                </div>

                <div className="quantity-controls">
                  <button
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(item._id, item.specialRequests, item.quantity - 1)}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="quantity">{item.quantity}</span>
                  <button
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(item._id, item.specialRequests, item.quantity + 1)}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="item-total">
                  UGX {(item.price * item.quantity).toLocaleString()}
                </div>

                <button
                  className="remove-btn"
                  onClick={() => handleRemoveItem(item._id, item.specialRequests)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="summary-card">
              <h3>Order Summary</h3>
              
              {tableNumber && (
                <div className="table-info">
                  <strong>Table: {tableNumber}</strong>
                </div>
              )}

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

              <button 
                className="checkout-btn"
                onClick={handleProceedToCheckout}
              >
                Proceed to Checkout
              </button>
              
              <Link to="/menu" className="continue-shopping">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
