CREATE TABLE tuition_fees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATETIME NOT NULL,
    status ENUM('Unpaid', 'Paid', 'Overdue') DEFAULT 'Unpaid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    target_role VARCHAR(50) NULL,
    target_class_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (target_class_id) REFERENCES class_rooms(id) ON DELETE CASCADE
);

-- Seed some mock tuition data
INSERT INTO tuition_fees (student_profile_id, title, amount, due_date, status) VALUES 
(1, 'Học phí Học kỳ 1 (2026-2027)', 5000000.00, '2026-09-30 23:59:59', 'Unpaid'),
(1, 'Phí đồng phục', 850000.00, '2026-08-30 23:59:59', 'Paid');

-- Seed some mock notifications
INSERT INTO notifications (sender_id, title, content, target_role) VALUES 
(1, 'Thông báo đóng học phí HK1', 'Kính gửi quý phụ huynh và học sinh, nhà trường thông báo thu học phí HK1...', 'Student');
