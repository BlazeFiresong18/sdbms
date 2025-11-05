/**
 * Fees Controller
 * Handles fee management operations
 * Updated for new schema: due_date, status (Paid/Pending)
 */

const db = require('../db');

/**
 * Get fees records
 * GET /api/fees?studentId=...
 */
const getFees = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId } = req.query;
    let query = `
      SELECT f.*, s.name as student_name, s.roll_no 
      FROM fees f
      JOIN students s ON f.student_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (studentId) {
      query += ' AND f.student_id = ?';
      params.push(studentId);
    }

    query += ' ORDER BY s.name';

    const [fees] = await pool.execute(query, params);
    res.json(fees);
  } catch (error) {
    console.error('Get fees error:', error);
    res.status(500).json({ error: 'Server error fetching fees' });
  }
};

/**
 * Get fees for a specific student
 * GET /api/fees/student/:studentId
 */
const getStudentFees = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId } = req.params;
    
    const [fees] = await pool.execute(
      'SELECT * FROM fees WHERE student_id = ?',
      [studentId]
    );

    if (fees.length === 0) {
      // Initialize fees record if doesn't exist
      await pool.execute(
        'INSERT INTO fees (student_id, amount_due, amount_paid, status) VALUES (?, 0, 0, ?)',
        [studentId, 'Pending']
      );
      const [newFees] = await pool.execute(
        'SELECT * FROM fees WHERE student_id = ?',
        [studentId]
      );
      return res.json(newFees[0]);
    }

    res.json(fees[0]);
  } catch (error) {
    console.error('Get student fees error:', error);
    res.status(500).json({ error: 'Server error fetching student fees' });
  }
};

/**
 * Create or update fees record
 * POST /api/fees
 */
const createOrUpdateFees = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { studentId, amountDue, amountPaid, dueDate, status } = req.body;

    // Validate input
    if (!studentId || amountDue === undefined) {
      return res.status(400).json({ error: 'Student ID and amount due are required' });
    }

    // Check if student exists
    const [students] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Determine status if not provided
    let feeStatus = status;
    if (!feeStatus) {
      feeStatus = amountPaid >= amountDue ? 'Paid' : 'Pending';
    }

    // Insert or update fees
    await pool.execute(
      `INSERT INTO fees (student_id, amount_due, amount_paid, due_date, status) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         amount_due = ?, 
         amount_paid = ?, 
         due_date = ?,
         status = ?`,
      [
        studentId, 
        amountDue || 0, 
        amountPaid || 0, 
        dueDate || null,
        feeStatus,
        amountDue || 0, 
        amountPaid || 0, 
        dueDate || null,
        feeStatus
      ]
    );

    // Return updated fees
    const [fees] = await pool.execute(
      'SELECT * FROM fees WHERE student_id = ?',
      [studentId]
    );

    res.json({
      message: 'Fees record created/updated successfully',
      fees: fees[0]
    });
  } catch (error) {
    console.error('Create/update fees error:', error);
    res.status(500).json({ error: 'Server error creating/updating fees' });
  }
};

/**
 * Update fees payment
 * PUT /api/fees/:id
 */
const updateFeesPayment = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;
    const { amountPaid, dueDate, status } = req.body;

    // Check if fees record exists
    const [existing] = await pool.execute(
      'SELECT * FROM fees WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Fees record not found' });
    }

    const currentPaid = existing[0].amount_paid || 0;
    const amountDue = existing[0].amount_due || 0;
    const newPaid = amountPaid !== undefined ? amountPaid : currentPaid;
    
    // Determine status
    let feeStatus = status;
    if (!feeStatus) {
      feeStatus = newPaid >= amountDue ? 'Paid' : 'Pending';
    }

    // Update fees
    await pool.execute(
      'UPDATE fees SET amount_paid = ?, due_date = ?, status = ? WHERE id = ?',
      [newPaid, dueDate || null, feeStatus, id]
    );

    // Return updated fees
    const [fees] = await pool.execute(
      'SELECT * FROM fees WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Fee payment updated successfully',
      fees: fees[0]
    });
  } catch (error) {
    console.error('Update fees payment error:', error);
    res.status(500).json({ error: 'Server error updating fee payment' });
  }
};

/**
 * Delete fees record
 * DELETE /api/fees/:id
 */
const deleteFees = async (req, res) => {
  try {
    const pool = await db.getPoolAsync();
    const { id } = req.params;

    // Check if fees record exists
    const [existing] = await pool.execute(
      'SELECT id FROM fees WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Fees record not found' });
    }

    await pool.execute('DELETE FROM fees WHERE id = ?', [id]);

    res.json({ message: 'Fees record deleted successfully' });
  } catch (error) {
    console.error('Delete fees error:', error);
    res.status(500).json({ error: 'Server error deleting fees record' });
  }
};

module.exports = {
  getFees,
  getStudentFees,
  createOrUpdateFees,
  updateFeesPayment,
  deleteFees
};
