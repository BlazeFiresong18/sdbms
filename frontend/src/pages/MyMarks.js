import React, { useState, useEffect } from 'react';
import { marksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MyMarks.css';

const MyMarks = () => {
  const { user } = useAuth();
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.studentId) {
      fetchMarks();
    }
  }, [user]);

  const fetchMarks = async () => {
    try {
      const data = await marksAPI.getByStudent(user.studentId);
      setMarks(data);
    } catch (err) {
      setError('Failed to load marks');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="my-marks-page">
      <h1>My Marks</h1>
      {marks.length === 0 ? (
        <div className="no-data">No marks records found</div>
      ) : (
        <div className="marks-table">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Marks Obtained</th>
                <th>Total Marks</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {marks.map(mark => {
                const percentage = ((mark.marks_obtained / mark.total_marks) * 100).toFixed(2);
                return (
                  <tr key={mark.id}>
                    <td>{mark.subject}</td>
                    <td>{mark.marks_obtained}</td>
                    <td>{mark.total_marks}</td>
                    <td><strong>{percentage}%</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyMarks;
