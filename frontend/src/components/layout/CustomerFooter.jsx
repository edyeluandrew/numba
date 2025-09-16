// NUMBA/frontend/src/components/layout/CustomerFooter.js
import React from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import './CustomerFooter.css';

const CustomerFooter = () => {
  return (
    <footer className="customer-footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Numba Hotel Kabale</h3>
            <p>A hidden gem nestled in the heart of Kabale town, Uganda. Experience comfort, elegance, and exceptional cuisine.</p>
          </div>

          <div className="footer-section">
            <h4>Contact Info</h4>
            <div className="contact-info">
              <div className="contact-item">
                <MapPin size={16} />
                <span>Kabale, Western Region, UG</span>
              </div>
              <div className="contact-item">
                <Phone size={16} />
                <span>+256 39421455</span>
              </div>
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

          <div className="footer-section">
            <h4>Opening Hours</h4>
            <div className="hours-info">
              <div className="hours-item">
                <Clock size={16} />
                <div>
                  <span className="hours-label">Breakfast</span>
                  <span className="hours-time">6:00 AM - 11:00 AM</span>
                </div>
              </div>
              <div className="hours-item">
                <Clock size={16} />
                <div>
                  <span className="hours-label">Restaurant</span>
                  <span className="hours-time">6:00 AM - 10:00 PM</span>
                </div>
              </div>
              <div className="hours-item">
                <Clock size={16} />
                <div>
                  <span className="hours-label">Bar</span>
                  <span className="hours-time">5:00 PM - Late</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <div className="quick-links">
              <a href="https://www.arcadialodges.com" target="_blank" rel="noopener noreferrer">
                Visit Our Website
              </a>
              <a href="/menu">View Full Menu</a>
              <a href="/table-select">Reserve Table</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p>&copy; 2024 Numba Hotel Kabale. All rights reserved.</p>
            <p className="footer-tagline">Est. 2022 | Arcadia Lodges Uganda</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default CustomerFooter;