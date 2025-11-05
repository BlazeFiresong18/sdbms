import React, { useState, useEffect } from 'react';
import { studentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.studentId) {
      fetchStudent();
    }
  }, [user]);

  const fetchStudent = async () => {
    try {
      const data = await studentAPI.getById(user.studentId);
      setStudent(data);
    } catch (err) {
      setError('Failed to load student information');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!student) return <div className="no-data">No student information found</div>;

  return (
    <div className="profile-page">
      <h1>My Profile</h1>
      <div className="profile-card">
        <div className="profile-detail">
          <label>Name:</label>
          <span>{student.name}</span>
        </div>
        <div className="profile-detail">
          <label>Roll Number:</label>
          <span>{student.roll_no}</span>
        </div>
        <div className="profile-detail">
          <label>Department:</label>
          <span>{student.department}</span>
        </div>
        <div className="profile-detail">
          <label>Year:</label>
          <span>{student.year}</span>
        </div>
        <div className="profile-detail">
          <label>Email:</label>
          <span>{student.email || 'Not provided'}</span>
        </div>
        <div className="profile-detail">
          <label>Phone:</label>
          <span>{student.phone || 'Not provided'}</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;

