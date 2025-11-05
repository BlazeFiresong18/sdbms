# Quick Start Guide

## Backend Server Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Make sure .env file exists with:**
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=frostrain2476
   DB_NAME=goddb
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=5000
   ```

3. **Start the backend server:**
   ```bash
   node server.js
   ```

   You should see:
   - ✅ Database 'goddb' ready
   - ✅ Database pool initialized
   - ✅ Database connected successfully
   - ✅ Database tables initialized successfully
   - ✅ Dummy data inserted successfully
   - 🚀 Server running on http://localhost:5000

## Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Start the React app:**
   ```bash
   npm start
   ```

   The app will open at http://localhost:3000

## Login Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Students:**
- `john_doe` / `password1`
- `alice_smith` / `password2`
- `michael_lee` / `password3`
- `emma_jones` / `password4`

## Troubleshooting "Failed to Fetch"

If you see "Failed to fetch" error:

1. **Check if backend is running:**
   - Open http://localhost:5000/api/health in your browser
   - Should return: `{"status":"OK","message":"Server is running"}`

2. **Verify backend is on port 5000:**
   - Check terminal/console for: `🚀 Server running on http://localhost:5000`

3. **Check CORS:**
   - Backend has CORS enabled, should work

4. **Restart both servers:**
   - Stop backend (Ctrl+C)
   - Stop frontend (Ctrl+C)
   - Start backend first: `cd backend && node server.js`
   - Then start frontend: `cd frontend && npm start`

