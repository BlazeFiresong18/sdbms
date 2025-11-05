import React, { useState, useEffect } from 'react';
import { feesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MyFees.css';

const MyFees = () => {
  const { user } = useAuth();
  const [fees, setFees] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.studentId) {
      fetchFees();
    }
  }, [user]);

  const fetchFees = async () => {
    try {
      const data = await feesAPI.getByStudent(user.studentId);
      setFees(data);
    } catch (err) {
      setError('Failed to load fee information');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!fees) return <div className="no-data">No fee information found</div>;

  const balance = parseFloat(fees.amount_due) - parseFloat(fees.amount_paid);

  return (
    <div className="my-fees-page">
      <h1>My Fees</h1>
      <div className="fees-card">
        <div className="fees-detail">
          <label>Amount Due:</label>
          <span className="amount-due">₹{fees.amount_due}</span>
        </div>
        <div className="fees-detail">
          <label>Amount Paid:</label>
          <span className="amount-paid">₹{fees.amount_paid}</span>
        </div>
        <div className="fees-detail">
          <label>Balance:</label>
          <span className={balance > 0 ? 'balance-pending' : 'balance-paid'}>
            ₹{balance.toFixed(2)}
          </span>
        </div>
        <div className="fees-detail">
          <label>Due Date:</label>
          <span>
            {fees.due_date ? new Date(fees.due_date).toLocaleDateString() : 'Not set'}
          </span>
        </div>
        <div className="fees-detail">
          <label>Status:</label>
          <span className={`status-badge ${fees.status.toLowerCase()}`}>
            {fees.status}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MyFees;
