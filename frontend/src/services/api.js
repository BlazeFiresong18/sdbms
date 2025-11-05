// API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * API utility functions for making HTTP requests
 */

// Get auth token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Get auth headers
const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

/**
 * Make API request
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, config);
    
    // Check if response is ok before parsing JSON
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    // Enhanced error handling
    if (error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Make sure the backend server is running on http://localhost:5000');
    }
    throw error;
  }
};

// Auth API
export const authAPI = {
  login: async (username, password) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },
  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  }
};

// Student API
export const studentAPI = {
  getAll: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return apiRequest(`/students${queryParams ? `?${queryParams}` : ''}`);
  },
  getById: async (id) => {
    return apiRequest(`/students/${id}`);
  },
  create: async (studentData) => {
    return apiRequest('/students', {
      method: 'POST',
      body: JSON.stringify(studentData)
    });
  },
  update: async (id, studentData) => {
    return apiRequest(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(studentData)
    });
  },
  delete: async (id) => {
    return apiRequest(`/students/${id}`, {
      method: 'DELETE'
    });
  },
  getStats: async () => {
    return apiRequest('/students/stats');
  }
};

// Attendance API
export const attendanceAPI = {
  getAll: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return apiRequest(`/attendance${queryParams ? `?${queryParams}` : ''}`);
  },
  getStats: async (studentId) => {
    return apiRequest(`/attendance/stats/${studentId}`);
  },
  mark: async (attendanceData) => {
    return apiRequest('/attendance', {
      method: 'POST',
      body: JSON.stringify(attendanceData)
    });
  },
  bulkMark: async (attendanceData) => {
    return apiRequest('/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify(attendanceData)
    });
  }
};

// Marks API
export const marksAPI = {
  getAll: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return apiRequest(`/marks${queryParams ? `?${queryParams}` : ''}`);
  },
  getByStudent: async (studentId) => {
    return apiRequest(`/marks/student/${studentId}`);
  },
  add: async (marksData) => {
    return apiRequest('/marks', {
      method: 'POST',
      body: JSON.stringify(marksData)
    });
  },
  update: async (id, marksData) => {
    return apiRequest(`/marks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(marksData)
    });
  },
  delete: async (id) => {
    return apiRequest(`/marks/${id}`, {
      method: 'DELETE'
    });
  }
};

// Fees API
export const feesAPI = {
  getAll: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return apiRequest(`/fees${queryParams ? `?${queryParams}` : ''}`);
  },
  getByStudent: async (studentId) => {
    return apiRequest(`/fees/student/${studentId}`);
  },
  createOrUpdate: async (feesData) => {
    return apiRequest('/fees', {
      method: 'POST',
      body: JSON.stringify(feesData)
    });
  },
  updatePayment: async (id, paymentData) => {
    return apiRequest(`/fees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(paymentData)
    });
  },
  delete: async (id) => {
    return apiRequest(`/fees/${id}`, {
      method: 'DELETE'
    });
  }
};

