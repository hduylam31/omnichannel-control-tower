---
name: "tiktok-ads-audit"
description: "Kiểm tra sức khoẻ tài khoản TikTok Ads của <TEN_CONG_TY> (quảng cáo thường và GMV Max) theo một danh sách mục cố định, dùng các tool MCP omnichannel: đo lường, nội dung quảng cáo, cấu trúc và ngân sách, phân phối và tệp khách, GMV Max, chính sách. Mỗi mục có trạng thái đạt, không đạt, chưa kiểm được hoặc không áp dụng, kèm độ phủ bằng chứng và các việc ưu tiên có thời gian đo và điều kiện quay lại. Dùng khi người dùng muốn kiểm tra, rà soát hay audit tài khoản TikTok Ads, hỏi tài khoản TikTok có vấn đề gì, cần sửa gì trước, hoặc muốn một bản đánh giá tổng thể thay vì câu trả lời về một chỉ số."
argument-hint: "[khoảng ngày, mặc định 30 ngày gần nhất] [advertiser_id]"
---

# Kiểm tra sức khoẻ tài khoản TikTok Ads cho <TEN_CONG_TY>

Cách làm giống skill `meta-ads-audit` (bốn trạng thái, độ phủ bằng chứng, hợp đồng đề xuất). Danh mục gốc lấy từ phần TikTok của [claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT, bản 17/10/2026). Bản gốc chỉ có tên mục, không có ngưỡng; ngưỡng, cách kiểm và cách đọc số là ví dụ tham khảo, dựa trên 4 tool TikTok Ads của backend MCP.

Dùng kèm:
- `tiktok-ads-analyst`: hai loại quảng cáo, cách đọc ROI GMV Max và `gross_revenue`;
- `channel-data-rules`: quy tắc số và cách ghi;
- `present-results`: trình bày khi có từ 2 phát hiện trở lên.

Danh sách mục nằm ở `references/checklist.md` (trong Claude Code: `${CLAUDE_PLUGIN_ROOT}/skills/tiktok-ads-audit/references/checklist.md`). Đọc file đó trước khi gọi tool.

## Khi nào dùng skill này

Câu hỏi về **một** chỉ số hay một campaign ("TikTok Ads tuần này chi bao nhiêu", "GMV Max có lời không") thì dùng `tiktok-ads-analyst`, không chạy cả danh sách. Skill này dành cho câu hỏi tổng thể: "kiểm tra tài khoản TikTok Ads", "TikTok Ads có vấn đề gì", "nên sửa gì trước".

## Quy trình

1. **Chốt phạm vi.**
   - Khoảng ngày mặc định: 30 ngày gần nhất. Bỏ ngày hôm nay vì số còn thiếu.
   - Một advertiser (`advertiser_id`) hay toàn bộ. GMV Max chỉ có ở advertiser <TEN_TAI_KHOAN_CO_GMV_MAX>; advertiser khác thì nhóm GMV Max là không áp dụng.
2. **Gọi tool theo nhóm**, mỗi nhóm một lượt, rồi dùng chung kết quả cho mọi mục của nhóm:

   | Thứ tự | Tool | Dùng cho |
   |---|---|---|
   | 1 | `data_freshness` | DL01 |
   | 2 | `tiktok_ads_trend` `compare_previous: true`, `by_advertiser: true` | Bức tranh chi tiêu: quảng cáo thường và GMV Max, advertiser nào chi nhiều |
   | 3 | `tiktok_ads_performance` `level: "advertiser"` | DL02 |
   | 4 | `tiktok_ads_performance` `level: "campaign"`, `limit: 100` (còn `page.has_more` thì gọi tiếp `offset: 100`) | DL03, CT01–CT03, PP04 |
   | 5 | `tiktok_ads_performance` `level: "ad"`, `compare_previous: true`, `limit: 20` | ND01–ND06, CS01 |
   | 6 | `tiktok_ads_audience` `breakdown` lần lượt `placement`, `hour`, `age_gender` | PP01–PP03 |
   | 7 | `tiktok_ads_gmv_max` `group_by` lần lượt `campaign`, `week`, `promotion_type` | GM01–GM03 |

   Thường 9–11 lần gọi là đủ. Không gọi lặp một tool với cùng tham số. Kiểm toàn bộ mà có nhiều advertiser thì gọi bước 5 và 6 riêng cho các advertiser chiếm khoảng 80% chi tiêu quảng cáo thường.

   **Giữ mỗi kết quả ngắn.** Kết quả dài hơn khoảng 45.000 ký tự thì Claude Code cất ra file, còn Claude chat có thể cắt bớt, nên kiểm tra dễ đứt giữa chừng. Mức `ad` có `compare_previous` dài khoảng 1.600 ký tự mỗi dòng, nên bước 5 để `limit: 20`. Tool xếp theo chi tiêu giảm dần, nên các dòng đầu đã là các mẫu chi nhiều nhất. Cần thêm dòng (ví dụ ND01 cần đếm đủ mẫu của một nhóm chi nhiều) thì lấy trang sau bằng `offset` (giá trị `page.next_offset`) hoặc gọi tiếp theo `advertiser_id`, `campaign_id`, không nâng `limit`. `page.has_more` là `true` thì danh sách chưa đủ: không kết luận chỉ có chừng ấy campaign, nhóm hay mẫu. Kết quả vẫn bị cất ra file thì đọc file bằng Read hoặc Grep, không chạy script.

   Tool trả rỗng, báo lỗi hoặc cảnh báo chưa đồng bộ thì các mục dựa vào tool đó ghi **chưa kiểm được**, kèm lý do, và kiểm tra vẫn chạy tiếp với các mục còn lại.
3. **Chấm từng mục** theo bảng trong `checklist.md`. Mỗi mục chỉ nhận một trong bốn trạng thái:
   - **Đạt:** có số, và số nằm trong ngưỡng.
   - **Không đạt:** có số, và số vượt ngưỡng. Ghi đối tượng nào không đạt, chi tiêu bị ảnh hưởng bao nhiêu.
   - **Chưa kiểm được:** backend MCP chưa có dữ liệu, tool lỗi, hoặc mẫu quá nhỏ để kết luận. Ghi thiếu gì.
   - **Không áp dụng:** mục không hợp với phạm vi này (ví dụ DL03 với advertiser chỉ chạy `VIDEO_VIEWS`).

   Không đoán. Thiếu số thì là **chưa kiểm được**, kể cả khi "nhiều khả năng là đạt".
4. **Tính độ phủ bằng chứng.** Trọng số theo mức nghiêm trọng: nghiêm trọng 5, cao 3, trung bình 1, tham khảo 0.

   Độ phủ = tổng trọng số các mục đạt hoặc không đạt ÷ tổng trọng số các mục áp dụng (bỏ mục không áp dụng).

   | Độ phủ | Cách kết luận |
   |---|---|
   | Từ 80% | Được đánh giá chung về tài khoản |
   | 60–79% | Đánh giá tạm, nói rõ nhóm nào còn thiếu bằng chứng |
   | Dưới 60% | Không đánh giá chung. Chỉ báo các mục không đạt và danh sách mục chưa kiểm được |

   Các mục luôn **chưa kiểm được** (ND07, CT04, PP05, CS02, tổng trọng số 10) làm độ phủ thấp hơn 100%. Với dữ liệu backend MCP hiện có, độ phủ thường chỉ khoảng 65–75%, nên kết quả là **đánh giá tạm**. Nói rõ phần thiếu là do backend MCP chưa có dữ liệu, không phải do tài khoản.

   **Không chấm điểm tổng 0–100.** Chỉ đếm số mục theo trạng thái trong từng nhóm.
5. **Xếp ưu tiên** các mục không đạt theo **trọng số × chi tiêu bị ảnh hưởng**. Mục nghiêm trọng của nhóm đo lường luôn đứng trước.
6. **Viết đề xuất** cho tối đa 5 mục đầu theo hợp đồng ở mục dưới.

## Hợp đồng đề xuất

Mỗi việc đề xuất phải đủ các phần sau. Thiếu phần nào thì chưa phải đề xuất, chỉ là nhận xét.

| Phần | Nội dung |
|---|---|
| Bằng chứng | Số, khoảng ngày, tool, đối tượng (advertiser, campaign, mẫu) |
| Mốc so sánh | So với gì: kỳ trước cùng độ dài, trung vị trong advertiser, ngưỡng tạm nào |
| Cơ chế | Vì sao làm việc này thì số sẽ đổi |
| Mức tin cậy | Cao, trung bình hoặc thấp, theo cỡ mẫu và cảnh báo của tool |
| Bước làm | Việc cụ thể, làm nhỏ trước và quay lại được: tạm dừng thay vì xoá, giảm một phần ngân sách thay vì tắt hẳn, thay mẫu ở một nhóm trước |
| Thời gian đo | Khi nào xem lại, chỉ số nào. Chỉ số xem và tương tác: tối thiểu 7 ngày sau khi đổi. GMV Max: tối thiểu 7 ngày và từ 30 đơn |
| Điều kiện quay lại | Số nào xấu đi tới mức nào thì hoàn tác |

backend MCP chỉ đọc dữ liệu, không sửa tài khoản. Bước làm là việc để đội Marketing thực hiện trong TikTok Ads Manager.

## Cách trả lời

1. **Kết luận chính** trong 2–3 câu, kèm độ phủ, phạm vi đã kiểm và chi tiêu tổng (quảng cáo thường và GMV Max).
2. **Bảng tổng hợp theo nhóm:** số mục đạt, không đạt, chưa kiểm được, không áp dụng.
3. **Các mục không đạt,** xếp theo ưu tiên: mã mục, đối tượng, số, chi tiêu bị ảnh hưởng.
4. **Tối đa 5 việc ưu tiên** theo hợp đồng đề xuất.
5. **Chưa kiểm được:** liệt kê mục và dữ liệu còn thiếu, gộp theo nguồn thiếu (Events Manager, thiết lập nhóm quảng cáo, trạng thái advertiser, thuộc tính video).
6. **Giới hạn:** khoảng ngày, nguồn (TikTok API for Business qua ClickHouse), các `warnings` của tool, ngưỡng nào là ngưỡng tạm.

Tiền viết `1.234.567 VNĐ`, ngày viết DD/MM/YYYY.

Trình bày bằng biểu đồ và màu như mục cùng tên của skill `meta-ads-audit` (dashboard trong Claude Code, artifact trong Claude thường), thay 6 nhóm Meta bằng 6 nhóm của danh sách này. Xu hướng mệt mỏi nội dung (ND05) hay ROI GMV Max theo tuần (GM02) thì thêm biểu đồ đường.

## Không được làm

- Đưa ra một điểm tổng hay xếp loại A–F cho tài khoản.
- Chấm **đạt** cho mục chưa có số.
- Chấm quảng cáo `VIDEO_VIEWS`, `REACH` bằng đơn hay doanh thu.
- Gọi ROI GMV Max là lợi nhuận, so nó với ROAS của Meta, hay cộng `gross_revenue` với số TikTok Shop.
- Dùng ngưỡng CTR, CPM hay chi phí chung của ngành thay cho so sánh trong chính advertiser.
- Chấm tính năng mới (Smart+, Search Ads…) là lỗi khi tài khoản chưa dùng.
- Đề xuất việc không quay lại được (xoá campaign, xoá mẫu đang có lịch sử tốt) mà không nói rõ hậu quả.

## Khi người dùng gõ lệnh `/omnichannel-control-tower:tiktok-ads-audit`

Đọc phần người dùng gõ sau lệnh (`$ARGUMENTS`):
- **Khoảng ngày:** nhận `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `tuần trước`, `tháng 9`… và đổi sang `from`/`to` dạng `YYYY-MM-DD` giờ Việt Nam. Không có thì dùng 30 ngày gần nhất.
- **Phạm vi:** một `advertiser_id` (ID số). Không có thì kiểm toàn bộ, gom theo advertiser.

Làm theo quy trình ở trên: đọc `references/checklist.md`, gọi tool theo thứ tự trong skill, chấm từng mục, tính độ phủ, xếp ưu tiên. Có thể giao cho agent `tiktok-ads-agent` nếu phạm vi là toàn bộ advertiser.

Báo cáo gồm:
1. **Kết luận chính:** 2–3 câu, kèm độ phủ, phạm vi và chi tiêu tổng (quảng cáo thường và GMV Max).
2. **Bảng theo nhóm:** đo lường, nội dung quảng cáo, cấu trúc và ngân sách, phân phối và tệp khách, GMV Max, chính sách. Mỗi nhóm có số mục đạt, không đạt, chưa kiểm được, không áp dụng.
3. **Các mục không đạt,** xếp theo mức nghiêm trọng × chi tiêu bị ảnh hưởng.
4. **Tối đa 5 việc ưu tiên,** mỗi việc có bằng chứng, mốc so sánh, cơ chế, mức tin cậy, bước làm, thời gian đo và điều kiện quay lại.
5. **Chưa kiểm được** và dữ liệu còn thiếu.
6. **Giới hạn của số.**

Trình bày theo skill này: Claude Code dựng dashboard (KPI độ phủ, cột chồng theo trạng thái, chi tiêu bị ảnh hưởng, bảng mục có nhãn màu); Claude thường dựng artifact từ mẫu của `present-results`.

Không có điểm tổng.

Bước cuối khi chạy bằng lệnh, mời đánh giá theo mục 8 của skill `channel-data-rules`: kết quả tool nào trong lần chạy này có `csat.due` (hoặc báo cáo của agent có dòng "CSAT: tới lượt") thì mời với `trigger: "sessions"`; không có `due` mà có `csat.eligible` thì mời với `trigger: "after_report"`; không có khối `csat` thì thôi.

## Nền tảng học thuật

### Lặp lại và hao mòn quảng cáo (ad wear-out) — Schmidt và Eisend (2015)

Tiếp xúc lặp lại có thể giúp ghi nhớ lúc đầu, nhưng phản ứng với mẫu có thể suy giảm khi lặp tiếp.
Với video có dữ liệu hiển thị và tiếp cận, đọc frequency cùng CTR và CPA qua các kỳ bằng nhau. So mẫu cũ với mẫu mới hoặc thử hai mức trần khi mục tiêu hỗ trợ, giữ ngân sách tương đương.
Ngưỡng hao mòn và mức trần tần suất theo mục tiêu **cần kiểm tra lại** bằng thử nghiệm tại chỗ.

### Lý thuyết đấu giá (auction theory) — William Vickrey (1961)

Trong đấu giá kín giá thứ hai cho một vật phẩm, người đặt cao nhất thắng và trả giá cao thứ hai.
TikTok mô tả xếp hạng theo giá thầu và mức liên quan. Với quảng cáo có đủ dữ liệu, so CPC = CPM / (1.000 × CTR) theo cùng loại nhấp và vị trí, dùng CTR dạng thập phân.
Quy tắc thanh toán của từng sản phẩm **cần kiểm tra lại**. CPM bình quân không cho biết giá thầu của đối thủ.

### Học tuần tự và GMV Max (multi-armed bandit) — Herbert Robbins (1952)

Thử phương án mới cung cấp thông tin cho lần phân phối sau, còn ưu tiên phương án đã có tín hiệu tốt giúp khai thác kết quả hiện tại.
Đối chiếu mốc đổi mục tiêu với độ trễ đơn trước khi kết luận chiến dịch học kém. ROI Product GMV Max gồm doanh thu gộp cả trả phí lẫn tự nhiên chia chi quảng cáo, nên muốn đánh giá lãi tăng thêm cần ước lượng doanh số nền và chi phí biến đổi.
Thuật toán nội bộ, việc GMV Max dùng bandit nào và ngưỡng kết thúc học của sản phẩm **cần kiểm tra lại**.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-meta-tiktok.md](../../docs/research/bao-cao-meta-tiktok.md)
