// NUMBA/frontend/src/App.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

// Customer Components
import HomePage from './pages/customer/HomePage';
// import TableSelection from './pages/customer/TableSelection';
import MenuPage from './pages/customer/MenuPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
// import OrderStatus from './pages/customer/OrderStatus';
// import ThankYouPage from './pages/customer/ThankYouPage';

// Admin Components  
import AdminLogin from './pages/admin/AdminLogin';
// import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminMenu from './pages/admin/AdminMenu';
import AdminTables from './pages/admin/AdminTables';
import AdminAnalytics from './pages/admin/AdminAnalytics';

// Layout Components
import CustomerLayout from './components/layout/CustomerLayout';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Error Pages
// import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="App">
          <Routes>
            {/* Customer Routes */}
            <Route path="/" element={<CustomerLayout />}>
              <Route index element={<HomePage />} />
              <Route path="table/:tableNumber" element={<MenuPage />} />
              {/* <Route path="table-select" element={<TableSelection />} /> */}
              <Route path="menu" element={<MenuPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              {/* <Route path="order-status/:orderId" element={<OrderStatus />} /> */}
              {/* <Route path="thank-you/:orderId" element={<ThankYouPage />} /> */}
            </Route>

            {/* Admin Routes */}
            <Route path="/numba/qr/admin/login" element={<AdminLogin />} />
            <Route path="/numba/qr/admin" element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }>
              {/* <Route index element={<AdminDashboard />} /> */}
              <Route path="orders" element={<AdminOrders />} />
              <Route path="menu" element={<AdminMenu />} />
              <Route path="tables" element={<AdminTables />} />
              <Route path="analytics" element={<AdminAnalytics />} />
            </Route>

            {/* 404 Page */}
            {/* <Route path="*" element={<NotFound />} /> */}
          </Routes>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;