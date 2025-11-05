/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const { login, getCurrentUser } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Login route (public)
router.post('/login', login);

// Get current user (protected)
router.get('/me', authenticateToken, getCurrentUser);

module.exports = router;

