import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleDisplay = () => {
    if (isAdmin()) return 'Admin';
    return 'Student';
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h2>SDBMS</h2>
      </div>
      <div className="navbar-menu">
        <button onClick={() => navigate('/dashboard')} className="nav-link">
          Dashboard
        </button>
        {isAdmin() && (
          <>
            <button onClick={() => navigate('/students')} className="nav-link">
              Students
            </button>
            <button onClick={() => navigate('/attendance')} className="nav-link">
              Attendance
            </button>
            <button onClick={() => navigate('/marks')} className="nav-link">
              Marks
            </button>
            <button onClick={() => navigate('/fees')} className="nav-link">
              Fees
            </button>
          </>
        )}
        {!isAdmin() && (
          <>
            <button onClick={() => navigate('/profile')} className="nav-link">
              Profile
            </button>
            <button onClick={() => navigate('/my-attendance')} className="nav-link">
              My Attendance
            </button>
            <button onClick={() => navigate('/my-marks')} className="nav-link">
              My Marks
            </button>
            <button onClick={() => navigate('/my-fees')} className="nav-link">
              My Fees
            </button>
          </>
        )}
      </div>
      <div className="navbar-user">
        <span className="user-info">{user?.username} ({getRoleDisplay()})</span>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

