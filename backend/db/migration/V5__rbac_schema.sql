-- V5__rbac_schema.sql
-- Full RBAC: roles, permissions, mappings, and backfill from users.role

CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE role_permissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

CREATE TABLE user_roles (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- Seed roles
INSERT INTO roles (code, name, description) VALUES
('SuperAdmin', 'Super Administrator', 'Full system access; bypasses permission checks'),
('SchoolAdmin', 'School Administrator', 'Manage users and exams within the system'),
('Teacher', 'Teacher', 'View users and exam data / analytics'),
('Student', 'Student', 'View own exam history'),
('Parent', 'Parent', 'View linked student exam history');

-- Seed permissions
INSERT INTO permissions (code, name, description) VALUES
('users:read', 'Read users', 'List and view user profiles'),
('users:write', 'Write users', 'Create and update users'),
('users:delete', 'Delete users', 'Remove users'),
('exams:read', 'Read exams', 'View exam scores'),
('exams:analytics', 'Exam analytics', 'View subject analytics'),
('admin:mock', 'Generate mock data', 'Run admin mock data generation'),
('roles:manage', 'Manage roles', 'Assign roles and manage RBAC');

-- SuperAdmin: no explicit permissions needed (middleware bypass); grant all for completeness
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.code = 'SuperAdmin';

-- SchoolAdmin: users:*, exams:*, admin:mock
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'users:read', 'users:write', 'users:delete',
    'exams:read', 'exams:analytics',
    'admin:mock'
)
WHERE r.code = 'SchoolAdmin';

-- Teacher: users:read, exams:read, exams:analytics
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN ('users:read', 'exams:read', 'exams:analytics')
WHERE r.code = 'Teacher';

-- Student: exams:read
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code = 'exams:read'
WHERE r.code = 'Student';

-- Parent: exams:read
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code = 'exams:read'
WHERE r.code = 'Parent';

-- Backfill user_roles from existing users.role
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.code = u.role
WHERE u.deleted_at IS NULL;
