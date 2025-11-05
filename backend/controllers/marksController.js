/**
 * Marks Controller
 * Handles marks/grades operations
 * Updated for new schema: marks_obtained, total_marks (no mid_term/final)
 */

const db = require('../db');

/**
 * Get marks records
 * GET /api/marks?studentId=...&subject=...
 */
const getMarks = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId, subject } = req.query;
    let query = `
      SELECT m.*, s.name as student_name, s.roll_no 
      FROM marks m
      JOIN students s ON m.student_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (studentId) {
      query += ' AND m.student_id = ?';
      params.push(studentId);
    }
    if (subject) {
      query += ' AND m.subject = ?';
      params.push(subject);
    }

    query += ' ORDER BY m.subject';

    const [marks] = await pool.execute(query, params);
    res.json(marks);
  } catch (error) {
    console.error('Get marks error:', error);
    res.status(500).json({ error: 'Server error fetching marks' });
  }
};

/**
 * Get marks for a specific student
 * GET /api/marks/student/:studentId
 */
const getStudentMarks = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId } = req.params;
    
    const [marks] = await pool.execute(
      'SELECT * FROM marks WHERE student_id = ? ORDER BY subject',
      [studentId]
    );

    res.json(marks);
  } catch (error) {
    console.error('Get student marks error:', error);
    res.status(500).json({ error: 'Server error fetching student marks' });
  }
};

/**
 * Add or update marks
 * POST /api/marks
 */
const addMarks = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId, subject, marks_obtained, total_marks } = req.body;

    // Validate input
    if (!studentId || !subject || marks_obtained === undefined || !total_marks) {
      return res.status(400).json({ error: 'Student ID, subject, marks obtained, and total marks are required' });
    }

    // Validate marks range
    if (marks_obtained < 0 || marks_obtained > total_marks) {
      return res.status(400).json({ error: 'Invalid marks' });
    }

    // Check if student exists
    const [students] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Insert marks (allow multiple entries per student-subject)
    await pool.execute(
      'INSERT INTO marks (student_id, subject, marks_obtained, total_marks) VALUES (?, ?, ?, ?)',
      [studentId, subject, marks_obtained, total_marks]
    );

    // Return created marks
    const [marks] = await pool.execute(
      'SELECT * FROM marks WHERE student_id = ? AND subject = ? ORDER BY id DESC LIMIT 1',
      [studentId, subject]
    );

    res.json({
      message: 'Marks added successfully',
      marks: marks[0]
    });
  } catch (error) {
    console.error('Add marks error:', error);
    res.status(500).json({ error: 'Server error adding marks' });
  }
};

/**
 * Update marks
 * PUT /api/marks/:id
 */
const updateMarks = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;
    const { marks_obtained, total_marks } = req.body;

    // Check if marks record exists
    const [existing] = await pool.execute(
      'SELECT id FROM marks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Marks record not found' });
    }

    // Validate marks range
    if (marks_obtained !== undefined && total_marks !== undefined) {
      if (marks_obtained < 0 || marks_obtained > total_marks) {
        return res.status(400).json({ error: 'Invalid marks' });
      }
    }

    // Update marks
    const updateFields = [];
    const params = [];
    
    if (marks_obtained !== undefined) {
      updateFields.push('marks_obtained = ?');
      params.push(marks_obtained);
    }
    if (total_marks !== undefined) {
      updateFields.push('total_marks = ?');
      params.push(total_marks);
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    params.push(id);
    await pool.execute(
      `UPDATE marks SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    // Return updated marks
    const [marks] = await pool.execute(
      'SELECT * FROM marks WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Marks updated successfully',
      marks: marks[0]
    });
  } catch (error) {
    console.error('Update marks error:', error);
    res.status(500).json({ error: 'Server error updating marks' });
  }
};

/**
 * Delete marks
 * DELETE /api/marks/:id
 */
const deleteMarks = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;

    // Check if marks record exists
    const [existing] = await pool.execute(
      'SELECT id FROM marks WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Marks record not found' });
    }

    await pool.execute('DELETE FROM marks WHERE id = ?', [id]);

    res.json({ message: 'Marks deleted successfully' });
  } catch (error) {
    console.error('Delete marks error:', error);
    res.status(500).json({ error: 'Server error deleting marks' });
  }
};

module.exports = {
  getMarks,
  getStudentMarks,
  addMarks,
  updateMarks,
  deleteMarks
};
