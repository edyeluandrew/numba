// NUMBA/frontend/src/pages/admin/AdminMenu.js
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Upload, 
  Eye,
  EyeOff,
  Star,
  DollarSign
} from 'lucide-react';
import { adminMenuAPI, uploadAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './AdminMenu.css';

const AdminMenu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [uploading, setUploading] = useState(false);

  const categoryOptions = [
    'Breakfast', 'Sides', 'Sweet Tooth', 'Salads', 'Soups', 'Pizza', 
    'Italian Corner', 'Mains', 'Burgers', 'Toasted Sandwiches', 
    'Snacks', 'Desserts', 'Bar', 'Barista', 'Smoothies', 
    'Fresh Juices', 'Milkshakes', 'Tea', 'Cocktails'
  ];

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const response = await adminMenuAPI.getAll();
      setMenuItems(response.data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(response.data.map(item => item.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      toast.error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (itemData) => {
    try {
      if (editingItem) {
        // Update existing item
        const response = await adminMenuAPI.update(editingItem._id, itemData);
        setMenuItems(prev => prev.map(item => 
          item._id === editingItem._id ? response.data : item
        ));
        toast.success('Menu item updated successfully');
      } else {
        // Create new item
        const response = await adminMenuAPI.create(itemData);
        setMenuItems(prev => [...prev, response.data]);
        toast.success('Menu item created successfully');
      }
      
      setShowModal(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving menu item:', error);
      toast.error(error.response?.data?.error || 'Failed to save menu item');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) {
      return;
    }

    try {
      await adminMenuAPI.delete(itemId);
      setMenuItems(prev => prev.filter(item => item._id !== itemId));
      toast.success('Menu item deleted successfully');
    } catch (error) {
      console.error('Error deleting menu item:', error);
      toast.error('Failed to delete menu item');
    }
  };

  const handleToggleAvailability = async (itemId) => {
    try {
      const response = await adminMenuAPI.toggleAvailability(itemId);
      setMenuItems(prev => prev.map(item => 
        item._id === itemId ? response.data : item
      ));
      toast.success('Availability updated');
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast.error('Failed to update availability');
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const MenuItemModal = ({ item, onSave, onClose }) => {
    const [formData, setFormData] = useState({
      name: item?.name || '',
      description: item?.description || '',
      price: item?.price || '',
      category: item?.category || '',
      subcategory: item?.subcategory || '',
      available: item?.available ?? true,
      isFeatured: item?.isFeatured || false,
      isSpecial: item?.isSpecial || false,
      preparationTime: item?.preparationTime || '',
      tags: item?.tags?.join(', ') || '',
      allergens: item?.allergens?.join(', ') || ''
    });
    
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(item?.image?.secure_url || '');

    const handleInputChange = (e) => {
      const { name, value, type, checked } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    };

    const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setImageFile(file);
        const reader = new FileReader();
        reader.onload = (e) => setImagePreview(e.target.result);
        reader.readAsDataURL(file);
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      let imageData = item?.image || null;
      
      // Upload image if selected
      if (imageFile) {
        try {
          setUploading(true);
          const formDataForUpload = new FormData();
          formDataForUpload.append('image', imageFile);
          
          const uploadResponse = await uploadAPI.uploadImage(formDataForUpload);
          imageData = uploadResponse.data.image;
        } catch (error) {
          console.error('Error uploading image:', error);
          toast.error('Failed to upload image');
          setUploading(false);
          return;
        }
        setUploading(false);
      }

      const itemData = {
        ...formData,
        price: parseFloat(formData.price),
        preparationTime: formData.preparationTime ? parseInt(formData.preparationTime) : undefined,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
        allergens: formData.allergens ? formData.allergens.split(',').map(allergen => allergen.trim()) : [],
        image: imageData
      };

      onSave(itemData);
    };

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{item ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
          
          <form onSubmit={handleSubmit} className="modal-body">
            <div className="form-grid">
              <div className="form-section">
                <div className="form-group">
                  <label className="form-label">Item Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="3"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Price (UGX) *</label>
                    <input
                      type="number"
                      name="price"
                      className="form-control"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="1000"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Prep Time (minutes)</label>
                    <input
                      type="number"
                      name="preparationTime"
                      className="form-control"
                      value={formData.preparationTime}
                      onChange={handleInputChange}
                      min="1"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select
                      name="category"
                      className="form-control"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Category</option>
                      {categoryOptions.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Subcategory</label>
                    <input
                      type="text"
                      name="subcategory"
                      className="form-control"
                      value={formData.subcategory}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    name="tags"
                    className="form-control"
                    value={formData.tags}
                    onChange={handleInputChange}
                    placeholder="spicy, vegetarian, gluten-free"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Allergens (comma-separated)</label>
                  <input
                    type="text"
                    name="allergens"
                    className="form-control"
                    value={formData.allergens}
                    onChange={handleInputChange}
                    placeholder="nuts, dairy, gluten"
                  />
                </div>

                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="available"
                      checked={formData.available}
                      onChange={handleInputChange}
                    />
                    Available
                  </label>
                  
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isFeatured"
                      checked={formData.isFeatured}
                      onChange={handleInputChange}
                    />
                    Featured Item
                  </label>
                  
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isSpecial"
                      checked={formData.isSpecial}
                      onChange={handleInputChange}
                    />
                    Special Item
                  </label>
                </div>
              </div>

              <div className="form-section">
                <div className="image-upload-section">
                  <label className="form-label">Item Image</label>
                  
                  {imagePreview && (
                    <div className="image-preview">
                      <img src={imagePreview} alt="Preview" />
                    </div>
                  )}
                  
                  <div className="file-input-wrapper">
                    <input
                      type="file"
                      id="image-upload"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="file-input"
                    />
                    <label htmlFor="image-upload" className="file-input-label">
                      <Upload size={20} />
                      Choose Image
                    </label>
                  </div>
                  
                  <p className="form-text">
                    Recommended: 800x600px, JPG/PNG, max 5MB
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : (item ? 'Update Item' : 'Create Item')}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-menu">
      <div className="menu-header">
        <h1>Menu Management</h1>
        <button 
          className="btn btn-primary"
          onClick={() => {
            setEditingItem(null);
            setShowModal(true);
          }}
        >
          <Plus size={16} />
          Add Menu Item
        </button>
      </div>

      {/* Filters */}
      <div className="menu-filters">
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="category-filters">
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
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      {loading ? (
        <LoadingSpinner text="Loading menu items..." />
      ) : (
        <div className="menu-items-grid">
          {filteredItems.map(item => (
            <div key={item._id} className="menu-item-card">
              <div className="item-image-container">
                <img 
                  src={item.image?.urls?.medium || item.image?.secure_url || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop'}
                  alt={item.name}
                  className="item-image"
                />
                
                <div className="item-badges">
                  {item.isFeatured && (
                    <span className="badge featured-badge">
                      <Star size={12} />
                      Featured
                    </span>
                  )}
                  {item.isSpecial && (
                    <span className="badge special-badge">Special</span>
                  )}
                  {!item.available && (
                    <span className="badge unavailable-badge">Unavailable</span>
                  )}
                </div>
              </div>

              <div className="item-content">
                <div className="item-header">
                  <h3 className="item-name">{item.name}</h3>
                  <span className="item-price">
                    <DollarSign size={16} />
                    UGX {item.price.toLocaleString()}
                  </span>
                </div>

                <p className="item-description">{item.description}</p>
                
                <div className="item-meta">
                  <span className="item-category">{item.category}</span>
                  {item.preparationTime && (
                    <span className="prep-time">{item.preparationTime} min</span>
                  )}
                </div>

                <div className="item-actions">
                  <button
                    className={`btn btn-sm ${item.available ? 'btn-warning' : 'btn-success'}`}
                    onClick={() => handleToggleAvailability(item._id)}
                  >
                    {item.available ? <EyeOff size={14} /> : <Eye size={14} />}
                    {item.available ? 'Hide' : 'Show'}
                  </button>
                  
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      setEditingItem(item);
                      setShowModal(true);
                    }}
                  >
                    <Edit size={14} />
                    Edit
                  </button>
                  
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeleteItem(item._id)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <MenuItemModal
          item={editingItem}
          onSave={handleSaveItem}
          onClose={() => {
            setShowModal(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
};

export default AdminMenu;