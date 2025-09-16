// NUMBA/backend/middleware/auth.js
const jwt = require('jsonwebtoken');

// Admin authentication middleware
const adminAuth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (!decoded.isAdmin) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

// Generate admin token (for initial setup)
const generateAdminToken = () => {
  const payload = {
    id: 'admin',
    username: process.env.ADMIN_USERNAME || 'numbaadmin',
    isAdmin: true
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
};

// Admin login
const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const adminUsername = process.env.ADMIN_USERNAME || 'numbaadmin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'NumbaKabale2024!';
    
    if (username === adminUsername && password === adminPassword) {
      const token = generateAdminToken();
      res.json({
        success: true,
        token,
        admin: {
          username: adminUsername,
          isAdmin: true
        }
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  adminAuth,
  generateAdminToken,
  adminLogin
};
