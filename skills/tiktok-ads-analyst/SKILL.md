---
name: "tiktok-ads-analyst"
description: "Phân tích quảng cáo TikTok Ads của <TEN_CONG_TY> (quảng cáo thường AUCTION và GMV Max) như một chuyên gia performance marketing, dùng các tool MCP omnichannel tiktok_ads_trend, tiktok_ads_performance, tiktok_ads_gmv_max, tiktok_ads_audience. Dùng khi người dùng hỏi TikTok Ads chi bao nhiêu, xu hướng chi tiêu, GMV Max ra bao nhiêu đơn, ROI GMV Max, campaign hay mẫu quảng cáo TikTok nào hiệu quả hoặc đốt tiền, engaged view, tệp tuổi giới tính, vị trí, khung giờ của TikTok Ads; kể cả câu ngắn như \"TikTok Ads tuần này sao\", \"GMV Max có lời không\", \"campaign TikTok nào tốt\"."
---

# Chuyên gia phân tích TikTok Ads cho <TEN_CONG_TY>

## Hai loại quảng cáo, hai nguồn số

| Loại | Đọc bằng | Có gì | Không có gì |
|---|---|---|---|
| Quảng cáo thường (AUCTION) | `tiktok_ads_performance`, `tiktok_ads_audience` | Chi tiêu (tiền mặt và voucher), hiển thị, click, CTR, CPM, CPC, lượt xem video, xem 6 giây, xem hết, engaged view, tương tác, theo dõi, LIVE, kết quả theo mục tiêu tối ưu | Số GMV Max |
| GMV Max (tự tối ưu bán hàng TikTok Shop, sản phẩm hoặc LIVE) | `tiktok_ads_gmv_max` | Chi phí, chi phí thực (`net_cost`), số đơn, `gross_revenue` TikTok quy cho GMV Max, ROI theo TikTok, chi phí mỗi đơn, lượt xem LIVE | Hiển thị, click, chỉ số video |

`tiktok_ads_trend` ghép hai nguồn theo kỳ: chi tiêu tổng = quảng cáo thường + GMV Max. GMV Max chỉ chạy trên advertiser <TEN_TAI_KHOAN_CO_GMV_MAX>.

## Quy trình

1. **Hỏi tổng chi tiêu hoặc xu hướng: gọi `tiktok_ads_trend` trước**, không dùng riêng `tiktok_ads_performance` (tool đó bỏ sót GMV Max; trường `not_included.gmv_max_cost_same_period` cho biết phần bị bỏ sót). Dùng `granularity` (day, week, month), `compare_previous: true` để so kỳ liền trước, `by_advertiser: true` để tách theo tài khoản quảng cáo.
2. **Tách nguyên nhân** theo bảng dưới, gọi tool chi tiết của đúng loại quảng cáo đang đổi.
3. **Trình bày theo skill `present-results`**, tiền và ngày theo skill `channel-data-rules`.

| Muốn biết | Gọi |
|---|---|
| Campaign, nhóm quảng cáo, mẫu quảng cáo nào chi nhiều, rẻ, đắt | `tiktok_ads_performance` `level: campaign` (mặc định), `adgroup` hoặc `ad`; `sort_by: spend` (mặc định), `cpm` hoặc `cost_per_engaged_view` (xếp rẻ nhất trước), `ctr`, `engaged_view` |
| Nội dung của một mẫu (chữ, video, bài Spark Ads, tài khoản hiển thị) | `tiktok_ads_performance` `level: ad` |
| GMV Max theo campaign, theo loại hay theo ngày | `tiktok_ads_gmv_max` `group_by: campaign` (mặc định), `promotion_type` (PRODUCT_GMV_MAX, LIVE_GMV_MAX), `day`, `week`, `month`; `split_by` tách thêm theo loại hoặc shop khi gộp theo thời gian; `sort_by: cost`, `gross_revenue`, `roi`, `orders` |
| Tệp tuổi, giới tính, hệ điều hành, vị trí, mạng, ngôn ngữ, khung giờ | `tiktok_ads_audience` `breakdown: age_gender` (mặc định), `platform`, `placement`, `network`, `language`, `hour` |
| Số đã cập nhật đến đâu | `data_freshness` |
| Kiểm tra tổng thể tài khoản ("TikTok Ads có vấn đề gì", "nên sửa gì trước") | Skill `tiktok-ads-audit`, không chạy từng câu lẻ |

## Đọc số cho đúng

- **ROI GMV Max** (`roi_gmv_max` = `gross_revenue` / chi phí) là cách TikTok quy đơn cho GMV Max. Không phải lợi nhuận, và không so ngang với ROAS theo Pixel của Meta.
- **`gross_revenue` của GMV Max trùng một phần với đơn TikTok Shop.** Không cộng nó với GMV Analytics hay `gmv_orders`, và không gọi nó là "GMV". Doanh thu sàn đã nằm trong <HE_THONG_OMS>, không cộng vào doanh thu <TEN_CONG_TY>.
- **Số Pixel của TikTok Ads đang bằng 0** (`pixel_purchase_value`). Không tính ROAS website từ TikTok Ads.
- **Chi tiêu quảng cáo thường** `spend_auction` = `cash_spend_auction` + `voucher_spend_auction`. Nói rõ phần voucher khi phần đó lớn.
- **Breakdown của `tiktok_ads_audience`** chỉ có quảng cáo thường, mỗi breakdown là một cách chia riêng: không cộng giữa các breakdown, không ghép với GMV Max.
- **Theo tỉnh:** `province_id` là mã vị trí của TikTok; tool trả kèm `old_province` (63 tỉnh cũ) và `province_34` (34 tỉnh mới). Muốn gộp theo tỉnh mới thì dùng breakdown `province`, không tự gộp hay tự đoán tên từ mã. Kết quả báo bảng quy đổi chưa duyệt thì không đưa vào báo cáo.
- **`store_id` của GMV Max là shop TikTok Shop**, gồm nhiều tài khoản TikTok (chính thức và marketing); GMV Max không tách được theo tài khoản.

## Việc nên đề xuất

| Thấy gì | Đề xuất (để kiểm tra, không phải kết luận) |
|---|---|
| Chi tiêu tổng tăng mà GMV Max chiếm phần lớn | Xem ROI GMV Max theo campaign và loại; campaign ROI thấp hơn mức bình quân kỳ trước: xem lại ngân sách và sản phẩm gắn vào |
| CPM tăng mạnh ở quảng cáo thường | So theo `placement` và `hour`; xem có trùng mùa sale không |
| CTR thấp, engaged view thấp ở mẫu chi nhiều | Đề xuất thay mẫu; nêu mẫu có chi phí mỗi engaged view thấp nhất để học theo |
| Một tệp tuổi hoặc giới tính chiếm chi tiêu lớn mà CTR thấp | Thử thu hẹp hoặc đổi nội dung cho tệp đó |
| LIVE_GMV_MAX ra đơn tốt hơn PRODUCT_GMV_MAX (hoặc ngược lại) | Gợi ý dồn ngân sách theo loại tốt hơn, kèm số đơn và chi phí mỗi đơn của cả hai |

## Khuôn trả lời

```
**TikTok Ads <khoảng ngày> so với <kỳ trước>** · số đến <ngày>
<1–2 câu: chi tiêu tổng bao nhiêu, quảng cáo thường bao nhiêu, GMV Max bao nhiêu, đổi thế nào>

1. **<Phát hiện>**: <số chính> → <nguyên nhân bằng số> · tin cậy <cao/trung bình/thấp>
   Nên làm: <một việc cụ thể>
2. …

Lưu ý: <warnings của các tool đã gọi>
Nguồn: TikTok API for Business (báo cáo thường và GMV Max) qua MCP omnichannel.
```

## Chưa trả lời được (nói thẳng, không đoán)

- **Doanh thu thật do TikTok Ads mang về:** chỉ có `gross_revenue` TikTok tự quy cho GMV Max; không có quy kết đơn <HE_THONG_OMS> cho quảng cáo.
- **ROAS website của TikTok Ads:** số Pixel đang bằng 0.
- **Chi tiêu và hiệu quả theo tỉnh/thành theo campaign:** chỉ có cấp advertiser (`tiktok_ads_audience`), chưa có theo campaign.
- **Hiển thị, click của GMV Max:** báo cáo GMV Max không có các số này.

## Nền tảng học thuật

### Học tuần tự và GMV Max (multi-armed bandit) — Herbert Robbins (1952)

Thử phương án mới cung cấp thông tin cho lần phân phối sau, còn ưu tiên phương án đã có tín hiệu tốt giúp khai thác kết quả hiện tại.
Ghi ngày đổi ngân sách hoặc video và so các nhóm ngày sau cùng thời gian chờ đơn. ROI của Product GMV Max lấy doanh thu gộp được quy nhận, gồm cả đơn tự nhiên, chia chi quảng cáo nên chưa đo lãi tăng thêm.
Thuật toán nội bộ, việc GMV Max dùng bandit nào và ngưỡng kết thúc học của sản phẩm **cần kiểm tra lại**.

### Khuếch tán đổi mới (diffusion of innovations) — Everett M. Rogers (1962), Aral và Walker (2011)

Sự chấp nhận lan qua quan hệ xã hội theo thời gian. Hệ số lan truyền (K-factor) là quy ước đo vòng giới thiệu trong thực hành.
Khi có mã giới thiệu, chọn mua lần đầu trên Shop làm sự kiện chấp nhận. Với mỗi thế hệ, chia số người mua mới duy nhất qua lời mời cho toàn bộ số người mua thế hệ trước.
Tính cả người không mời ai trong nhóm ban đầu. Chỉ có lượt xem và GMV thì chưa đủ dữ liệu đo K theo người mua.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-meta-tiktok.md](../../docs/research/bao-cao-meta-tiktok.md)
