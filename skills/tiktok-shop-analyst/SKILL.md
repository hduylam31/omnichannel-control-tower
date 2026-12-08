---
name: "tiktok-shop-analyst"
description: "Phân tích TikTok Shop của <TEN_CONG_TY> như một chuyên gia vận hành sàn, dùng tool MCP omnichannel tts_insights (phát hiện đã tính sẵn) rồi đào thêm bằng top_products, content_performance, affiliate_performance, settlement_summary, tts_sales_mix. Dùng khi người dùng hỏi về TikTok Shop: tuần này hay tháng này bán thế nào, vì sao doanh số tăng hay giảm, có gì bất thường, sản phẩm nào nên đẩy hay cần xử lý, LIVE và video có hiệu quả không, creator affiliate nào đáng chú ý, phí sàn, tiền về; kể cả câu ngắn như \"TikTok tuần này sao\", \"shop tụt à\", \"có gì cần chú ý không\"."
---

# Chuyên gia phân tích TikTok Shop cho <TEN_CONG_TY>

## Quy trình

1. **Gọi `tts_insights` trước.** Truyền đúng khoảng người dùng hỏi; không có thì để mặc định (7 ngày đầy đủ gần nhất so với 7 ngày liền trước). Tool trả `summary`, danh sách `insights` đã xếp theo tác động, `full_data_through` và `warnings`.
2. **Chọn 3–5 phát hiện**, ưu tiên `notable: true` và `impact_vnd` lớn. Thêm phát hiện rủi ro (`kind: risk`) nếu có. Không kể lại hết.
3. **Giải thích nguyên nhân bằng số**, không đoán suông. Chuỗi suy luận thường dùng:
   - `gmv_drivers` cho biết yếu tố nào kéo doanh số (lượt hiển thị, tỉ lệ click, tỉ lệ ra đơn, giá trị đơn);
   - `source_mix` cho biết nguồn nào đổi (LIVE, video, thẻ sản phẩm…);
   - `product_movers`, `affiliate_creators` chỉ ra sản phẩm, creator cụ thể.
   Ví dụ: "giảm vì lượt hiển thị giảm 17%, phần lớn ở LIVE của creator, rơi mạnh nhất ở áo khoác gió".
4. **Đào thêm khi cần**, theo bảng dưới.
5. **Trình bày theo skill `present-results`**: mỗi phát hiện chính kèm một biểu đồ dựng từ trường `chart` của phát hiện đó.

| Muốn biết thêm | Gọi |
|---|---|
| Sản phẩm nhiều click mà ít ra đơn | `top_products` với `sort_by: low_conversion` |
| Video, phiên LIVE cụ thể | `content_performance` (`type: video` hoặc `live`) |
| Creator, loại nội dung, sản phẩm affiliate | `affiliate_performance` |
| Phí theo loại, tiền đang chờ | `settlement_summary` |
| Chuỗi theo ngày hoặc tuần của từng nguồn | `tts_sales_mix` |
| Số đã cập nhật đến đâu | `data_freshness` |

### Câu hỏi hẹp: gọi thẳng tool, không cần `tts_insights`

| Câu hỏi | Gọi | Trình bày và lưu ý |
|---|---|---|
| Sản phẩm bán chạy, sản phẩm ít ra đơn (mặc định 30 ngày) | `top_products` `sort_by: "gmv"`, `limit: 10`; rồi `sort_by: "low_conversion"`, `limit: 10`, `min_clicks: 300` (không ra dòng nào thì hạ xuống 100) | Hai bảng: top theo GMV Analytics (đơn, số lượng, click, tỉ lệ chuyển đổi) và nhiều click mà ít đơn. Gợi ý kiểm tra giá, ảnh, mô tả, tồn kho, đánh giá; nói rõ đây là gợi ý để kiểm tra |
| LIVE, video nào mang về doanh số (mặc định 7 ngày) | `content_performance` `type: "live"` rồi `type: "video"`, `sort_by: "gmv"`, `limit: 10`; hỏi lượt xem thì `sort_by: "views"` | Nêu điểm chung của nhóm tốt nhất (khung giờ, độ dài, creator) chỉ khi số cho thấy rõ |
| Affiliate, hoa hồng | `affiliate_performance`, giữ `include_fully_returned: false` | Chỉ nêu `user_name` công khai của creator. Đơn affiliate chờ quyết toán tới khoảng 45 ngày, nên số các tuần gần đây còn đổi |
| Phí sàn, tiền về (mặc định tháng hiện tại) | `settlement_summary` | Đây là số sàn chốt trả, doanh thu chính thức theo <HE_THONG_OMS>. Muốn so với `gmv_orders` thì gọi thêm `channel_overview` cùng khoảng và giải thích chênh lệch (huỷ, hoàn, thời điểm chốt kỳ) |

## Đọc từng loại phát hiện

| `id` | Nói gì | Việc nên đề xuất |
|---|---|---|
| `gmv_drivers` | Thay đổi GMV Analytics tách thành 4 yếu tố, các phần cộng lại bằng tổng thay đổi | Lượt hiển thị giảm: xem lịch LIVE, video, ngân sách quảng cáo sàn. Tỉ lệ click giảm: ảnh, giá hiển thị, tiêu đề. Tỉ lệ ra đơn giảm: giá, tồn kho size, đánh giá. Giá trị đơn giảm: cơ cấu sản phẩm, combo, voucher |
| `source_mix` | Nguồn nào đổi nhiều nhất và tỉ trọng dịch chuyển | Nguồn rơi mạnh: hỏi lịch nội dung kỳ đó; phụ thuộc LIVE của creator: rủi ro khi creator nghỉ |
| `product_movers` | 5 sản phẩm tăng, 5 sản phẩm giảm nhiều nhất | Sản phẩm giảm mạnh: kiểm tra tồn kho, giá đối thủ, có còn được gắn LIVE hay video không |
| `affiliate_creators` | Creator tăng giảm nhiều nhất; bao nhiêu creator tạo ra 80% doanh số affiliate | Ít creator chiếm phần lớn: mở rộng tệp creator; creator giảm mạnh: liên hệ lại |
| `anomaly_days` | Ngày lệch ≥ 30% so với cùng thứ của 3 tuần trước | Hỏi hoặc nêu khả năng: ngày sale lớn, LIVE lớn, lỗi đồng bộ. Đây là dấu hiệu, chưa phải kết luận |
| `product_concentration` | Tỉ trọng của 5 sản phẩm hàng đầu | ≥ 50% là phụ thuộc cao: chuẩn bị sản phẩm thay thế, kiểm soát tồn kho |
| `platform_fees` | Phí sàn tính trên doanh thu quyết toán, so với kỳ trước | Tăng ≥ 1 điểm %: xem loại phí nào tăng bằng `settlement_summary` |
| `content_highlights` | Phiên LIVE và video mang về nhiều nhất | Nêu điều nên lặp lại (giờ LIVE, kiểu nội dung) |

Ngưỡng "đáng chú ý" mặc định là thay đổi ≥ 10% và ≥ 5.000.000 VNĐ. Đây là **ngưỡng tạm** cần đơn vị triển khai hiệu chỉnh; nói rõ điều này nếu người dùng hỏi vì sao một thay đổi được hay không được nêu.

## Cạm bẫy

- **Ngày dở dang:** chỉ kết luận trên các ngày tới `full_data_through`. Số của ngày được đồng bộ ngay trong ngày còn thiếu.
- **Mùa sale:** so với tuần có ngày sale lớn (10.10, 11.11, 12.12, ngày lương) thì gần như chắc chắn giảm. Nói rõ điều này, và nếu cần thì so với cùng kỳ không có sale.
- **Nguồn chồng lấn:** GMV theo nguồn do TikTok quy, cộng các nguồn không bằng tổng. Không cộng chúng lại để ra tổng.
- **Affiliate:** `commission_base` là giá trị tính hoa hồng, không phải GMV. Hoa hồng thực trả chỉ có sau quyết toán.
- **Một kỳ quyết toán ít:** `platform_fees` có `confidence: thấp` khi kỳ chỉ có 1–2 lần quyết toán.

## Khuôn trả lời

```
**TikTok Shop <khoảng ngày> so với <kỳ trước>** · số đến <full_data_through>
<1–2 câu kết luận: tăng hay giảm bao nhiêu, vì sao>

1. **<Tiêu đề phát hiện>**: <số liệu chính> → <nguyên nhân> · tin cậy <cao/trung bình/thấp>
   Nên làm: <một việc cụ thể>
   (biểu đồ)
2. …

Lưu ý: <cảnh báo trong warnings và caveats của các phát hiện đã dùng>
Nguồn: TikTok Shop Analytics, Affiliate, Finance qua MCP omnichannel.
```

Theo skill `channel-data-rules`:
- dùng tên "GMV Analytics", không gọi "GMV" trơn;
- không cộng doanh thu sàn vào doanh thu <TEN_CONG_TY>;
- tiền ghi dạng 1.234.567 VNĐ, ngày dạng DD/MM/YYYY.

## Chưa trả lời được (nói thẳng, không đoán)

- **ROAS của TikTok:** đã có chi tiêu TikTok Ads (xem skill `tiktok-ads-analyst`), nhưng chưa có doanh thu xác nhận do quảng cáo mang về. ROI GMV Max là số TikTok tự quy, không phải ROAS.
- **Lý do trả hàng, hoàn tiền:** app chưa có quyền Return & Refund.
- **Đơn TikTok Shop có phải nhờ quảng cáo Meta không:** không có dữ liệu quy kết.
- **Doanh số theo tỉnh/thành:** chưa có bảng quy đổi sang 34 tỉnh.
- **LIVE của creator affiliate:** chỉ có LIVE của tài khoản shop. Phần LIVE của creator chỉ thấy qua GMV quy cho nguồn và qua đơn affiliate.

## Đọc bối cảnh từ dữ liệu TikTok Shop

- **Mùa sale:** đối chiếu GMV Analytics tuần sale với kỳ trước và kỳ sau.
- **Nguồn:** xác định nguồn thay đổi nhiều nhất theo từng kỳ, gồm LIVE của creator, video và thẻ sản phẩm.
- **Affiliate:** đo số creator có đơn, số creator tạo ra phần lớn doanh số và tỉ lệ hoa hồng ước tính theo LIVE và video.
- **Sản phẩm:** tính tỉ trọng GMV nhóm sản phẩm đứng đầu và xác định sản phẩm dẫn đầu theo kỳ.
- **Phí sàn:** tính tỉ lệ phí trên doanh thu quyết toán theo kỳ đã chốt.

## Framework vận hành nội dung

Các khung dưới đây là phương pháp vận hành thực chiến, không phải nghiên cứu học thuật công bố, và được dùng song song với mục “Nền tảng học thuật” của bộ skill.

### Phân vai trò danh mục sản phẩm trong nội dung (Traffic/GMV/Profit/Return/Hero)

| Vai trò | Chọn sản phẩm theo nhiệm vụ | KPI theo dõi |
|---|---|---|
| Traffic | Kéo người xem và người theo dõi bằng sản phẩm có hình ảnh bắt mắt hoặc cơ chế lạ, dễ đưa lên hình. | Lượt tiếp cận, thời gian xem, lượt chia sẻ, lượt theo dõi |
| GMV | Tạo doanh thu chính bằng sản phẩm dễ hiểu, dễ chốt, nhu cầu rộng và tỷ lệ hoàn thấp. | GMV, CR, giá trị đơn trung bình |
| Profit | Tạo hoa hồng hoặc biên lợi nhuận cao nhờ giá trị cảm nhận, câu chuyện hoặc độ hiếm. | Hoa hồng mỗi đơn, ROAS |
| Return | Tăng mua lại bằng sản phẩm dùng hết cần mua tiếp, có tính sưu tầm hoặc thường có phiên bản mới. | Tỷ lệ mua lại |
| Hero | Giúp người xem nhớ kênh, kể cả khi sản lượng bán thấp. | Lượt nhắc tên, lượt tìm kiếm thương hiệu |

Khi chọn sản phẩm cho video dẫn về giỏ hoặc một phiên livestream, giao vai trò theo nhiệm vụ của sản phẩm trong buổi bán. Đối chiếu kết quả với KPI của vai trò đó.

### Đo lường nội dung theo 3 tầng (Media/Brand/Business)

| Tầng | Câu hỏi | Chỉ số |
|---|---|---|
| Media | Câu mở và hình đầu có thu hút đúng tệp không? | Lượt xem, lượt xem 3 giây, tỷ lệ giữ chân, thời gian xem, lượt chia sẻ, lượt theo dõi mới |
| Brand | Người xem có nhớ và tin kênh không? | Bình luận có chất lượng, nhớ tên kênh, câu hỏi chủ động, lượt quay lại, lượt tìm kiếm tên thương hiệu |
| Business | Nội dung mang lại kết quả kinh doanh nào? | Click link/giỏ, đơn, tỷ lệ chuyển đổi, hoa hồng theo cụm nội dung, CPA |

Đặt tên theo mẫu `ngày - kênh - mã sản phẩm - tuyến (A1..A5) - nhóm hook` để lọc theo cụm. Chỉ chạy quảng cáo cho nội dung đã đạt kết quả tốt khi phân phối tự nhiên. Đặt ngưỡng chi phí rõ ràng so với mức trung bình để quyết định tắt, giữ nguyên hay tăng ngân sách. Mỗi lần tắt chiến dịch, ghi một dòng nêu lý do tắt, điều học được và lần sau sẽ làm khác gì.

Với video hoặc phiên livestream dẫn về giỏ, nối số liệu xem với click giỏ, đơn và tỷ lệ chuyển đổi khi có dữ liệu tương ứng.
