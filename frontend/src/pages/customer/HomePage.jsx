// NUMBA/frontend/src/pages/customer/HomePage.js (FIXED VERSION)
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, UtensilsCrossed, Smartphone, CreditCard } from 'lucide-react';
import { menuAPI } from '../../services/api';
import MenuItemCard from '../../components/menu/MenuItemCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import './HomePage.css';

const HomePage = () => {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedItems = async () => {
      try {
        // Instead of getFeatured (which doesn't exist), get regular menu items
        const response = await menuAPI.getAll();
        const allItems = response.data;
        
        // Get some featured items from different categories
        const featuredCategories = ['Mains', 'Breakfast', 'Desserts', 'Pizza', 'Bar'];
        const featured = [];
        
        featuredCategories.forEach(category => {
          const categoryItems = allItems.filter(item => 
            item.category === category && item.available
          );
          if (categoryItems.length > 0) {
            // Add the first 2 items from each category
            featured.push(...categoryItems.slice(0, 2));
          }
        });
        
        // If we don't have enough, just take the first 8 available items
        if (featured.length < 8) {
          const additionalItems = allItems
            .filter(item => item.available && !featured.find(f => f._id === item._id))
            .slice(0, 8 - featured.length);
          featured.push(...additionalItems);
        }
        
        setFeaturedItems(featured.slice(0, 8));
        
      } catch (error) {
        console.error('Error fetching menu items:', error);
        
        // Show a user-friendly message but don't block the page
        console.log('Using fallback: No featured items will be shown');
        setFeaturedItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedItems();
  }, []);

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to Numba Hotel Kabale</h1>
          <p className="hero-subtitle">
            Experience fine dining with our innovative QR ordering system. 
            Simply scan, order, and enjoy exceptional cuisine in the heart of Kabale.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-primary btn-lg">
              Browse Menu
            </Link>
            <Link to="/table-select" className="btn btn-outline btn-lg">
              Select Table
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img 
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop"
            alt="Numba Hotel Restaurant Interior"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop';
            }}
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon">
                <QrCode size={48} />
              </div>
              <h3>1. Scan QR Code</h3>
              <p>Scan the QR code on your table to start ordering</p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <UtensilsCrossed size={48} />
              </div>
              <h3>2. Browse Menu</h3>
              <p>Explore our extensive menu with high-quality images</p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <Smartphone size={48} />
              </div>
              <h3>3. Place Order</h3>
              <p>Add items to cart and customize your order</p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <CreditCard size={48} />
              </div>
              <h3>4. Pay & Enjoy</h3>
              <p>Complete payment and enjoy your meal</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Items */}
      <section className="featured-section">
        <div className="container">
          <h2 className="section-title">Featured Items</h2>
          {loading ? (
            <LoadingSpinner text="Loading featured items..." />
          ) : featuredItems.length > 0 ? (
            <>
              <div className="featured-grid">
                {featuredItems.map(item => (
                  <MenuItemCard key={item._id} item={item} />
                ))}
              </div>
              <div className="text-center mt-4">
                <Link to="/menu" className="btn btn-primary">
                  View Full Menu ({featuredItems.length > 0 ? '162' : '0'} items)
                </Link>
              </div>
            </>
          ) : (
            <div className="no-featured-items">
              <UtensilsCrossed size={48} className="no-items-icon" />
              <h3>Menu Loading...</h3>
              <p>Our delicious menu items are being prepared for you!</p>
              <Link to="/menu" className="btn btn-primary">
                View Full Menu
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Restaurant Info */}
      <section className="restaurant-info">
        <div className="container">
          <div className="info-grid">
            <div className="info-card">
              <h3>About Numba Hotel</h3>
              <p>
                A hidden gem nestled in the heart of Kabale town, Uganda. 
                Our boutique hotel offers an intimate and tranquil retreat for discerning travelers. 
                With six beautifully en-suite rooms, you'll find comfort and elegance at every turn.
              </p>
            </div>
            <div className="info-card">
              <h3>Our Cuisine</h3>
              <p>
                Indulge in delectable cuisine at our restaurant, where the flavors of Uganda come alive. 
                From traditional dishes to international favorites, our menu offers something for everyone.
              </p>
            </div>
            <div className="info-card">
              <h3>Perfect Location</h3>
              <p>
                Whether you're here for gorilla trekking, a romantic getaway, or simply to recharge, 
                Numba Hotel Kabale promises an unforgettable experience in beautiful Kabale.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="quick-stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">162+</div>
              <div className="stat-label">Menu Items</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">18</div>
              <div className="stat-label">Categories</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">25</div>
              <div className="stat-label">Tables</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">7</div>
              <div className="stat-label">Payment Methods</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;