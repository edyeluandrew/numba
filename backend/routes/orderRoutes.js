// NUMBA/backend/routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const {
  createOrder,
  getTableOrders,
  getOrder,
  adminGetOrders,
  updateOrderStatus,
  updatePaymentStatus
} = require('../controllers/orderController');

// Public routes
router.post('/', createOrder);
router.get('/table/:tableNumber', getTableOrders);
router.get('/:id', getOrder);
router.patch('/:id/payment', updatePaymentStatus);

// Admin routes
router.get('/admin/all', adminGetOrders);
router.patch('/admin/:id/status', updateOrderStatus);

module.exports = router;
