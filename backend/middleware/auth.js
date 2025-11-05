/**
 * Authentication Middleware
 * Verifies JWT tokens and checks user roles (admin/student only)
 */

const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware to verify JWT token
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_jwt_key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

/**
 * Middleware to check if user has admin role
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

/**
 * Middleware to check if user can access student data
 * Allows access if: admin, or the student themselves
 */
const canAccessStudent = (req, res, next) => {
  const { studentId } = req.params;
  const userId = req.user.studentId || req.user.student_id;
  
  if (req.user.role === 'admin') {
    return next();
  }
  
  if (req.user.role === 'student' && userId && parseInt(studentId) === parseInt(userId)) {
    return next();
  }
  
  return res.status(403).json({ error: 'Access denied' });
};

module.exports = {
  authenticateToken,
  requireAdmin,
  canAccessStudent
};
