import React, { useState, useEffect } from 'react';
import { attendanceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MyAttendance.css';

const MyAttendance = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.studentId) {
      fetchAttendanceStats();
      fetchAttendance();
    }
  }, [user]);

  const fetchAttendanceStats = async () => {
    try {
      const data = await attendanceAPI.getStats(user.studentId);
      setStats(data);
    } catch (err) {
      setError('Failed to load attendance statistics');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      const data = await attendanceAPI.getAll({ studentId: user.studentId });
      setAttendance(data);
    } catch (err) {
      console.error('Failed to load attendance');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="my-attendance-page">
      <h1>My Attendance</h1>
      {stats && (
        <div className="stats-card">
          <h3>Overall Statistics</h3>
          <div className="stat-details">
            <p><strong>Total Classes:</strong> {stats.total_classes}</p>
            <p><strong>Present:</strong> {stats.present_count}</p>
            <p><strong>Absent:</strong> {stats.absent_count}</p>
            <p className="percentage">
              <strong>Attendance Percentage:</strong> {stats.percentage}%
            </p>
          </div>
        </div>
      )}
      {attendance.length === 0 ? (
        <div className="no-data">No attendance records found</div>
      ) : (
        <div className="attendance-table">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map(record => (
                <tr key={record.id}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${record.status.toLowerCase()}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyAttendance;
