// NUMBA/frontend/src/components/layout/CustomerLayout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';
// import './CustomerLayout.css';

const CustomerLayout = () => {
  return (
    <div className="customer-layout">
      <CustomerHeader />
      <main className="customer-main">
        <Outlet />
      </main>
      <CustomerFooter />
    </div>
  );
};

export default CustomerLayout;