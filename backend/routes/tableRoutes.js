// NUMBA/backend/routes/tableRoutes.js
const express = require('express');
const router = express.Router();
const {
  getTable,
  adminGetTables,
  createTable,
  updateTable,
  resetTable,
  updateTableStatus
} = require('../controllers/tableController');

// Public routes
router.get('/:tableNumber', getTable);

// Admin routes
router.get('/admin/all', adminGetTables);
router.post('/admin', createTable);
router.put('/admin/:id', updateTable);
router.patch('/admin/:id/status', updateTableStatus);
router.patch('/admin/:tableNumber/reset', resetTable);

module.exports = router;