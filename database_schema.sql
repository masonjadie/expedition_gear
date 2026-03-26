-- Heritage Store Database Schema
-- For School Project: MOD4

CREATE DATABASE IF NOT EXISTS heritage_store;
USE heritage_store;

-- 1. Users Table
-- Requirements: ID, name, email, encrypted password
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Products Table
-- Requirements: ID, name, price, description, image
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Orders Table
-- Requirements: basic structure only
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled') DEFAULT 'Pending',
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Sample Data for Products
INSERT INTO products (name, price, description, image_url, category) VALUES
('Heritage Blue T-Shirt', 25.00, 'Premium cotton t-shirt with heritage branding.', 'assets/apparel1.jpg', 'Apparel'),
('Bamboo Coffee Table', 120.00, 'Handcrafted bamboo table for your living room.', 'assets/decor1.jpg', 'Home Decor'),
('Island Sunset Painting', 45.00, 'Original island sunset oil painting.', 'assets/art1.jpg', 'Art');
