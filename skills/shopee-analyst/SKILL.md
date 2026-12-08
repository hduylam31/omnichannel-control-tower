---
name: "shopee-analyst"
description: "Phân tích Shopee của <TEN_CONG_TY> (<TEN_SHOP_1>, <TEN_SHOP_2>) qua MCP omnichannel: đơn hàng (shopee_orders_overview, shopee_top_products, shopee_cancellations_returns), đánh giá (shopee_reviews), tiền về và phí sàn (shopee_settlement_summary), trả hàng và hoàn tiền (shopee_returns), sản phẩm và tồn kho (shopee_inventory), sức khoẻ shop (shopee_shop_health), khuyến mãi (shopee_promotions), affiliate Shopee (shopee_affiliate), quảng cáo Shopee Ads (shopee_ads_performance), xuất file đánh giá, đơn hàng (data_export). Dùng khi người dùng hỏi về Shopee: bán thế nào, shop nào tăng giảm, mẫu nào bán chạy, vì sao huỷ hay trả nhiều, phí sàn bao nhiêu, tiền về bao nhiêu, mẫu nào sắp hết hàng, shop có bị phạt không, voucher hay flash sale nào hiệu quả, affiliate hay Live/Video nào ra đơn, hoa hồng affiliate bao nhiêu, Shopee Ads tiêu bao nhiêu, ROAS, chiến dịch nào đốt tiền, khách chê gì; kể cả câu ngắn như \"Shopee tuần này sao\", \"<TEN_SHOP_2> bán được bao nhiêu\"."
---

# Phân tích Shopee cho <TEN_CONG_TY>

## Hai shop

| `shop` | Tên | shop_id |
|---|---|---|
| `<MA_SHOP_1>` | <TEN_SHOP_1> (shop chính) | <SHOP_ID_1> |
| `<MA_SHOP_2>` | <TEN_SHOP_2> | <SHOP_ID_2> |

Không truyền `shop` (hoặc `all`) là cộng cả hai shop; kết quả vẫn có `by_shop` để so từng shop. Người dùng nói "Shopee" chung chung thì trả lời cả hai shop và tách số từng shop.

## Đọc độ phủ trước khi nói số

backend MCP đang kéo bù Shopee theo từng đợt, nên có những khoảng ngày chưa đủ đơn. Mỗi tool đơn hàng trả `coverage`:

- `complete_ranges`: các khoảng ngày (theo ngày tạo đơn) đã kéo đủ. Chỉ kết luận trên các ngày này.
- `incomplete_ranges`: các ngày còn thiếu đơn. Số của các ngày này thấp hơn thực tế; đừng gọi là "giảm".
- Khi `compare_previous` cho `comparable: false`, không nêu % tăng giảm như một kết luận. Nói rõ kỳ nào chưa đủ, rồi đề nghị so hai kỳ cùng nằm trong `complete_ranges`.

Nếu người dùng hỏi đúng khoảng chưa đủ, trả lời thẳng: "Shopee chưa có đủ đơn cho <khoảng>, backend MCP đang kéo bù", rồi đưa khoảng gần nhất đã đủ.

Khi so cùng kỳ, so theo quý hoặc từ đầu năm, luôn đọc `coverage` của lần gọi để xác định phần dữ liệu đầy đủ.

## Đánh giá: có số theo `data_from`

- Kiểm tra lịch đồng bộ và `data_from` trong `shopee_reviews`. Nếu kỳ hỏi bắt đầu sớm hơn thì nêu ngày bắt đầu có dữ liệu và tránh so với kỳ thiếu dữ liệu.
- Đánh giá của ngày gần nhất có thể chưa đủ vì job chạy mỗi ngày một lượt; xem `last_pulled_at_vn`.
- `replied_pct` gần 100% nhiều khả năng do phản hồi tự động theo mẫu. Xem `distinct_reply_texts`: số này rất nhỏ so với số đánh giá đã phản hồi thì không khen "shop phản hồi đầy đủ". Với đánh giá xấu, đọc `reply_text` để xem shop đã trả lời đúng ý chê chưa.
- `shopee_reviews` không trả tên tài khoản người đánh giá và cắt nội dung (500 ký tự đánh giá, 300 ký tự phản hồi), tối đa 200 dòng. Cần toàn bộ đánh giá nguyên văn thì dùng `data_export` (mục "Xuất file" dưới đây). Tên tài khoản người đánh giá chỉ xuất được cho tài khoản được cấp quyền dữ liệu cá nhân; không hứa với người khác. Muốn theo dõi một đánh giá thì dùng `order_sn` và nội dung đánh giá.

## Tiền về, trả hàng, tồn kho, sức khoẻ shop, khuyến mãi: có theo `data_from`

- Kiểm tra lịch đồng bộ và phạm vi của từng nhóm. Tool trả `available: false` khi backend chưa có dữ liệu cho nhóm đó. Báo chưa có số và tránh diễn giải thành 0.
- Kỳ hỏi bắt đầu trước ngày có dữ liệu thì tool cảnh báo kèm `data_from`; không so với kỳ trước mốc đó.
- Tồn kho, trạng thái sản phẩm, sức khoẻ shop, trạng thái khuyến mãi là ảnh chụp tại lần kéo gần nhất, không phải lịch sử đầy đủ.
- Không có tên, địa chỉ hay ảnh bằng chứng của người mua trong yêu cầu trả hàng; không hứa xem được.

## Affiliate (AMS): số của Shopee

- `shopee_affiliate` đọc số Shopee Affiliate Marketing Solution (app AMS riêng, job đồng bộ AMS mỗi ngày). `sales` là doanh số ước tính qua affiliate theo đơn xác nhận, `est_commission` là hoa hồng ước tính: không gọi là doanh thu, không cộng vào doanh thu <TEN_CONG_TY> hay vào số đơn `shopee_orders` (đơn affiliate đã nằm trong đó).
- Số có tới hôm qua (Shopee cập nhật mỗi ngày) và còn đổi vài ngày; API chỉ trả 3 tháng lịch gần nhất. Nếu kỳ hỏi bắt đầu sớm hơn `data_from` thì tool cảnh báo, nói "chưa có số", không so với kỳ đó. `available: false` là chưa có số, không suy ra 0.
- `channel` AllChannel = LiveStreaming + ShopeeVideo + SocialMedia: không cộng AllChannel với kênh con. Nội dung Live/Video không có hoa hồng theo nội dung.
- Affiliate chỉ có tên hiển thị và username công khai trên Shopee; báo cáo chuyển đổi không có thông tin người mua (chỉ khách mới/cũ).

## Shopee Ads: số của Shopee, có theo `data_from`

- `shopee_ads_performance` đọc số quảng cáo Shopee (tìm kiếm, khám phá, trả theo lượt bấm) qua app Ads riêng; job cấp shop chạy mỗi giờ, phần chiến dịch theo giờ và gợi ý chạy mỗi ngày. Kỳ hỏi bắt đầu trước `data_from` thì nói "chưa có số", không so với kỳ đó. `available: false` là chưa có số, không suy ra 0.
- GMV quảng cáo là số Shopee Ads ghi nhận: `direct_gmv` là chính sản phẩm được quảng cáo, `broad_gmv` gồm cả sản phẩm khác của shop trong 7 ngày sau lượt bấm. Gọi là "GMV quảng cáo (Shopee Ads ghi nhận)", không gọi là doanh thu, không cộng vào doanh thu <TEN_CONG_TY> hay số đơn `shopee_orders`. ROAS = GMV quảng cáo / chi phí; mặc định nêu `broad_roas` và ghi rõ là broad.
- **Tổng chi phí lấy ở cấp shop** (`totals`, `series` của view overview). Tổng các chiến dịch thường thấp hơn cấp shop. Kiểm tra xem báo cáo chi tiết có bao phủ GMV Max hay chưa. Tool trả `campaign_coverage` và cảnh báo kèm tỉ lệ của kỳ hỏi: không cộng các chiến dịch để ra tổng, nêu phần chênh khi nói về cơ cấu chiến dịch.
- Chưa có GMV Max Shopee (Shopee chặn lượt gọi API). Trạng thái, ngân sách, cách đặt giá thầu của chiến dịch là ảnh chụp cấu hình mới nhất (`config_snapshot_date`), không phải trạng thái trong kỳ.
- Số vài ngày gần nhất còn đổi vì đơn broad được ghi nhận trong 7 ngày sau lượt bấm; hôm nay chưa trọn ngày.

## Câu hỏi và tool

| Câu hỏi | Gọi | Lưu ý khi trả lời |
|---|---|---|
| Shopee tuần này, tháng này thế nào; shop nào tăng giảm | `shopee_orders_overview` với `compare_previous: true`; tuần thì `granularity: "day"`, tháng thì `"week"` | Số chính: `order_count_not_cancelled`, `buyer_paid_amount`, `units_sold`, `cancel_pct`. Tách theo `by_shop`. Xem `comparable` trước khi nêu % |
| Mẫu nào bán chạy | `shopee_top_products` `sort_by: "units"` (hoặc `"amount"`), `limit: 10`; hỏi theo màu, size thì `level: "model"` | Bỏ qua dòng toàn quà tặng (`gift_units` bằng `units_sold`, tiền hàng 0). `item_sku`, `model_sku` là mã <TEN_CONG_TY> để đối chiếu |
| Sản phẩm nào bị huỷ, trả nhiều | `shopee_top_products` `sort_by: "cancel_pct"` hoặc `"returns"`, `min_units` 20–50 | Tỉ lệ huỷ theo sản phẩm thường do người mua đổi phân loại; nêu kèm `cancel_reasons` của `shopee_cancellations_returns` |
| Vì sao huỷ nhiều, ai huỷ, giao thất bại | `shopee_cancellations_returns` | Dịch `cancel_reason` sang tiếng Việt và giữ chữ gốc trong ngoặc. Tách huỷ do người mua, do hệ thống (`Unpaid Order` là không thanh toán) và giao thất bại |
| Tỉ lệ trả hàng theo đơn | `shopee_cancellations_returns` (`return_units_pct`, `to_return_count`) | Lý do trả, tiền hoàn: gọi `shopee_returns` |
| Vì sao trả hàng, sản phẩm nào bị trả nhiều, hoàn bao nhiêu tiền, yêu cầu nào sắp hết hạn | `shopee_returns`; hỏi theo màu, size thì `level: "model"` | Dịch `reason` sang tiếng Việt, giữ mã gốc trong ngoặc. `open_requests` xếp theo hạn shop phải xử lý: nêu yêu cầu sắp hết hạn trước. Bỏ qua sản phẩm quà tặng (`gift_units_returned` bằng `units_returned`) khi nêu sản phẩm bị trả nhiều. `returns_per_100_orders` chỉ để so kỳ hoặc so shop |
| Phí sàn bao nhiêu phần trăm, kỳ này về bao nhiêu tiền, còn chờ bao nhiêu | `shopee_settlement_summary` | Theo ngày tiền về, không theo ngày đặt đơn. Số chính: `shop_received_amount`, `platform_fee_total`, `fee_pct_of_item_amount`. `pending_complete = 0` thì số đơn chờ về thấp hơn thực tế |
| Mẫu nào sắp hết hàng, size nào hết mà vẫn bán chạy, sản phẩm nào bị hạ hiển thị | `shopee_inventory` (`at_risk`, `deboosted`) | Tồn là ảnh chụp tồn có thể bán trên Shopee, không phải tồn kho <TEN_CONG_TY>. Nêu `available_stock`, `units_per_day`, `days_of_cover` của từng phân loại |
| Shop có bị phạt không, chỉ số nào không đạt, đơn nào giao trễ | `shopee_shop_health` | Nêu các chỉ số `meets_target: false` trước, kèm giá trị và mục tiêu; rồi điểm phạt, hình phạt đang áp dụng, đơn giao trễ. Mã vi phạm, mã hình phạt giữ nguyên |
| Đang chạy voucher, flash sale nào; chương trình nào ra nhiều đơn; voucher dùng hết chưa | `shopee_promotions` (lọc `kind`, `status`) | `usage_pct` là lượt dùng trên tối đa. Không cộng số đơn của các chương trình với nhau. Giảm giá sản phẩm (`discount`) chưa nối được với đơn (`orders` bằng 0): nói chưa đo được, không kết luận là không ra đơn. Quà tặng (`gift_units`) đã nằm trong `units_sold`. `voucher_orders_released` chỉ gồm đơn đã về tiền, thấp hơn `current_usage` |
| Affiliate Shopee thế nào; affiliate, sản phẩm, Live/Video, chiến dịch nào ra đơn; hoa hồng bao nhiêu; đơn affiliate hợp lệ, bị huỷ | `shopee_affiliate` với `view` overview (mặc định), affiliates, products, content (lọc `channel`), campaigns, orders | Nêu `sales` là "doanh số affiliate ước tính (Shopee AMS)". ROI = sales / hoa hồng ước tính. `orders` view là theo giờ đặt đơn, mọi trạng thái |
| Shopee Ads tiêu bao nhiêu, ROAS thế nào, so tuần trước | `shopee_ads_performance` (view overview, `granularity` day/week) | Chi phí, `broad_gmv`, `broad_roas`, CPC, CTR theo từng shop từ `totals`; % so kỳ trước từ `vs_previous` (null khi kỳ trước chưa có số). Nêu số dư `account.total_balance` khi hỏi về ngân sách. So với chi tiêu Meta, TikTok Ads thì dùng `channel_overview` (dòng `shopee_ads`) |
| Chiến dịch Shopee nào đốt tiền, chiến dịch nào hiệu quả | `shopee_ads_performance` view campaigns, `sort_by` expense (mặc định) hoặc broad_roas (kèm `min_expense`), lọc `ad_type` manual/auto | Chiến dịch chi nhiều mà `broad_roas` thấp hơn mức chung của shop là ứng viên giảm giá thầu hoặc tắt; nêu `campaign_status` hiện tại. Nhắc phần chi phí không thuộc chiến dịch (`campaign_coverage`) |
| Giờ nào quảng cáo Shopee hiệu quả, nên chạy giờ nào | `shopee_ads_performance` view hourly (một chiến dịch thì thêm `campaign_id`) | Giờ VN, cộng qua các ngày trong kỳ. So `broad_roas` và `cost_per_broad_order` giữa các giờ; giờ ít chi phí thì số dao động, đừng kết luận mạnh |
| Nên chạy quảng cáo sản phẩm nào, từ khoá nào, giá thầu bao nhiêu | `shopee_ads_performance` view recommendations | Ảnh chụp gợi ý mới nhất của Shopee, không theo kỳ. `ongoing_ad_types` rỗng là sản phẩm chưa chạy quảng cáo. Nêu `sku_tags` (lý do gợi ý), ROI mục tiêu gợi ý, từ khoá kèm lượt tìm và giá thầu gợi ý; đây là gợi ý của Shopee, không phải đánh giá của backend MCP |
| Khách chê gì, sản phẩm nào bị chê, đánh giá chưa phản hồi | `shopee_reviews` (mặc định 30 ngày, `stars: "negative"`); việc cần phản hồi thì `unreplied_only: true` | Chỉ có số theo `data_from`. Gom ý chê theo nhóm (size, chất vải, màu, giao hàng, đóng gói) và trích ngắn vài câu tiêu biểu. Sản phẩm bị chê nhiều thì xem thêm `negative_per_1000_units_sold`. `reviews_available: false` nghĩa là backend MCP chưa kéo được đánh giá: nói chưa có số, không suy ra chất lượng |
| Xuất toàn bộ đánh giá, đơn hàng, trả hàng ra file (Excel, CSV, JSON) | `data_export` với `dataset: "shopee_reviews"` (hoặc `shopee_orders`, `shopee_order_lines`, `shopee_returns`…), lọc `shop`, `from`/`to`, `stars`, `replied`, `item_id` | Xem mục "Xuất file". Không dùng file để tự tính tổng thay tool phân tích |
| Số mới đến đâu | `data_freshness` (bảng `shopee_orders`, `shopee_reviews`, `shopee_order_income`, `shopee_returns`, `shopee_product_stats_daily`, `shopee_shop_health_daily`, `shopee_promotions`, `shopee_ams_shop_daily`, `shopee_ads_campaign_daily`; job `shopee`, `shopee_reviews` và các job Shopee mới) | Job `shopee` lỗi hoặc `skipped` liên tục thì báo một câu |

Câu hỏi "tuần này các kênh thế nào" vẫn dùng `channel_overview`: dòng `shopee` ở đó là tổng `total_amount` của đơn không huỷ ở mọi shop. Muốn chi tiết Shopee thì gọi thêm `shopee_orders_overview`.

## Tên chỉ số

| Trường | Nghĩa | Gọi khi trả lời |
|---|---|---|
| `buyer_paid_amount` | Tổng `total_amount` của đơn không huỷ: tiền người mua trả, đã trừ voucher, cộng phí ship | "tiền người mua trả" |
| `item_amount_after_shop_discount` | Giá bán sau giảm giá của shop × số lượng, trước voucher và phí ship | "tiền hàng sau giảm giá" |
| `item_amount_list_price` | Giá niêm yết × số lượng | "tiền hàng theo giá niêm yết" |
| `order_count_not_cancelled` | Đơn mọi trạng thái trừ CANCELLED (vẫn gồm chưa thanh toán và đang xin huỷ) | "đơn không huỷ" |
| `cancel_pct` | Đơn CANCELLED / mọi đơn tạo trong kỳ | "tỉ lệ huỷ" |
| `avg_buyer_paid_per_order` | `buyer_paid_amount` / đơn không huỷ | "giá trị trung bình mỗi đơn" |
| `shop_received_amount` | Tổng `escrow_amount`: tiền shop thực nhận sau phí sàn, voucher của shop, phí ship, hoàn tiền | "tiền shop thực nhận" |
| `platform_fee_total` | Phí cố định + phí dịch vụ + phí thanh toán + hoa hồng affiliate + phí khác của Shopee | "phí sàn" |
| `fee_pct_of_item_amount` | `platform_fee_total` / tiền hàng sau giảm giá sản phẩm | "phí sàn trên tiền hàng" |
| `buyer_refund_amount` | Tiền hoàn cho người mua của các yêu cầu không huỷ | "tiền hoàn cho khách" |
| `days_of_cover` | Tồn có thể bán / số bán mỗi ngày gần đây | "số ngày đủ bán" |

Không gọi số nào là "GMV" hay "doanh thu". Người dùng hỏi "GMV Shopee" thì nói chưa có định nghĩa chính thức, đưa `buyer_paid_amount` và `item_amount_after_shop_discount` kèm tên, giải thích vì sao hai số chênh nhau (voucher, phí ship).

## Xuất file (`data_export`)

Người dùng xin "file đánh giá", "xuất hết đánh giá ra Excel", "danh sách đánh giá 1–3 sao chưa phản hồi để đội CSKH xử lý", "toàn bộ đơn huỷ tháng này"… thì dùng `data_export`, không gọi `shopee_reviews` nhiều lần.

- `dataset: "shopee_reviews"` có sẵn `shop_name`, `item_name`, `model_name`, `model_sku` (phân loại đã mua) và `media_urls` (ảnh, video khách đăng). Nội dung đánh giá và phản hồi giữ nguyên văn (đã che số điện thoại, email).
- Lọc: `shop` (`<MA_SHOP_1>`, `<MA_SHOP_2>`), `from`/`to` theo ngày đánh giá, `stars` (`negative` là 1–3 sao), `replied: false` cho đánh giá chưa phản hồi, `item_id`. Đơn hàng thì `from`/`to` theo ngày tạo đơn, lọc trạng thái bằng `filters: { "status": "CANCELLED" }`.
- File csv mở bằng Excel được ngay (UTF-8 có BOM). Đưa link kèm số dòng, khoảng ngày, giờ hết hạn của link (30 phút) và các cảnh báo; nhắc không dán link vào nhóm chat.
- Đơn hàng xuất ra là dòng gốc, gồm cả đơn huỷ và các ngày chưa đủ đơn: khi người dùng tự cộng, nhắc họ bỏ `status = CANCELLED` và chỉ dùng ngày trong `coverage.complete_ranges` của `shopee_orders_overview`.

## Cạm bẫy

- **Ngày sale:** 11.11, 12.12, ngày đôi và ngày lương làm đơn tăng vọt, tỉ lệ huỷ thường cao hơn. So với kỳ có sale thì nói rõ.
- **Trạng thái còn đổi:** đơn vài ngày gần đây phần lớn đang giao (SHIPPED, PROCESSED); số trả hàng và hoàn thành của các ngày này chưa chốt.
- **Huỷ cao không hẳn là xấu:** phần lớn đơn huỷ là người mua muốn đổi phân loại, địa chỉ hoặc voucher rồi đặt lại. Nêu cơ cấu lý do trước khi kết luận.
- **Hai shop có thể trùng người mua:** `buyer_count` khi hỏi `all` đếm một người mua một lần.

## Chưa trả lời được (nói thẳng, không đoán)

- **GMV Max Shopee:** Shopee chặn lượt gọi API GMV Max, backend MCP chưa có số; phần chi phí cấp shop không thuộc chiến dịch nào có thể là GMV Max nhưng chưa xác nhận.
- **Shopee Ads trước `data_from`:** chưa kéo.
- **Tỉ lệ chuyển đổi, lượt click của sản phẩm:** chưa có. Lượt xem và số bán theo Shopee chỉ là số chụp mỗi ngày (`shopee_inventory`, phần `stats`), chưa rõ là luỹ kế hay theo kỳ.
- **Tiền về, trả hàng, tồn kho, sức khoẻ shop, khuyến mãi trước `data_from`:** chưa kéo.
- **Tên, địa chỉ, ảnh bằng chứng của người mua trả hàng:** backend MCP không lưu.
- **Số theo tỉnh/thành:** chưa có bảng quy đổi sang 34 tỉnh.
- **Đánh giá trước `data_from`:** backend MCP không kéo bù đánh giá cũ hơn.
- **Tên tài khoản người đánh giá:** chỉ xuất được qua `data_export` (`include_pii: true`) cho tài khoản được cấp quyền dữ liệu cá nhân; người khác bị từ chối.
- **Doanh thu Shopee trong doanh thu <TEN_CONG_TY>:** doanh thu sàn đã nằm trong <HE_THONG_OMS>, không cộng vào.

## Khuôn trả lời

```
**Shopee <khoảng ngày>** · đủ đơn: <complete_ranges> · đơn mới nhất: <data_through>
<1–2 câu kết luận>

| Shop | Đơn không huỷ | Tiền người mua trả | Sản phẩm bán ra | Tỉ lệ huỷ |
| … |

Điểm đáng chú ý: <1–3 ý có số>
Lưu ý: <coverage, các cảnh báo trong warnings>
Nguồn: Shopee Open Platform qua MCP omnichannel.
```

Tiền ghi dạng 1.234.567 VNĐ, ngày dạng DD/MM/YYYY (skill `channel-data-rules`). Trình bày biểu đồ theo skill `present-results` khi có chuỗi theo ngày hoặc so nhiều shop.

## Đọc bối cảnh từ dữ liệu kỳ báo cáo

- Đối chiếu kỳ sale theo từng shop, tách tỉ lệ huỷ và cơ cấu thanh toán khi giải thích biến động đơn hàng.
- Đối chiếu doanh số affiliate và số đơn xác nhận với Shopee AMS theo cùng kỳ, cùng shop.
- So số đơn về tiền và tỉ lệ phí trên tiền hàng sau giảm giá giữa các shop.
- Đọc tỉ lệ đánh giá tiêu cực, độ đa dạng và thời gian phản hồi. Mẫu lặp lại và thời gian ngắn có thể là dấu hiệu tự động hoá.

## Nền tảng học thuật

### Thị trường hai phía (two-sided markets) — Jean-Charles Rochet & Jean Tirole (2003, 2006)

Sàn có thể trợ giá cho một phía để thu hút phía kia, nên GMV tăng vẫn có thể đi cùng tiền shop thực nhận giảm.
Với từng shop, tính tỷ lệ chi phí thực tế (Effective Take Rate) bằng tổng phí sàn, thanh toán, dịch vụ, voucher shop chịu và Shopee Ads chia GMV thực giao. Tách phần sàn tài trợ để thấy mức phụ thuộc trợ giá.
Biểu phí, khoản khấu trừ theo loại shop và chu kỳ đối soát **cần kiểm tra lại** trên Shopee Seller Center.

### Phân nhóm khách hàng (recency, frequency, monetary value — RFM) — Arthur M. Hughes (1994), Fader, Hardie & Lee (2005)

Thời gian từ lần mua cuối, tần suất mua và giá trị giao dịch mô tả các mặt khác nhau của lịch sử mua.
Lọc đơn huỷ và trả trước khi đếm số lần mua và cộng giá trị theo khách. Chốt cùng ngày quan sát cho hai shop và chỉ phân nhóm trong phạm vi có định danh ổn định.
Nguồn direct mail trước 1994 và chính sách che định danh hiện hành của Shopee Open Platform **cần kiểm tra lại**.

### Độ co giãn cầu theo giá (price elasticity of demand) — Alfred Marshall (1890)

Độ co giãn đo phần trăm thay đổi lượng cầu khi giá thay đổi 1%, với các yếu tố khác giữ nguyên.
Với cùng SKU trong Flash Sale, so giá thực trả và số lượng thực giao, rồi kiểm tra lượng bán thêm có bù phần lãi mỗi đơn mất đi do voucher shop chịu hay không.
Ngày đôi có thể dồn đơn từ tuần trước hoặc sau. Hãy đọc cả kỳ bao quanh đợt sale.

### Phễu marketing (AIDA) — Elias St. Elmo Lewis (1898), C.P. Russell (1921), Edward K. Strong Jr. (1925)

Chuỗi chú ý, quan tâm, mong muốn và hành động giúp đặt câu hỏi về từng bước mua. Sự kiện quan sát được chỉ đại diện gián tiếp cho các trạng thái này.
Nếu có đủ dữ liệu, lần theo hiển thị, tỷ lệ nhấp, khách vào shop, thêm giỏ, đặt đơn và đơn đã đối soát. Đánh dấu bước thiếu dữ liệu trước khi kết luận khách rời phễu.
Chi tiết số báo gốc của Russell trên *Printers’ Ink* năm 1921 **cần kiểm tra lại**.

### Hiệu ứng mạng và truyền miệng (network effects, word of mouth) — Katz & Shapiro (1985), Bass (1969), Chevalier & Mayzlin (2006)

Giá trị mạng có thể tăng theo số người tham gia. Hành vi bắt chước và đánh giá của người mua là hai cơ chế có thể ảnh hưởng nhu cầu.
Tách tỷ lệ hoàn, huỷ của Livestream và đối chiếu đơn xác nhận AMS với đơn của shop. Lượt nhấp affiliate cuối có thể nhận công từ khách đã biết sản phẩm.
Nguồn học thuật gốc cho công thức hệ số lan truyền K = số lời mời bình quân × tỷ lệ chuyển đổi trong tiếp thị số **cần kiểm tra lại**.

### Chất lượng dịch vụ (SERVQUAL / RATER) — Parasuraman, Zeithaml & Berry (1985, 1988)

Khoảng cách giữa cảm nhận và kỳ vọng được xem xét theo năm chiều gồm hữu hình, tin cậy, phản hồi, đảm bảo và thấu cảm.
Đối chiếu review giao sai với lý do hoàn trả và tỷ lệ đơn không thành công, đọc khiếu nại chờ hỗ trợ cùng tốc độ phản hồi chat. Tách lỗi vận chuyển khỏi lỗi shop khi có bằng chứng.
Review chỉ phản ánh trải nghiệm sau mua. Tiêu chí, trọng số và ngưỡng phạt Shop Health Score **cần kiểm tra lại** trên Seller Center.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-shopee-omnichannel.md](../../docs/research/bao-cao-shopee-omnichannel.md)

## Framework vận hành nội dung

Các khung dưới đây là phương pháp vận hành thực chiến, không phải nghiên cứu học thuật công bố, và được dùng song song với mục “Nền tảng học thuật” phía trên.

### Phân vai trò danh mục sản phẩm trong nội dung (Traffic/GMV/Profit/Return/Hero)

| Vai trò | Chọn sản phẩm theo nhiệm vụ | KPI theo dõi |
|---|---|---|
| Traffic | Kéo người xem và người theo dõi bằng sản phẩm có hình ảnh bắt mắt hoặc cơ chế lạ, dễ đưa lên hình. | Lượt tiếp cận, thời gian xem, lượt chia sẻ, lượt theo dõi |
| GMV | Tạo doanh thu chính bằng sản phẩm dễ hiểu, dễ chốt, nhu cầu rộng và tỷ lệ hoàn thấp. | GMV, CR, giá trị đơn trung bình |
| Profit | Tạo hoa hồng hoặc biên lợi nhuận cao nhờ giá trị cảm nhận, câu chuyện hoặc độ hiếm. | Hoa hồng mỗi đơn, ROAS |
| Return | Tăng mua lại bằng sản phẩm dùng hết cần mua tiếp, có tính sưu tầm hoặc thường có phiên bản mới. | Tỷ lệ mua lại |
| Hero | Giúp người xem nhớ kênh, kể cả khi sản lượng bán thấp. | Lượt nhắc tên, lượt tìm kiếm thương hiệu |

Khi xem lại phiên livestream hoặc nội dung affiliate, phân vai từng sản phẩm theo mục tiêu của nội dung. Với sản phẩm Profit, đối chiếu hoa hồng mỗi đơn. Với sản phẩm Return, theo dõi tỷ lệ mua lại.

### Đo lường nội dung theo 3 tầng (Media/Brand/Business)

| Tầng | Câu hỏi | Chỉ số |
|---|---|---|
| Media | Câu mở và hình đầu có thu hút đúng tệp không? | Lượt xem, lượt xem 3 giây, tỷ lệ giữ chân, thời gian xem, lượt chia sẻ, lượt theo dõi mới |
| Brand | Người xem có nhớ và tin kênh không? | Bình luận có chất lượng, nhớ tên kênh, câu hỏi chủ động, lượt quay lại, lượt tìm kiếm tên thương hiệu |
| Business | Nội dung mang lại kết quả kinh doanh nào? | Click link/giỏ, đơn, tỷ lệ chuyển đổi, hoa hồng theo cụm nội dung, CPA |

Đặt tên theo mẫu `ngày - kênh - mã sản phẩm - tuyến (A1..A5) - nhóm hook` để lọc theo cụm. Chỉ chạy quảng cáo cho nội dung đã đạt kết quả tốt khi phân phối tự nhiên. Đặt ngưỡng chi phí rõ ràng so với mức trung bình để quyết định tắt, giữ nguyên hay tăng ngân sách. Mỗi lần tắt chiến dịch, ghi một dòng nêu lý do tắt, điều học được và lần sau sẽ làm khác gì.

Với livestream và affiliate, nối lượt xem với click, đơn và hoa hồng của cùng cụm nội dung khi có dữ liệu tương ứng.
