// NUMBA/frontend/src/pages/admin/AdminTables.js
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  QrCode, 
  RotateCcw, 
  Edit, 
  Trash2, 
  Users,
  MapPin,
  Download
} from 'lucide-react';
import { adminTableAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './AdminTables.css';

const AdminTables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('');

  const statusOptions = [
    { value: '', label: 'All Tables', color: '#6c757d' },
    { value: 'available', label: 'Available', color: '#28a745' },
    { value: 'occupied', label: 'Occupied', color: '#dc3545' },
    { value: 'reserved', label: 'Reserved', color: '#ffc107' },
    { value: 'cleaning', label: 'Cleaning', color: '#17a2b8' },
    { value: 'maintenance', label: 'Maintenance', color: '#6f42c1' }
  ];

  const locationOptions = ['indoor', 'outdoor', 'terrace', 'private'];

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await adminTableAPI.getAll();
      setTables(response.data);
    } catch (error) {
      console.error('Error fetching tables:', error);
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTable = async (tableData) => {
    try {
      if (editingTable) {
        // Update existing table
        const response = await adminTableAPI.update(editingTable._id, tableData);
        setTables(prev => prev.map(table => 
          table._id === editingTable._id ? response.data : table
        ));
        toast.success('Table updated successfully');
      } else {
        // Create new table
        const response = await adminTableAPI.create(tableData);
        setTables(prev => [...prev, response.data]);
        toast.success('Table created successfully');
      }
      
      setShowModal(false);
      setEditingTable(null);
    } catch (error) {
      console.error('Error saving table:', error);
      toast.error(error.response?.data?.error || 'Failed to save table');
    }
  };

  const handleResetTable = async (tableNumber) => {
    if (!window.confirm(`Reset Table ${tableNumber} to available?`)) {
      return;
    }

    try {
      const response = await adminTableAPI.reset(tableNumber);
      setTables(prev => prev.map(table => 
        table.tableNumber === tableNumber ? response.data : table
      ));
      toast.success(`Table ${tableNumber} reset successfully`);
    } catch (error) {
      console.error('Error resetting table:', error);
      toast.error('Failed to reset table');
    }
  };

  const handleUpdateStatus = async (tableId, newStatus) => {
    try {
      const response = await adminTableAPI.updateStatus(tableId, newStatus);
      setTables(prev => prev.map(table => 
        table._id === tableId ? response.data : table
      ));
      toast.success('Table status updated');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update table status');
    }
  };

  const downloadQRCode = (table) => {
    // Create a temporary link to download the QR code
    if (table.qrCode) {
      const link = document.createElement('a');
      link.href = table.qrCode;
      link.download = `table-${table.tableNumber}-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const filteredTables = tables.filter(table => {
    return !selectedStatus || table.status === selectedStatus;
  });

  const getStatusColor = (status) => {
    const statusObj = statusOptions.find(s => s.value === status);
    return statusObj?.color || '#6c757d';
  };

  const TableModal = ({ table, onSave, onClose }) => {
    const [formData, setFormData] = useState({
      tableNumber: table?.tableNumber || '',
      capacity: table?.capacity || '',
      location: table?.location || 'indoor'
    });

    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave({
        ...formData,
        tableNumber: parseInt(formData.tableNumber),
        capacity: parseInt(formData.capacity)
      });
    };

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{table ? 'Edit Table' : 'Add New Table'}</h2>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
          
          <form onSubmit={handleSubmit} className="modal-body">
            <div className="form-group">
              <label className="form-label">Table Number *</label>
              <input
                type="number"
                name="tableNumber"
                className="form-control"
                value={formData.tableNumber}
                onChange={handleInputChange}
                required
                min="1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Capacity *</label>
              <input
                type="number"
                name="capacity"
                className="form-control"
                value={formData.capacity}
                onChange={handleInputChange}
                required
                min="1"
                max="20"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <select
                name="location"
                className="form-control"
                value={formData.location}
                onChange={handleInputChange}
              >
                {locationOptions.map(location => (
                  <option key={location} value={location}>
                    {location.charAt(0).toUpperCase() + location.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {table ? 'Update Table' : 'Create Table'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-tables">
      <div className="tables-header">
        <h1>Table Management</h1>
        <button 
          className="btn btn-primary"
          onClick={() => {
            setEditingTable(null);
            setShowModal(true);
          }}
        >
          <Plus size={16} />
          Add Table
        </button>
      </div>

      {/* Status Filters */}
      <div className="status-filters">
        {statusOptions.map(status => (
          <button
            key={status.value}
            className={`status-filter ${selectedStatus === status.value ? 'active' : ''}`}
            onClick={() => setSelectedStatus(status.value)}
            style={{ borderColor: status.color }}
          >
            <span 
              className="status-dot"
              style={{ backgroundColor: status.color }}
            ></span>
            {status.label}
          </button>
        ))}
      </div>

      {/* Tables Grid */}
      {loading ? (
        <LoadingSpinner text="Loading tables..." />
      ) : (
        <div className="tables-grid">
          {filteredTables.map(table => (
            <div key={table._id} className="table-card">
              <div className="table-header">
                <div className="table-number">
                  Table {table.tableNumber}
                </div>
                <div 
                  className="table-status"
                  style={{ backgroundColor: getStatusColor(table.status) }}
                >
                  {table.status}
                </div>
              </div>

              <div className="table-info">
                <div className="info-item">
                  <Users size={16} />
                  <span>Capacity: {table.capacity}</span>
                </div>
                <div className="info-item">
                  <MapPin size={16} />
                  <span>Location: {table.location}</span>
                </div>
              </div>

              {table.currentOrder && (
                <div className="current-order">
                  <strong>Current Order:</strong> {table.currentOrder.orderNumber}
                </div>
              )}

              <div className="table-actions">
                <select
                  className="status-select"
                  value={table.status}
                  onChange={(e) => handleUpdateStatus(table._id, e.target.value)}
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="maintenance">Maintenance</option>
                </select>

                <div className="action-buttons">
                  {table.qrCode && (
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => downloadQRCode(table)}
                      title="Download QR Code"
                    >
                      <QrCode size={14} />
                    </button>
                  )}
                  
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      setEditingTable(table);
                      setShowModal(true);
                    }}
                  >
                    <Edit size={14} />
                  </button>
                  
                  <button
                    className="btn btn-sm btn-warning"
                    onClick={() => handleResetTable(table.tableNumber)}
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>

              {table.qrCode && (
                <div className="qr-preview">
                  <img src={table.qrCode} alt={`QR Code for Table ${table.tableNumber}`} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <TableModal
          table={editingTable}
          onSave={handleSaveTable}
          onClose={() => {
            setShowModal(false);
            setEditingTable(null);
          }}
        />
      )}
    </div>
  );
};

export default AdminTables;