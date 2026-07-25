# Frontend - Pages

Thư mục chứa toàn bộ các màn hình (Views) tương ứng với mỗi URL Route:
- `Landing.tsx`: Trang chủ giới thiệu hệ thống EduSoft.
- `Login.tsx` / `Register.tsx`: Màn hình Đăng nhập và Đăng ký.
- `CompleteProfile.tsx`: Màn hình yêu cầu người dùng OAuth2 khai báo Học sinh/Giáo viên.
- `Dashboard.tsx`: Bảng điều khiển tổng quan sau khi đăng nhập.
- `Users.tsx`, `Classes.tsx`, `Faculties.tsx`, `ExamRooms.tsx`, `MockExams.tsx`: Các màn hình quản lý chuyên biệt với dạng bảng lưới, gọi API để lấy và sửa dữ liệu thực tế.
