-- Seed users table with sample data
INSERT INTO users (email, password_hash, role, status, first_name, last_name, phone, email_verified) VALUES
-- Admin users
('admin@fooddelivery.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'admin', 'active', 'Admin', 'User', '+1234567890', true),
('superadmin@fooddelivery.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'super_admin', 'active', 'Super', 'Admin', '+1234567891', true),

-- Vendor users
('vendor1@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'vendor', 'active', 'John', 'Doe', '+1234567892', true),
('vendor2@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'vendor', 'active', 'Jane', 'Smith', '+1234567893', true),
('vendor3@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'vendor', 'active', 'Mike', 'Johnson', '+1234567894', true),

-- Customer users
('customer1@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'customer', 'active', 'Alice', 'Brown', '+1234567895', true),
('customer2@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'customer', 'active', 'Bob', 'Wilson', '+1234567896', true),
('customer3@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'customer', 'active', 'Carol', 'Davis', '+1234567897', true),

-- Delivery person users
('delivery1@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'delivery_person', 'active', 'David', 'Miller', '+1234567898', true),
('delivery2@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBcQQo0Pl5JL7W', 'delivery_person', 'active', 'Emma', 'Garcia', '+1234567899', true);

-- Note: Password for all users is 'Password123!'