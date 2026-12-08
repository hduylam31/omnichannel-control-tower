# Quyền riêng tư

Các skill hướng dẫn Claude gửi truy vấn đến MCP backend mà đơn vị triển khai cấu hình. Phạm vi truy vấn có thể gồm shop, tài khoản quảng cáo, kỳ báo cáo và bộ lọc. Kết quả trả về Claude có thể chứa chỉ số bán hàng, nội dung đánh giá, dữ liệu đơn hàng hoặc tên creator. Quyền của người dùng và phạm vi shop phải được backend kiểm tra ở mỗi lần gọi.

Chủ tài khoản cấp quyền cho ứng dụng qua màn hình ủy quyền của nền tảng. Đơn vị vận hành lưu bí mật ứng dụng và token ở phía máy chủ, giới hạn quyền đọc và hỗ trợ thu hồi quyền. Với kết nối TikTok organic tùy chọn, truy vấn được gửi tới dịch vụ TikTok theo quyền chủ kênh đã cấp.

Khi xuất tệp, backend cần kiểm tra riêng quyền truy cập dữ liệu cá nhân, giới hạn thời hạn tải và thông báo thời điểm hết hạn thực tế. Chỉ yêu cầu cột định danh khi người dùng chủ động yêu cầu và có quyền. Nếu triển khai đánh giá dịch vụ, chỉ gửi phản hồi sau khi người dùng chọn gửi và cho biết phản hồi có gắn với tài khoản hay không.

Dashboard HTML do script tạo mở được ngoại tuyến. Mẫu biểu đồ HTML trong skill present-results tải Chart.js và phông chữ từ dịch vụ bên ngoài khi được mở. Người nhận tệp HTML hoặc tệp xuất có thể đọc dữ liệu chứa trong tệp.

Trước khi vận hành, đơn vị triển khai công bố bên xử lý dữ liệu, mục đích, thời hạn lưu truy vấn, bản xuất và phản hồi, cùng cách yêu cầu truy cập, xóa dữ liệu hoặc thu hồi quyền qua `<DAU_MOI_QUYEN_RIENG_TU>`.
