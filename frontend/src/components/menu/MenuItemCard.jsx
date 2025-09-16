// NUMBA/frontend/src/components/menu/MenuItemCard.js
import React from 'react';
import { Plus, Clock, AlertCircle } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import './MenuItemCard.css';

const MenuItemCard = ({ item }) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(item, 1);
  };

  const getImageUrl = (item) => {
    if (item.image?.urls?.medium) {
      return item.image.urls.medium;
    }
    if (item.image?.secure_url) {
      return item.image.secure_url;
    }
    // Fallback to placeholder based on category
    return getPlaceholderImage(item.category);
  };

  const getPlaceholderImage = (category) => {
    const placeholders = {
      'Breakfast': 'https://images.unsplash.com/photo-1506084868230-bb9d95c24759?w=400&h=300&fit=crop',
      'Mains': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop',
      'Pizza': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop',
      'Desserts': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
      'Bar': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
      'Beverages': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop'
    };
    return placeholders[category] || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop';
  };

  return (
    <div className="menu-item-card">
      <div className="item-image-container">
        <img 
          src={getImageUrl(item)}
          alt={item.image?.alt_text || item.name}
          className="item-image"
          loading="lazy"
        />
        {item.isSpecial && (
          <div className="special-badge">Special</div>
        )}
        {!item.available && (
          <div className="unavailable-overlay">
            <AlertCircle size={24} />
            <span>Not Available</span>
          </div>
        )}
      </div>

      <div className="item-content">
        <div className="item-header">
          <h3 className="item-name">{item.name}</h3>
          <span className="item-price">UGX {item.price.toLocaleString()}</span>
        </div>

        <p className="item-description">{item.description}</p>

        <div className="item-meta">
          {item.preparationTime && (
            <div className="prep-time">
              <Clock size={14} />
              <span>{item.preparationTime} min</span>
            </div>
          )}
          {item.tags && item.tags.length > 0 && (
            <div className="item-tags">
              {item.tags.slice(0, 2).map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}
        </div>

        <button 
          className="add-to-cart-btn"
          onClick={handleAddToCart}
          disabled={!item.available}
        >
          <Plus size={16} />
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default MenuItemCard;