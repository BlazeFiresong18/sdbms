# Student Database Management System (SDBMS)

A complete full-stack application for managing student records, attendance, marks, and fees with role-based access control.

## Features

- **Student Management**: Add, edit, delete, and search students
- **Attendance Tracking**: Mark and view attendance by subject
- **Marks Management**: Record and manage student marks (mid-term and final)
- **Fee Management**: Track fee payments and balances
- **Role-Based Access**:
  - **Admin**: Full access to all features
  - **Teacher**: Can mark attendance and enter marks
  - **Student**: Can view own attendance, marks, and fees

## Tech Stack

- **Frontend**: React.js with React Router
- **Backend**: Node.js + Express.js
- **Database**: MySQL
- **Authentication**: JWT tokens

## Project Structure

```
project/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── marksRoutes.js
│   │   └── feesRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── attendanceController.js
│   │   ├── marksController.js
│   │   └── feesController.js
│   ├── middleware/
│   │   └── auth.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Dashboard.js
    │   │   ├── Students.js
    │   │   ├── Attendance.js
    │   │   ├── Marks.js
    │   │   ├── Fees.js
    │   │   ├── MyAttendance.js
    │   │   ├── MyMarks.js
    │   │   └── MyFees.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=goddb
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=5000
   ```

4. Create the MySQL database (if it doesn't exist):
   ```sql
   CREATE DATABASE goddb;
   ```
   
   Note: The database name defaults to `goddb`. If your database has a different name, update the `DB_NAME` in your `.env` file.

5. Start the backend server:
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

   The server will automatically create all required tables on first run.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```

   The app will open at `http://localhost:3000`

## Default Login Credentials

- **Username**: `admin`
- **Password**: `admin123`
- **Role**: Admin

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Students
- `GET /api/students` - Get all students (with filters)
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create student (Admin only)
- `PUT /api/students/:id` - Update student (Admin only)
- `DELETE /api/students/:id` - Delete student (Admin only)
- `GET /api/students/stats` - Get dashboard statistics (Admin only)

### Attendance
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/stats/:studentId` - Get attendance statistics
- `POST /api/attendance` - Mark attendance (Teacher/Admin only)
- `POST /api/attendance/bulk` - Bulk mark attendance (Teacher/Admin only)

### Marks
- `GET /api/marks` - Get marks records
- `GET /api/marks/student/:studentId` - Get student marks
- `POST /api/marks` - Add marks (Teacher/Admin only)
- `PUT /api/marks/:id` - Update marks (Teacher/Admin only)
- `DELETE /api/marks/:id` - Delete marks (Teacher/Admin only)

### Fees
- `GET /api/fees` - Get fee records
- `GET /api/fees/student/:studentId` - Get student fees
- `POST /api/fees` - Create/update fee record (Admin only)
- `PUT /api/fees/:id` - Update fee payment (Admin only)
- `DELETE /api/fees/:id` - Delete fee record (Admin only)

## Database Schema

The system automatically creates the following tables:

- **users**: User authentication and roles
- **students**: Student information
- **attendance**: Attendance records per subject
- **marks**: Marks for each subject (mid-term, final, total)
- **fees**: Fee records (amount due, paid, payment date)

## Features Implemented

✅ Complete CRUD operations for students  
✅ Role-based authentication (Admin, Teacher, Student)  
✅ Attendance tracking per subject  
✅ Marks management (mid-term and final)  
✅ Fee management with payment tracking  
✅ Search and filter functionality  
✅ Dashboard with statistics  
✅ Responsive UI with modern design  
✅ Form validation and error handling  
✅ JWT token-based authentication  

## Testing

You can test the API endpoints using Postman or any HTTP client:

1. Login to get a token:
   ```bash
   POST http://localhost:5000/api/auth/login
   Body: { "username": "admin", "password": "admin123" }
   ```

2. Use the token in subsequent requests:
   ```
   Authorization: Bearer <your_token>
   ```

## Notes

- The database tables are created automatically when the server starts
- A default admin user is created on first run
- Student user accounts can be created when adding new students
- All routes except `/api/auth/login` require authentication
- Role-based access control is enforced on both frontend and backend

## License

This project is open source and available for educational purposes.

