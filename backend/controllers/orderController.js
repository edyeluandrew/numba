// NUMBA/backend/controllers/orderController.js
const Order = require('../models/Order');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');

// Create new order
const createOrder = async (req, res) => {
  try {
    const { tableNumber, items, customerInfo, notes } = req.body;
    
    // Validate table exists and is available
    const table = await Table.findOne({ tableNumber });
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    
    // Calculate totals
    let subtotal = 0;
    const orderItems = [];
    
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem || !menuItem.available) {
        return res.status(400).json({ 
          error: `Menu item ${menuItem?.name || 'unknown'} is not available` 
        });
      }
      
      const itemTotal = menuItem.price * item.quantity;
      subtotal += itemTotal;
      
      orderItems.push({
        menuItemId: item.menuItemId,
        name: menuItem.name,
        quantity: item.quantity,
        price: menuItem.price,
        specialRequests: item.specialRequests
      });
    }
    
    const tax = subtotal * 0.18; // 18% VAT
    const serviceCharge = subtotal * 0.10; // 10% service charge
    const totalAmount = subtotal + tax + serviceCharge;
    
    const order = new Order({
      tableNumber,
      items: orderItems,
      subtotal,
      tax,
      serviceCharge,
      totalAmount,
      customerInfo,
      notes
    });
    
    await order.save();
    await order.populate('items.menuItemId');
    
    // Update table status
    await Table.findOneAndUpdate(
      { tableNumber },
      { 
        status: 'occupied',
        currentOrder: order._id
      }
    );
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get orders for a table
const getTableOrders = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const orders = await Order.find({ tableNumber })
      .populate('items.menuItemId')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single order
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.menuItemId');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Get all orders
const adminGetOrders = async (req, res) => {
  try {
    const { status, date, tableNumber } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (tableNumber) filter.tableNumber = parseInt(tableNumber);
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: startDate, $lte: endDate };
    }
    
    const orders = await Order.find(filter)
      .populate('items.menuItemId')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updateData = { status };
    
    if (status === 'confirmed') {
      updateData.confirmedAt = new Date();
    } else if (status === 'ready') {
      updateData.preparedAt = new Date();
    } else if (status === 'served') {
      updateData.servedAt = new Date();
    }
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('items.menuItemId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Update table status if order is completed
    if (status === 'completed') {
      await Table.findOneAndUpdate(
        { tableNumber: order.tableNumber },
        { 
          status: 'available',
          currentOrder: null
        }
      );
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update payment status
const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, paymentMethod, transactionId } = req.body;
    const updateData = { 
      paymentStatus, 
      paymentMethod,
      transactionId
    };
    
    if (paymentStatus === 'paid') {
      updateData.paidAt = new Date();
    }
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('items.menuItemId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createOrder,
  getTableOrders,
  getOrder,
  adminGetOrders,
  updateOrderStatus,
  updatePaymentStatus
};
