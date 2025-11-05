/**
 * Database Connection Module
 * Handles MySQL database connection using mysql2
 * Auto-creates database if it doesn't exist
 * Auto-inserts dummy data on first run
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'goddb';

// Create connection without database first (to create database if needed)
let pool;

/**
 * Create database if it doesn't exist
 */
async function createDatabaseIfNotExists() {
  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD
    });

    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    await connection.end();
    console.log(`✅ Database '${DB_NAME}' ready`);
    return true;
  } catch (error) {
    console.error('❌ Failed to create database:', error.message);
    return false;
  }
}

/**
 * Initialize connection pool
 */
async function initializePool() {
  await createDatabaseIfNotExists();
  
  pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  
  // Test the connection
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log('✅ Database pool initialized');
  } catch (error) {
    console.error('❌ Failed to initialize database pool:', error.message);
    throw error;
  }
}

// Initialize pool immediately
let poolInitialized = false;
initializePool().then(() => {
  poolInitialized = true;
}).catch((error) => {
  console.error('❌ Database pool initialization failed:', error);
});

// Get pool with check - wait for initialization if needed
function getPool() {
  if (!pool) {
    // Return a promise that resolves when pool is ready
    // This allows lazy initialization
    return null;
  }
  return pool;
}

/**
 * Test database connection
 */
async function testConnection() {
  try {
    if (!pool) {
      await initializePool();
    }
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

/**
 * Initialize database tables with new schema
 * Creates all required tables if they don't exist
 */
async function initializeDatabase() {
  try {
    if (!pool) {
      await initializePool();
    }
    
    const connection = await pool.getConnection();
    
    // Create students table first (new schema) - needed before users table foreign key
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS students (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        roll_no VARCHAR(20) UNIQUE NOT NULL,
        department VARCHAR(50) NOT NULL,
        year INT NOT NULL,
        email VARCHAR(100),
        phone VARCHAR(15)
      )
    `);

    // Create users table (simplified - admin and student only)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        role ENUM('admin', 'student') NOT NULL,
        student_id INT NULL,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      )
    `);

    // Create attendance table (simplified - no subject)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        date DATE NOT NULL,
        status ENUM('Present', 'Absent') NOT NULL,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      )
    `);

    // Create marks table (new schema)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS marks (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        subject VARCHAR(50) NOT NULL,
        marks_obtained INT NOT NULL,
        total_marks INT NOT NULL,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      )
    `);

    // Create fees table (new schema)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS fees (
        id INT PRIMARY KEY AUTO_INCREMENT,
        student_id INT NOT NULL,
        amount_due DECIMAL(10,2) NOT NULL DEFAULT 0,
        amount_paid DECIMAL(10,2) NOT NULL DEFAULT 0,
        due_date DATE,
        status ENUM('Paid', 'Pending') NOT NULL,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        UNIQUE KEY unique_student_fees (student_id)
      )
    `);

    connection.release();
    console.log('✅ Database tables initialized successfully');
    
    // Insert dummy data if tables are empty
    await insertDummyData();
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
}

/**
 * Insert dummy data if tables are empty
 */
async function insertDummyData() {
  try {
    const connection = await pool.getConnection();
    
    // Check if data already exists
    const [studentCount] = await connection.execute('SELECT COUNT(*) as count FROM students');
    
    if (studentCount[0].count > 0) {
      console.log('ℹ️  Database already contains data, skipping dummy data insertion');
      connection.release();
      return;
    }
    
    console.log('📊 Inserting dummy data...');
    
    // Insert users
    const hashedPasswords = {
      'admin123': await bcrypt.hash('admin123', 10),
      'password1': await bcrypt.hash('password1', 10),
      'password2': await bcrypt.hash('password2', 10),
      'password3': await bcrypt.hash('password3', 10),
      'password4': await bcrypt.hash('password4', 10)
    };
    
    await connection.execute(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      ['admin', hashedPasswords['admin123'], 'admin']
    );
    
    // Insert students
    const students = [
      ['John Doe', 'R001', 'Computer Science', 3, 'john.doe@email.com', '1234567890'],
      ['Alice Smith', 'R002', 'Electrical Engineering', 2, 'alice.smith@email.com', '1234567891'],
      ['Michael Lee', 'R003', 'Mechanical Engineering', 4, 'michael.lee@email.com', '1234567892'],
      ['Emma Jones', 'R004', 'Computer Science', 2, 'emma.jones@email.com', '1234567893'],
      ['David Brown', 'R005', 'Electrical Engineering', 3, 'david.brown@email.com', '1234567894'],
      ['Sarah Wilson', 'R006', 'Civil Engineering', 1, 'sarah.wilson@email.com', '1234567895'],
      ['James Taylor', 'R007', 'Computer Science', 4, 'james.taylor@email.com', '1234567896'],
      ['Olivia Martinez', 'R008', 'Mechanical Engineering', 2, 'olivia.martinez@email.com', '1234567897'],
      ['William Anderson', 'R009', 'Electrical Engineering', 3, 'william.anderson@email.com', '1234567898'],
      ['Sophia Garcia', 'R010', 'Computer Science', 1, 'sophia.garcia@email.com', '1234567899'],
      ['Robert Thomas', 'R011', 'Civil Engineering', 2, 'robert.thomas@email.com', '1234567800'],
      ['Isabella Jackson', 'R012', 'Mechanical Engineering', 3, 'isabella.jackson@email.com', '1234567801'],
      ['Christopher White', 'R013', 'Computer Science', 4, 'christopher.white@email.com', '1234567802'],
      ['Ava Harris', 'R014', 'Electrical Engineering', 1, 'ava.harris@email.com', '1234567803'],
      ['Daniel Clark', 'R015', 'Civil Engineering', 3, 'daniel.clark@email.com', '1234567804']
    ];
    
    for (const student of students) {
      await connection.execute(
        'INSERT INTO students (name, roll_no, department, year, email, phone) VALUES (?, ?, ?, ?, ?, ?)',
        student
      );
    }
    
    // Create student users for first 4 students
    await connection.execute(
      'INSERT INTO users (username, password, role, student_id) VALUES (?, ?, ?, ?)',
      ['john_doe', hashedPasswords['password1'], 'student', 1]
    );
    await connection.execute(
      'INSERT INTO users (username, password, role, student_id) VALUES (?, ?, ?, ?)',
      ['alice_smith', hashedPasswords['password2'], 'student', 2]
    );
    await connection.execute(
      'INSERT INTO users (username, password, role, student_id) VALUES (?, ?, ?, ?)',
      ['michael_lee', hashedPasswords['password3'], 'student', 3]
    );
    await connection.execute(
      'INSERT INTO users (username, password, role, student_id) VALUES (?, ?, ?, ?)',
      ['emma_jones', hashedPasswords['password4'], 'student', 4]
    );
    
    // Insert attendance records (5-10 days per student)
    const today = new Date();
    const statuses = ['Present', 'Absent'];
    
    for (let studentId = 1; studentId <= 15; studentId++) {
      const daysCount = Math.floor(Math.random() * 6) + 5; // 5-10 days
      for (let i = 0; i < daysCount; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const status = statuses[Math.floor(Math.random() * 3)] || 'Present'; // 66% present
        
        await connection.execute(
          'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
          [studentId, date.toISOString().split('T')[0], status]
        );
      }
    }
    
    // Insert marks (3-4 subjects per student)
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science'];
    
    for (let studentId = 1; studentId <= 15; studentId++) {
      const subjectCount = Math.floor(Math.random() * 2) + 3; // 3-4 subjects
      const selectedSubjects = subjects.sort(() => 0.5 - Math.random()).slice(0, subjectCount);
      
      for (const subject of selectedSubjects) {
        const marksObtained = Math.floor(Math.random() * 40) + 60; // 60-100
        const totalMarks = 100;
        
        await connection.execute(
          'INSERT INTO marks (student_id, subject, marks_obtained, total_marks) VALUES (?, ?, ?, ?)',
          [studentId, subject, marksObtained, totalMarks]
        );
      }
    }
    
    // Insert fees records
    for (let studentId = 1; studentId <= 15; studentId++) {
      const amountDue = Math.floor(Math.random() * 50000) + 50000; // 50000-100000
      const isPaid = Math.random() > 0.3; // 70% paid
      const amountPaid = isPaid ? amountDue : Math.floor(Math.random() * amountDue);
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + 1);
      const status = isPaid ? 'Paid' : 'Pending';
      
      await connection.execute(
        'INSERT INTO fees (student_id, amount_due, amount_paid, due_date, status) VALUES (?, ?, ?, ?, ?)',
        [studentId, amountDue, amountPaid, dueDate.toISOString().split('T')[0], status]
      );
    }
    
    connection.release();
    console.log('✅ Dummy data inserted successfully');
    console.log('📝 Login credentials:');
    console.log('   Admin: username=admin, password=admin123');
    console.log('   Student 1: username=john_doe, password=password1');
    console.log('   Student 2: username=alice_smith, password=password2');
    console.log('   Student 3: username=michael_lee, password=password3');
    console.log('   Student 4: username=emma_jones, password=password4');
    
  } catch (error) {
    console.error('❌ Error inserting dummy data:', error.message);
  }
}

module.exports = {
  get pool() {
    const p = getPool();
    if (!p) {
      // If pool not ready, return a dummy object that will cause errors
      // but allow module loading to continue
      return null;
    }
    return p;
  },
  testConnection,
  initializeDatabase,
  get poolInitialized() {
    return poolInitialized;
  },
  // Direct access method that waits for pool
  async getPoolAsync() {
    while (!pool && !poolInitialized) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (!pool) {
      throw new Error('Database pool failed to initialize');
    }
    return pool;
  }
};
