-- V3__sample_data.sql

-- Insert sample Province
INSERT INTO provinces (id, name, code) VALUES (1, 'Hà Nội', 'HN');

-- Insert sample District
INSERT INTO districts (id, province_id, name, code) VALUES (1, 1, 'Cầu Giấy', 'CG');

-- Insert sample Education Department
INSERT INTO education_departments (id, name, level, province_id) VALUES (1, 'Sở Giáo dục và Đào tạo Hà Nội', 'Provincial', 1);

-- Insert sample School
INSERT INTO schools (id, education_department_id, name, code, level, province_id, district_id) 
VALUES (1, 1, 'Trường THPT Chuyên Hà Nội - Amsterdam', 'HN-AMS', 'HighSchool', 1, 1);

-- Insert sample Users (Passwords are hashed '123456' using bcrypt for testing)
-- SuperAdmin
INSERT INTO users (national_id, full_name, email, password, role) 
VALUES ('001099000001', 'Admin Tổng', 'admin@edusoft.com', '$2a$14$W4K4.l0F4/jXg4Z4E5c/ueuF9C.YyN9M3.g/hD.P6f/d/l9x1aDqW', 'SuperAdmin');

-- Teacher
INSERT INTO users (id, national_id, full_name, email, password, role) 
VALUES (2, '001099000002', 'Nguyễn Văn Giáo Viên', 'teacher@edusoft.com', '$2a$14$W4K4.l0F4/jXg4Z4E5c/ueuF9C.YyN9M3.g/hD.P6f/d/l9x1aDqW', 'Teacher');

-- Student
INSERT INTO users (id, national_id, full_name, email, password, role) 
VALUES (3, '001099000003', 'Trần Thị Học Sinh', 'student@edusoft.com', '$2a$14$W4K4.l0F4/jXg4Z4E5c/ueuF9C.YyN9M3.g/hD.P6f/d/l9x1aDqW', 'Student');

-- Insert sample Teacher Profile
INSERT INTO teacher_profiles (user_id, school_id, teacher_code, degree) 
VALUES (2, 1, 'GV-001', 'Thạc sĩ');

-- Insert sample Student Profile
INSERT INTO student_profiles (user_id, school_id, student_code, enrollment_year) 
VALUES (3, 1, 'HS-001', 2023);
