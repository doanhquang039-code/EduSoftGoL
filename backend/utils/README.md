# Backend - Utils

Các hàm tiện ích phụ trợ có thể được gọi ở nhiều nơi khác nhau trong hệ thống:
- `email.go`: Hỗ trợ đóng gói và gửi thư điện tử (SMTP) thông qua template cấu hình sẵn, dùng khi đăng ký tài khoản hoặc xin cấp quyền.
- `seed.go`: Khởi tạo một số dữ liệu danh mục ban đầu (nếu cần).
