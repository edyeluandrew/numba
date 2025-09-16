// NUMBA/backend/models/MenuItem.js
const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  price: { 
    type: Number, 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['Breakfast', 'Sides', 'Sweet Tooth', 'Salads', 'Soups', 'Pizza', 'Italian Corner', 'Mains', 'Burgers', 'Toasted Sandwiches', 'Snacks', 'Desserts', 'Bar', 'Barista', 'Smoothies', 'Fresh Juices', 'Milkshakes', 'Tea', 'Cocktails']
  },
  subcategory: String,
  image: String,
  available: { 
    type: Boolean, 
    default: true 
  },
  isSpecial: { 
    type: Boolean, 
    default: false 
  },
  allergens: [String],
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  preparationTime: Number, // in minutes
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

menuItemSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('MenuItem', menuItemSchema);