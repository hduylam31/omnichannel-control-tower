# Danh sách mục kiểm tra tài khoản Meta của <TEN_CONG_TY>

Mức nghiêm trọng và trọng số: nghiêm trọng 5, cao 3, trung bình 1, tham khảo 0.

Ngưỡng ghi "tạm" chỉ để bắt đầu, chưa được Marketing chốt. Người dùng đưa ngưỡng khác thì dùng ngưỡng của người dùng và ghi rõ.

Trạng thái tài khoản, lý do mẫu bị từ chối, giai đoạn học và tệp đối tượng lấy từ ảnh chụp tài khoản mà backend MCP chụp mỗi giờ: `meta_account_health`, `meta_ad_policy_issues`, `meta_learning_status`, `meta_audience_inventory`. Ảnh chụp chưa có lượt hôm nay thì ghi giờ chụp kèm kết luận.

## 1. Đo lường

Nhóm này đứng đầu: số đo sai thì kết luận ở các nhóm sau cũng sai.

| Mã | Mục | Mức | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|
| DL01 | Dữ liệu đủ mới | Nghiêm trọng | `data_freshness` | Bảng Meta dừng trước hôm qua quá 1 ngày, hoặc job Meta đang `skipped` hay `error` |
| DL02 | Nhóm bán online đo được đơn | Nghiêm trọng | `meta_measurement_check` level `account` | Tài khoản <NHOM_ONLINE> có cờ `not_measurable_by_pixel`, hoặc chi từ 5.000.000 VNĐ mà không có lượt mua website hay trên Meta |
| DL03 | Pixel ghi AddToCart và InitiateCheckout | Cao | `meta_funnel` (`event_coverage`, cờ `add_to_cart_not_tracked`) | Tool báo thiếu sự kiện. Đây là tình trạng hiện tại của <TEN_CONG_TY> |
| DL04 | Mục tiêu tối ưu khớp mục đích | Cao | `meta_measurement_check` level `campaign` (cờ `non_sales_optimization_goal`) | Campaign <NHOM_ONLINE> mang cờ này: đang tối ưu cho tương tác hay hiển thị mà được chấm bằng lượt mua |
| DL05 | Tỉ trọng quy kết theo lượt xem ở nhóm bán online | Cao | `meta_measurement_check` (`view_attribution_spend_share_pct`) | Từ 50% chi tiêu <NHOM_ONLINE> dùng cửa sổ có tính lượt xem (tạm). Nhóm brand và cửa hàng: không áp dụng |
| DL06 | Lượt mua nhiều hơn click link | Trung bình | `meta_measurement_check` (cờ `purchases_gt_link_clicks`) | Cờ xuất hiện ở tài khoản hay campaign bán online |
| DL07 | Múi giờ tài khoản | Trung bình | `meta_measurement_check` (cờ `account_timezone_not_vn`) | Tài khoản khác giờ VN mà đang được cộng theo ngày với tài khoản khác |
| DL08 | CAPI, chất lượng khớp sự kiện (EMQ), khử trùng Pixel và CAPI, xác minh tên miền | Nghiêm trọng | Chưa có: backend MCP chưa đọc Events Manager | Luôn **chưa kiểm được** cho tới khi có dữ liệu |

## 2. Nội dung quảng cáo

Chỉ xét các mẫu chiếm khoảng 80% chi tiêu trong phạm vi kiểm.

| Mã | Mục | Mức | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|
| ND01 | Đa dạng định dạng | Cao | `meta_ad_creatives` (`object_type`, `video_id`, `image_hash`) theo các mẫu của từng nhóm quảng cáo | Nhóm quảng cáo chi từ 10% chi tiêu tài khoản chỉ có một định dạng (chỉ ảnh hoặc chỉ video) (tạm). Xác định định dạng bằng `video_id` (có là video) và `image_hash` (có là ảnh); `object_type` `SHARE`, `STATUS` chỉ là bài viết, không tự cho biết định dạng. Mẫu `PRIVACY_CHECK_FAIL` không đọc được nội dung: bỏ khỏi phép đếm |
| ND02 | Đủ số mẫu trong nhóm | Trung bình | `meta_ads_performance` level `ad`, đếm mẫu có chi tiêu theo `adset_id` | Nhóm bán hàng chi nhiều chỉ có 1 mẫu chạy: không có phương án thay khi mẫu mệt (tạm) |
| ND03 | Mệt mỏi nội dung | Cao | `meta_trend` theo campaign, `granularity: "day"`; cấp mẫu dùng `meta_table_query` bảng `meta_ads_ad_daily`, gộp theo `date` và `ad_id` | Tần suất trung bình ngày tăng trong khi CTR link giảm liên tục từ 7 ngày trở lên. Xét theo chuỗi thời gian, không theo tuổi mẫu |
| ND04 | Xếp hạng chất lượng | Cao | `meta_ads_performance` level `ad` (`quality_ranking`, `engagement_rate_ranking`, `conversion_rate_ranking`) | Mẫu chi nhiều có một xếp hạng bắt đầu bằng `BELOW_AVERAGE` (`_35` là nhóm 35% thấp nhất, `_20`, `_10` còn thấp hơn). Giá trị `UNKNOWN` (mẫu chưa đủ 500 lượt hiển thị) thì không áp dụng. Không đủ mẫu có xếp hạng thì ghi chưa kiểm được |
| ND05 | Giữ chân 3 giây đầu (hook rate) | Trung bình | `meta_video_performance` level `ad`, `sort_by: "hook_rate"` | Mẫu video chi nhiều có `hook_rate_pct` nằm trong nhóm 25% thấp nhất của chính tài khoản. So trong tài khoản, không dùng ngưỡng tuyệt đối |
| ND06 | Xem hết video ở nhóm brand | Trung bình | `meta_video_performance` (`thruplay_rate_pct`, `completion_rate_pct`, `cost_per_thruplay`) | Campaign brand có chi phí mỗi ThruPlay cao gấp đôi trung vị của các campaign brand khác (tạm) |
| ND07 | Phương án kém trong mẫu nhiều phương án | Trung bình | `meta_asset_performance` theo `ad_ids` | Một phương án (chữ, tiêu đề, ảnh, video) nhận từ 30% chi tiêu của mẫu mà CTR link thấp hơn một nửa phương án tốt nhất cùng loại (tạm). Không so giữa các loại tài sản |
| ND08 | Nút kêu gọi khớp đích đến | Trung bình | `meta_ad_creatives` (`call_to_action`, `link_url`) cùng `meta_ad_settings` level `adset` (`destination_type`) | Nhóm có đích đến nhắn tin (`destination_type` bắt đầu bằng `MESSENGER` hoặc `MESSAGING`) mà mẫu dùng nút mua (`SHOP_NOW`, `ORDER_NOW`), hoặc nhóm đích đến website mà mẫu dùng nút `MESSAGE_PAGE`. Mẫu không có nút (`call_to_action` rỗng) hoặc nhóm `ON_POST`, `ON_VIDEO` thì không áp dụng |
| ND09 | Kích thước theo vị trí (dọc cho Reels và Stories) | Trung bình | Chưa có: backend MCP chưa đọc kích thước ảnh và video | Luôn **chưa kiểm được** |

## 3. Cấu trúc

| Mã | Mục | Mức | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|
| CT01 | Tên campaign theo quy ước | Trung bình | `meta_ads_performance` level `campaign` (`campaign_name`) | Campaign không nhận ra được nhóm (brand, <NHOM_CUA_HANG>, <NHOM_ONLINE>, <NHOM_SAN>, Tuyển Dụng): không chấm đúng mục tiêu được |
| CT02 | Phân mảnh nhóm quảng cáo | Cao | `meta_ads_performance` level `adset` | Phần lớn chi tiêu bán hàng nằm ở các nhóm có dưới khoảng 50 lượt chuyển đổi mỗi tuần. Đây là số suy ra từ lượt chuyển đổi, chưa phải trạng thái giai đoạn học thật |
| CT03 | Giai đoạn học | Cao | `meta_learning_status` (`summary.spend_share_pct`, danh sách `status: "FAIL"`) | Từ 20% chi tiêu 7 ngày của nhóm có trạng thái nằm ở nhóm học thất bại (`FAIL`) (tạm). Nhóm tối ưu tin nhắn hoặc tương tác không có trạng thái học: không áp dụng, dùng CT02 làm tín hiệu thay |
| CT04 | Ngân sách và giá thầu | Trung bình | `meta_ad_settings` level `campaign` và `adset` (`bid_strategy`, `daily_budget`, `lifetime_budget`) | Cùng một campaign vừa đặt ngân sách ở campaign vừa đặt ở nhóm, hoặc giá thầu có mức trần mà không ai ghi lý do. `bid_strategy` rỗng ở campaign nghĩa là đặt ở cấp nhóm. Chỉ ghi để hỏi lại, không tự kết luận là sai |
| CT05 | Campaign thử nghiệm đọc được | Trung bình | `meta_ads_performance` level `campaign`, lọc tên có "Test" | Campaign "Test N" không có phương án đối chứng cùng thời gian, hoặc chạy chưa đủ 7 ngày mà đã bị tắt (xem mục thử nghiệm trong `channel-analytics`) |
| CT06 | Trạng thái tài khoản, giới hạn chi tiêu, thanh toán | Nghiêm trọng | `meta_account_health` | Tài khoản có cờ mức nghiêm trọng hoặc cao: chưa thanh toán, đang xét rủi ro, bị vô hiệu hoá mà có chi tiêu trong 30 ngày, đã dùng từ 80% trần chi tiêu, vừa đổi trạng thái. backend MCP không đọc được phương thức thanh toán: ghi rõ khi kết luận |

## 4. Tệp đối tượng

| Mã | Mục | Mức | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|
| TD01 | Loại trừ khách đã mua ở nhóm tìm khách mới | Cao | `meta_ad_settings` level `adset` (`excluded_custom_audiences`) | Nhóm bán hàng nhắm khách mới mà không loại trừ tệp khách đã mua. Tên tệp không rõ nghĩa thì ghi **chưa kiểm được** |
| TD02 | Advantage+ audience | Tham khảo | `meta_ad_settings` level `adset` (`advantage_audience`) | Chỉ ghi lại tỉ trọng chi tiêu bật và tắt. Không chấm |
| TD03 | Tuổi và giới tính đốt tiền | Trung bình | `meta_audience` `breakdown: "age_gender"` | Nhóm tuổi và giới tính chiếm từ 10% chi tiêu mà chi phí mỗi lượt mua cao gấp đôi trung bình tài khoản (tạm). Chỉ xét tài khoản bán online |
| TD04 | Kích thước và độ chồng tệp | Cao | `meta_audience_inventory` `problem: "too_small"` | Kích thước: tệp quá nhỏ (`too_small`) đang được nhóm có chi tiêu dùng (đối chiếu `meta_ad_settings` level `adset`). Độ chồng: Meta không có API, luôn **chưa kiểm được** |
| TD05 | Tệp tuỳ chỉnh còn được cập nhật | Trung bình | `meta_audience_inventory` `problem: "error"` và `"expiring"`; `meta_ad_policy_issues` (lý do "Đối tượng tùy chỉnh không dùng được") | Có tệp lỗi khi tạo hoặc điền, hoặc mẫu đang chi tiêu bị báo dùng tệp không dùng được |

## 5. Phân phối

| Mã | Mục | Mức | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|
| PP01 | Tần suất | Cao | `meta_funnel` (cờ `high_frequency`, `avg_daily_frequency`) | Cờ xuất hiện ở campaign chi nhiều. Nhóm nhắm lại khách cũ được phép cao hơn |
| PP02 | Tỉ lệ đến trang | Cao | `meta_funnel` (cờ `low_landing_rate`) | Cờ xuất hiện ở campaign đích đến website. Xem level `ad` trước khi kết luận là trang lỗi |
| PP03 | Messenger ra đơn | Cao | `meta_funnel` `sort_by: "cost_per_conversation"` (`conversation_to_order_pct`) | Campaign Messenger chi nhiều có tỉ lệ hội thoại ra đơn dưới khoảng 2% (tạm, theo `meta-ads-expert`) |
| PP04 | Vị trí hiển thị | Trung bình | `meta_audience` `breakdown: "placement"`; `meta_ad_settings` level `adset` (`publisher_platforms`) | Vị trí chiếm từ 10% chi tiêu có CTR link thấp hơn một nửa trung bình tài khoản (tạm). `publisher_platforms` rỗng là vị trí tự động |
| PP05 | Khung giờ và thiết bị | Tham khảo | `meta_audience` `hour`, `device` | Chỉ ghi nhận, không chấm |

## 6. Chính sách

| Mã | Mục | Mức | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|
| CS01 | Mẫu bị từ chối hoặc có vấn đề | Cao | `meta_ad_policy_issues` `only_spending: true` (lý do trong `summary`) | Có mẫu chi tiêu trong 7 ngày đang ở trạng thái `DISAPPROVED` hoặc `WITH_ISSUES`. Mẫu cũ không còn chi tiêu chỉ ghi số lượng, không chấm |
| CS02 | Khai báo hạng mục đặc biệt | Cao | `meta_ad_settings` level `campaign` (`special_ad_categories`) | Campaign tuyển dụng không khai hạng mục việc làm (`EMPLOYMENT`) |

## Ghi khi trả lời

- Mỗi mục **không đạt** ghi đối tượng (ID và tên), số, và chi tiêu bị ảnh hưởng trong kỳ.
- Mỗi mục **chưa kiểm được** ghi nguồn thiếu: Events Manager, độ chồng tệp, kích thước tài sản, hoặc số từ Marketing.
