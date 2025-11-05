import React, { useState, useEffect } from 'react';
import { feesAPI, studentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Fees.css';

const Fees = () => {
  const { isAdmin } = useAuth();
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [filterStudent, setFilterStudent] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    amountDue: '',
    amountPaid: '',
    dueDate: ''
  });

  useEffect(() => {
    fetchFees();
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await studentAPI.getAll();
      setStudents(data);
    } catch (err) {
      console.error('Failed to load students');
    }
  };

  const fetchFees = async () => {
    try {
      const filters = {};
      if (filterStudent) filters.studentId = filterStudent;
      
      const data = await feesAPI.getAll(filters);
      setFees(data);
    } catch (err) {
      setError('Failed to load fees');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingFee) {
        await feesAPI.updatePayment(editingFee.id, {
          amountPaid: parseFloat(formData.amountPaid) || 0,
          dueDate: formData.dueDate || null,
          status: parseFloat(formData.amountPaid) >= parseFloat(formData.amountDue) ? 'Paid' : 'Pending'
        });
        setSuccess('Fee payment updated successfully');
      } else {
        await feesAPI.createOrUpdate({
          studentId: formData.studentId,
          amountDue: parseFloat(formData.amountDue) || 0,
          amountPaid: parseFloat(formData.amountPaid) || 0,
          dueDate: formData.dueDate || null
        });
        setSuccess('Fee record created successfully');
      }
      
      resetForm();
      fetchFees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Operation failed');
    }
  };

  const handleEdit = (fee) => {
    setEditingFee(fee);
    setFormData({
      studentId: fee.student_id,
      amountDue: fee.amount_due,
      amountPaid: fee.amount_paid,
      dueDate: fee.due_date ? fee.due_date.split('T')[0] : ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this fee record?')) {
      return;
    }

    try {
      await feesAPI.delete(id);
      setSuccess('Fee record deleted successfully');
      fetchFees();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete fee record');
    }
  };

  const resetForm = () => {
    setFormData({
      studentId: '',
      amountDue: '',
      amountPaid: '',
      dueDate: ''
    });
    setEditingFee(null);
    setShowForm(false);
  };

  useEffect(() => {
    fetchFees();
  }, [filterStudent]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="fees-page">
      <div className="page-header">
        <h1>Fees</h1>
        {isAdmin() && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            Add Fee Record
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="filters">
        <select
          value={filterStudent}
          onChange={(e) => setFilterStudent(e.target.value)}
          className="filter-select"
        >
          <option value="">All Students</option>
          {students.map(student => (
            <option key={student.id} value={student.id}>{student.name}</option>
          ))}
        </select>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingFee ? 'Update Fee Payment' : 'Add Fee Record'}</h2>
            <form onSubmit={handleSubmit}>
              {!editingFee && (
                <div className="form-group">
                  <label>Student *</label>
                  <select
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.name} ({student.roll_no})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {!editingFee && (
                <div className="form-group">
                  <label>Amount Due (₹) *</label>
                  <input
                    type="number"
                    name="amountDue"
                    value={formData.amountDue}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
              )}
              <div className="form-group">
                <label>Amount Paid (₹)</label>
                <input
                  type="number"
                  name="amountPaid"
                  value={formData.amountPaid}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingFee ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="fees-table">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll Number</th>
              <th>Amount Due</th>
              <th>Amount Paid</th>
              <th>Balance</th>
              <th>Due Date</th>
              <th>Status</th>
              {isAdmin() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {fees.length === 0 ? (
              <tr>
                <td colSpan={isAdmin() ? 8 : 7} className="no-data">
                  No fee records found
                </td>
              </tr>
            ) : (
              fees.map(fee => {
                const balance = parseFloat(fee.amount_due) - parseFloat(fee.amount_paid);
                return (
                  <tr key={fee.id}>
                    <td>{fee.student_name}</td>
                    <td>{fee.roll_no}</td>
                    <td>₹{fee.amount_due}</td>
                    <td>₹{fee.amount_paid}</td>
                    <td className={balance > 0 ? 'balance-pending' : 'balance-paid'}>
                      ₹{balance.toFixed(2)}
                    </td>
                    <td>{fee.due_date ? new Date(fee.due_date).toLocaleDateString() : '-'}</td>
                    <td>
                      <span className={`status-badge ${fee.status.toLowerCase()}`}>
                        {fee.status}
                      </span>
                    </td>
                    {isAdmin() && (
                      <td>
                        <button onClick={() => handleEdit(fee)} className="btn-edit">Edit</button>
                        <button onClick={() => handleDelete(fee.id)} className="btn-delete">Delete</button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Fees;
