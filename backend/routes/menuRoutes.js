// NUMBA/backend/routes/menuRoutes.js
const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  getCategories,
  getMenuItem,
  adminGetMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability
} = require('../controllers/menuController');

// Public routes
router.get('/', getMenuItems);
router.get('/categories', getCategories);
router.get('/:id', getMenuItem);

// Admin routes
router.get('/admin/all', adminGetMenuItems);
router.post('/admin', createMenuItem);
router.put('/admin/:id', updateMenuItem);
router.delete('/admin/:id', deleteMenuItem);
router.patch('/admin/:id/toggle', toggleAvailability);

module.exports = router;