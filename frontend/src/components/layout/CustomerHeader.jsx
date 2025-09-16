// NUMBA/frontend/src/components/layout/CustomerHeader.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, User, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import './CustomerHeader.css';

const CustomerHeader = () => {
  const navigate = useNavigate();
  const { getItemCount, tableNumber } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="customer-header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <div className="logo-text">
              <span className="logo-main">Numba Hotel</span>
              <span className="logo-sub">Kabale</span>
            </div>
          </Link>

          <nav className={`nav-menu ${isMobileMenuOpen ? 'nav-menu-open' : ''}`}>
            <Link to="/" className="nav-link" onClick={() => setIsMobileMenuOpen(false)}>
              Home
            </Link>
            <Link to="/menu" className="nav-link" onClick={() => setIsMobileMenuOpen(false)}>
              Menu
            </Link>
            <Link to="/table-select" className="nav-link" onClick={() => setIsMobileMenuOpen(false)}>
              Tables
            </Link>
          </nav>

          <div className="header-actions">
            {tableNumber && (
              <div className="table-indicator">
                Table {tableNumber}
              </div>
            )}
            
            <Link to="/cart" className="cart-button">
              <ShoppingCart size={20} />
              {getItemCount() > 0 && (
                <span className="cart-badge">{getItemCount()}</span>
              )}
            </Link>

            <button 
              className="mobile-menu-toggle"
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default CustomerHeader;