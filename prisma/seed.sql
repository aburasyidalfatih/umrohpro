-- Seed file for UmrohPro database
-- Insert default admin user

-- Note: Password is hashed version of 'admin123' using bcrypt
-- You can generate new hash using: bcrypt.hash('your-password', 10)

INSERT INTO admins (username, password, name, email, isActive, createdAt, updatedAt) 
VALUES (
    'admin',
    '$2a$10$rL5kKKZYvQBYxUYvP2nzMeqGwQXZZVKZvV2sYR6z1kqQJ5KpZvQKO',
    'Administrator',
    'admin@umrohpro.com',
    1,
    NOW(),
    NOW()
)
ON DUPLICATE KEY UPDATE
    password = VALUES(password),
    name = VALUES(name),
    email = VALUES(email),
    updatedAt = NOW();

-- Display success message
SELECT 'Admin user created successfully!' as message,
       'Username: admin' as credentials,
       'Password: admin123' as password_info,
       'IMPORTANT: Change password after first login!' as warning;
