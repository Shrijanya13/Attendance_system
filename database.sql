-- Create Database
CREATE DATABASE IF NOT EXISTS attendance_system;
USE attendance_system;

-- Create Departments Table
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Designations Table
CREATE TABLE IF NOT EXISTS designations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Employees Table
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  mobile VARCHAR(20),
  department_id INT,
  designation VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- Create Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT,
  employee_name VARCHAR(100),
  department VARCHAR(100),
  date DATE,
  login1 TIME,
  logout1 TIME,
  login2 TIME,
  logout2 TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Create Auth Users Table
CREATE TABLE IF NOT EXISTS auth_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(64) NOT NULL,
  role ENUM('admin', 'employee') NOT NULL DEFAULT 'employee',
  employee_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL
);

-- Insert Sample Departments
INSERT INTO departments (name, description) VALUES 
('IT', 'Information Technology Department'),
('HR', 'Human Resources Department'),
('Marketing', 'Marketing Department'),
('Finance', 'Finance Department');

-- Insert Sample Designations
INSERT INTO designations (title, description) VALUES 
('Developer', 'Software Developer'),
('Manager', 'Project Manager'),
('Analyst', 'Business Analyst'),
('Designer', 'UI/UX Designer');

-- Insert Sample Employees
INSERT INTO employees (name, email, mobile, department_id, designation) VALUES 
('navneet', 'navneet@example.com', '9876543210', 1, 'Developer'),
('Harshad Parmar', 'harshad@example.com', '9876543211', 1, 'Developer'),
('Jigar Patel', 'jigar@example.com', '9876543212', 1, 'Developer'),
('krishnapal', 'krishnapal@example.com', '9876543213', 2, 'Manager'),
('Manthan Vishwakarma', 'manthan@example.com', '9876543214', 1, 'Developer'),
('Nirav', 'nirav@example.com', '9876543215', 1, 'Developer'),
('Ravi Vaghela', 'ravi@example.com', '9876543216', 3, 'Designer'),
('sandip', 'sandip@example.com', '9876543217', 2, 'Manager'),
('krunal', 'krunal@example.com', '9876543218', 4, 'Analyst'),
('HIREN', 'hiren@example.com', '9876543219', 1, 'Developer');

-- Insert Sample Attendance Data
INSERT INTO attendance (employee_id, employee_name, department, date, login1, logout1, login2, logout2) VALUES 
(1, 'navneet', 'IT', '2025-10-01', '09:00:00', '12:00:00', '13:00:00', '17:00:00'),
(1, 'navneet', 'IT', '2025-10-02', '09:15:00', '12:30:00', '13:15:00', '17:30:00'),
(2, 'Harshad Parmar', 'IT', '2025-10-01', '08:45:00', '12:00:00', '13:00:00', '17:00:00'),
(3, 'Jigar Patel', 'IT', '2025-10-02', '09:00:00', '12:00:00', '13:00:00', '17:00:00'),
(4, 'krishnapal', 'HR', '2025-10-01', '09:00:00', '12:00:00', '13:00:00', '17:00:00'),
(5, 'Manthan Vishwakarma', 'IT', '2025-10-02', '09:00:00', '12:00:00', '13:00:00', '17:00:00');

-- Insert Default Admin Auth User
-- username: admin, password: admin123 (SHA-256 hash)
INSERT INTO auth_users (name, password_hash, role)
SELECT 'admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM auth_users WHERE name = 'admin');
