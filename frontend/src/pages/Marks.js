import React, { useState, useEffect } from 'react';
import { marksAPI, studentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Marks.css';

const Marks = () => {
  const { isAdmin } = useAuth();
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingMark, setEditingMark] = useState(null);
  const [filterStudent, setFilterStudent] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    subject: '',
    marks_obtained: '',
    total_marks: '100'
  });

  useEffect(() => {
    fetchMarks();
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

  const fetchMarks = async () => {
    try {
      const filters = {};
      if (filterStudent) filters.studentId = filterStudent;
      
      const data = await marksAPI.getAll(filters);
      setMarks(data);
    } catch (err) {
      setError('Failed to load marks');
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
      if (editingMark) {
        await marksAPI.update(editingMark.id, {
          marks_obtained: parseFloat(formData.marks_obtained) || 0,
          total_marks: parseFloat(formData.total_marks) || 100
        });
        setSuccess('Marks updated successfully');
      } else {
        await marksAPI.add({
          studentId: formData.studentId,
          subject: formData.subject,
          marks_obtained: parseFloat(formData.marks_obtained) || 0,
          total_marks: parseFloat(formData.total_marks) || 100
        });
        setSuccess('Marks added successfully');
      }
      
      resetForm();
      fetchMarks();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Operation failed');
    }
  };

  const handleEdit = (mark) => {
    setEditingMark(mark);
    setFormData({
      studentId: mark.student_id,
      subject: mark.subject,
      marks_obtained: mark.marks_obtained,
      total_marks: mark.total_marks
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this marks record?')) {
      return;
    }

    try {
      await marksAPI.delete(id);
      setSuccess('Marks deleted successfully');
      fetchMarks();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete marks');
    }
  };

  const resetForm = () => {
    setFormData({
      studentId: '',
      subject: '',
      marks_obtained: '',
      total_marks: '100'
    });
    setEditingMark(null);
    setShowForm(false);
  };

  useEffect(() => {
    fetchMarks();
  }, [filterStudent]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="marks-page">
      <div className="page-header">
        <h1>Marks</h1>
        {isAdmin() && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            Add Marks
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
            <h2>{editingMark ? 'Edit Marks' : 'Add Marks'}</h2>
            <form onSubmit={handleSubmit}>
              {!editingMark && (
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
              {!editingMark && (
                <div className="form-group">
                  <label>Subject *</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter subject name"
                  />
                </div>
              )}
              <div className="form-group">
                <label>Marks Obtained *</label>
                <input
                  type="number"
                  name="marks_obtained"
                  value={formData.marks_obtained}
                  onChange={handleInputChange}
                  required
                  min="0"
                  placeholder="0"
                />
              </div>
              <div className="form-group">
                <label>Total Marks *</label>
                <input
                  type="number"
                  name="total_marks"
                  value={formData.total_marks}
                  onChange={handleInputChange}
                  required
                  min="1"
                  placeholder="100"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingMark ? 'Update' : 'Add'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="marks-table">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll Number</th>
              <th>Subject</th>
              <th>Marks Obtained</th>
              <th>Total Marks</th>
              <th>Percentage</th>
              {isAdmin() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {marks.length === 0 ? (
              <tr>
                <td colSpan={isAdmin() ? 7 : 6} className="no-data">
                  No marks records found
                </td>
              </tr>
            ) : (
              marks.map(mark => {
                const percentage = ((mark.marks_obtained / mark.total_marks) * 100).toFixed(2);
                return (
                  <tr key={mark.id}>
                    <td>{mark.student_name}</td>
                    <td>{mark.roll_no}</td>
                    <td>{mark.subject}</td>
                    <td>{mark.marks_obtained}</td>
                    <td>{mark.total_marks}</td>
                    <td><strong>{percentage}%</strong></td>
                    {isAdmin() && (
                      <td>
                        <button onClick={() => handleEdit(mark)} className="btn-edit">Edit</button>
                        <button onClick={() => handleDelete(mark.id)} className="btn-delete">Delete</button>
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

export default Marks;
