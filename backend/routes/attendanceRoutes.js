/**
 * Attendance Routes
 */

const express = require('express');
const router = express.Router();
const {
  getAttendance,
  getAttendanceStats,
  markAttendance,
  bulkMarkAttendance
} = require('../controllers/attendanceController');
const { authenticateToken, requireAdmin, canAccessStudent } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get attendance records
router.get('/', getAttendance);

// Get attendance statistics for a student
router.get('/stats/:studentId', canAccessStudent, getAttendanceStats);

// Mark attendance (admin only)
router.post('/', requireAdmin, markAttendance);

// Bulk mark attendance (admin only)
router.post('/bulk', requireAdmin, bulkMarkAttendance);

module.exports = router;

