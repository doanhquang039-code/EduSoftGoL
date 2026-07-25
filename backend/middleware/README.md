# Backend - Middleware

Chứa các bộ lọc request chặn ở tầng Routing của Gin.
- `auth.go`: `AuthMiddleware` kiểm tra token JWT hợp lệ từ Header.
- `rbac.go`: `RequirePermission` kiểm tra xem người dùng hiện tại có đủ quyền hạn (`permission_code`) để truy cập một API cụ thể hay không, dựa vào `rbac_service`.
