# Backend - Services

Đây là tầng xử lý logic cốt lõi (Business Logic Layer).
Hiện tại đang chứa `rbac_service.go`, đảm nhiệm vai trò truy vấn CSDL để lấy danh sách quyền hạn (permissions) của một User, gán role cho người dùng, và kiểm tra quyền cụ thể. 
Trong tương lai, các logic tính toán phức tạp khác sẽ được đặt ở đây.
