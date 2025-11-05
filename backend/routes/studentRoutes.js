/**
 * Student Routes
 */

const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStats
} = require('../controllers/studentController');
const { authenticateToken, requireAdmin, requireTeacher } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get statistics (admin only)
router.get('/stats', requireAdmin, getStats);

// Get all students (with filters)
router.get('/', getAllStudents);

// Get student by ID
router.get('/:id', getStudentById);

// Create student (admin only)
router.post('/', requireAdmin, createStudent);

// Update student (admin only)
router.put('/:id', requireAdmin, updateStudent);

// Delete student (admin only)
router.delete('/:id', requireAdmin, deleteStudent);

module.exports = router;

