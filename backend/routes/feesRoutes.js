/**
 * Fees Routes
 */

const express = require('express');
const router = express.Router();
const {
  getFees,
  getStudentFees,
  createOrUpdateFees,
  updateFeesPayment,
  deleteFees
} = require('../controllers/feesController');
const { authenticateToken, requireAdmin, canAccessStudent } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get fees records
router.get('/', getFees);

// Get fees for a specific student
router.get('/student/:studentId', canAccessStudent, getStudentFees);

// Create or update fees (admin only)
router.post('/', requireAdmin, createOrUpdateFees);

// Update fees payment (admin only)
router.put('/:id', requireAdmin, updateFeesPayment);

// Delete fees record (admin only)
router.delete('/:id', requireAdmin, deleteFees);

module.exports = router;

