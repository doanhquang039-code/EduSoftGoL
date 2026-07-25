# Backend - EduSoft

Thư mục này chứa mã nguồn Backend viết bằng Golang.

## Cấu trúc thư mục
- `api/`: Các endpoint không chuẩn (Auth, OAuth, Mock).
- `controllers/`: Logic CRUD cho các resources.
- `database/`: Kết nối CSDL.
- `db/`: Chứa các script migrate của Flyway (SQL).
- `middleware/`: Kiểm tra Authentication JWT và RBAC Permissions.
- `models/`: Cấu trúc dữ liệu GORM (Entity).
- `security/`: Xử lý mật khẩu, sinh và xác thực token JWT.
- `services/`: Các dịch vụ cốt lõi (như quản lý phân quyền - Role/Permission).
- `utils/`: Các hàm tiện ích (gửi Email, v.v).
