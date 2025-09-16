// NUMBA/backend/middleware/validation.js
const { body, param, query, validationResult } = require('express-validator');

// Validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Menu item validation
const validateMenuItem = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('price')
    .isNumeric()
    .withMessage('Price must be a number')
    .custom((value) => {
      if (value <= 0) {
        throw new Error('Price must be greater than 0');
      }
      return true;
    }),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['Breakfast', 'Sides', 'Sweet Tooth', 'Salads', 'Soups', 'Pizza', 'Italian Corner', 'Mains', 'Burgers', 'Toasted Sandwiches', 'Snacks', 'Desserts', 'Bar', 'Barista', 'Smoothies', 'Fresh Juices', 'Milkshakes', 'Tea', 'Cocktails'])
    .withMessage('Invalid category'),
  handleValidationErrors
];

// Order validation
const validateOrder = [
  body('tableNumber')
    .isInt({ min: 1, max: 50 })
    .withMessage('Table number must be between 1 and 50'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Items must be an array with at least one item'),
  body('items.*.menuItemId')
    .isMongoId()
    .withMessage('Invalid menu item ID'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('customerInfo.phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Invalid phone number'),
  body('customerInfo.email')
    .optional()
    .isEmail()
    .withMessage('Invalid email address'),
  handleValidationErrors
];

// Table validation
const validateTable = [
  body('tableNumber')
    .isInt({ min: 1, max: 50 })
    .withMessage('Table number must be between 1 and 50'),
  body('capacity')
    .isInt({ min: 1, max: 20 })
    .withMessage('Capacity must be between 1 and 20'),
  body('location')
    .optional()
    .isIn(['indoor', 'outdoor', 'terrace', 'private'])
    .withMessage('Invalid location'),
  handleValidationErrors
];

// Parameter validation
const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors
];

const validateTableNumber = [
  param('tableNumber').isInt({ min: 1 }).withMessage('Invalid table number'),
  handleValidationErrors
];

module.exports = {
  validateMenuItem,
  validateOrder,
  validateTable,
  validateObjectId,
  validateTableNumber,
  handleValidationErrors
};