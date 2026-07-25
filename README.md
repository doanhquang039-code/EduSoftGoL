# EduSoft Platform - Hệ thống Quản lý Giáo dục Quốc gia

EduSoft là nền tảng quản lý giáo dục toàn diện, thiết kế dành cho đa dạng cấp học từ Phổ thông (K-12) tới Đại học. Hệ thống cung cấp các chức năng quản lý trường học, khoa, lớp học, tổ chức thi cử (kể cả thi thử trực tuyến), thống kê dữ liệu và hỗ trợ Đăng nhập qua mạng xã hội (Google, GitHub, LinkedIn).

## Cấu trúc Dự án (Monorepo)

- `/backend`: Mã nguồn Backend viết bằng Golang (Gin Framework, GORM, MySQL).
- `/frontend`: Mã nguồn Frontend viết bằng ReactJS (Vite, TypeScript, React Router).

## Tính năng nổi bật
- Quản lý định danh và Phân quyền chặt chẽ (Role-Based Access Control) với các vai trò: SuperAdmin, SchoolAdmin, FacultyDean, ExamOfficer, Teacher, Student, Parent, v.v.
- Đăng nhập Mạng xã hội thông minh: Hỗ trợ OAuthGuest và tự động định hướng người dùng hoàn thiện hồ sơ.
- Quản lý Cơ sở vật chất: Lớp học, Phòng thi.
- Khảo thí: Quản lý ngân hàng đề thi, bài thi thử trực tuyến, báo cáo thống kê.

## Hướng dẫn chạy dự án
Chạy file `run.bat` ở thư mục gốc để tự động build Frontend và khởi động Backend server. Mặc định ứng dụng chạy ở `http://localhost:8080`.
