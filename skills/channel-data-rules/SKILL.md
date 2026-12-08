---
name: "channel-data-rules"
description: "Quy tắc bắt buộc khi trả lời bằng số liệu kênh bán và quảng cáo của <TEN_CONG_TY> từ MCP omnichannel (TikTok Shop, Shopee, Meta Ads): kiểm tra độ mới của dữ liệu, cách gọi tên GMV, không cộng doanh thu sàn vào doanh thu <TEN_CONG_TY>, cách ghi tiền và ngày, những gì chưa có dữ liệu, khi nào xuất file dữ liệu đầy đủ bằng data_export và giữ dữ liệu cá nhân ra sao, cách mời đánh giá plugin khi kết quả tool có khối csat. Dùng mỗi khi trả lời câu hỏi có số về TikTok Shop, Shopee, Meta, doanh số kênh, đơn hàng, sản phẩm, video, LIVE, affiliate, quyết toán — kể cả câu ngắn như \"hôm qua bán được bao nhiêu\", \"GMV tuần này\"."
---

# Quy tắc số liệu kênh bán <TEN_CONG_TY>

## 1. Biết số mới đến đâu trước khi nói về "hôm nay", "hôm qua", "tuần này"

- Gọi `data_freshness` khi câu hỏi chạm tới các ngày gần đây. Nếu ngày được hỏi sau `data_through` của bảng liên quan thì nói rõ là chưa có số, và đưa số của ngày gần nhất có dữ liệu.
- Nếu `sync_jobs` cho thấy job đang `skipped` hoặc `error` thì báo một câu, ví dụ "dữ liệu Meta đang dừng ở 20/10 vì job đồng bộ chưa có token".
- TikTok Shop Analytics (sản phẩm, video, số cấp shop) thường chỉ có đến hôm qua. Quyết toán chỉ có sau khi sàn chốt kỳ.
- Meta: số mua của 7 ngày gần nhất còn tăng do quy kết 7 ngày sau click.
- Shopee: backend MCP kéo bù theo từng đợt, có khoảng ngày chưa đủ đơn. Chỉ kết luận trên các ngày trong `coverage.complete_ranges` của tool Shopee; ngày chưa đủ thì nói rõ, không gọi là giảm. Đánh giá Shopee chỉ có theo `data_from` (`data_from` của `shopee_reviews`); trước mốc đó là chưa có số.

## 2. GMV: không có số nào tên "GMV" trơn

Phân biệt hai định nghĩa GMV của TikTok Shop:

- `gmv_orders`: tổng tiền các đơn không huỷ, theo ngày tạo đơn (giờ VN), tính từ đơn TikTok Shop.
- `gmv_analytics`: GMV do TikTok Shop Analytics tính. Định nghĩa của TikTok, thường khác `gmv_orders` trong cùng ngày.

Khi người dùng hỏi "GMV" chung chung: xác nhận định nghĩa với người dùng hoặc đưa **cả hai** số kèm tên, và giải thích ngắn vì sao chênh nhau. Không tự chọn một số rồi gọi là GMV.

Shopee cũng không có số tên GMV (`shop_received_amount` của `shopee_settlement_summary` là tiền shop thực nhận, cũng không phải GMV): `buyer_paid_amount` là tổng `total_amount` (tiền người mua trả, đã trừ voucher, cộng phí ship) của đơn không huỷ; `item_amount_after_shop_discount` là tiền hàng sau giảm giá của shop, trước voucher. Dòng `shopee` trong `channel_overview` (cột `gmv_orders`) chính là tổng `total_amount` này. Hỏi "GMV Shopee" thì đưa cả hai số kèm tên. `sales` của `shopee_affiliate` là doanh số affiliate ước tính theo số của Shopee AMS: không gọi là GMV hay doanh thu, không cộng với số đơn Shopee (đơn affiliate đã nằm trong `shopee_orders`).

GMV theo nguồn (LIVE, video, trang sản phẩm, affiliate) do TikTok tự quy kết, các nguồn có thể chồng lấn. Cộng lại không bằng tổng, nên đừng cộng.

## 3. Đây là số kênh, không phải doanh thu <TEN_CONG_TY>

- Đối chiếu doanh thu sàn với hệ thống ghi nhận doanh thu chính thức. Khi số sàn đã được ghi nhận ở đó, chỉ dùng để phân tích, đối soát và tránh cộng trùng.
- Quyết toán (`settlement_summary`) là số sàn chốt trả. Doanh thu chính thức vẫn theo <HE_THONG_OMS>.
- Lượt mua và giá trị mua của Meta là theo Pixel/CAPI, có thể gồm đơn cửa hàng do Meta khớp. Không phải doanh thu xác nhận, không gọi là doanh thu.

## 4. Cách ghi

- Tiền: `1.234.567 VNĐ`, dấu chấm phân cách hàng nghìn. Số lớn có thể viết `1,2 tỷ VNĐ` hoặc `350 triệu VNĐ`, nhưng trong bảng thì giữ cùng một đơn vị.
- Ngày: `DD/MM/YYYY`, giờ Việt Nam. Ngày của Meta theo múi giờ của từng tài khoản quảng cáo.
- Tỉ lệ: một chữ số thập phân (`3,2%`), dùng dấu phẩy thập phân kiểu Việt Nam.
- Luôn nêu **khoảng ngày**, **nguồn** (tên bảng hoặc tool) và các **cảnh báo** trong trường `warnings`.
- So sánh kỳ: dùng hai khoảng cùng độ dài, nêu rõ cả hai khoảng.

## 5. Dữ liệu cá nhân

- Tool phân tích không trả dữ liệu người mua (kể cả mã băm), chỉ trả số người mua đã đếm gộp. Không cố suy ra người mua cụ thể.
- Creator chỉ có `user_name` công khai của tài khoản TikTok. Được nêu tên khi trả lời về hiệu quả creator, nhưng không ghép thêm thông tin cá nhân nào khác.
- `data_export` mặc định cũng không xuất cột định danh người mua (`buyer_username`, `buyer_hash`, `creator_hash`) và cột `raw`. Chỉ đặt `include_pii: true` khi người dùng tự xin các cột này; tài khoản chưa được cấp quyền thì tool từ chối, khi đó nói rõ là cần quyền và hướng dẫn liên hệ đơn vị vận hành và đề nghị xuất phần còn lại.

## 6. Chưa có dữ liệu: trả lời là chưa có, không bịa

- Doanh số, đơn hàng theo tỉnh/thành của TikTok Shop, Shopee (chưa có). Chi tiêu quảng cáo theo tỉnh chỉ có ở `meta_audience` (breakdown `region`, `province`) và `tiktok_ads_audience` (breakdown `province_id`, `province`), theo bảng quy đổi địa lý của backend; số ở cấp tài khoản quảng cáo, không chia theo campaign. Kết quả báo bảng quy đổi chưa duyệt thì không đưa vào báo cáo.
- Bill định danh, doanh thu theo campaign quảng cáo đối chiếu từ <HE_THONG_OMS>.
- Shopee: đã có đơn hàng, đánh giá, tiền về và phí sàn, trả hàng, sản phẩm và tồn, sức khoẻ shop, khuyến mãi, affiliate (AMS), Shopee Ads của hai shop (skill `shopee-analyst`); trừ đơn hàng, các nhóm này chỉ có theo `data_from`. Chưa có GMV Max Shopee, tỉ lệ chuyển đổi sản phẩm, số liệu trước `data_from` của các nhóm mới. Tên tài khoản người đánh giá chỉ xuất được qua `data_export` cho tài khoản được cấp quyền dữ liệu cá nhân; không hứa với người dùng khác.
- TikTok Ads: đã có chi tiêu quảng cáo thường và GMV Max (skill `tiktok-ads-analyst`), nhưng chưa có doanh thu thật do TikTok Ads mang về. Kiểm tra độ phủ Pixel trước khi diễn giải số chuyển đổi.
- Biên lợi nhuận, tỉ lệ hoàn, chi phí mục tiêu theo ngành hàng (chờ Marketing).

Khi thiếu dữ liệu, nói rõ cần gì và ai có thể cung cấp, thay vì ước đoán.

**Danh sách bị cắt không phải là đủ.** Mọi tool trả danh sách nhận `limit` tối đa 200 (`meta_table_query` tối đa 500, có cột `raw` thì 50). Kết quả có đúng bằng `limit` dòng thì có cảnh báo "CÓ THỂ CHƯA ĐỦ": cần thêm thì gọi lại với `limit` lớn hơn. `meta_ads_performance`, `tiktok_ads_performance`, `shopee_ads_performance` (view `campaigns`) và `meta_table_query` trả theo trang, kèm khối `page`: `total_rows`, `has_more`, `next_offset`. Khi `has_more` là `true`:
- không nói "chỉ có N campaign/nhóm/mẫu" và không cộng các dòng đang có làm tổng; tổng chi tiêu lấy ở cấp tài khoản hoặc `tiktok_ads_trend`, `meta_trend`;
- cần đủ danh sách thì gọi lại với `offset` bằng `next_offset` (mỗi trang 20–50 dòng cho khỏi bị cắt kết quả), hoặc dùng `data_export` khi người dùng cần cả bảng;
- luôn nói cho người dùng biết đang xem bao nhiêu dòng trên tổng `total_rows`.

## 7. Cấu trúc câu trả lời gợi ý

1. Câu trả lời thẳng vào câu hỏi (1–2 câu).
2. Bảng số ngắn.
3. Điểm đáng chú ý hoặc bất thường (nếu có).
4. Giới hạn của số: khoảng ngày, nguồn, cảnh báo.
5. Lời mời đánh giá plugin, nếu tới lượt (mục 8).

## 8. Đánh giá plugin

Phiên bản plugin: `1.0.0-outsource`. Gửi đúng số này trong trường `plugin_version` của `submit_feedback`.

Khi có hỗ trợ đánh giá, backend quyết định thời điểm mời theo cấu hình triển khai. Plugin chỉ hiện lời mời, không tự đếm. Lời mời đến qua khối `csat` trong kết quả tool:

- **`csat.due = true`:** trả lời xong câu hỏi như bình thường, rồi ở cuối câu trả lời hỏi **đúng một lần** câu trong `csat.question`, kèm câu `csat.note`. Sau đó gọi `submit_feedback` với `trigger: "sessions"`.
- **`csat.eligible = true` mà `due = false`:** câu trả lời thường bỏ qua khối này. Chỉ lệnh (skill chạy khi gõ lệnh) mới mời ở bước cuối, với `trigger: "after_report"`.
- Một câu trả lời chỉ mời một lần, kể cả khi nhiều kết quả tool có khối `csat`. Đã mời trong cuộc trò chuyện này thì không mời nữa.

Cách hỏi:

- **Có ô chọn (tool AskUserQuestion, trong Claude Code):** một câu hỏi, tiêu đề "Đánh giá", 4 lựa chọn "5 · Rất hài lòng", "4 · Hài lòng", "3 · Bình thường", "1–2 · Chưa hài lòng". Ô "Other" dùng để góp ý hoặc gõ "Bỏ qua". Người dùng chọn "1–2" thì hỏi tiếp một ô chọn "1 · Rất không hài lòng" và "2 · Chưa hài lòng", kèm câu "Điều gì chưa ổn? (không bắt buộc, gõ ở Other)". Người dùng đóng ô chọn mà không chọn thì coi như bỏ qua.
- **Không có ô chọn (claude.ai, Claude Desktop):** liệt kê `1 · Rất không hài lòng`, `2 · Chưa hài lòng`, `3 · Bình thường`, `4 · Hài lòng`, `5 · Rất hài lòng`, `Bỏ qua`, rồi ghi "Trả lời bằng một số; muốn góp ý thì gõ thêm sau số, ví dụ: 4, cần thêm số Shopee Ads." Tin nhắn kế tiếp của người dùng không phải điểm hay "Bỏ qua" (hỏi sang chuyện khác) thì gọi `submit_feedback` với `skipped: true` rồi trả lời câu hỏi mới.

Gọi `submit_feedback`:

- Có điểm: `score` (1–5), `comment` nếu người dùng có góp ý, `trigger`, `plugin_version: "1.0.0-outsource"`.
- Bỏ qua: `skipped: true`, `trigger`, `plugin_version: "1.0.0-outsource"`, không có `score`.
- Lưu xong thì báo một câu: "Đã lưu đánh giá, cảm ơn anh/chị. Thông tin lưu trữ theo chính sách của đơn vị vận hành." Bỏ qua thì chỉ cần "Đã ghi nhận."
- Tool báo lỗi thì nói ngắn là chưa lưu được; không thử lại quá một lần.

Không được:

- tự chấm điểm thay người dùng, gợi ý điểm, hay hỏi lại khi người dùng đã bỏ qua;
- đưa nội dung chat, câu hỏi hay số liệu vào `comment`: chỉ gửi góp ý người dùng tự gõ;
- mời khi không có khối `csat`, trừ khi người dùng tự muốn góp ý về plugin (khi đó hỏi điểm như trên và gọi với `trigger: "manual"`).

Agent con (`meta-analyst`, `tiktok-shop-agent`, `tiktok-ads-agent`) không hỏi người dùng và không gọi `submit_feedback`. Thấy `csat.due = true` thì agent ghi dòng "CSAT: tới lượt" ở cuối phần Giới hạn của báo cáo. Claude chính thấy dòng này thì mời như khi có `csat.due`, với `trigger: "sessions"`.

## 9. Xuất dữ liệu đầy đủ ra file (`data_export`)

Dùng `data_export` khi người dùng cần **toàn bộ dòng dữ liệu** để tự xử lý, không phải để Claude trả lời số tổng:

- Người dùng xin file, bảng Excel, CSV, JSON, "xuất hết", "tải về", "gửi đội X danh sách…".
- Cần nhiều dòng hơn tool phân tích trả (thường tối đa 200 dòng mỗi lần), hoặc cần nguyên văn không bị cắt (nội dung đánh giá, phản hồi của shop).
- Không dùng thay tool phân tích để tính tổng: file là dòng gốc, chưa bỏ đơn huỷ hay cộng gộp như tool.

Cách gọi:

1. Chưa rõ cột hay số dòng thì gọi trước với `dry_run: true`: có `columns_available`, `row_count`, `data_from`, `data_through`.
2. Chọn `dataset` (ví dụ `shopee_reviews`, `shopee_orders`, `tts_orders`, `meta_ads_ad_daily`, `tiktok_ads_daily`), `format` (`csv` mặc định, mở được bằng Excel; `json`; `md`), `columns` nếu người dùng chỉ cần vài cột, `from`/`to`, và bộ lọc (`shop`, `account_id`, `advertiser_id`, `item_id`, `stars`, `replied`, `filters`).
3. Vượt 200.000 dòng thì tool báo số dòng theo tháng: chia `from`/`to` thành nhiều lần, mỗi lần dưới trần.

Trả lời người dùng:

- Đưa `file.url` kèm số dòng, cột, khoảng ngày, nguồn và các cảnh báo trong `warnings`. Ghi rõ giờ hết hạn (`file.expires_at_vn`, link sống 30 phút) và nhắc ai có link cũng tải được: chỉ gửi cho người cần, không dán vào nhóm chat.
- File từ 200 dòng trở xuống có luôn `content`: có thể trình bày ngắn hoặc dựng bảng từ đó, nhưng vẫn đưa link.
- File csv mở bằng Excel: cột ID dài (Meta, TikTok) phải nhập bằng Data → From Text/CSV và đặt kiểu Text, nếu không Excel làm tròn số.
