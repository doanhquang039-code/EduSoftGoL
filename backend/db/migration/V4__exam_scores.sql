-- V4__exam_scores.sql

CREATE TABLE IF NOT EXISTS exam_scores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id INT NOT NULL,
    exam_type VARCHAR(50) NOT NULL COMMENT 'e.g., THPTQG, ThiVao10, MockExam',
    exam_year INT NOT NULL,
    subject VARCHAR(50) NOT NULL,
    score DECIMAL(4, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    
    FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);

CREATE INDEX idx_exam_scores_student ON exam_scores(student_profile_id);
CREATE INDEX idx_exam_scores_year ON exam_scores(exam_year);
CREATE INDEX idx_exam_scores_subject ON exam_scores(subject);
