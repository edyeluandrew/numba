// NUMBA/backend/models/Table.js
const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: { 
    type: Number, 
    required: true, 
    unique: true 
  },
  capacity: { 
    type: Number, 
    required: true,
    min: 1,
    max: 20
  },
  location: {
    type: String,
    enum: ['indoor', 'outdoor', 'terrace', 'private'],
    default: 'indoor'
  },
  status: { 
    type: String, 
    enum: ['available', 'occupied', 'reserved', 'cleaning', 'maintenance'], 
    default: 'available' 
  },
  qrCode: String,
  currentOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  reservationInfo: {
    customerName: String,
    customerPhone: String,
    reservationTime: Date,
    partySize: Number
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

tableSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Table', tableSchema);