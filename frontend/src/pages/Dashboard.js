import React, { useState, useEffect } from 'react';
import { studentAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await studentAPI.getStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Students</h3>
          <p className="stat-value">{stats?.totalStudents || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Departments</h3>
          <p className="stat-value">{stats?.totalDepartments || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Average Attendance</h3>
          <p className="stat-value">{stats?.averageAttendance?.toFixed(2) || 0}%</p>
        </div>
        <div className="stat-card">
          <h3>Total Fees Collected</h3>
          <p className="stat-value">₹{stats?.totalFeesCollected || 0}</p>
        </div>
      </div>
      {stats?.subjectAverages && stats.subjectAverages.length > 0 && (
        <div className="subject-averages">
          <h2>Subject-wise Average Marks</h2>
          <div className="subject-grid">
            {stats.subjectAverages.map((subject, index) => (
              <div key={index} className="subject-card">
                <h4>{subject.subject}</h4>
                <p className="subject-average">{parseFloat(subject.avg_percentage).toFixed(2)}%</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

