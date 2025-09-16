// NUMBA/backend/models/Order.js
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  tableNumber: { 
    type: Number, 
    required: true 
  },
  items: [{
    menuItemId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'MenuItem', 
      required: true 
    },
    name: String,
    quantity: { 
      type: Number, 
      required: true,
      min: 1
    },
    price: { 
      type: Number, 
      required: true 
    },
    specialRequests: String
  }],
  subtotal: { 
    type: Number, 
    required: true 
  },
  tax: { 
    type: Number, 
    default: 0 
  },
  serviceCharge: { 
    type: Number, 
    default: 0 
  },
  totalAmount: { 
    type: Number, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['unpaid', 'pending', 'paid', 'failed', 'refunded'], 
    default: 'unpaid' 
  },
  paymentMethod: {
    type: String,
    enum: ['mtn', 'airtel', 'malika', 'dfcu', 'visa', 'equity', 'stanbic', 'cash']
  },
  transactionId: String,
  customerInfo: {
    phone: String,
    name: String,
    email: String
  },
  estimatedDeliveryTime: Date,
  notes: String,
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  confirmedAt: Date,
  preparedAt: Date,
  servedAt: Date,
  paidAt: Date,
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Generate order number
orderSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `NMB${String(count + 1).padStart(4, '0')}`;
  }
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Order', orderSchema);