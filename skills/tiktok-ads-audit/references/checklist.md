# Danh sách mục kiểm tra tài khoản TikTok Ads của <TEN_CONG_TY>

Mức nghiêm trọng và trọng số: nghiêm trọng 5, cao 3, trung bình 1, tham khảo 0. Cột "claude-ads" ghi mã mục tương ứng trong danh mục TikTok của claude-ads để đối chiếu; ngưỡng và cách kiểm là ví dụ tham khảo.

Ngưỡng ghi "tạm" chỉ để bắt đầu, chưa được Marketing chốt. Người dùng đưa ngưỡng khác thì dùng ngưỡng của người dùng và ghi rõ.

Phân nhóm quảng cáo thường theo mục tiêu như `VIDEO_VIEWS`, `REACH` và `TRAFFIC`. Chấm nhóm nhận diện bằng chỉ số xem và tương tác. Kiểm tra đơn hàng ở nhóm có mục tiêu bán hàng như GMV Max.

## 1. Đo lường và dữ liệu

| Mã | Mục | Mức | claude-ads | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|---|
| DL01 | Dữ liệu đủ mới | Nghiêm trọng | | `data_freshness`; `data_through` của `tiktok_ads_trend` | Bảng `tiktok_ads_daily` hoặc `tiktok_ads_gmv_max_daily` dừng trước hôm qua quá 1 ngày, hoặc job TikTok Ads đang `skipped` hay `error` |
| DL02 | Múi giờ advertiser | Trung bình | | `tiktok_ads_performance` `level: "advertiser"` (`timezone`) | Advertiser khác giờ VN mà đang được cộng theo ngày với advertiser khác |
| DL03 | Đo được đơn website | Cao | T01, T02, T-EA1 | `tiktok_ads_performance` `level: "campaign"` (`objective_type`, `pixel_purchase_count`) | Campaign mục tiêu đưa người xem ra website (`TRAFFIC`, `WEB_CONVERSIONS`) chi từ 5.000.000 VNĐ mà `pixel_purchase_count` bằng 0 (tạm). Campaign `VIDEO_VIEWS`, `REACH`: không áp dụng. backend MCP chưa đọc Events Manager của TikTok, nên không kiểm được Pixel cài đúng hay Events API |

## 2. Nội dung quảng cáo

Chỉ xét các mẫu chiếm khoảng 80% chi tiêu trong phạm vi kiểm. So trong chính advertiser và cùng mục tiêu, không dùng ngưỡng chung của ngành.

| Mã | Mục | Mức | claude-ads | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|---|
| ND01 | Đủ số mẫu trong nhóm | Trung bình | T05 | `tiktok_ads_performance` `level: "ad"`, đếm mẫu có chi tiêu theo `adgroup_id` | Nhóm quảng cáo chi từ 10% chi tiêu advertiser chỉ có 1 mẫu chạy: không có phương án thay khi mẫu mệt (tạm). Nhóm đẩy một bài Spark Ads cụ thể (`identity_type` `BC_AUTH_TT`, `TT_USER`, `AUTH_CODE`; cách <TEN_CONG_TY> đẩy bài KOL) thì không áp dụng, vì mục đích là đẩy đúng bài đó |
| ND02 | Giữ chân 6 giây đầu | Trung bình | T08 | `tiktok_ads_performance` `level: "ad"`: tỉ lệ = `video_6s_count` / `video_play_count` | Mẫu chi nhiều có tỉ lệ nằm trong nhóm 25% thấp nhất của chính advertiser |
| ND03 | Chi phí mỗi engaged view | Cao | T18 | `tiktok_ads_performance` `level: "ad"` (`cost_per_engaged_view`) | Mẫu mục tiêu `VIDEO_VIEWS` chi nhiều có chi phí mỗi engaged view cao gấp đôi trung vị các mẫu cùng mục tiêu của advertiser (tạm) |
| ND04 | Xem hết video | Tham khảo | T19 | `tiktok_ads_performance` `level: "ad"`: tỉ lệ = `video_complete_count` / `video_play_count` | Mẫu chi nhiều có tỉ lệ nằm trong nhóm 25% thấp nhất của chính advertiser. backend MCP chưa có độ dài video, mà video dài thì tỉ lệ xem hết thấp, nên mục này chỉ để tham khảo; đọc cùng ND03. Mẫu LIVE (`ad_format: LIVE_CONTENT`): không áp dụng |
| ND05 | Mệt mỏi nội dung | Cao | T09 | `tiktok_ads_performance` `level: "ad"`, `compare_previous: true` (`cost_per_engaged_view_change_pct`, `spend_change_pct`, `prev_spend_total`) | Mẫu chi nhiều có chi phí mỗi engaged view tăng từ 30% so với kỳ trước cùng độ dài, trong khi chi tiêu chỉ đổi trong khoảng ±30% (tạm). Chi tiêu tăng hơn 30% thì chưa kết luận được là mệt (tăng chi cũng làm giá đắt lên): ghi **chưa kiểm được** và nêu trong phần nhận xét. Kỳ trước chi dưới 5.000.000 VNĐ (mẫu mới): không áp dụng |
| ND06 | Tỉ trọng Spark Ads | Tham khảo | T07, T10 | `tiktok_ads_performance` `level: "ad"` (`identity_type`) | Không có ngưỡng không đạt. Ghi tỉ trọng chi tiêu của mẫu đăng từ tài khoản TikTok (`BC_AUTH_TT`, `TT_USER`, `AUTH_CODE`) so với mẫu tải lên (`CUSTOMIZED_USER`), kèm chi phí mỗi engaged view của từng loại |
| ND07 | Video dọc, vùng an toàn, nhạc, chú thích, nút kêu gọi | Trung bình | T06, T22–T25 | Chưa có: backend MCP chưa đọc kích thước video, âm thanh và nút kêu gọi | Luôn **chưa kiểm được** |

## 3. Cấu trúc và ngân sách

| Mã | Mục | Mức | claude-ads | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|---|
| CT01 | Tên campaign nhận ra được mục đích | Trung bình | T03 | `tiktok_ads_performance` `level: "campaign"` (`campaign_name`, `objective_type`) | Campaign chi nhiều mà tên không cho biết mục đích (nhận diện, sản phẩm, đợt sale, LIVE): không chấm đúng mục tiêu được |
| CT02 | Campaign chạm trần ngân sách | Cao | T12 | `tiktok_ads_performance` `level: "campaign"` (`secondary_status`, `budget_mode`, `budget`) | Campaign đang bật có `secondary_status: CAMPAIGN_STATUS_BUDGET_EXCEED` mà vẫn được kỳ vọng phân phối trong kỳ |
| CT03 | Chi tiêu bị chia mỏng | Trung bình | T03 | `tiktok_ads_performance` `level: "campaign"` | Một advertiser có từ 5 campaign cùng mục tiêu chạy song song, mỗi campaign dưới 10% chi tiêu của advertiser (tạm) |
| CT04 | Chiến lược giá thầu, giai đoạn học, ngân sách nhóm | Cao | T11, T13 | Chưa có: backend MCP đã lưu giá thầu và ngân sách nhóm (bảng `tiktok_ads_adgroups`) nhưng chưa có tool đọc; TikTok không trả trạng thái học qua báo cáo | Luôn **chưa kiểm được** |

## 4. Phân phối và tệp khách

| Mã | Mục | Mức | claude-ads | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|---|
| PP01 | Vị trí hiển thị | Trung bình | T15 | `tiktok_ads_audience` `breakdown: "placement"` | Vị trí chiếm từ 20% chi tiêu có chi phí mỗi engaged view cao gấp đôi vị trí chi nhiều nhất (tạm) |
| PP02 | Khung giờ | Tham khảo | T16 | `tiktok_ads_audience` `breakdown: "hour"` | Từ 15% chi tiêu rơi vào các giờ có chi phí mỗi engaged view cao gấp đôi trung vị các giờ (tạm). Chỉ là gợi ý xem lại lịch chạy, không phải lỗi |
| PP03 | Tệp tuổi và giới tính | Trung bình | | `tiktok_ads_audience` `breakdown: "age_gender"` (`spend_share_pct`, `cost_per_engaged_view`) | Nhóm tuổi và giới tính chiếm từ 20% chi tiêu có chi phí mỗi engaged view cao hơn 1,5 lần mức chung của advertiser (tạm). Không xét CTR: quảng cáo `VIDEO_VIEWS` gần như không có click |
| PP04 | CTR so với chính tài khoản | Trung bình | T17 | `tiktok_ads_performance` `level: "campaign"` (`ctr_pct`) | Campaign `TRAFFIC` hoặc mục tiêu chuyển đổi chi nhiều có CTR nằm trong nhóm 25% thấp nhất của các campaign cùng mục tiêu trong advertiser. Không dùng ngưỡng CTR chung của ngành. Campaign `VIDEO_VIEWS`, `REACH`: không áp dụng (CTR gần 0 là bình thường) |
| PP05 | Tần suất hiển thị | Trung bình | | Chưa có: `reach_daily_sum` là tổng reach theo ngày, không ra số người duy nhất | Luôn **chưa kiểm được** |

## 5. GMV Max và TikTok Shop

GMV Max chỉ chạy trên advertiser <TEN_TAI_KHOAN_CO_GMV_MAX>. ROI GMV Max là cách TikTok quy đơn, không phải lợi nhuận; chỉ so ROI giữa các campaign GMV Max với nhau hoặc với kỳ trước.

| Mã | Mục | Mức | claude-ads | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|---|
| GM01 | ROI theo campaign | Cao | T-GM1 | `tiktok_ads_gmv_max` `group_by: "campaign"` (`roi_gmv_max`, `order_count`) | Campaign chiếm từ 10% chi phí GMV Max có `roi_gmv_max` thấp hơn một nửa ROI chung của GMV Max trong kỳ (`summary.roi_gmv_max`) (tạm). Campaign dưới 30 đơn: chưa kiểm được vì mẫu nhỏ |
| GM02 | ROI theo thời gian | Cao | T-GM1 | `tiktok_ads_gmv_max` `group_by: "week"` | ROI tuần gần nhất đủ ngày giảm từ 20% so với trung bình các tuần trước trong khi chi phí tăng, hoặc ROI giảm ở cả 2 tuần đủ ngày gần nhất so với tuần liền trước (tạm). Bỏ tuần đầu và tuần cuối không đủ 7 ngày. Tuần có ngày sale lớn (10.10, 11.11, 12.12) thì so với tuần sale trước đó, không so với tuần thường |
| GM03 | Cân đối LIVE và sản phẩm | Trung bình | T20, T21 | `tiktok_ads_gmv_max` `group_by: "promotion_type"` (`cost_per_order`) | Loại chiếm phần lớn chi phí có chi phí mỗi đơn cao gấp 1,5 lần loại còn lại (tạm). Mỗi loại cần từ 30 đơn; chỉ chạy một loại thì không áp dụng |

## 6. Chính sách và trạng thái

| Mã | Mục | Mức | claude-ads | Kiểm bằng | Không đạt khi |
|---|---|---|---|---|---|
| CS01 | Mẫu không được duyệt | Cao | | `tiktok_ads_performance` `level: "ad"` (`secondary_status`) | Mẫu có chi tiêu trong kỳ mà trạng thái hiện tại là không duyệt (`AD_STATUS_NOT_APPROVE`). Trạng thái lấy theo lần đồng bộ thuộc tính gần nhất. Mẫu không duyệt mà chưa từng chi tiêu trong kỳ thì tool không trả về |
| CS02 | Trạng thái tài khoản quảng cáo, số dư, thanh toán | Nghiêm trọng | | Chưa có: backend MCP chưa đọc trạng thái advertiser | Luôn **chưa kiểm được** |

## Không chấm

Các mục còn lại trong danh mục của claude-ads là tính năng mới hoặc theo thị trường: Smart+ (T04, T31–T34), Search Ads (T14, T-SR1, T37), TikTok Ads MCP và Skills (T29, T30), Symphony, TopReach, Branded Buzz, Mini Series, Collage Carousel, One Asset Manager, Pulse, Market Scope, TikTok GO, gói không quảng cáo ở Anh, mở rộng GMV Max ra thị trường khác (T35–T46). Không chấm: không dùng tính năng không phải lỗi. Chỉ nêu khi người dùng hỏi, và kiểm tra lại tính năng đó có ở Việt Nam hay không trước khi gợi ý.
