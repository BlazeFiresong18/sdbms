/**
 * Student Controller
 * Handles CRUD operations for students
 * Updated for new schema: roll_no, email, phone (no course field)
 */

const db = require('../db');
const bcrypt = require('bcryptjs');

/**
 * Get all students with optional filters
 * GET /api/students?name=...&roll_no=...&department=...
 */
const getAllStudents = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { name, roll_no, department } = req.query;
    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];

    if (name) {
      query += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }
    if (roll_no) {
      query += ' AND roll_no LIKE ?';
      params.push(`%${roll_no}%`);
    }
    if (department) {
      query += ' AND department = ?';
      params.push(department);
    }

    query += ' ORDER BY id DESC';

    const [students] = await pool.execute(query, params);
    res.json(students);
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ error: 'Server error fetching students' });
  }
};

/**
 * Get single student by ID
 * GET /api/students/:id
 */
const getStudentById = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;
    const [students] = await pool.execute(
      'SELECT * FROM students WHERE id = ?',
      [id]
    );

    if (students.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(students[0]);
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ error: 'Server error fetching student' });
  }
};

/**
 * Create new student
 * POST /api/students
 */
const createStudent = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { name, roll_no, department, year, email, phone } = req.body;

    // Validate required fields
    if (!name || !roll_no || !department || !year) {
      return res.status(400).json({ error: 'Name, roll number, department, and year are required' });
    }

    // Check if roll number already exists
    const [existing] = await pool.execute(
      'SELECT id FROM students WHERE roll_no = ?',
      [roll_no]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Roll number already exists' });
    }

    // Insert student
    const [result] = await pool.execute(
      'INSERT INTO students (name, roll_no, department, year, email, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [name, roll_no, department, year, email || null, phone || null]
    );

    const studentId = result.insertId;

    // Return created student
    const [students] = await pool.execute(
      'SELECT * FROM students WHERE id = ?',
      [studentId]
    );

    res.status(201).json({
      message: 'Student created successfully',
      student: students[0]
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ error: 'Server error creating student' });
  }
};

/**
 * Update student
 * PUT /api/students/:id
 */
const updateStudent = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;
    const { name, roll_no, department, year, email, phone } = req.body;

    // Check if student exists
    const [existing] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if roll number is being changed and if it's already taken
    if (roll_no) {
      const [rollCheck] = await pool.execute(
        'SELECT id FROM students WHERE roll_no = ? AND id != ?',
        [roll_no, id]
      );
      if (rollCheck.length > 0) {
        return res.status(400).json({ error: 'Roll number already exists' });
      }
    }

    // Update student
    await pool.execute(
      'UPDATE students SET name = ?, roll_no = ?, department = ?, year = ?, email = ?, phone = ? WHERE id = ?',
      [name, roll_no, department, year, email || null, phone || null, id]
    );

    // Return updated student
    const [students] = await pool.execute(
      'SELECT * FROM students WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Student updated successfully',
      student: students[0]
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Server error updating student' });
  }
};

/**
 * Delete student
 * DELETE /api/students/:id
 */
const deleteStudent = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;

    // Check if student exists
    const [existing] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Delete student (cascade will handle related records)
    await pool.execute('DELETE FROM students WHERE id = ?', [id]);

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Server error deleting student' });
  }
};

/**
 * Get statistics for dashboard
 * GET /api/students/stats
 */
const getStats = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    // Total students
    const [totalStudents] = await pool.execute('SELECT COUNT(*) as count FROM students');
    
    // Total departments
    const [departments] = await pool.execute('SELECT COUNT(DISTINCT department) as count FROM students');
    
    // Average attendance percentage
    const [attendanceStats] = await pool.execute(`
      SELECT 
        COUNT(DISTINCT a.student_id) as students_with_attendance,
        COUNT(*) as total_records,
        SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_count
      FROM attendance a
    `);
    
    let avgAttendance = 0;
    if (attendanceStats[0].total_records > 0) {
      avgAttendance = (attendanceStats[0].present_count / attendanceStats[0].total_records) * 100;
    }
    
    // Total fees collected
    const [feesStats] = await pool.execute('SELECT SUM(amount_paid) as total_collected FROM fees');
    
    // Subject-wise average marks
    const [subjectMarks] = await pool.execute(`
      SELECT 
        subject,
        AVG((marks_obtained / total_marks) * 100) as avg_percentage
      FROM marks
      GROUP BY subject
    `);
    
    res.json({
      totalStudents: totalStudents[0].count,
      totalDepartments: departments[0].count,
      averageAttendance: parseFloat(avgAttendance.toFixed(2)),
      totalFeesCollected: feesStats[0].total_collected || 0,
      subjectAverages: subjectMarks
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Server error fetching statistics' });
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStats
};
