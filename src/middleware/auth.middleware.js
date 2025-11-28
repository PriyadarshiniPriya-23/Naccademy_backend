// src/middleware/auth.middleware.js
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Middleware to authenticate JWT token
 */
async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Support both "Bearer TOKEN" and just "TOKEN"
  let token = null;

  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7); // Remove "Bearer " prefix
    } else {
      token = authHeader; // Use as-is if no Bearer prefix
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token is required',
    });
  }

  jwt.verify(token, JWT_SECRET, async (err, decoded) => {
    if (err) {
      console.error('JWT verification error:', err.message);
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token',
      });
    }

    try {
      // Fetch full user object from database
      // Support both decoded.id and decoded.userId for compatibility
      const user = await User.findByPk(decoded.id || decoded.userId);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found',
        });
      }

      req.user = user; // Attach Sequelize instance with full user details
      next();
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Authentication failed',
      });
    }
  });
}

/**
 * Middleware to check if user has specific role
 */
function authorizeRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    next();
  };
}

/**
 * ===== NEW: Middleware to check if user is ADMIN =====
 * Use this for admin panel routes
 */
function isAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - No user found',
    });
  }

  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Admin access required',
    });
  }

  next();
}

module.exports = {
  authenticateToken,
  authorizeRole,
  isAdmin, // Export new middleware
};