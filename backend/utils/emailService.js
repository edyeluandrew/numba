// NUMBA/backend/utils/emailService.js
const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send order confirmation email
const sendOrderConfirmation = async (order, customerEmail) => {
  try {
    if (!customerEmail) return;

    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"${process.env.RESTAURANT_NAME}" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `Order Confirmation - ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5aa0;">Order Confirmation</h2>
          <p>Dear Customer,</p>
          <p>Thank you for your order at ${process.env.RESTAURANT_NAME}!</p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>Order Details</h3>
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Table:</strong> ${order.tableNumber}</p>
            <p><strong>Total:</strong> UGX ${order.totalAmount.toLocaleString()}</p>
            <p><strong>Status:</strong> ${order.status}</p>
          </div>

          <div style="margin: 20px 0;">
            <h3>Items Ordered:</h3>
            <ul>
              ${order.items.map(item => 
                `<li>${item.name} x ${item.quantity} - UGX ${(item.price * item.quantity).toLocaleString()}</li>`
              ).join('')}
            </ul>
          </div>

          <p>We'll notify you when your order is ready!</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 14px;">
              ${process.env.RESTAURANT_NAME}<br>
              ${process.env.RESTAURANT_ADDRESS}<br>
              Phone: ${process.env.RESTAURANT_PHONE}<br>
              Email: ${process.env.RESTAURANT_EMAIL}
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent successfully');
  } catch (error) {
    console.error('Email sending error:', error);
  }
};

// Send order status update email
const sendOrderStatusUpdate = async (order, customerEmail, newStatus) => {
  try {
    if (!customerEmail) return;

    const transporter = createTransporter();
    
    const statusMessages = {
      confirmed: 'Your order has been confirmed and is being prepared.',
      preparing: 'Your order is now being prepared by our kitchen team.',
      ready: 'Your order is ready! Please come to collect it.',
      served: 'Your order has been served. Enjoy your meal!',
      completed: 'Thank you for dining with us!'
    };

    const mailOptions = {
      from: `"${process.env.RESTAURANT_NAME}" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `Order Update - ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5aa0;">Order Status Update</h2>
          <p>Dear Customer,</p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>Order ${order.orderNumber}</h3>
            <p><strong>Status:</strong> <span style="color: #28a745;">${newStatus.toUpperCase()}</span></p>
            <p>${statusMessages[newStatus] || 'Your order status has been updated.'}</p>
          </div>

          <p>Thank you for choosing ${process.env.RESTAURANT_NAME}!</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Order status update email sent successfully');
  } catch (error) {
    console.error('Email sending error:', error);
  }
};

module.exports = {
  sendOrderConfirmation,
  sendOrderStatusUpdate
};