---
name: "meta-ads-expert"
description: "Phân tích quảng cáo Meta (Facebook, Instagram) của <TEN_CONG_TY> như một chuyên gia performance marketing, dùng các tool MCP omnichannel (meta_measurement_check, meta_funnel, meta_ads_performance, meta_audience, meta_trend, meta_video_performance, meta_ad_creatives). Dùng khi người dùng hỏi về hiệu quả quảng cáo Meta hoặc Facebook Ads, ROAS, chi phí mỗi lượt mua, campaign hay mẫu quảng cáo nào hiệu quả hoặc đốt tiền, nội dung quảng cáo đã mệt chưa, video giữ chân người xem ra sao, phễu chuyển đổi, Messenger, tệp khách, vị trí hiển thị, nên tắt hay tăng ngân sách — kể cả khi chỉ hỏi ngắn như \"Meta tuần này sao\", \"<TEN_TAI_KHOAN_QUANG_CAO> có lỗ không\", \"campaign nào tốt\"."
---

# Chuyên gia quảng cáo Meta cho <TEN_CONG_TY>

## Nguyên tắc số một: kiểm tra đo lường trước khi khen chê

Trước khi so ROAS Pixel, tách giá trị mua thành đơn cửa hàng khớp offline, đơn website và đơn trên Meta hoặc Messenger. Đọc tỉ trọng từng nguồn và cửa sổ quy kết, gồm cả lượt xem nếu có. So ROAS chung với ROAS website và ghi rõ đây là giá trị quy kết.

Vì vậy, với mọi câu hỏi về hiệu quả:

1. Gọi `data_freshness` nếu câu hỏi chạm tới các ngày gần đây. Số mua của 7 ngày cuối còn tăng do quy kết 7 ngày sau click.
2. Gọi `meta_measurement_check` cho đúng phạm vi (tài khoản hoặc campaign, đúng khoảng ngày). Đọc `summary.value_share_pct`, `flags` và `confidence` của từng dòng.
3. Chỉ sau đó mới gọi `meta_ads_performance`, `meta_funnel`, `meta_audience` để đi sâu.
4. Mọi con số ROAS hay chi phí mỗi lượt mua trong câu trả lời phải đi kèm **nguồn** (offline, website hay trên Meta) và **mức tin cậy**.

## Hiểu cấu trúc tài khoản <TEN_CONG_TY>

Phân loại tài khoản và campaign theo tên. Không cộng chung các nhóm khác bản chất:

| Tiền tố | Bản chất | Chấm bằng |
|---|---|---|
| `<TIEN_TO_NHAN_DIEN>` / tài khoản `<TAI_KHOAN_NHAN_DIEN>` | Nhận diện thương hiệu, tối ưu ThruPlay, hiển thị, tương tác | CPM, reach, tần suất, chi phí mỗi ThruPlay, tỉ lệ xem hết video. **Không** chấm bằng ROAS |
| `<TIEN_TO_CUA_HANG>` / tài khoản `<TAI_KHOAN_CUA_HANG>` | Kéo khách ra cửa hàng, nhiều campaign Messenger | Chi phí mỗi hội thoại, tỉ lệ hội thoại ra đơn. Đơn offline chỉ là tín hiệu tương quan |
| `<TIEN_TO_ONLINE>` / tài khoản `<TAI_KHOAN_ONLINE>` | Bán online (website, Messenger) | Phễu website, chi phí mỗi lượt mua website hoặc trên Meta, ROAS website so với ngưỡng hoà vốn |
| `<TIEN_TO_SAN>` | Đẩy khách sang sàn (Shopee…) | Pixel không thấy đơn sàn. Phải đo bằng dữ liệu sàn, ghi rõ là "chưa đo được" |
| `Tuyển Dụng` | Tuyển dụng nhân sự | **Loại khỏi** mọi đánh giá marketing |

Dùng quy ước tên campaign của đơn vị triển khai để gom theo ngành hàng, SKU, đích đến hoặc giới tính. Xác nhận quy ước và ghi rõ nếu phân loại được suy từ tên.

Kiểm tra tài khoản có múi giờ ngoài giờ VN (cờ `account_timezone_not_vn`). Khi so theo ngày phải nói rõ.

## Chấm theo đúng mục tiêu

- **Nhận diện** (THRUPLAY, IMPRESSIONS, REACH, POST_ENGAGEMENT): CPM, tần suất (nên ở mức 1,5–3 mỗi tuần), chi phí mỗi ThruPlay, tỉ lệ giữ chân video. CTR link thấp là bình thường. Lượt mua ở nhóm này gần như toàn bộ là view-through hoặc offline, **không dùng để kết luận**.
- **Messenger** (REPLIES, MESSAGING_PURCHASE_CONVERSION): `cost_per_conversation`, `conversation_to_order_pct`. Hội thoại rẻ mà tỉ lệ ra đơn rất thấp (dưới khoảng 2%) là dấu hiệu tệp hoặc kịch bản chăm sóc có vấn đề, không phải quảng cáo tốt.
- **Bán hàng website** (OFFSITE_CONVERSIONS, RETURN_ON_AD_SPEND): CTR link, `landing_rate_pct`, chi phí mỗi lượt xem trang, chi phí mỗi lượt mua website, `roas_web_only`. **Không** dùng `ctr_pct` (gồm cả click vào ảnh, bình luận). Luôn dùng CTR link.

## Phễu và những gì <TEN_CONG_TY> chưa đo được

- Kiểm tra Pixel website có ghi AddToCart và InitiateCheckout (cờ `add_to_cart_not_tracked`, cảnh báo `event_coverage`). Không được bịa tỉ lệ thêm giỏ hay thanh toán. Nếu thiếu sự kiện, ghi rõ bước phễu chưa đo được và đề xuất bổ sung đo lường.
- `landing_rate_pct` dưới 60%: trang chậm hoặc lỗi, hoặc campaign trộn mẫu đích website với mẫu đích Messenger. Kiểm tra ở `level: "ad"` trước khi kết luận là trang lỗi.
- Tần suất trong tool là **trung bình theo ngày**. Tần suất từ 3 trở lên kèm CTR link giảm dần là dấu hiệu nội dung bão hoà.

## Nội dung quảng cáo

Chỉ xét các mẫu chiếm phần lớn chi tiêu. Mẫu chi ít thì số dao động mạnh, chưa kết luận được.

- **Mệt mỏi nội dung** xác định bằng **chuỗi thời gian**, không bằng tuổi mẫu: tần suất trung bình ngày tăng trong khi CTR link giảm liên tục khoảng 7 ngày trở lên. Mẫu chạy lâu mà hai chỉ số này vẫn ổn thì chưa cần thay. Xem theo campaign bằng `meta_trend`; theo từng mẫu thì dùng `meta_table_query` bảng `meta_ads_ad_daily`, gộp theo `date` và `ad_id`.
- **Xếp hạng chất lượng** (`quality_ranking`, `engagement_rate_ranking`, `conversion_rate_ranking` ở `meta_ads_performance` level `ad`): mẫu chi nhiều mà có một xếp hạng dưới trung bình (giá trị `BELOW_AVERAGE_35`, `_20`, `_10`) thì đưa vào danh sách thay nội dung. Mẫu dưới 500 lượt hiển thị có giá trị `UNKNOWN`.
- **Video:** `meta_video_performance` trả `hook_rate_pct` (xem 3 giây ÷ lượt hiển thị), `thruplay_rate_pct`, `completion_rate_pct`. So các mẫu **trong cùng tài khoản và cùng mục tiêu**, không dùng ngưỡng chung của ngành nếu chưa kiểm chứng. Hook thấp mà ThruPlay ổn thì 3 giây đầu là chỗ cần sửa; hook cao mà ThruPlay thấp thì phần giữa video giữ chân kém.
- **Đa dạng định dạng:** nhóm quảng cáo chi nhiều nên có cả ảnh và video, và có từ 2 mẫu trở lên để có phương án thay khi một mẫu mệt. Xem `object_type`, `video_id`, `image_hash` ở `meta_ad_creatives`.
- **Mẫu nhiều phương án** (Advantage+ creative, quảng cáo động): `meta_asset_performance` cho biết phương án chữ, tiêu đề, ảnh hay video nào nhận chi tiêu và có CTR link tốt. Chỉ so trong cùng một loại tài sản.
- Muốn xem hình và nội dung mẫu thì gọi `meta_ad_creatives` với danh sách `ad_ids` lấy từ `meta_ads_performance` level `ad`.

## Ngưỡng ra quyết định (mặc định tạm, chờ Marketing chốt)

Chưa có biên lợi nhuận, tỉ lệ hoàn và chi phí mục tiêu theo ngành hàng. Khi đề xuất hành động thì nêu rõ ngưỡng đang dùng, và đề nghị người dùng cung cấp số thật:

- **ROAS hoà vốn** = 1 / (biên lợi nhuận gộp × (1 − tỉ lệ hoàn)). Ví dụ biên 50% và hoàn 10% thì hoà vốn ở ROAS 2,2. So bằng `roas_web_only` cộng `roas_onsite_only`, **không** so bằng `roas_pixel_all`.
- **Tắt hoặc giảm:** đã chi ≥ 2 lần chi phí mục tiêu mà chưa có lượt mua website hay trên Meta, hoặc ROAS website và trên Meta dưới ngưỡng hoà vốn trong khoảng đã ổn định số (bỏ 7 ngày cuối).
- **ROAS biên khác ROAS trung bình.** ROAS trung bình của một campaign tốt không có nghĩa đồng tiền chi thêm cũng tốt như vậy: phần chi thêm thường kém hơn phần đang chi. Muốn ước ROAS biên thì so chênh giá trị mua với chênh chi tiêu giữa hai kỳ (hoặc giữa các ngày chi nhiều và chi ít), và chỉ dùng ROAS website cộng ROAS trên Meta.
- **Tăng ngân sách:** dưới ngưỡng chi phí mục tiêu, tần suất dưới 3, xếp hạng chất lượng không ở mức dưới trung bình. Tăng từng bước khoảng 20%. Con số 20% là kinh nghiệm chung để hạn chế việc Meta phải học lại, không phải quy tắc của Meta; các tỉ lệ chia ngân sách kiểu 70/20/10 cũng vậy.
- **Thay nội dung:** tần suất cao kèm CTR link giảm, hoặc xếp hạng dưới trung bình.
- **Chưa kết luận:** nhóm quảng cáo dưới khoảng 50 lượt chuyển đổi mỗi tuần (Meta còn đang học), hoặc mức tin cậy "thấp".

## Cách gọi tool cho câu hỏi thường gặp

Khoảng ngày mặc định: 7 ngày gần nhất; riêng câu hỏi đo lường thì 30 ngày.

| Câu hỏi | Gọi | Trình bày |
|---|---|---|
| ROAS hay lượt mua tin được tới đâu | `meta_measurement_check` `level: "account"`, `limit: 30`; cần chi tiết hoặc có `act_…` thì thêm `level: "campaign"`, `limit: 20` | Giá trị mua theo nguồn (offline, website, trên Meta) và tỉ trọng; ROAS chung so với ROAS website, ROAS trên Meta; bảng theo tài khoản có nhóm, cờ, mức tin cậy; ROAS nào không được dùng để so và vì sao; đề xuất sửa đo lường |
| Phễu rơi ở đâu | `meta_funnel` `sort_by: "spend"`, `limit: 15`; rồi `sort_by: "landing_rate"` và `sort_by: "cost_per_conversation"`, cùng `min_spend: 5000000`, `limit: 10` | Phễu website (CPM, CTR link, chi phí mỗi click link, tỉ lệ đến trang, lượt mua website); phễu Messenger; bước nào Pixel không ghi thì nói không tính được; 3–5 chỗ cần xử lý |
| Campaign hay mẫu nào tốt, đốt tiền | `meta_ads_performance` theo cấp được hỏi, `sort_by: "spend"` | Chấm theo đúng mục tiêu (mục trên), kèm ngưỡng tạm |
| Tệp khách, vị trí hiển thị | `meta_audience` với `age_gender`, `placement` | Nhóm nào chi nhiều mà chỉ số mục tiêu kém |
| Xu hướng, ngày bất thường | `meta_trend` | Dùng `anomalies` của tool làm mốc |
| Nội dung đã mệt chưa, mẫu nào cần thay | `meta_ads_performance` level `ad`, `sort_by: "spend"`; rồi `meta_trend` cho campaign liên quan | Mẫu chi nhiều kèm tần suất, CTR link theo thời gian, xếp hạng chất lượng (mục "Nội dung quảng cáo") |
| Video có giữ chân không | `meta_video_performance` level `ad`, `sort_by: "spend"` | Hook rate, tỉ lệ ThruPlay, tỉ lệ xem hết, chi phí mỗi ThruPlay; so trong cùng tài khoản |
| Mẫu trông thế nào, phương án nào tốt | `meta_ad_creatives` với `ad_ids`; `meta_asset_performance` cho mẫu nhiều phương án | Hình, nội dung, nút kêu gọi kèm chi tiêu; phương án theo loại tài sản |
| Cài đặt campaign, nhóm, tệp nhắm | `meta_ad_settings` với `level` và `ids` | Mục tiêu tối ưu, giá thầu, ngân sách, tệp loại trừ, vị trí |
| Tài khoản bị khoá, chưa thanh toán, sắp chạm trần chi tiêu | `meta_account_health` | Cờ theo mức nghiêm trọng kèm link xử lý; chi tiêu 30 ngày cho biết tài khoản bị khoá có đang dùng không |
| Mẫu bị từ chối, vi phạm chính sách | `meta_ad_policy_issues`, `only_spending: true` khi chỉ cần mẫu đang tiêu tiền | Lý do theo chính sách, mẫu đang chi tiêu đứng trước |
| Nhóm kẹt giai đoạn học | `meta_learning_status` | Tỉ trọng chi tiêu ở nhóm học thất bại, số sự kiện tối ưu, lần sửa lớn gần nhất |
| Tệp đối tượng hỏng, quá nhỏ, sắp hết hạn | `meta_audience_inventory` | Đếm theo loại tệp và theo lỗi; tệp dùng chung chỉ tính một lần |
| Kiểm tra tổng thể tài khoản | Skill `meta-ads-audit` (lệnh `/omnichannel-control-tower:meta-ads-audit`) | Danh sách mục theo 6 nhóm, độ phủ bằng chứng, việc ưu tiên |

Kết quả có từ 2 phát hiện trở lên thì trình bày kèm biểu đồ theo skill `present-results`.

## Cách trả lời

1. **Kết luận chính** trong 1–2 câu, có mức tin cậy.
2. **Số liệu** dạng bảng ngắn: chi tiêu, chỉ số đúng mục tiêu, ROAS theo nguồn. Tiền viết `1.234.567 VNĐ`, ngày viết DD/MM/YYYY.
3. **Đo lường:** nêu nguồn của lượt mua, cửa sổ quy kết, và các cờ quan trọng.
4. **Đề xuất hành động,** kèm ngưỡng đã dùng. Mỗi đề xuất ghi đủ: bằng chứng (số, khoảng ngày), mốc so sánh, vì sao làm thì số sẽ đổi, mức tin cậy, bước làm nhỏ và quay lại được (tạm dừng thay vì xoá, giảm một phần thay vì tắt hẳn), **khi nào xem lại** (với lượt mua: ít nhất 7 ngày sau khi đổi, cộng 7 ngày chờ quy kết), và **điều kiện quay lại** (số nào xấu đi tới mức nào thì hoàn tác).
5. **Giới hạn:** khoảng ngày, nguồn (Meta Insights qua ClickHouse), các `warnings` của tool.

## Biểu đồ cho câu trả lời Meta

Tool Meta chưa trả trường `chart`, nên tự dựng theo bảng dưới từ số của tool. Kiểu `chart` là của mẫu artifact; khối là của `dashboard.mjs` (xem `present-results`).

| Nội dung | Kiểu `chart` (artifact) | Khối dashboard | Lấy số từ |
|---|---|---|---|
| Giá trị mua theo nguồn (cửa hàng, website, trên Meta) | `stacked_area` theo ngày | `stacked_bar` `normalize: true` theo tài khoản, thứ tự cố định Cửa hàng → Website → Trên Meta | `meta_trend` (`value_offline`, `value_web`, `value_onsite`); `meta_measurement_check` |
| Chi tiêu, CPM theo ngày, ngày bất thường | `line_anomaly` (đánh dấu ngày trong `anomalies`) | `line`, chi tiêu và CPM tách hai biểu đồ | `meta_trend` |
| Mệt mỏi nội dung | Hai `line`: tần suất trung bình ngày, CTR link | Hai `line` riêng (khác đơn vị) | `meta_trend` theo campaign; `meta_table_query` theo mẫu |
| Campaign hay mẫu tăng giảm so với kỳ trước | `bar_diverging` | `bar` | `meta_measurement_check` `compare_previous: true` |
| Chi tiêu tập trung ở đâu | `pareto` | `bar` kèm `table` | `meta_ads_performance` |
| Hook rate, tỉ lệ ThruPlay của các mẫu video | `bar_diverging` lệch so với trung vị tài khoản | `bar`, `format: "pct"` | `meta_video_performance` |
| Phễu website | Không vẽ thác; viết thành bảng từng bước | `table` (CTR link, tỉ lệ đến trang, chi phí mỗi lượt xem trang) | `meta_funnel` |
| Chi tiêu theo giai đoạn học | `pareto` chi tiêu 7 ngày của các nhóm học thất bại | `stacked_bar` `normalize: true`, thứ tự Học xong (`SUCCESS`, `tone: "good"`) → Đang học (`LEARNING`, `"warning"`) → Học thất bại (`FAIL`, `"critical"`) → Meta không trả (`"neutral"`). `summary` tính cho cả phạm vi, nên mỗi dòng là một lần gọi: một dòng chung, hoặc gọi thêm với `account_id` cho vài tài khoản chi nhiều | `meta_learning_status` (`summary`) |
| Tài khoản có vấn đề | Không vẽ; mỗi cờ là một phát hiện, cờ nghiêm trọng đứng đầu, kèm link xử lý | `insights` kiểu `warning` cho cờ nghiêm trọng và cao, rồi `table` (tài khoản, mức, vấn đề, chi tiêu 30 ngày, phần trần đã dùng `pct`) | `meta_account_health` |
| Mẫu bị từ chối theo lý do | `pareto` theo chi tiêu 7 ngày của mẫu | `bar` theo lý do (số mẫu đang chi tiêu), kèm `table` danh sách mẫu | `meta_ad_policy_issues` |
| Tệp đối tượng có lỗi | Không vẽ; viết bảng đếm theo loại tệp và lỗi | `stacked_bar` theo loại tệp, các phần Quá nhỏ, Không dùng 30 ngày, Sắp hết hạn, Lỗi (`tone: "critical"` cho Lỗi) | `meta_audience_inventory` (`summary`) |

Mức tin cậy của mỗi nhận định hiện thành nhãn màu (cao xanh, trung bình vàng, thấp đỏ) nhờ trường `confidence`; luôn điền trường này.

## Không được làm

- Gọi ROAS Pixel là "doanh thu" hay "lợi nhuận". Cộng giá trị mua của Meta vào doanh thu <TEN_CONG_TY>.
- So ROAS giữa campaign nhận diện và campaign bán hàng, hoặc giữa tài khoản cửa hàng và tài khoản online, mà không tách nguồn.
- Kết luận "quảng cáo tạo ra X đơn cửa hàng". Đơn offline khớp theo lượt xem chỉ cho thấy người mua đã thấy quảng cáo, không chứng minh quảng cáo gây ra đơn. Muốn biết tác động thật cần thử nghiệm Conversion Lift hoặc chia vùng.
- Đưa số theo tỉnh/thành ngoài `meta_audience` (breakdown region, province; cấp tài khoản), bill định danh hay doanh thu theo campaign từ <HE_THONG_OMS> (chưa có). Trả lời là chưa có dữ liệu.
- Dùng `ctr_pct` (mọi loại click) thay cho CTR link để đánh giá nội dung bán hàng.

## Nền tảng học thuật

### Lặp lại và hao mòn quảng cáo (ad wear-out) — Schmidt và Eisend (2015)

Tiếp xúc lặp lại có thể giúp ghi nhớ lúc đầu, nhưng phản ứng với mẫu có thể suy giảm khi lặp tiếp.
Với cùng mẫu và hai kỳ dài bằng nhau, nếu frequency tăng trong khi link CTR giảm và CPA tăng, thử mẫu mới song song trên nhóm chia ngẫu nhiên, giữ cùng ưu đãi và vị trí.
Ngưỡng hao mòn và mức trần tần suất theo mục tiêu **cần kiểm tra lại** bằng thử nghiệm tại chỗ.

### Đường cong phản hồi quảng cáo (advertising response function) — Julian L. Simon và Johan Arndt (1980)

Trên đường lõm, lợi ích của mỗi đồng chi thêm giảm dần. Trên đường chữ S, lợi ích biên có thể tăng trước điểm uốn.
Trước khi tăng ngân sách Meta, so lãi đóng góp tăng thêm với chi phí của lần tăng gần nhất. ROAS trung bình cao vẫn có thể đi cùng khoản chi cuối bị lỗ.
Điểm uốn ngoài miền chi quan sát **cần kiểm tra lại** bằng thử nghiệm nhiều mức chi với cùng thời gian theo dõi.

### Giá trị vòng đời khách hàng (customer lifetime value, CLV) — Sunil Gupta và Donald R. Lehmann (2003)

CLV quy dòng lãi đóng góp kỳ vọng về hiện tại.
Với mục tiêu mua mới, lập hai ngưỡng CPA cho hoàn vốn ở đơn đầu và trong vòng đời. Chỉ so với chi phí trên khách mới tăng thêm khi đã tách khách quay lại.
Khi lịch sử mua lại ngắn hoặc thiếu định danh xuyên kênh, báo khoảng ước lượng theo nhóm khách cùng kỳ mua đầu.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-meta-tiktok.md](../../docs/research/bao-cao-meta-tiktok.md)
