// NUMBA/frontend/src/pages/customer/MenuPage.js
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Search, Filter, Grid, List } from 'lucide-react';
import { menuAPI, tableAPI } from '../../services/api';
import { useCart } from '../../contexts/CartContext';
import MenuItemCard from '../../components/menu/MenuItemCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './MenuPage.css';

const MenuPage = () => {
  const { tableNumber } = useParams();
  const { selectTable } = useCart();
  
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuResponse, categoriesResponse] = await Promise.all([
          menuAPI.getAll(),
          menuAPI.getCategories()
        ]);
        
        setMenuItems(menuResponse.data);
        setCategories(categoriesResponse.data);
        
        // If coming from table QR code, verify table and set it
        if (tableNumber) {
          try {
            const tableResponse = await tableAPI.getByNumber(tableNumber);
            if (tableResponse.data) {
              selectTable(parseInt(tableNumber));
              toast.success(`Welcome to Table ${tableNumber}!`);
            }
          } catch (error) {
            toast.error('Invalid table number');
          }
        }
      } catch (error) {
        console.error('Error fetching menu data:', error);
        toast.error('Failed to load menu. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [tableNumber, selectTable]);

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category === selectedCategory ? '' : category);
  };

  if (loading) {
    return <LoadingSpinner text="Loading delicious menu..." />;
  }

  return (
    <div className="menu-page">
      <div className="container">
        {/* Page Header */}
        <div className="menu-header">
          <div className="menu-title-section">
            <h1>Our Menu</h1>
            <p>Discover our carefully crafted dishes made with the finest ingredients</p>
          </div>
          
          {/* Search and Filters */}
          <div className="menu-controls">
            <div className="search-container">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={handleSearch}
                className="search-input"
              />
            </div>
            
            <div className="view-controls">
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid size={20} />
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <List size={20} />
              </button>
              <button
                className="filter-btn"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={20} />
                Filters
              </button>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        {showFilters && (
          <div className="category-filters">
            <div className="filter-chips">
              <button
                className={`filter-chip ${!selectedCategory ? 'active' : ''}`}
                onClick={() => setSelectedCategory('')}
              >
                All Categories
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  className={`filter-chip ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => handleCategoryFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Info */}
        <div className="results-info">
          <p>
            Showing {filteredItems.length} of {menuItems.length} items
            {selectedCategory && ` in ${selectedCategory}`}
            {searchTerm && ` matching "${searchTerm}"`}
          </p>
        </div>

        {/* Menu Items */}
        <div className={`menu-grid ${viewMode === 'list' ? 'menu-list' : ''}`}>
          {filteredItems.length > 0 ? (
            filteredItems.map(item => (
              <MenuItemCard 
                key={item._id} 
                item={item} 
                viewMode={viewMode}
              />
            ))
          ) : (
            <div className="no-results">
              <p>No items found matching your criteria.</p>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuPage;