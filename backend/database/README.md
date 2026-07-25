# Backend - Database

Thư mục này quản lý cấu hình và khởi tạo kết nối cơ sở dữ liệu MySQL bằng GORM (`connection.go`). 
GORM ở đây không dùng tính năng AutoMigrate để tạo bảng tự động, mà bảng được quản lý chặt chẽ bằng tay thông qua các file SQL migration ở thư mục `db/migration`.
