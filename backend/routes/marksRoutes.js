/**
 * Marks Routes
 */

const express = require('express');
const router = express.Router();
const {
  getMarks,
  getStudentMarks,
  addMarks,
  updateMarks,
  deleteMarks
} = require('../controllers/marksController');
const { authenticateToken, requireAdmin, canAccessStudent } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get marks records
router.get('/', getMarks);

// Get marks for a specific student
router.get('/student/:studentId', canAccessStudent, getStudentMarks);

// Add/update marks (admin only)
router.post('/', requireAdmin, addMarks);

// Update marks (admin only)
router.put('/:id', requireAdmin, updateMarks);

// Delete marks (admin only)
router.delete('/:id', requireAdmin, deleteMarks);

module.exports = router;

