const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

/**
 * Verify JWT access token
 */
async function authenticate(req, res, next) {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const admin = await Admin.findById(decoded.id).select('-password -refreshToken');
    if (!admin) {
      return res.status(401).json({ error: 'Token is invalid or user no longer exists.' });
    }

    if (!admin.isActive) {
      return res.status(401).json({ error: 'Your account has been deactivated.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired. Please login again.', code: 'TOKEN_EXPIRED' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    next(error);
  }
}

/**
 * Require specific role(s)
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ 
        error: `Access denied. Required role: ${roles.join(' or ')}.` 
      });
    }
    next();
  };
}

/**
 * Optional auth - attaches admin if token present but doesn't fail if not
 */
async function optionalAuth(req, res, next) {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const admin = await Admin.findById(decoded.id).select('-password -refreshToken');
      if (admin && admin.isActive) {
        req.admin = admin;
      }
    }
  } catch (e) {
    // Ignore auth errors for optional auth
  }
  next();
}

module.exports = { authenticate, requireRole, optionalAuth };
