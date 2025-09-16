// NUMBA/frontend/src/contexts/CartContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [tableNumber, setTableNumber] = useState(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: ''
  });

  // Load cart from localStorage on init
  useEffect(() => {
    const savedCart = localStorage.getItem('numbaCart');
    const savedTable = localStorage.getItem('numbaTable');
    const savedCustomer = localStorage.getItem('numbaCustomer');
    
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
    if (savedTable) {
      setTableNumber(parseInt(savedTable));
    }
    if (savedCustomer) {
      setCustomerInfo(JSON.parse(savedCustomer));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('numbaCart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (tableNumber) {
      localStorage.setItem('numbaTable', tableNumber.toString());
    }
  }, [tableNumber]);

  useEffect(() => {
    localStorage.setItem('numbaCustomer', JSON.stringify(customerInfo));
  }, [customerInfo]);

  const addToCart = (menuItem, quantity = 1, specialRequests = '') => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => 
        item._id === menuItem._id && item.specialRequests === specialRequests
      );

      if (existingItem) {
        // Update quantity if item already exists
        return prevItems.map(item =>
          item._id === menuItem._id && item.specialRequests === specialRequests
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        return [...prevItems, {
          ...menuItem,
          quantity,
          specialRequests
        }];
      }
    });
    
    toast.success(`${menuItem.name} added to cart!`);
  };

  const updateQuantity = (itemId, specialRequests, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId, specialRequests);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item._id === itemId && item.specialRequests === specialRequests
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const removeFromCart = (itemId, specialRequests) => {
    setCartItems(prevItems =>
      prevItems.filter(item => 
        !(item._id === itemId && item.specialRequests === specialRequests)
      )
    );
    toast.success('Item removed from cart');
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('numbaCart');
    toast.success('Cart cleared');
  };

  const updateCustomerInfo = (info) => {
    setCustomerInfo(prev => ({ ...prev, ...info }));
  };

  const selectTable = (number) => {
    setTableNumber(number);
    toast.success(`Table ${number} selected`);
  };

  // Calculate totals
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getSubtotal = () => {
    return getCartTotal();
  };

  const getTax = () => {
    return getSubtotal() * 0.18; // 18% VAT
  };

  const getServiceCharge = () => {
    return getSubtotal() * 0.10; // 10% service charge
  };

  const getFinalTotal = () => {
    return getSubtotal() + getTax() + getServiceCharge();
  };

  const getItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const resetCart = () => {
    setCartItems([]);
    setTableNumber(null);
    setCustomerInfo({ name: '', phone: '', email: '' });
    localStorage.removeItem('numbaCart');
    localStorage.removeItem('numbaTable');
    localStorage.removeItem('numbaCustomer');
  };

  const value = {
    cartItems,
    tableNumber,
    customerInfo,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    updateCustomerInfo,
    selectTable,
    getCartTotal,
    getSubtotal,
    getTax,
    getServiceCharge,
    getFinalTotal,
    getItemCount,
    resetCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};