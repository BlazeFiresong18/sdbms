import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import Marks from './pages/Marks';
import Fees from './pages/Fees';
import MyAttendance from './pages/MyAttendance';
import MyMarks from './pages/MyMarks';
import MyFees from './pages/MyFees';
import Profile from './pages/Profile';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Component (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  const { isAdmin } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Navbar />
          <Dashboard />
        </ProtectedRoute>
      } />
      {isAdmin() && (
        <>
          <Route path="/students" element={
            <ProtectedRoute>
              <Navbar />
              <Students />
            </ProtectedRoute>
          } />
          <Route path="/attendance" element={
            <ProtectedRoute>
              <Navbar />
              <Attendance />
            </ProtectedRoute>
          } />
          <Route path="/marks" element={
            <ProtectedRoute>
              <Navbar />
              <Marks />
            </ProtectedRoute>
          } />
          <Route path="/fees" element={
            <ProtectedRoute>
              <Navbar />
              <Fees />
            </ProtectedRoute>
          } />
        </>
      )}
      {!isAdmin() && (
        <>
          <Route path="/profile" element={
            <ProtectedRoute>
              <Navbar />
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/my-attendance" element={
            <ProtectedRoute>
              <Navbar />
              <MyAttendance />
            </ProtectedRoute>
          } />
          <Route path="/my-marks" element={
            <ProtectedRoute>
              <Navbar />
              <MyMarks />
            </ProtectedRoute>
          } />
          <Route path="/my-fees" element={
            <ProtectedRoute>
              <Navbar />
              <MyFees />
            </ProtectedRoute>
          } />
        </>
      )}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <AppRoutes />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;

