// NUMBA/backend/README.md
# Numba Hotel Kabale - QR Ordering System Backend

## Overview
Backend API for Numba Hotel Kabale's QR code ordering system. Built with Node.js, Express, and MongoDB.

## Features
- 🍽️ Complete menu management with 200+ items
- 📱 QR code table ordering system
- 💳 Multiple payment gateway integration (MTN, Airtel, Malika, etc.)
- 📊 Admin dashboard with analytics
- 📧 Email notifications
- 🔒 Secure admin authentication
- 📈 Real-time order tracking

## Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create `.env` file with your configuration

4. Seed the database:
   \`\`\`bash
   npm run seed
   \`\`\`

5. Start the server:
   \`\`\`bash
   npm run dev
   \`\`\`

## API Endpoints

### Public APIs
- `GET /api/menu` - Get menu items
- `GET /api/menu/categories` - Get categories
- `POST /api/orders` - Place order
- `GET /api/orders/table/:tableNumber` - Get table orders
- `GET /api/tables/:tableNumber` - Get table info

### Admin APIs (Protected)
- `POST /numba/qr/admin/api/auth/login` - Admin login
- `GET /numba/qr/admin/api/orders` - Get all orders
- `PATCH /numba/qr/admin/api/orders/:id/status` - Update order status
- `GET /numba/qr/admin/api/analytics/daily` - Daily analytics
- `GET /numba/qr/admin/api/tables/status` - Table status overview

## Environment Variables
See `.env` file for required configuration.

## Payment Gateways
Supports multiple payment methods:
- MTN Mobile Money
- Airtel Money  
- Malika (Stellar Wallet)
- DFCU Bank
- Visa Cards
- Equity Bank
- Stanbic Bank
- Cash payments

## Database Schema
- **MenuItem**: Menu items with categories, pricing
- **Order**: Customer orders with status tracking
- **Table**: Restaurant tables with QR codes

## Development
- `npm run dev` - Start development server
- `npm run seed` - Seed database with menu
- `npm test` - Run tests

## Deployment
Ready for deployment to:
- Heroku
- Railway
- DigitalOcean
- AWS

## Support
Contact: arcadialodgesuganda@gmail.com
Phone: +256 757 004478

---
Made with ❤️ for Numba Hotel Kabale