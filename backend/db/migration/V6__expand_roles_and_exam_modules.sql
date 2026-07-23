-- V6__expand_roles_and_exam_modules.sql
-- Additional roles (K-12 → university) + faculties/classes permissions + exam rooms & mock exams

-- 1. New roles
INSERT INTO roles (code, name, description) VALUES
('EducationDeptAdmin', 'Education Department Admin', 'Sở/Phòng GDĐT — giám sát trường và báo cáo'),
('FacultyDean', 'Faculty Dean', 'Trưởng khoa / tổ trưởng chuyên môn'),
('HomeroomTeacher', 'Homeroom Teacher', 'Giáo viên chủ nhiệm lớp'),
('ExamOfficer', 'Exam Officer', 'Cán bộ khảo thí — phòng thi và đề thi thử');

-- 2. New permissions
INSERT INTO permissions (code, name, description) VALUES
('faculties:read', 'Read faculties', 'View faculties / departments'),
('faculties:write', 'Write faculties', 'Create and update faculties'),
('classes:read', 'Read classes', 'View class rooms'),
('classes:write', 'Write classes', 'Create and update class rooms'),
('exam_rooms:read', 'Read exam rooms', 'View exam rooms'),
('exam_rooms:write', 'Write exam rooms', 'Manage exam rooms'),
('mock_exams:read', 'Read mock exams', 'View practice exams'),
('mock_exams:write', 'Write mock exams', 'Create and manage practice exams');

-- Grant new permissions to SuperAdmin
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'SuperAdmin'
  AND p.code IN (
    'faculties:read','faculties:write','classes:read','classes:write',
    'exam_rooms:read','exam_rooms:write','mock_exams:read','mock_exams:write'
  );

-- SchoolAdmin: full module access
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'faculties:read','faculties:write','classes:read','classes:write',
    'exam_rooms:read','exam_rooms:write','mock_exams:read','mock_exams:write'
)
WHERE r.code = 'SchoolAdmin';

-- EducationDeptAdmin: read-heavy oversight
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'users:read','exams:read','exams:analytics',
    'faculties:read','classes:read','exam_rooms:read','mock_exams:read'
)
WHERE r.code = 'EducationDeptAdmin';

-- FacultyDean: faculties + classes + exams read
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'faculties:read','faculties:write','classes:read','classes:write',
    'users:read','exams:read','mock_exams:read'
)
WHERE r.code = 'FacultyDean';

-- HomeroomTeacher: own class management
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'classes:read','classes:write','users:read','exams:read','mock_exams:read'
)
WHERE r.code = 'HomeroomTeacher';

-- ExamOfficer: exam infrastructure
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'exam_rooms:read','exam_rooms:write','mock_exams:read','mock_exams:write',
    'exams:read','exams:analytics','classes:read'
)
WHERE r.code = 'ExamOfficer';

-- Teacher: expand with academic read
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN (
    'faculties:read','classes:read','mock_exams:read','exam_rooms:read'
)
WHERE r.code = 'Teacher';

-- Student / Parent: limited read
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.code IN ('classes:read','mock_exams:read')
WHERE r.code IN ('Student', 'Parent');

-- 3. Exam rooms (phòng thi)
CREATE TABLE exam_rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    room_id INT NULL,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100) NOT NULL,
    capacity INT DEFAULT 30,
    building_name VARCHAR(255),
    floor_label VARCHAR(50),
    status VARCHAR(50) DEFAULT 'Available',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    UNIQUE KEY uk_exam_rooms_school_code (school_id, code),
    FOREIGN KEY (school_id) REFERENCES schools(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id)
);

-- 4. Mock / practice exams (đề thi thử)
CREATE TABLE mock_exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    subject_id INT NULL,
    title VARCHAR(255) NOT NULL,
    code VARCHAR(100) NOT NULL,
    education_level VARCHAR(50) NOT NULL COMMENT 'Primary, Secondary, HighSchool, University',
    duration_minutes INT DEFAULT 90,
    total_questions INT DEFAULT 0,
    max_score DECIMAL(6,2) DEFAULT 10.00,
    description TEXT,
    status VARCHAR(50) DEFAULT 'Draft' COMMENT 'Draft, Published, Archived',
    exam_date DATE NULL,
    created_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    UNIQUE KEY uk_mock_exams_school_code (school_id, code),
    FOREIGN KEY (school_id) REFERENCES schools(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Link mock exam sessions to exam rooms
CREATE TABLE mock_exam_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mock_exam_id INT NOT NULL,
    exam_room_id INT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    proctor_user_id INT NULL,
    status VARCHAR(50) DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (mock_exam_id) REFERENCES mock_exams(id) ON DELETE CASCADE,
    FOREIGN KEY (exam_room_id) REFERENCES exam_rooms(id),
    FOREIGN KEY (proctor_user_id) REFERENCES users(id)
);

-- 5. Sample academic data for UI (school id=1 from V3)
INSERT INTO faculties (school_id, name, description)
VALUES
(1, 'Khoa Toán - Tin', 'Faculty of Mathematics and Informatics'),
(1, 'Khoa Khoa học Tự nhiên', 'Natural Sciences'),
(1, 'Tổ Ngữ văn', 'Literature department (K-12 style)');

INSERT INTO academic_years (school_id, start_year, end_year)
VALUES (1, 2025, 2026);

INSERT INTO subjects (school_id, faculty_id, name, code, credits)
SELECT 1, f.id, 'Toán nâng cao', 'MATH-ADV', 3 FROM faculties f WHERE f.name = 'Khoa Toán - Tin' LIMIT 1;

INSERT INTO class_rooms (school_id, academic_year_id, name, max_students)
SELECT 1, ay.id, '12A1', 40 FROM academic_years ay WHERE ay.school_id = 1 LIMIT 1;

INSERT INTO class_rooms (school_id, academic_year_id, name, max_students)
SELECT 1, ay.id, '12A2', 40 FROM academic_years ay WHERE ay.school_id = 1 LIMIT 1;

INSERT INTO exam_rooms (school_id, name, code, capacity, building_name, floor_label, status)
VALUES
(1, 'Phòng thi A101', 'PT-A101', 40, 'Nhà A', '1', 'Available'),
(1, 'Phòng thi B205', 'PT-B205', 35, 'Nhà B', '2', 'Available'),
(1, 'Phòng thi Hội trường', 'PT-HT', 120, 'Hội trường', 'G', 'Available');

INSERT INTO mock_exams (school_id, title, code, education_level, duration_minutes, total_questions, max_score, description, status, exam_date)
VALUES
(1, 'Đề thi thử THPTQG Toán lần 1', 'MOCK-MATH-L1', 'HighSchool', 90, 50, 10.00, 'Đề thi thử tốt nghiệp THPT môn Toán', 'Published', '2026-03-15'),
(1, 'Đề thi thử vào 10 Văn', 'MOCK-LIT-10', 'Secondary', 120, 40, 10.00, 'Đề thi thử vào lớp 10 môn Ngữ văn', 'Published', '2026-04-01'),
(1, 'Đề giữa kỳ Đại số tuyến tính', 'MOCK-UNI-LA', 'University', 60, 20, 10.00, 'Đề thi giữa kỳ đại học', 'Draft', NULL);
