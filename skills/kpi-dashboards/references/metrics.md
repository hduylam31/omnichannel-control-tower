# Từ điển chỉ số kênh bán và quảng cáo <TEN_CONG_TY>

Một nguồn định nghĩa duy nhất cho dashboard (`kpi-dashboards`) và phân tích (`channel-analytics`). Tên trường là tên tool MCP `omnichannel` trả về. Đổi định nghĩa thì sửa ở đây trước.

Cột **Tốt khi**: ▲ tăng là tốt, ▼ giảm là tốt, — trung tính (đưa vào `up_is_good` của dashboard: `true`, `false`, `null`).
Cột **Cấp**: C = chiến lược (lãnh đạo, theo tháng), T = chiến thuật (trưởng nhóm, theo tuần), V = vận hành (hằng ngày).

## TikTok Shop: bán hàng

| Chỉ số | Trường (tool) | Công thức / nghĩa | Đơn vị | Tốt khi | Cấp | Lưu ý |
|---|---|---|---|---|---|---|
| GMV từ đơn | `gmv_orders` (`channel_overview`) | Tổng tiền đơn không huỷ, theo ngày tạo đơn, giờ VN | VNĐ | ▲ | C | Không gọi là "GMV" trơn. Đã nằm trong <HE_THONG_OMS>, không cộng vào doanh thu <TEN_CONG_TY> |
| GMV Analytics | `gmv_analytics` (`channel_overview`, `tts_sales_mix`, `top_products`) | GMV do TikTok Shop Analytics tính | VNĐ | ▲ | C | Thường chỉ có đến hôm qua. Khác `gmv_orders` trong cùng ngày |
| Số đơn | `order_count` (`channel_overview`) | Đơn không huỷ theo ngày tạo | đơn | ▲ | C | |
| Giá trị trung bình mỗi đơn | `gmv_orders / order_count` | Tự tính | VNĐ | ▲ | T | Tách tác động "nhiều đơn hơn" và "đơn to hơn" |
| GMV theo nguồn | `live_shop_gmv`, `live_creator_gmv`, `video_shop_gmv`, `video_creator_gmv`, `product_card_gmv`, `product_card_affiliate_gmv`, `shop_tab_gmv`, `search_gmv` (`tts_sales_mix`) | TikTok tự quy kết | VNĐ | ▲ | T | Các nguồn chồng lấn, **không cộng** thành tổng |
| Hoàn tiền | `refund_amount` (`tts_sales_mix`, `top_products`) | | VNĐ | ▼ | T | |
| Lượt hiển thị, click sản phẩm | `product_impression_count`, `product_click_count` (`tts_sales_mix`); `impression_count`, `click_count` (`top_products`) | | lượt | ▲ | V | |
| Tỉ lệ click ra đơn | `click_to_order_pct` (`top_products`) | Đơn / click × 100 | % | ▲ | V | So trong cùng ngành hàng, cùng mức giá |

## TikTok Shop: nội dung và affiliate

| Chỉ số | Trường (tool) | Công thức / nghĩa | Đơn vị | Tốt khi | Cấp | Lưu ý |
|---|---|---|---|---|---|---|
| GMV phiên LIVE | `live_gmv`, `live_attributed_gmv` (`content_performance` type `live`) | | VNĐ | ▲ | V | |
| GMV mỗi giờ LIVE | `gmv_per_hour` | `live_gmv / duration_min × 60` | VNĐ/giờ | ▲ | T | So phiên dài với phiên ngắn công bằng hơn |
| Người xem, PCU | `viewers`, `pcu` | PCU = số người xem cùng lúc cao nhất | người | ▲ | V | |
| Video | `content_performance` type `video` | GMV, lượt xem theo video | | ▲ | V | `account_username` là tên công khai của creator |
| Hoa hồng affiliate | `est_commission`, `actual_commission`, `est_commission_pct` (`affiliate_performance`) | | VNĐ, % | — | T | Đơn còn chờ quyết toán tới khoảng 45 ngày, số gần đây còn đổi |
| Số creator | `creator_count` (`affiliate_performance`) | | người | ▲ | T | |

## TikTok Shop: tài chính

| Chỉ số | Trường (tool) | Công thức / nghĩa | Đơn vị | Tốt khi | Cấp | Lưu ý |
|---|---|---|---|---|---|---|
| Doanh thu quyết toán | `revenue_total` (`settlement_summary.totals`) | Số sàn chốt | VNĐ | ▲ | C | Doanh thu chính thức vẫn theo <HE_THONG_OMS> |
| Tổng phí sàn | `fee_total` | | VNĐ | ▼ | C | |
| % phí trên doanh thu | `fee_pct_of_revenue` | `fee_total / revenue_total × 100` | % | ▼ | C | |
| Phí theo loại | `fee_breakdown[].fee_type, amount` | | VNĐ | ▼ | T | |
| Tiền đang chờ quyết toán | `unsettled_latest.est_settlement` | Ảnh chụp mới nhất | VNĐ | — | T | |

## Meta Ads: phân phối

| Chỉ số | Trường (tool) | Công thức / nghĩa | Đơn vị | Tốt khi | Cấp | Lưu ý |
|---|---|---|---|---|---|---|
| Chi tiêu | `spend_total` (mọi tool Meta) | | VNĐ | — | C | Trung tính: tăng hay giảm tuỳ kế hoạch |
| CPM | `cpm` (`meta_funnel`, `meta_trend`, `meta_audience`) | `1000 × chi tiêu / lượt hiển thị` | VNĐ | ▼ | T | Tăng theo mùa sale (đấu thầu) |
| CTR link | `link_ctr_pct` (`meta_funnel`, `meta_trend`) | `click link / lượt hiển thị × 100` | % | ▲ | T | **Không** dùng `ctr_pct` (gồm mọi loại click) |
| Chi phí mỗi click link | `cost_per_link_click` (`meta_funnel`) | | VNĐ | ▼ | V | |
| Tỉ lệ đến trang | `landing_rate_pct` (`meta_funnel`) | `xem trang / click link × 100` (≥ 10 lượt xem trang) | % | ▲ | V | Thấp có thể do campaign trộn đích Messenger |
| Tần suất trung bình ngày | `avg_daily_frequency` | Trọng số lượt hiển thị | lần | — | V | Từ 3 trở lên dễ bão hoà |

## Meta Ads: kết quả (theo Pixel/CAPI, không phải doanh thu)

| Chỉ số | Trường (tool) | Công thức / nghĩa | Đơn vị | Tốt khi | Cấp | Lưu ý |
|---|---|---|---|---|---|---|
| Giá trị mua chung | `purchase_value_total`, `value_all` | `omni_purchase`: gồm offline, website, trên Meta | VNĐ | ▲ | C | Đọc tỉ trọng từng nguồn qua `meta_measurement_check` |
| Giá trị mua theo nguồn | `value_offline`, `value_web`, `value_onsite` (`meta_measurement_check`, `meta_trend`) | | VNĐ | ▲ | T | Luôn tách nguồn khi nói về hiệu quả |
| ROAS chung | `roas_pixel_all` / `roas_pixel` | `giá trị mua chung / chi tiêu` | lần | ▲ | T | Không dùng để so tài khoản (offline, view-through) |
| ROAS website | `roas_web_only` | `value_web / chi tiêu` | lần | ▲ | T | So với ROAS hoà vốn (chờ Marketing) |
| ROAS trên Meta | `roas_onsite_only` | `value_onsite / chi tiêu` | lần | ▲ | T | |
| Chi phí mỗi lượt mua | `cost_per_purchase` (`meta_ads_performance`) | `chi tiêu / lượt mua chung` | VNĐ | ▼ | T | Lượt mua chung gồm offline |
| Tỉ trọng offline | `offline_value_share_pct` | | % | — | T | Cao thì ROAS chung kém tin cậy |
| Mức tin cậy | `confidence`, `flags` (`meta_measurement_check`) | | cao/trung bình/thấp | | T | Bắt buộc nêu khi dùng ROAS |

## Meta Ads: Messenger

| Chỉ số | Trường (tool) | Công thức / nghĩa | Đơn vị | Tốt khi | Cấp | Lưu ý |
|---|---|---|---|---|---|---|
| Hội thoại bắt đầu | `conversations_started` | `messaging_conversation_started_7d` | hội thoại | ▲ | V | |
| Chi phí mỗi hội thoại | `cost_per_conversation` | Từ 5 hội thoại trở lên | VNĐ | ▼ | T | Rẻ mà không ra đơn thì không tốt |
| Tỉ lệ hội thoại ra đơn | `conversation_to_order_pct` | `messaging_order_created_v2 / hội thoại × 100` (từ 20 hội thoại trở lên) | % | ▲ | T | Đo chất lượng tệp và kịch bản chăm sóc |

## Sức khoẻ dữ liệu

| Chỉ số | Trường (tool) | Nghĩa | Lưu ý |
|---|---|---|---|
| Ngày mới nhất có số | `data_through` (`data_freshness`) | Theo từng bảng | Kiểm tra trước khi nói về các ngày gần đây |
| Trạng thái job | `sync_jobs[].last_status`, `last_ok_vn` | `skipped` hoặc `error` là dữ liệu đang đứng | `last_ok_vn` là 01/01/1970: chưa từng chạy thành công |

## Chưa có (không được ước đoán)

- MER (doanh thu thật / tổng chi quảng cáo), bill định danh, doanh thu theo campaign: cần dữ liệu <HE_THONG_OMS>.
- Biên lợi nhuận, tỉ lệ hoàn, chi phí mục tiêu, ROAS hoà vốn theo ngành hàng: chờ Marketing.
- Số theo tỉnh/thành: chỉ có chi tiêu quảng cáo Meta, TikTok Ads (meta_audience, tiktok_ads_audience; cấp tài khoản, 34 tỉnh); doanh số theo tỉnh chưa có.
- Shopee: app chưa được duyệt, chưa đồng bộ.
- TikTok Ads: có chi tiêu (quảng cáo thường và GMV Max), chưa có doanh thu xác nhận; `gross_revenue` của GMV Max là số TikTok tự quy, trùng một phần với đơn TikTok Shop.
