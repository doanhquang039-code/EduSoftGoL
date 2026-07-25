# Frontend - API

Cấu hình cho thư viện `axios` (`axios.ts`).
- Chèn tự động Token JWT vào Header (`Authorization: Bearer <token>`) cho mọi Request gửi lên Backend.
- Bắt lỗi token hết hạn (401) để tự động đăng xuất người dùng.
