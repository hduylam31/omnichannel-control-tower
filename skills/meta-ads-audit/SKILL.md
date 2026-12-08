---
name: "meta-ads-audit"
description: "Kiểm tra sức khoẻ tài khoản quảng cáo Meta (Facebook, Instagram) của <TEN_CONG_TY> theo một danh sách mục cố định, dùng các tool MCP omnichannel: đo lường, nội dung quảng cáo, cấu trúc, tệp đối tượng, phân phối, chính sách. Mỗi mục có trạng thái đạt, không đạt, chưa kiểm được hoặc không áp dụng, kèm độ phủ bằng chứng và các việc ưu tiên có thời gian đo và điều kiện quay lại. Dùng khi người dùng muốn kiểm tra, rà soát hay audit tài khoản Meta, hỏi tài khoản có vấn đề gì, cần sửa gì trước, hoặc muốn một bản đánh giá tổng thể thay vì câu trả lời về một chỉ số."
argument-hint: "[khoảng ngày, mặc định 30 ngày gần nhất] [account_id hoặc nhóm: brand, <NHOM_CUA_HANG>, <NHOM_ONLINE>, <NHOM_SAN>]"
---

# Kiểm tra sức khoẻ tài khoản Meta cho <TEN_CONG_TY>

Cách làm (danh mục mục kiểm tra, trạng thái, độ phủ bằng chứng, hợp đồng đề xuất) chuyển thể từ [claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT). Danh sách mục, ngưỡng và cách đọc số là ví dụ tham khảo, dựa trên các tool đang có của backend MCP.

Dùng kèm:
- `meta-ads-expert`: bẫy đo lường, cách chấm theo mục tiêu, ngưỡng tạm;
- `channel-data-rules`: quy tắc số và cách ghi;
- `present-results`: trình bày khi có từ 2 phát hiện trở lên.

Danh sách mục nằm ở `references/checklist.md` (trong Claude Code: `${CLAUDE_PLUGIN_ROOT}/skills/meta-ads-audit/references/checklist.md`). Đọc file đó trước khi gọi tool.

## Khi nào dùng skill này

Câu hỏi về **một** chỉ số hay một campaign ("ROAS <TEN_TAI_KHOAN_QUANG_CAO> sao", "campaign nào đốt tiền") thì dùng `meta-ads-expert`, không chạy cả danh sách. Skill này dành cho câu hỏi tổng thể: "kiểm tra tài khoản Meta", "tài khoản online có vấn đề gì", "nên sửa gì trước".

## Quy trình

1. **Chốt phạm vi.**
   - Khoảng ngày mặc định: 30 ngày gần nhất. Mục nào dựa vào lượt mua thì bỏ 7 ngày cuối, vì số mua còn tăng do quy kết 7 ngày sau click.
   - Một tài khoản (`account_id`), một nhóm tài khoản theo tiền tố (brand, <NHOM_CUA_HANG>, <NHOM_ONLINE>, <NHOM_SAN>), hay toàn bộ. Tài khoản `Tuyển Dụng` chỉ kiểm mục chính sách, không kiểm mục marketing.
2. **Gọi tool theo nhóm**, mỗi nhóm một lượt, rồi dùng chung kết quả cho mọi mục của nhóm:

   | Thứ tự | Tool | Dùng cho |
   |---|---|---|
   | 1 | `data_freshness` | Mục độ mới |
   | 2 | `meta_measurement_check` `level: "account"`; cần thì thêm `level: "campaign"` | Nhóm đo lường |
   | 3 | `meta_funnel` `level: "campaign"` | Đo lường, phân phối |
   | 4 | `meta_ads_performance` `level: "adset"` và `level: "ad"`, mỗi lần `limit: 25` | Cấu trúc, nội dung |
   | 5 | `meta_ad_settings` `level: "campaign"`, `"adset"` và `"ad"`, truyền `ids` lấy từ bước 4; mức `adset` và `ad` để `limit: 15` | Cấu trúc, tệp đối tượng, chính sách |
   | 6 | `meta_ad_creatives`, `meta_video_performance`, `meta_asset_performance` cho các mẫu chi nhiều nhất | Nội dung |
   | 7 | `meta_trend` theo campaign chi nhiều nhất | Mệt mỏi nội dung |
   | 8 | `meta_audience` `age_gender` và `placement` | Tệp đối tượng, phân phối |
   | 9 | `meta_account_health`, `meta_ad_policy_issues` `only_spending: true`, `meta_learning_status`, `meta_audience_inventory` | Trạng thái tài khoản, chính sách, giai đoạn học, tệp đối tượng |

   Thường 10–15 lần gọi là đủ. Không gọi lặp một tool với cùng tham số. Tài khoản lớn thì chỉ đi sâu các campaign chiếm khoảng 80% chi tiêu.

   **Giữ mỗi kết quả ngắn.** Kết quả dài hơn khoảng 45.000 ký tự thì Claude Code cất ra file, còn Claude chat có thể cắt bớt, nên kiểm tra dễ đứt giữa chừng. Vì vậy `meta_ads_performance` ở mức `ad` hoặc `adset` để `limit: 25`, ở mức `campaign` để `limit: 40`. `meta_ad_settings` dài hơn (khoảng 2.200 ký tự mỗi dòng ở mức `adset`) nên để `limit: 15` ở mức `ad` hoặc `adset`. Tool xếp theo chi tiêu giảm dần, nên các dòng đầu đã là phần chi nhiều nhất. Cần thêm dòng thì lấy trang sau bằng `offset` (giá trị `page.next_offset`) hoặc gọi tiếp theo `account_id`, `campaign_id` chi nhiều, không nâng `limit`. `page.has_more` là `true` thì danh sách chưa đủ: không kết luận tài khoản chỉ có chừng ấy campaign hay mẫu. Kết quả vẫn bị cất ra file thì đọc file bằng Read hoặc Grep, không chạy script.

   Bốn tool ở bước 9 đọc ảnh chụp tài khoản mà job trên pod chụp mỗi giờ. Tool trả `snapshot_available: false` (job chưa chạy xong lượt đầu) hoặc báo lỗi thì các mục CT03, CT06, TD04, TD05, CS01 ghi **chưa kiểm được**, lý do "chưa có ảnh chụp tài khoản", và kiểm tra vẫn chạy tiếp với các mục còn lại. Không chép nguyên văn lỗi ClickHouse vào câu trả lời.
3. **Chấm từng mục** theo bảng trong `checklist.md`. Mỗi mục chỉ nhận một trong bốn trạng thái:
   - **Đạt:** có số, và số nằm trong ngưỡng.
   - **Không đạt:** có số, và số vượt ngưỡng. Ghi đối tượng nào không đạt, chi tiêu bị ảnh hưởng bao nhiêu.
   - **Chưa kiểm được:** backend MCP chưa có dữ liệu, tool lỗi, hoặc mẫu quá nhỏ để kết luận. Ghi thiếu gì.
   - **Không áp dụng:** mục không hợp với nhóm tài khoản này (ví dụ hook rate với tài khoản không chạy video).

   Không đoán. Thiếu số thì là **chưa kiểm được**, kể cả khi "nhiều khả năng là đạt".
4. **Tính độ phủ bằng chứng.** Trọng số theo mức nghiêm trọng: nghiêm trọng 5, cao 3, trung bình 1, tham khảo 0.

   Độ phủ = tổng trọng số các mục đạt hoặc không đạt ÷ tổng trọng số các mục áp dụng (bỏ mục không áp dụng).

   | Độ phủ | Cách kết luận |
   |---|---|
   | Từ 80% | Được đánh giá chung về tài khoản |
   | 60–79% | Đánh giá tạm, nói rõ nhóm nào còn thiếu bằng chứng |
   | Dưới 60% | Không đánh giá chung. Chỉ báo các mục không đạt và danh sách mục chưa kiểm được |

   **Không chấm điểm tổng 0–100.** Hai tài khoản có cùng điểm có thể có vấn đề khác hẳn nhau. Điểm tổng cũng che mất phần chưa kiểm được. Chỉ đếm số mục theo trạng thái trong từng nhóm.
5. **Xếp ưu tiên** các mục không đạt theo **trọng số × chi tiêu bị ảnh hưởng**. Mục nghiêm trọng của nhóm đo lường luôn đứng trước: số đo sai thì mọi kết luận khác đều sai theo.
6. **Viết đề xuất** cho tối đa 5 mục đầu theo hợp đồng ở mục dưới.

## Hợp đồng đề xuất

Mỗi việc đề xuất phải đủ các phần sau. Thiếu phần nào thì chưa phải đề xuất, chỉ là nhận xét.

| Phần | Nội dung |
|---|---|
| Bằng chứng | Số, khoảng ngày, tool, đối tượng (tài khoản, campaign, mẫu) |
| Mốc so sánh | So với gì: kỳ trước cùng độ dài, trung bình tài khoản, ngưỡng tạm nào |
| Cơ chế | Vì sao làm việc này thì số sẽ đổi |
| Mức tin cậy | Cao, trung bình hoặc thấp, lấy theo `meta_measurement_check` và cỡ mẫu |
| Bước làm | Việc cụ thể, làm nhỏ trước và quay lại được: tạm dừng thay vì xoá, giảm một phần ngân sách thay vì tắt hẳn, thử trên một nhóm trước khi áp cho cả tài khoản |
| Thời gian đo | Khi nào xem lại, chỉ số nào. Với lượt mua: tối thiểu 7 ngày sau khi đổi, cộng 7 ngày chờ quy kết |
| Điều kiện quay lại | Số nào xấu đi tới mức nào thì hoàn tác |

backend MCP chỉ đọc dữ liệu, không sửa tài khoản. Bước làm là việc để đội Marketing thực hiện trong Ads Manager.

## Cách trả lời

1. **Kết luận chính** trong 2–3 câu, kèm độ phủ và phạm vi đã kiểm.
2. **Bảng tổng hợp theo nhóm:** số mục đạt, không đạt, chưa kiểm được, không áp dụng.
3. **Các mục không đạt,** xếp theo ưu tiên: mã mục, đối tượng, số, chi tiêu bị ảnh hưởng.
4. **Tối đa 5 việc ưu tiên** theo hợp đồng đề xuất.
5. **Chưa kiểm được:** liệt kê mục và dữ liệu còn thiếu, gộp theo nguồn thiếu (Events Manager, độ chồng tệp, số từ Marketing).
6. **Giới hạn:** khoảng ngày, nguồn (Meta Insights qua ClickHouse), các `warnings` của tool, ngưỡng nào là ngưỡng tạm.

Tiền viết `1.234.567 VNĐ`, ngày viết DD/MM/YYYY.

## Trình bày bằng biểu đồ và màu

Kết quả kiểm tra luôn đi kèm phần trực quan theo skill `present-results`. Màu trạng thái cố định ở mọi nơi: **đạt** xanh, **không đạt** đỏ, **chưa kiểm được** vàng, **không áp dụng** xám. Màu luôn đi kèm chữ hoặc biểu tượng, không để màu đứng một mình.

**Claude Code: dashboard bằng `dashboard.mjs`** (mục 4 của `present-results`), bố cục như sau:

| Thứ tự | Khối | Nội dung |
|---|---|---|
| 1 | KPI | Độ phủ bằng chứng (`pct`), số mục không đạt, chi tiêu bị ảnh hưởng bởi mục không đạt (`vnd`), chi tiêu trong phạm vi kiểm (`vnd`, `up_is_good: null`) |
| 2 | `insights` | Cờ nghiêm trọng của `meta_account_health` đứng đầu (`warning`, kèm link xử lý trong chữ), rồi kết luận chính (`finding`, kèm `confidence`), 5 việc ưu tiên (`action`), mục chưa kiểm được quan trọng (`warning`) |
| 3 | `stacked_bar` "Mục kiểm tra theo trạng thái" | `categories` là 6 nhóm; 4 phần theo đúng thứ tự Đạt (`tone: "good"`), Không đạt (`"critical"`), Chưa kiểm được (`"warning"`), Không áp dụng (`"neutral"`) |
| 4 | `bar` "Chi tiêu bị ảnh hưởng" | Mỗi mục không đạt một dòng, nhãn `mã – tên mục`, `format: "vnd"`, xếp giảm dần |
| 5 | `table` "Danh sách mục" | Cột Mã, Nhóm, Mục, Mức, Trạng thái (`format: "status"`), Đối tượng, Số, Chi tiêu bị ảnh hưởng (`vnd`) |
| 6 | `warnings`, `sources` | Lấy từ các tool đã gọi; thêm dòng nêu ngưỡng nào là ngưỡng tạm |

**Claude thường: artifact từ mẫu** (mục 3 của `present-results`):
- `kpis` như khối 1 ở trên;
- mỗi việc ưu tiên là một phần tử `insights`, kèm `chart` kiểu `pareto` (chi tiêu bị ảnh hưởng của các mục không đạt, cộng dồn) cho phần tử đầu tiên. Nếu có xu hướng mệt mỏi nội dung (ND03) thì thêm `chart` kiểu `line` cho CTR link theo ngày;
- bảng danh sách mục viết bằng Markdown trong câu trả lời, cột Trạng thái ghi đúng chữ "Đạt", "Không đạt", "Chưa kiểm được", "Không áp dụng".

## Không được làm

- Đưa ra một điểm tổng hay xếp loại A–F cho tài khoản.
- Chấm **đạt** cho mục chưa có số.
- Chấm tài khoản brand hay tài khoản cửa hàng bằng ROAS, hoặc chấm tài khoản `<NHOM_SAN>` bằng lượt mua Pixel (xem `meta-ads-expert`).
- Gọi giá trị mua theo Pixel là doanh thu.
- Đề xuất việc không quay lại được (xoá campaign, xoá Pixel, đổi cửa sổ quy kết hàng loạt) mà không nói rõ hậu quả.

## Khi người dùng gõ lệnh `/omnichannel-control-tower:meta-ads-audit`

Đọc phần người dùng gõ sau lệnh (`$ARGUMENTS`):
- **Khoảng ngày:** nhận `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `tuần trước`, `tháng 9`… và đổi sang `from`/`to` dạng `YYYY-MM-DD` giờ Việt Nam. Không có thì dùng 30 ngày gần nhất.
- **Phạm vi:** một `account_id` (dạng `act_…` hoặc số), hoặc tên nhóm tài khoản. Không có thì kiểm toàn bộ, gom theo nhóm.

Làm theo quy trình ở trên: đọc `references/checklist.md`, gọi tool theo thứ tự trong skill, chấm từng mục, tính độ phủ, xếp ưu tiên. Có thể giao cho agent `meta-analyst` nếu phạm vi là toàn bộ tài khoản.

Báo cáo gồm:
1. **Kết luận chính:** 2–3 câu, kèm độ phủ và phạm vi.
2. **Bảng theo nhóm:** đo lường, nội dung quảng cáo, cấu trúc, tệp đối tượng, phân phối, chính sách. Mỗi nhóm có số mục đạt, không đạt, chưa kiểm được, không áp dụng.
3. **Các mục không đạt,** xếp theo mức nghiêm trọng × chi tiêu bị ảnh hưởng.
4. **Tối đa 5 việc ưu tiên,** mỗi việc có bằng chứng, mốc so sánh, cơ chế, mức tin cậy, bước làm, thời gian đo và điều kiện quay lại.
5. **Chưa kiểm được** và dữ liệu còn thiếu.
6. **Giới hạn của số.**

Trình bày theo mục "Trình bày bằng biểu đồ và màu" của skill này: Claude Code dựng dashboard (KPI độ phủ, cột chồng theo trạng thái, chi tiêu bị ảnh hưởng, bảng mục có nhãn màu); Claude thường dựng artifact từ mẫu của `present-results`.

Không có điểm tổng. Nếu người dùng muốn file thì xuất Excel hoặc Word bằng skill tương ứng nếu có.

Bước cuối khi chạy bằng lệnh, mời đánh giá theo mục 8 của skill `channel-data-rules`: kết quả tool nào trong lần chạy này có `csat.due` (hoặc báo cáo của agent có dòng "CSAT: tới lượt") thì mời với `trigger: "sessions"`; không có `due` mà có `csat.eligible` thì mời với `trigger: "after_report"`; không có khối `csat` thì thôi.

## Nền tảng học thuật

### Phân bổ theo hành trình (attribution models) — Eva Anderl và cộng sự (2016), Lloyd S. Shapley (1953)

Quy tắc lượt nhấp chia công theo vị trí. Markov xét xác suất mua khi bỏ một kênh khỏi mô hình hành trình, còn Shapley lấy trung bình đóng góp biên của kênh qua các thứ tự gia nhập.
Rà cửa sổ lượt xem và lượt nhấp, kiểm tra trùng đơn Meta với OMS khi có mã khớp. So ROAS theo quy tắc trên cùng tập đơn trước khi chấm hiệu quả.
Thiếu điểm chạm làm kết quả phụ thuộc giả định. Để kết luận về đơn tăng thêm cần đối chứng.

### Lý thuyết đấu giá (auction theory) — William Vickrey (1961)

Trong đấu giá kín giá thứ hai cho một vật phẩm, người đặt cao nhất thắng và trả giá cao thứ hai.
Meta xếp hạng theo giá thầu, tỷ lệ hành động ước tính và chất lượng. Khi CPC tăng, tách CPM và CTR theo cùng vị trí và loại nhấp bằng CPC = CPM / (1.000 × CTR), với CTR dạng thập phân.
Quy tắc thanh toán của từng sản phẩm **cần kiểm tra lại**. CPM bình quân không cho biết giá thầu của đối thủ.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-meta-tiktok.md](../../docs/research/bao-cao-meta-tiktok.md)
