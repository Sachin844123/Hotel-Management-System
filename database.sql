-- Hotel Management System Database Schema
-- Run this script to create the database and tables

CREATE DATABASE IF NOT EXISTS hotel_management;
USE hotel_management;

-- Users table for authentication
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','staff') DEFAULT 'staff',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_no VARCHAR(10) UNIQUE NOT NULL,
  room_type VARCHAR(50) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  status ENUM('available','occupied') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Guests table
CREATE TABLE guests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  contact VARCHAR(15) NOT NULL,
  id_proof VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guest_id INT NOT NULL,
  room_id INT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status ENUM('confirmed','cancelled','completed') DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('cash','card','upi') NOT NULL,
  paid_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Insert sample data
-- Default admin user (password: admin123)
INSERT INTO users (username, password, role) VALUES 
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('staff', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff');

-- Sample rooms
INSERT INTO rooms (room_no, room_type, price, status) VALUES 
('101', 'Standard', 100.00, 'available'),
('102', 'Standard', 100.00, 'available'),
('201', 'Deluxe', 150.00, 'available'),
('202', 'Deluxe', 150.00, 'available'),
('301', 'Suite', 250.00, 'available'),
('302', 'Suite', 250.00, 'available');

-- Sample guests
INSERT INTO guests (name, contact, id_proof) VALUES 
('John Doe', '1234567890', 'DL123456'),
('Jane Smith', '0987654321', 'PP987654'),
('Bob Johnson', '1122334455', 'DL789012');

-- Sample bookings
INSERT INTO bookings (guest_id, room_id, check_in, check_out, status) VALUES 
(1, 1, '2024-01-15', '2024-01-17', 'confirmed'),
(2, 3, '2024-01-16', '2024-01-19', 'confirmed'),
(3, 5, '2024-01-18', '2024-01-20', 'confirmed');

-- Sample payments
INSERT INTO payments (booking_id, amount, method) VALUES 
(1, 200.00, 'card'),
(2, 450.00, 'cash'),
(3, 500.00, 'upi');
