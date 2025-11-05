/**
 * Attendance Controller
 * Handles attendance tracking operations
 * Updated for new schema: no subject field
 */

const db = require('../db');

/**
 * Get attendance records
 * GET /api/attendance?studentId=...
 */
const getAttendance = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId } = req.query;
    let query = `
      SELECT a.*, s.name as student_name, s.roll_no 
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (studentId) {
      query += ' AND a.student_id = ?';
      params.push(studentId);
    }

    query += ' ORDER BY a.date DESC';

    const [attendance] = await pool.execute(query, params);
    res.json(attendance);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Server error fetching attendance' });
  }
};

/**
 * Get attendance statistics for a student
 * GET /api/attendance/stats/:studentId
 */
const getAttendanceStats = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId } = req.params;
    
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_classes,
        SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent_count,
        ROUND((SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as percentage
      FROM attendance
      WHERE student_id = ?
    `, [studentId]);

    if (stats.length === 0) {
      return res.json({
        total_classes: 0,
        present_count: 0,
        absent_count: 0,
        percentage: 0
      });
    }

    res.json(stats[0]);
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({ error: 'Server error fetching attendance statistics' });
  }
};

/**
 * Mark attendance
 * POST /api/attendance
 */
const markAttendance = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId, date, status } = req.body;

    // Validate input
    if (!studentId || !date || !status) {
      return res.status(400).json({ error: 'Student ID, date, and status are required' });
    }

    if (!['Present', 'Absent'].includes(status)) {
      return res.status(400).json({ error: 'Status must be Present or Absent' });
    }

    // Check if student exists
    const [students] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Insert attendance
    await pool.execute(
      'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
      [studentId, date, status]
    );

    res.json({ message: 'Attendance marked successfully' });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ error: 'Server error marking attendance' });
  }
};

/**
 * Bulk mark attendance for multiple students
 * POST /api/attendance/bulk
 */
const bulkMarkAttendance = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { date, attendanceRecords } = req.body;

    if (!date || !Array.isArray(attendanceRecords)) {
      return res.status(400).json({ error: 'Invalid input data' });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      for (const record of attendanceRecords) {
        const { studentId, status } = record;
        if (!studentId || !['Present', 'Absent'].includes(status)) {
          throw new Error('Invalid attendance record');
        }

        await connection.execute(
          'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
          [studentId, date, status]
        );
      }

      await connection.commit();
      res.json({ message: 'Bulk attendance marked successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Bulk mark attendance error:', error);
    res.status(500).json({ error: 'Server error marking bulk attendance' });
  }
};

module.exports = {
  getAttendance,
  getAttendanceStats,
  markAttendance,
  bulkMarkAttendance
};
