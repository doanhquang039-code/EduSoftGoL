# Backend - DB Migration

Thư mục này chứa toàn bộ các kịch bản SQL nguyên thủy để kiến tạo cấu trúc CSDL và chèn dữ liệu mẫu ban đầu.
- Quản lý phiên bản CSDL bằng Flyway (hoặc cơ chế tương đương). 
- Các file có tiền tố `V1__...`, `V2__...`, đảm bảo thứ tự thực thi từ thấp đến cao.
- **Quy định**: Không sửa trực tiếp file V cũ đã chạy, muốn thay đổi cấu trúc bảng phải tạo file V mới (ví dụ V10...).
