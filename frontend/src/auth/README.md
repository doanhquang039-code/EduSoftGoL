# Frontend - Auth

Xử lý định danh và phiên đăng nhập:
- `AuthContext.tsx`: Cung cấp Provider bọc quanh toàn bộ App. Lưu trạng thái Token, giải mã Role và danh sách Permissions. Các component con gọi `useAuth()` để lấy thông tin user.
- `ProtectedRoute.tsx`: Bức tường bảo mật phía Client. Chặn truy cập nếu chưa đăng nhập hoặc không đủ quyền (dựa theo permission code như `users:read`, `exams:write`). Chuyển hướng người dùng OAuth về trang cập nhật hồ sơ nếu đang ở Role `OAuthGuest`.
