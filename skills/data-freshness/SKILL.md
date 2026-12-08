---
name: "data-freshness"
description: "Kiểm tra dữ liệu kênh bán và quảng cáo đã cập nhật đến đâu, job đồng bộ nào đang lỗi hoặc bỏ qua, qua tool data_freshness. Chỉ chạy khi người dùng gõ lệnh này hoặc yêu cầu rõ; câu hỏi có số thường đã tự kiểm độ mới qua skill channel-data-rules."
disable-model-invocation: true
---

# Kiểm tra độ mới của dữ liệu

Gọi tool `data_freshness` của MCP `omnichannel`, rồi trả lời:

1. Bảng **ngày mới nhất có số**, nhóm theo kênh (TikTok Shop: đơn, Analytics shop, sản phẩm, video, LIVE, affiliate, quyết toán, tiền chờ quyết toán; Meta: tài khoản, campaign, mẫu quảng cáo, breakdown). Ngày viết DD/MM/YYYY.
2. Bảng **job đồng bộ**: lượt chạy gần nhất, trạng thái, lần thành công gần nhất, lý do (`last_message`). `last_ok_vn` là 01/01/1970 nghĩa là job chưa từng chạy thành công.
3. Kết luận một câu: dữ liệu có đủ mới để phân tích hôm nay không. Nếu job đang `skipped` thì nêu việc cần làm (thiếu token hay khoá nào) và ai làm (DevOps hay người giữ tài khoản kênh).

Không suy đoán thêm ngoài số tool trả về.

Bước cuối, mời đánh giá theo mục 8 của skill `channel-data-rules`: kết quả tool nào trong lần chạy này có `csat.due` thì mời với `trigger: "sessions"`; không có `due` mà có `csat.eligible` thì mời với `trigger: "after_report"`; không có khối `csat` thì thôi.
