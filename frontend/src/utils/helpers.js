export const formatCurrency = (amount) => {
  return `UGX ${amount.toLocaleString()}`;
};

export const formatTime = (dateString) => {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getStatusColor = (status) => {
  const colors = {
    pending: '#f39c12',
    confirmed: '#3498db',
    preparing: '#9b59b6',
    ready: '#e67e22',
    served: '#27ae60',
    completed: '#95a5a6',
    paid: '#27ae60',
    unpaid: '#f39c12',
    failed: '#e74c3c',
    available: '#28a745',
    occupied: '#dc3545',
    reserved: '#ffc107',
    cleaning: '#17a2b8',
    maintenance: '#6f42c1'
  };
  return colors[status] || '#6c757d';
};

export const calculateOrderTotal = (items) => {
  const subtotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);
  const tax = subtotal * 0.18; // 18% VAT
  const serviceCharge = subtotal * 0.10; // 10% service charge
  const total = subtotal + tax + serviceCharge;
  
  return { subtotal, tax, serviceCharge, total };
};

export const generateOrderNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `NMB${timestamp}${random}`;
};

export const validatePhoneNumber = (phone) => {
  const ugandaPhoneRegex = /^(\+256|256|0)?[7][0-9]{8}$/;
  return ugandaPhoneRegex.test(phone.replace(/\s/g, ''));
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  }
};