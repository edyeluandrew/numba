// NUMBA/backend/controllers/tableController.js
const Table = require('../models/Table');
const Order = require('../models/Order');
const QRCode = require('qrcode');

// Get table info
const getTable = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const table = await Table.findOne({ tableNumber }).populate('currentOrder');
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Get all tables
const adminGetTables = async (req, res) => {
  try {
    const tables = await Table.find({ isActive: true })
      .populate('currentOrder')
      .sort({ tableNumber: 1 });
    
    res.json(tables);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Create table
const createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, location } = req.body;
    
    // Generate QR code
    const qrData = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/table/${tableNumber}`;
    const qrCode = await QRCode.toDataURL(qrData);
    
    const table = new Table({
      tableNumber,
      capacity,
      location,
      qrCode
    });
    
    await table.save();
    res.status(201).json(table);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Admin: Update table
const updateTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(table);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Admin: Reset table
const resetTable = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    
    const table = await Table.findOneAndUpdate(
      { tableNumber },
      { 
        status: 'available',
        currentOrder: null,
        reservationInfo: {}
      },
      { new: true }
    );
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Update table status
const updateTableStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getTable,
  adminGetTables,
  createTable,
  updateTable,
  resetTable,
  updateTableStatus
};