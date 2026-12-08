---
name: "tiktok-channel-insights"
description: "Phân tích kênh TikTok của <TEN_CONG_TY> (<TEN_KENH_TIKTOK>) bằng dữ liệu Tiktoday trong backend MCP qua tool MCP omnichannel: tiktoday_channels (tổng follower, like, GMV kênh theo lần lấy), tiktoday_videos (lượt xem, like công khai tích luỹ của từng video, cả video không gắn giỏ, ghép GMV TikTok Shop), tiktoday_video_script (kịch bản lời thoại có mốc giây), tiktoday_similar_creators (kênh tương tự), kol_video_performance (lượt xem video KOC booking và Spark Ads, organic ước tính). Dùng khi người dùng hỏi kênh nào nhiều follower, follower tăng bao nhiêu, video nào nhiều view nhất, video viral có ra đơn không, video tốt nói gì trong 3 giây đầu, cách kêu gọi mua, kênh nào giống kênh <TEN_CONG_TY>, video KOC booking được bao nhiêu view, view tự nhiên hay nhờ Ads; kể cả câu ngắn như \"<TEN_KENH_TIKTOK> bao nhiêu follower\", \"video nào hot nhất\", \"kịch bản video top\"."
---

# Kênh TikTok của <TEN_CONG_TY> (dữ liệu Tiktoday)

## Hai nguồn, không trộn

| Câu hỏi | Tool | Nguồn |
|---|---|---|
| Tổng follower, like, GMV kênh | `tiktoday_channels` | Tiktoday (TikTok Shop không có) |
| Lượt xem, like công khai từ khi đăng; video không gắn giỏ | `tiktoday_videos` | Tiktoday |
| GMV, món bán, CTR, tỉ lệ xem hết của video | `content_performance` (hoặc cột `hub_gmv` của `tiktoday_videos`) | TikTok Shop |
| Kịch bản, nhạc | `tiktoday_video_script` | Tiktoday |
| Kênh tương tự, KOC cùng phân khúc | `tiktoday_similar_creators` | Tiktoday |
| Video KOC booking và Spark Ads: lượt xem, phát Ads, organic ước tính | `kol_video_performance` | Apify chụp lượt xem công khai, TikTok Ads |

- `public_views_cumulative` là lượt xem công khai tích luỹ từ Tiktoday. `views` của `content_performance` là lượt xem TikTok Shop theo ngày. Không cộng hoặc tính tỉ lệ giữa hai nguồn.
- Follower, like, GMV kênh là số Tiktoday làm tròn (`72,2 k`); GMV kênh là ước tính của Tiktoday, không phải doanh thu <TEN_CONG_TY>.
- Kiểm tra độ phủ kịch bản theo nhóm lượt xem. Nếu chỉ có kịch bản cho video nhiều lượt xem thì chưa thể kết luận về lời thoại của nhóm còn lại.
- Với kênh chưa có trong Tiktoday, kiểm tra kết nối TikTok organic và báo rõ giới hạn nguồn.

## Quy trình

**Kênh nào mạnh:** `tiktoday_channels` → bảng follower, like, GMV kênh, số video; có `history` thì nêu thay đổi follower giữa các lần lấy và khoảng ngày.

**Video nào hiệu quả:** `tiktoday_videos` `sort_by: "views"` (mặc định) hoặc `"engagement_rate"`; với video `in_hub = 1` nêu thêm `hub_gmv`. Video view cao mà `hub_gmv` thấp hoặc null là video thương hiệu, không ra đơn. Video backend MCP không có (`in_hub: "no"`) thường không gắn giỏ hàng.

**Video tốt nói gì:** `tiktoday_videos` `with_script: true` → `tiktoday_video_script` cho 3–5 video top. Tóm tắt: câu mở đầu (2 dòng đầu), cách kêu gọi mua (góc trái, giỏ hàng, sắp hết), có nói giá hoặc trợ giá không, có nói size theo cân nặng hoặc đổi trả không. Trích nguyên văn ngắn, ghi mốc giây. Kiểm tra lỗi nhận dạng tên riêng trong kịch bản tự động.

**Tìm KOC:** `tiktoday_similar_creators` cho kênh cần mở rộng; lọc `follower_count` đủ lớn, bỏ tài khoản GMV 0 và follower vài trăm; đếm theo `unique_id` khi gộp nhiều kênh.

## Video KOC

`kol_video_performance` đọc video KOC <TEN_CONG_TY> booking (danh sách nhập tay, có tháng booking) và video KOC chạy Spark Ads. Lượt xem, like, bình luận, chia sẻ, lưu công khai được chụp theo lịch đồng bộ của backend. Ghi rõ thời điểm chụp khi đối chiếu.

- `view: "videos"` (mặc định) cho từng video; `"koc"` cộng theo KOC; `"booking_month"` cộng theo tháng booking (một video có thể thuộc nhiều tháng, không cộng các tháng với nhau). Lọc `koc`, `video_ids`, `booking_month` (YYYY-MM), `source` (manual, spark).
- `organic_est` = lượt xem công khai trừ `ads_plays` (lượt phát TikTok Ads của quảng cáo dùng video). Luôn gọi là "ước tính"; hai số do hai hệ thống đếm. Video có `ads_data_complete = false` có quảng cáo từ trước khi backend MCP có số Ads theo ngày, nên organic bị cao; nêu rõ. GMV Max không được trừ.
- `period` là phần tăng giữa hai lần chụp gần nhất, hoặc từ `from` đến `to`: `play_delta`, `ads_plays`, `organic_delta_est`. Hỏi "tuần này tăng bao nhiêu" thì đặt `from`, `to`.
- TikTok làm tròn lượt xem trên 1 triệu: video lớn có `play_delta` bằng 0 hoặc tròn trăm nghìn là do làm tròn.
- `public_views_cumulative` là lượt xem công khai tích luỹ từ Tiktoday. `views` của `content_performance` là lượt xem TikTok Shop theo ngày. Không cộng hoặc tính tỉ lệ giữa hai nguồn.

Mỗi câu trả lời ghi nguồn (Tiktoday hay TikTok Shop), ngày lấy (`pulled_at`), và cảnh báo trong `warnings`.

## Framework vận hành nội dung

Các khung dưới đây là phương pháp vận hành thực chiến, không phải nghiên cứu học thuật công bố, và được dùng song song với mục “Nền tảng học thuật” của bộ skill.

### Kiến trúc nội dung theo 5 chức năng (A1–A5)

Khách hàng qua lại giữa khám phá và đánh giá. Dùng năm chức năng tâm lý để xuất hiện nhất quán và tạo nhiều móc nhớ. Một video có thể kết hợp nhiều chức năng, chẳng hạn 70% A1 + 30% A2.

| Tuyến | Nhiệm vụ và cách làm | Tín hiệu đo |
|---|---|---|
| A1 Attention | Kéo người lạ, tạo quen mặt qua chuyện thú vị, tình huống đời thường hoặc xu hướng liên quan đến ngách. | Lượt xem, tiếp cận, chia sẻ, lượt theo dõi mới |
| A2 Authority | Cho thấy hiểu nghề qua phân tích sâu, so sánh hoặc giải thích một hiểu lầm. | Lượt lưu, lượt xem hết, bình luận chuyên môn |
| A3 Trust | Cho thấy cách làm thực tế qua hậu trường, ca khó hoặc tiêu chuẩn nghề. | Lời khen, người xem quay lại |
| A4 Conversion | Giúp khách dễ quyết định mua bằng demo thật, so sánh trước/sau hoặc giải đáp điều khách còn ngại. | Click giỏ, đơn, CR, CPA |
| A5 Hero | Kết hợp thu hút, chiều sâu, niềm tin và bán hàng trong một câu chuyện thực tế hoặc phim tài liệu ngắn. Có thể tách thành các video A1–A4. | Thời gian xem, tỷ lệ từ lượt xem đến đơn |

Kênh mới ưu tiên A1. Khi đã có nhận diện, tăng A2/A3. Khi đã có tệp khách quan tâm, tăng A3/A4. Theo ngành, khách càng mất nhiều thời gian quyết định và cảm nhận rủi ro càng cao thì càng cần A2/A3 trước khi đẩy A4.

### Khung chấm nội dung 5 tầng (PAAST)

Đọc phễu hai chiều theo thứ tự Prefer → Acknowledge → Action → Stick → Trust. Mỗi tầng có 6 tiêu chí, tổng cộng 30 tiêu chí.

| Tầng | Câu hỏi kiểm tra | Sáu tiêu chí |
|---|---|---|
| Prefer (thích) | Ảnh bìa, hình mở đầu và câu mở có khiến người xem dừng lại trong 3 giây đầu không? | Tò mò · cảm xúc mạnh · đã mắt/đã tai · được sống thử cuộc đời khác · học được điều gì đó · thấy mình khác biệt |
| Acknowledge (biết) | Người xem có biết mình là ai, bán gì, cho ai không? | Sản phẩm là gì · vì sao chọn · dành cho ai · dùng lúc nào · lợi ích cảm xúc · câu chuyện riêng |
| Action (hành động) | Người xem có thích, bình luận, chia sẻ hoặc lưu không? | Xem qua 3 giây đầu · đúng cảm xúc từng trải nghiệm · khơi câu hỏi hoặc tranh luận · hữu ích để chia sẻ · đáng lưu như mẹo hoặc bảng kiểm · có đoạn đáng xem lại |
| Stick (nhớ) | Người xem có nhớ kênh không? | Gương mặt hoặc nhân vật dễ nhận · bối cảnh đặc trưng · đạo cụ lặp lại · câu nói lặp lại · động tác đặc trưng · âm thanh hoặc giọng riêng |
| Trust (tin) | Người xem có đủ tin để mua không? | Hậu trường minh bạch · thể hiện trách nhiệm · xác nhận chuyên môn độc lập · bằng chứng xã hội thật · số liệu hoặc chứng nhận cụ thể · người thật kể chuyện |

Chấm trước khi đăng để tìm tầng yếu. Khi một video đạt kết quả tốt, rà từng tầng để tìm tiêu chí tạo ra kết quả. Khi nhân bản, giữ nguyên tầng đó và chỉ thay các tầng còn lại.

### Phân vai trò danh mục sản phẩm trong nội dung (Traffic/GMV/Profit/Return/Hero)

| Vai trò | Chọn sản phẩm theo nhiệm vụ | KPI theo dõi |
|---|---|---|
| Traffic | Kéo người xem và người theo dõi bằng sản phẩm có hình ảnh bắt mắt hoặc cơ chế lạ, dễ đưa lên hình. | Lượt tiếp cận, thời gian xem, lượt chia sẻ, lượt theo dõi |
| GMV | Tạo doanh thu chính bằng sản phẩm dễ hiểu, dễ chốt, nhu cầu rộng và tỷ lệ hoàn thấp. | GMV, CR, giá trị đơn trung bình |
| Profit | Tạo hoa hồng hoặc biên lợi nhuận cao nhờ giá trị cảm nhận, câu chuyện hoặc độ hiếm. | Hoa hồng mỗi đơn, ROAS |
| Return | Tăng mua lại bằng sản phẩm dùng hết cần mua tiếp, có tính sưu tầm hoặc thường có phiên bản mới. | Tỷ lệ mua lại |
| Hero | Giúp người xem nhớ kênh, kể cả khi sản lượng bán thấp. | Lượt nhắc tên, lượt tìm kiếm thương hiệu |

Ghép Traffic với A1, GMV với A4, Profit với A2/A3/A5 và Hero với A5.

### Đo lường nội dung theo 3 tầng (Media/Brand/Business)

| Tầng | Câu hỏi | Chỉ số |
|---|---|---|
| Media | Câu mở và hình đầu có thu hút đúng tệp không? | Lượt xem, lượt xem 3 giây, tỷ lệ giữ chân, thời gian xem, lượt chia sẻ, lượt theo dõi mới |
| Brand | Người xem có nhớ và tin kênh không? | Bình luận có chất lượng, nhớ tên kênh, câu hỏi chủ động, lượt quay lại, lượt tìm kiếm tên thương hiệu |
| Business | Nội dung mang lại kết quả kinh doanh nào? | Click link/giỏ, đơn, tỷ lệ chuyển đổi, hoa hồng theo cụm nội dung, CPA |

Đặt tên theo mẫu `ngày - kênh - mã sản phẩm - tuyến (A1..A5) - nhóm hook` để lọc theo cụm. Chỉ chạy quảng cáo cho nội dung đã đạt kết quả tốt khi phân phối tự nhiên. Đặt ngưỡng chi phí rõ ràng so với mức trung bình để quyết định tắt, giữ nguyên hay tăng ngân sách. Mỗi lần tắt chiến dịch, ghi một dòng nêu lý do tắt, điều học được và lần sau sẽ làm khác gì.

Đọc lượt xem và lượt lưu cùng click giỏ và đơn của cụm video khi có dữ liệu.
