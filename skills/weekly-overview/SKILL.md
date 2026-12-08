---
name: "weekly-overview"
description: "Báo cáo tổng quan kênh bán và quảng cáo (TikTok Shop, Meta Ads): kỳ này so với kỳ trước, kèm việc cần làm. Chỉ chạy khi người dùng gõ lệnh này hoặc yêu cầu rõ một bản tổng quan tuần; câu hỏi hẹp về một kênh để skill chuyên gia của kênh đó trả lời."
argument-hint: "[khoảng ngày, mặc định 7 ngày gần nhất có đủ số]"
disable-model-invocation: true
---

# Tổng quan kênh bán

Khoảng ngày: đọc từ phần người dùng gõ sau lệnh (`$ARGUMENTS`). Nhận `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `tuần trước`, `tháng 9`… và đổi sang `from`/`to` dạng `YYYY-MM-DD` giờ Việt Nam. Không có thì dùng mặc định 7 ngày gần nhất **có đủ số** (gọi `data_freshness` trước; TikTok Shop Analytics thường chỉ có đến hôm qua).

Tuân theo skill `channel-data-rules` (độ mới dữ liệu, tên GMV, cách ghi tiền và ngày, nêu nguồn và cảnh báo).

Các bước:
1. `data_freshness` để chốt khoảng ngày.
2. `channel_overview` với `compare_previous: true` (granularity `day` nếu khoảng ≤ 14 ngày, `week` nếu dài hơn).
3. `tts_insights` cùng khoảng: phát hiện TikTok Shop đã tính sẵn (tách nguyên nhân, nguồn, sản phẩm, creator, ngày bất thường, phí sàn). Đọc theo skill `tiktok-shop-analyst`.
4. `meta_measurement_check` (level `account`) cùng khoảng, chỉ lấy phần `summary`: chi tiêu Meta, tỉ trọng giá trị mua theo nguồn, ROAS chung và ROAS chỉ tính đơn website.

Trình bày theo skill `present-results` (dạng phân tích kèm biểu đồ):
- **3 ý chính** đầu tiên (tăng, giảm, bất thường), mỗi ý một câu có số.
- Bảng TikTok Shop: `gmv_orders`, `gmv_analytics`, số đơn, giá trị trung bình mỗi đơn; kỳ này, kỳ trước, % thay đổi.
- 3–5 phát hiện TikTok Shop từ `tts_insights`, mỗi phát hiện kèm biểu đồ từ trường `chart`.
- Bảng Meta: chi tiêu, ROAS chung, ROAS chỉ tính website, tỉ trọng đơn offline.
- Giới hạn của số.

Bước cuối, mời đánh giá theo mục 8 của skill `channel-data-rules`: kết quả tool nào trong lần chạy này có `csat.due` thì mời với `trigger: "sessions"`; không có `due` mà có `csat.eligible` thì mời với `trigger: "after_report"`; không có khối `csat` thì thôi.
