// NUMBA/frontend/src/pages/customer/TableSelection.js (Updated with real data)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Users, MapPin, Check, Scan, RefreshCw, AlertCircle } from 'lucide-react';
import { adminTableAPI, tableAPI } from '../../services/api';
import { useCart } from '../../contexts/CartContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import './TableSelection.css';

const TableSelection = () => {
  const navigate = useNavigate();
  const { selectTable, tableNumber: selectedTableNumber } = useCart();
  
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Use admin API to get all tables (we'll filter client-side)
      const response = await adminTableAPI.getAll();
      
      // Filter only active tables and sort by table number
      const activeTables = response.data
        .filter(table => table.isActive)
        .sort((a, b) => a.tableNumber - b.tableNumber);
      
      setTables(activeTables);
      
    } catch (error) {
      console.error('Error fetching tables:', error);
      toast.error('Failed to load tables. Please refresh the page.');
      
      // Fallback: Create some basic tables if API fails
      const fallbackTables = Array.from({ length: 25 }, (_, index) => ({
        _id: `fallback-${index + 1}`,
        tableNumber: index + 1,
        capacity: Math.floor(Math.random() * 4) + 2,
        location: index < 15 ? 'indoor' : index < 20 ? 'outdoor' : 'terrace',
        status: 'available',
        isActive: true
      }));
      
      setTables(fallbackTables);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleTableSelect = async (tableNum) => {
    try {
      // First check if table is available
      const selectedTable = tables.find(t => t.tableNumber === tableNum);
      
      if (!selectedTable) {
        toast.error('Table not found');
        return;
      }
      
      if (selectedTable.status !== 'available') {
        toast.error('This table is not available. Please select another table.');
        return;
      }

      // Verify table exists and get updated status
      const response = await tableAPI.getByNumber(tableNum);
      
      if (response.data) {
        // Check if table is still available
        if (response.data.status !== 'available') {
          toast.error('This table is no longer available. Please select another table.');
          // Refresh tables to get updated status
          fetchTables(true);
          return;
        }
        
        selectTable(tableNum);
        toast.success(`Table ${tableNum} selected!`);
        navigate('/menu');
      }
    } catch (error) {
      console.error('Error selecting table:', error);
      
      // Check if it's a 404 error (table doesn't exist)
      if (error.response?.status === 404) {
        toast.error('Table not found. Please select a different table.');
      } else {
        toast.error('Failed to select table. Please try again.');
      }
    }
  };

  const handleRefresh = () => {
    fetchTables(true);
    toast.success('Tables refreshed!');
  };

  const getLocationIcon = (location) => {
    const icons = {
      'outdoor': '🌿',
      'terrace': '🏔️',
      'private': '🚪',
      'indoor': '🏠'
    };
    return icons[location] || '🏠';
  };

  const getStatusColor = (status) => {
    const colors = {
      'available': '#28a745',
      'occupied': '#dc3545',
      'reserved': '#ffc107',
      'cleaning': '#17a2b8',
      'maintenance': '#6f42c1'
    };
    return colors[status] || '#6c757d';
  };

  const getStatusInfo = (status) => {
    const statusInfo = {
      'available': { label: 'Available', description: 'Ready for dining' },
      'occupied': { label: 'Occupied', description: 'Currently in use' },
      'reserved': { label: 'Reserved', description: 'Reserved for guests' },
      'cleaning': { label: 'Cleaning', description: 'Being cleaned' },
      'maintenance': { label: 'Maintenance', description: 'Under maintenance' }
    };
    return statusInfo[status] || { label: status, description: '' };
  };

  const availableTables = tables.filter(table => table.status === 'available');
  const occupiedTables = tables.filter(table => table.status === 'occupied');

  if (loading) {
    return <LoadingSpinner text="Loading tables..." />;
  }

  return (
    <div className="table-selection">
      <div className="container">
        <div className="selection-header">
          <h1>Select Your Table</h1>
          <p>Choose an available table to start your dining experience</p>
          
          <div className="selection-stats">
            <div className="stat-item available">
              <span className="stat-number">{availableTables.length}</span>
              <span className="stat-label">Available</span>
            </div>
            <div className="stat-item occupied">
              <span className="stat-number">{occupiedTables.length}</span>
              <span className="stat-label">Occupied</span>
            </div>
            <div className="stat-item total">
              <span className="stat-number">{tables.length}</span>
              <span className="stat-label">Total Tables</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <button 
            className="action-btn scan-btn"
            onClick={() => setShowQRScanner(true)}
          >
            <Scan size={24} />
            <div>
              <h3>Scan QR Code</h3>
              <p>Use your camera to scan table QR code</p>
            </div>
          </button>

          {selectedTableNumber && (
            <button 
              className="action-btn current-table"
              onClick={() => navigate('/menu')}
            >
              <Check size={24} />
              <div>
                <h3>Continue with Table {selectedTableNumber}</h3>
                <p>You have Table {selectedTableNumber} selected</p>
              </div>
            </button>
          )}

          <button 
            className="action-btn refresh-btn"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={24} className={refreshing ? 'spinning' : ''} />
            <div>
              <h3>{refreshing ? 'Refreshing...' : 'Refresh Tables'}</h3>
              <p>Get the latest table availability</p>
            </div>
          </button>
        </div>

        {/* No Tables Message */}
        {tables.length === 0 && (
          <div className="no-tables">
            <AlertCircle size={48} />
            <h3>No tables available</h3>
            <p>Please try refreshing the page or contact staff for assistance.</p>
            <button className="btn btn-primary" onClick={handleRefresh}>
              <RefreshCw size={16} />
              Refresh Tables
            </button>
          </div>
        )}

        {/* Available Tables First */}
        {availableTables.length > 0 && (
          <div className="tables-section">
            <h2 className="section-title available">
              Available Tables ({availableTables.length})
            </h2>
            <div className="tables-grid">
              {availableTables.map(table => (
                <TableCard
                  key={table._id}
                  table={table}
                  isSelected={selectedTableNumber === table.tableNumber}
                  onSelect={handleTableSelect}
                  getLocationIcon={getLocationIcon}
                  getStatusColor={getStatusColor}
                  getStatusInfo={getStatusInfo}
                />
              ))}
            </div>
          </div>
        )}

        {/* Occupied Tables */}
        {occupiedTables.length > 0 && (
          <div className="tables-section">
            <h2 className="section-title occupied">
              Occupied Tables ({occupiedTables.length})
            </h2>
            <div className="tables-grid">
              {occupiedTables.map(table => (
                <TableCard
                  key={table._id}
                  table={table}
                  isSelected={false}
                  onSelect={() => {}}
                  getLocationIcon={getLocationIcon}
                  getStatusColor={getStatusColor}
                  getStatusInfo={getStatusInfo}
                  disabled={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* Other Status Tables */}
        {tables.filter(t => !['available', 'occupied'].includes(t.status)).length > 0 && (
          <div className="tables-section">
            <h2 className="section-title other">
              Other Tables
            </h2>
            <div className="tables-grid">
              {tables
                .filter(t => !['available', 'occupied'].includes(t.status))
                .map(table => (
                  <TableCard
                    key={table._id}
                    table={table}
                    isSelected={false}
                    onSelect={() => {}}
                    getLocationIcon={getLocationIcon}
                    getStatusColor={getStatusColor}
                    getStatusInfo={getStatusInfo}
                    disabled={true}
                  />
                ))}
            </div>
          </div>
        )}

        {/* QR Scanner Modal */}
        {showQRScanner && (
          <QRScannerModal
            onClose={() => setShowQRScanner(false)}
            onTableSelect={handleTableSelect}
            availableTables={availableTables}
          />
        )}
      </div>
    </div>
  );
};

// Table Card Component
const TableCard = ({ 
  table, 
  isSelected, 
  onSelect, 
  getLocationIcon, 
  getStatusColor, 
  getStatusInfo,
  disabled = false 
}) => {
  const statusInfo = getStatusInfo(table.status);
  
  return (
    <div 
      className={`table-card ${table.status} ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={() => !disabled && table.status === 'available' && onSelect(table.tableNumber)}
    >
      <div className="table-header">
        <div className="table-number">
          Table {table.tableNumber}
        </div>
        <div 
          className="table-status"
          style={{ backgroundColor: getStatusColor(table.status) }}
        >
          {statusInfo.label}
        </div>
      </div>

      <div className="table-info">
        <div className="info-item">
          <Users size={16} />
          <span>{table.capacity} seats</span>
        </div>
        <div className="info-item">
          <MapPin size={16} />
          <span>
            {getLocationIcon(table.location)} {table.location}
          </span>
        </div>
        {statusInfo.description && (
          <div className="table-description">
            {statusInfo.description}
          </div>
        )}
      </div>

      {/* Current Order Info */}
      {table.currentOrder && (
        <div className="current-order-info">
          <small>Order: {table.currentOrder.orderNumber}</small>
        </div>
      )}

      {/* Selection States */}
      {table.status === 'available' && !disabled && (
        <div className="select-overlay">
          <Check size={24} />
          <span>Select Table</span>
        </div>
      )}

      {isSelected && (
        <div className="selected-indicator">
          <Check size={20} />
          <span>Selected</span>
        </div>
      )}

      {disabled && table.status !== 'available' && (
        <div className="disabled-overlay">
          <span>{statusInfo.label}</span>
        </div>
      )}
    </div>
  );
};

// QR Scanner Modal Component
const QRScannerModal = ({ onClose, onTableSelect, availableTables }) => {
  return (
    <div className="qr-scanner-modal" onClick={onClose}>
      <div className="scanner-content" onClick={e => e.stopPropagation()}>
        <div className="scanner-header">
          <h2>Scan Table QR Code</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="scanner-body">
          <div className="scanner-placeholder">
            <QrCode size={64} />
            <p><strong>QR Scanner Integration</strong></p>
            <p>In production, this would integrate with html5-qrcode library</p>
            <p className="scanner-note">
              Install: <code>npm install html5-qrcode</code>
            </p>
          </div>

          {/* Demo Section */}
          <div className="demo-section">
            <p>For demonstration, click a table number to simulate scanning:</p>
            <div className="demo-tables">
              {availableTables.slice(0, 6).map(table => (
                <button
                  key={table.tableNumber}
                  className="demo-table-btn"
                  onClick={() => {
                    onTableSelect(table.tableNumber);
                    onClose();
                  }}
                >
                  Table {table.tableNumber}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="scanner-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default TableSelection;