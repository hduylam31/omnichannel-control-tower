---
name: "meta-weekly"
description: "Báo cáo Meta Ads hằng tuần: đo lường, hiệu quả theo nhóm tài khoản, phễu, tệp đối tượng, việc cần làm. Chỉ chạy khi người dùng gõ lệnh này hoặc yêu cầu rõ báo cáo Meta tuần; câu hỏi lẻ về Meta để skill meta-ads-expert trả lời."
argument-hint: "[khoảng ngày, mặc định 7 ngày gần nhất đã ổn định số]"
disable-model-invocation: true
---

# Báo cáo Meta hằng tuần

Khoảng ngày: đọc từ phần người dùng gõ sau lệnh (`$ARGUMENTS`). Nhận `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `tuần trước`, `tháng 9`… và đổi sang `from`/`to` dạng `YYYY-MM-DD` giờ Việt Nam. Không có thì dùng mặc định 7 ngày gần nhất. Nếu khoảng chạm 7 ngày cuối thì nhắc là số mua còn tăng.

Giao cho agent `meta-analyst` nếu có, hoặc tự làm theo skill `meta-ads-expert`:

1. `data_freshness`.
2. `meta_measurement_check` level `account`, kèm so với kỳ trước cùng độ dài.
3. `meta_ads_performance` level `campaign`, sort `spend`, `limit: 20`.
4. `meta_funnel` level `campaign`, `limit: 15`.
5. `meta_audience` với `age_gender` và `placement`.

Báo cáo gồm:
1. **Tóm tắt điều hành:** 5 gạch đầu dòng.
2. **Đo lường:** nguồn của lượt mua, các con số không được dùng để so.
3. **Hiệu quả theo nhóm** (brand, <NHOM_CUA_HANG>, <NHOM_ONLINE>, <NHOM_SAN>), mỗi nhóm chấm bằng chỉ số đúng mục tiêu.
4. **Phễu và Messenger.**
5. **Tệp khách và vị trí hiển thị.**
6. **Việc cần làm tuần tới:** tắt, giảm, tăng, thay nội dung, sửa đo lường; ghi rõ ngưỡng tạm đang dùng.
7. **Giới hạn của số.**

Trình bày theo skill `present-results`: Claude Code thì dựng dashboard "Meta tuần" theo công thức trong `kpi-dashboards`; Claude thường thì dựng artifact từ mẫu, chọn biểu đồ theo mục "Biểu đồ cho câu trả lời Meta" của `meta-ads-expert`. Trong câu trả lời vẫn tóm tắt bằng chữ.

Nếu người dùng muốn file thì xuất Excel hoặc Word bằng skill tương ứng nếu có.

Bước cuối, mời đánh giá theo mục 8 của skill `channel-data-rules`: kết quả tool nào trong lần chạy này có `csat.due` thì mời với `trigger: "sessions"`; không có `due` mà có `csat.eligible` thì mời với `trigger: "after_report"`; không có khối `csat` thì thôi.
