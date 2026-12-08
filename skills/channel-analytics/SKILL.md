---
name: "channel-analytics"
description: "Quy trình phân tích chuyên sâu cho dữ liệu kênh bán và quảng cáo <TEN_CONG_TY> (TikTok Shop, Meta Ads, MCP omnichannel): lên kế hoạch phân tích, tìm nguyên nhân khi một chỉ số tăng giảm bất thường, đối chiếu khi hai nguồn lệch số, phân tích phễu, xu hướng và mùa vụ, định lượng tác động của một đề xuất, tổng hợp và xếp hạng nhận định, viết tóm tắt cho lãnh đạo, tự kiểm tra trước khi gửi. Dùng khi người dùng hỏi vì sao một số thay đổi, số nào đúng khi hai báo cáo khác nhau, nên dồn hay cắt ngân sách, cần báo cáo cho sếp, hoặc mọi câu hỏi phân tích cần nhiều bước."
---

# Phân tích kênh bán <TEN_CONG_TY>

Chuyển thể từ bộ `nimrodfisher/data-analytics-skills` (MIT): `analysis-planning`, `root-cause-investigation`, `metric-reconciliation`, `funnel-analysis`, `time-series-analysis`, `impact-quantification`, `insight-synthesis`, `executive-summary-generator`, `analysis-qa-checklist`. Phương pháp giữ nguyên, ví dụ và dữ liệu đổi sang tool và chỉ số của backend MCP.

Dùng kèm:
- `channel-data-rules`: quy tắc số;
- `meta-ads-expert`: bẫy đo lường Meta;
- `present-results`: trình bày kết quả;
- `tiktok-shop-analyst`: đọc phát hiện TikTok Shop của `tts_insights`;
- định nghĩa chỉ số ở `references/metrics.md` của skill `kpi-dashboards` (trong Claude Code: `${CLAUDE_PLUGIN_ROOT}/skills/kpi-dashboards/references/metrics.md`).

## Chọn quy trình

| Câu hỏi | Quy trình |
|---|---|
| "Vì sao X tăng/giảm?", "Tuần này có gì lạ?" | §2 Tìm nguyên nhân |
| "Sao báo cáo A khác báo cáo B?", "Số nào đúng?" | §3 Đối chiếu chỉ số |
| "Rơi ở bước nào?", "Vì sao click nhiều mà ít đơn?" | §4 Phễu |
| "Xu hướng thế nào?", "Có phải do mùa sale?" | §5 Xu hướng và mùa vụ |
| "Nếu dồn hoặc cắt ngân sách thì sao?", "Đáng làm không?" | §6 Định lượng tác động |
| "Bản test nào thắng?", "Campaign Test 6 có tốt hơn không?" | §6 Đọc kết quả thử nghiệm |
| "Tóm tắt cho sếp", "Báo cáo tháng" | §7 Tổng hợp nhận định, §8 Tóm tắt cho lãnh đạo |

Phân tích nào cũng bắt đầu bằng §1 và kết thúc bằng §9.

## 1. Lên kế hoạch (trước khi gọi tool)

Viết ngắn cho chính mình (hoặc cho người dùng, nếu việc lớn):
1. **Câu hỏi thật:** viết lại câu hỏi thành một quyết định. Ví dụ "ROAS giảm" thành "có nên giảm ngân sách nhóm X không".
2. **Giả thuyết ban đầu** (2–4 cái) và dữ liệu nào sẽ xác nhận hoặc bác bỏ từng cái.
3. **Phạm vi:** khoảng ngày (giờ VN), kỳ so sánh cùng độ dài, kênh, tài khoản hoặc campaign.
4. **Tool sẽ gọi,** theo thứ tự. Luôn có `data_freshness` khi chạm các ngày gần đây. Với Meta, luôn có `meta_measurement_check`.
5. **Dữ liệu chưa có** sẽ ảnh hưởng tới kết luận (xem cuối `metrics.md`).

Câu hỏi mơ hồ mà mỗi cách hiểu cho kết quả khác hẳn nhau thì hỏi lại người dùng một câu. Nếu không thì chọn cách hiểu hợp lý nhất và ghi rõ trong câu trả lời.

## 2. Tìm nguyên nhân khi một chỉ số thay đổi

**TikTok Shop: gọi `tts_insights` trước.** Tool đã làm sẵn các bước 1–4 dưới đây: tách GMV Analytics thành lượt hiển thị, tỉ lệ click, tỉ lệ ra đơn, giá trị đơn (các phần cộng lại bằng tổng thay đổi), cơ cấu nguồn, sản phẩm và creator tăng giảm, ngày lệch so với cùng thứ 3 tuần trước. Số đã đối chiếu với truy vấn độc lập trên ClickHouse Dev. Không tự tính lại các phần này bằng `channel_overview` hay `top_products` hai kỳ. Chỉ gọi thêm tool chi tiết để đào sâu một phát hiện, hoặc khi cần `gmv_orders` (theo đơn), vì `tts_insights` dùng GMV Analytics. Cách đọc từng phát hiện: skill `tiktok-shop-analyst`.

1. **Xác nhận có thay đổi thật.** So với kỳ trước cùng độ dài, hoặc trung bình 28 ngày.
   - Meta: `meta_trend` → `anomalies` (lệch ≥ 2,5 độ lệch chuẩn và ≥ 20%).
   - TikTok Shop: `summary` của `tts_insights`; cần số theo đơn thì `channel_overview` với `compare_previous: true`.
   - Lệch dưới khoảng ±1,5 độ lệch chuẩn hoặc dưới 10% thì ghi là **dao động bình thường** và dừng.
   - Kiểm tra `data_freshness` trước: job đồng bộ đứng hay số ngày cuối chưa đủ thường là "nguyên nhân" giả.
2. **Xác định thời điểm.** Xem chuỗi theo ngày. Nhảy bậc đột ngột thường do một sự kiện (sale, đổi ngân sách, bật hay tắt campaign). Trôi dần thường do thay đổi cấu trúc (bão hoà nội dung, CPM mùa vụ).
3. **Tách chỉ số thành các thành phần** trước khi chia theo chiều:

   | Chỉ số | Tách thành |
   |---|---|
   | Chi tiêu Meta | lượt hiển thị × CPM / 1000 |
   | Giá trị mua Meta | giá trị offline + website + trên Meta (nguồn nào đổi?) |
   | ROAS chung | giá trị mua ÷ chi tiêu (tử hay mẫu đổi?) |
   | Hội thoại Messenger | chi tiêu ÷ chi phí mỗi hội thoại |
   | `gmv_orders` | số đơn × giá trị trung bình mỗi đơn |
   | GMV Analytics | cộng theo nguồn: LIVE, video, thẻ sản phẩm, affiliate (chồng lấn: so từng nguồn, không cộng) |

4. **Chia theo chiều, xếp theo đóng góp tuyệt đối.**
   - Meta: tài khoản → campaign → mẫu quảng cáo, dùng `meta_ads_performance` hoặc `meta_measurement_check` với `compare_previous: true` rồi sắp theo chênh lệch tuyệt đối. Thêm `meta_audience` (tuổi, giới tính, vị trí) nếu cần.
   - TikTok Shop: sản phẩm, nguồn, creator đã có trong `tts_insights` (`product_movers`, `source_mix`, `affiliate_creators`). Đào thêm: chuỗi theo ngày của nguồn (`tts_sales_mix`), phiên LIVE và video (`content_performance`).
   - Với mỗi phần, tách: **hiệu ứng khối lượng** (phần đó to hay nhỏ đi), **hiệu ứng tỉ lệ** (hiệu quả trên mỗi đơn vị đổi), **hiệu ứng cơ cấu** (tỉ trọng đổi).
5. **Kiểm từng giả thuyết** và ghi kết luận (đúng, sai, chưa đủ dữ liệu). Giả thuyết thường gặp ở <TEN_CONG_TY>:
   - Đợt sale (9.9, 10.10, 11.11, 12.12, Black Friday, Tết), ngày lương (cuối và giữa tháng): CPM tăng, chi tiêu tăng, ROAS giảm dần khi dồn tiền.
   - Đổi ngân sách, bật hoặc tắt campaign lớn.
   - Đổi cửa sổ quy kết hoặc tỉ lệ khớp offline: ROAS chung nhảy mà ROAS website không đổi.
   - Dữ liệu: job đồng bộ bỏ qua, ngày cuối chưa đủ, tài khoản múi giờ khác giờ VN, số mua 7 ngày cuối còn tăng.
   - TikTok Shop: hết hàng sản phẩm chủ lực, đổi giá hoặc khuyến mãi, phiên LIVE bị huỷ, hoàn đơn tăng.
   - Nhiễu theo thứ trong tuần: so cùng thứ của các tuần trước.
6. **Kết luận:** nguyên nhân chính kèm **tỉ trọng đóng góp** (ví dụ "70% mức giảm đến từ campaign X"), bằng chứng, các giả thuyết đã loại, việc cần làm theo 3 tầng (ngay, trong tuần, dài hạn), mức tin cậy.

## 3. Đối chiếu khi hai nguồn lệch số

1. **Chốt định nghĩa và phạm vi** của cả hai: tử số, mẫu số, bộ lọc, múi giờ, ngày tạo hay ngày chốt, khoảng ngày.
2. **Lấy số cả hai bên** cho cùng một khoảng, tính chênh tuyệt đối và %.
3. **So với ngưỡng chấp nhận:**

   | Loại | Chênh chấp nhận |
   |---|---|
   | Số tài chính đã chốt (quyết toán) | 0% |
   | Số vận hành (đơn, GMV từ đơn) | < 0,5% |
   | Số quảng cáo (cùng cấp, cùng cửa sổ) | < 1% |
   | Giữa cấp tài khoản và cấp mẫu quảng cáo Meta | Có thể tới khoảng 10% |

4. **Các cặp hay lệch ở <TEN_CONG_TY> và lý do thường gặp:**

   | Cặp | Vì sao lệch |
   |---|---|
   | `gmv_orders` và `gmv_analytics` | Định nghĩa khác (TikTok tính theo cách riêng), độ trễ Analytics, đơn huỷ hoặc hoàn |
   | `gmv_orders` và doanh thu quyết toán | Ngày tạo đơn khác ngày chốt kỳ, hoàn, phí, điều chỉnh |
   | Meta cấp tài khoản và cấp mẫu quảng cáo | Mẫu đã xoá, làm tròn, dòng không có lượt hiển thị |
   | Meta và Ads Manager | Cửa sổ quy kết, múi giờ tài khoản, số 7 ngày cuối còn tăng |
   | Số kênh và <HE_THONG_OMS> | Đối chiếu cùng phạm vi nếu có dữ liệu OMS. Ghi rõ khi thiếu nguồn |

5. **Kết luận:** nguyên nhân cụ thể, số nào dùng cho mục đích nào. Nếu là định nghĩa chưa thống nhất thì đề xuất ghi vào `metrics.md`.

## 4. Phễu

- **Meta website:** hiển thị → click link → xem trang → (thêm giỏ → thanh toán: chỉ tính khi Pixel có ghi) → mua website. Dùng `meta_funnel`. Không bịa các bước Pixel không ghi.
- **Meta Messenger:** hội thoại → được trả lời → đơn tạo trong hội thoại → mua trên Meta. Dùng `cost_per_conversation` và `conversation_to_order_pct`.
- **TikTok Shop:** hiển thị sản phẩm → click → đơn. Bước nào kéo thay đổi thì xem phát hiện `gmv_drivers` của `tts_insights`; theo sản phẩm thì `top_products` (`click_to_order_pct`, `sort_by: "low_conversion"`); theo ngày thì `tts_sales_mix`.
- Xếp các điểm rơi theo **số lượng mất tuyệt đối × giá trị**, không chỉ theo tỉ lệ. So phễu giữa các nhóm (tài khoản, campaign, sản phẩm cùng ngành hàng) để tìm chỗ nhóm kém tách khỏi nhóm tốt.

## 5. Xu hướng và mùa vụ

- Nhìn chuỗi theo ngày đủ dài: ít nhất 28 ngày, tốt nhất có kỳ sale tương ứng năm trước. Nếu thiếu lịch sử thì ghi rõ giới hạn so cùng kỳ.
- **Thứ trong tuần:** so thứ Hai với thứ Hai. Dùng `granularity: "week"` để làm mượt.
- **Sự kiện sale** làm méo trung bình: tách kỳ sale ra khi so hiệu quả nền.
- **Bất thường** (`anomalies`): chỉ là dấu hiệu để kiểm tra. Đối chiếu với lịch sale và nhật ký thay đổi trước khi gọi là vấn đề.
- **Không dự báo** khi chưa có ít nhất 2 chu kỳ mùa vụ. Nếu người dùng cần ước lượng thì đưa khoảng (thấp, cơ sở, cao) và ghi rõ giả định.

## 6. Định lượng tác động của một đề xuất

1. **Loại tác động:** tăng doanh số, giảm chi phí, giảm rủi ro.
2. **Đầu vào:** mức hiện tại, phạm vi bị ảnh hưởng, mức thay đổi kỳ vọng, khoảng thời gian, mức tin cậy của từng đầu vào.
3. **Luôn đưa 3 mức** (thấp, cơ sở, cao), không đưa một con số. Ghi giả định nào nhạy nhất.
4. **Ở <TEN_CONG_TY> cần nhớ:**
   - **Hiệu quả giảm dần:** So thay đổi chi tiêu với thay đổi giá trị mua. Không nhân tuyến tính "tăng gấp đôi ngân sách thì gấp đôi đơn".
   - Tính bằng **ROAS website và trên Meta**, không dùng ROAS chung (có thể gồm đơn offline khớp theo lượt xem).
   - Chưa có biên lợi nhuận và tỉ lệ hoàn thì nói tác động tới **doanh số**, không nói **lợi nhuận**. Nếu người dùng cho biên thì tính thêm.

### Đọc kết quả thử nghiệm

Ý từ skill `ads-test` của [claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT), viết lại cho dữ liệu kênh bán và quảng cáo.

- **Nhận diện thử nghiệm:** campaign Meta có "Test N" ở cuối tên, ví dụ `…landing.nữ. Test 6`. Lấy số bằng `meta_ads_performance` level `campaign` hoặc `ad`. Gom các bản test cùng SKU, cùng đích đến, cùng giới tính rồi mới so.
- **Chỉ so khi cùng điều kiện:** chạy cùng khoảng ngày, cùng mục tiêu tối ưu, cùng cửa sổ quy kết (xem `meta_measurement_check`). Bản chạy tuần sale so với bản chạy tuần thường thì không so được.
- **Chỉ số chính chốt trước:** với bán online là chi phí mỗi lượt mua website hoặc trên Meta; với nhận diện là chi phí mỗi ThruPlay. Không chọn chỉ số sau khi đã thấy bản nào đẹp hơn.
- **Đủ mẫu mới kết luận:** mỗi bản cần khoảng từ 50 lượt chuyển đổi của chỉ số chính, và chạy đủ ít nhất 7 ngày để qua một vòng thứ trong tuần (tạm). Thiếu thì ghi "chưa đủ mẫu" và ước cần chạy thêm bao lâu với mức chi hiện tại.
- **Không dừng sớm** chỉ vì vài ngày đầu một bản dẫn trước: chênh lệch đầu kỳ thường thu hẹp khi đủ mẫu.
- **Bỏ 7 ngày cuối** khi so lượt mua, vì số mua còn tăng do quy kết.
- Kết quả viết theo §6: chênh lệch có khoảng (thấp, cơ sở, cao), mức tin cậy, và việc tiếp theo (nhân bản thắng lên, chạy thêm, hay dừng cả hai).
- Muốn đo tác động thật của quảng cáo tới đơn cửa hàng thì cần Conversion Lift của Meta hoặc thử nghiệm chia vùng. backend MCP chưa có dữ liệu này.

## 7. Tổng hợp và xếp hạng nhận định

1. Liệt kê mọi phát hiện dưới dạng câu sự thật, chưa diễn giải.
2. Biến mỗi phát hiện thành nhận định: **Có ý nghĩa gì** (với kinh doanh) → **Vì sao** (giải thích có căn cứ nhất) → **Nên làm gì** (việc cụ thể).
3. Gắn **độ lớn bằng số** (VNĐ, đơn, % chi tiêu). Không có số thì mới chỉ là quan sát.
4. Chấm từ 1 đến 3 theo **tác động × mức tin cậy × khả năng hành động**. Dẫn đầu bằng nhận định cao cả ba. Tác động lớn mà tin cậy thấp thì đưa vào mục "cần kiểm chứng".
5. Hai phát hiện mâu thuẫn thì nói rõ, kèm dữ liệu nào sẽ phân xử.
6. **Chỉ giữ 3–5 nhận định** cho người đọc.

## 8. Tóm tắt cho lãnh đạo

- **Kết luận trước** (nguyên tắc kim tự tháp): mỗi đoạn mở bằng kết luận có số, rồi mới tới bằng chứng.
- **Bối cảnh:** một đoạn, gồm vì sao làm phân tích này và vì sao lúc này.
- **3–5 nhận định,** mỗi cái có tác động bằng số và mức tin cậy.
- **Đề xuất cụ thể:** làm gì, ai làm, kết quả mong đợi, khi nào. "Tối ưu quảng cáo" không phải đề xuất.
- **Khối quyết định:** lãnh đạo cần duyệt gì, nguồn lực, kết quả kỳ vọng, hạn.
- Không dùng thuật ngữ khi không cần ("view-through" thì viết "tính cả người chỉ xem quảng cáo"). Không dùng từ rào đón mơ hồ.
- Muốn dạng trực quan thì dùng dashboard 6.1 của `kpi-dashboards`.

## 9. Tự kiểm tra trước khi gửi

- [ ] Trả lời đúng câu hỏi (và đúng quyết định) ở §1.
- [ ] Khoảng ngày, kỳ so sánh cùng độ dài, múi giờ, ngày mới nhất có số đều đã nêu.
- [ ] Không gọi số nào là "GMV" trơn. Số Pixel không gọi là doanh thu. Không cộng doanh thu sàn vào doanh thu <TEN_CONG_TY>.
- [ ] ROAS Meta có tách nguồn và có mức tin cậy.
- [ ] Các con số khớp nhau: tổng bằng tổng các phần (trừ GMV theo nguồn, vốn chồng lấn), % tính lại đúng.
- [ ] Mỗi kết luận có bằng chứng. Giả thuyết đã loại có ghi lý do.
- [ ] Giả định được ghi rõ. Số tác động có khoảng (thấp, cơ sở, cao).
- [ ] Đề xuất cụ thể, làm được.
- [ ] Có các `warnings` của tool và nguồn. Nêu dữ liệu chưa có ảnh hưởng tới kết luận ra sao.
- [ ] Cách viết số: `1.234.567 VNĐ`, `3,2%`, DD/MM/YYYY.

## Script phụ trợ (tuỳ chọn)

Nếu máy có cài các skill gốc của `nimrodfisher/data-analytics-skills` (trong `~/.claude/skills`) cùng pandas và numpy, có thể xuất `rows` của tool ra CSV rồi dùng script của chúng: `time-series-analysis/scripts/ts_analyzer.py` (tách xu hướng, mùa vụ, dự báo), `root-cause-investigation/scripts/drilldown_analyzer.py` (xếp hạng đóng góp), `impact-quantification/scripts/confidence_interval.py` (khoảng tin cậy). Không bắt buộc: các bước trên làm được bằng tool MCP và tính toán trực tiếp.

## Nền tảng học thuật

### Phân bổ theo hành trình (attribution models) — Eva Anderl và cộng sự (2016), Lloyd S. Shapley (1953)

Quy tắc lượt nhấp chia công theo vị trí. Markov xét xác suất mua khi bỏ một kênh khỏi mô hình hành trình, còn Shapley lấy trung bình đóng góp biên của kênh qua các thứ tự gia nhập.
So ROAS của cùng tập đơn đã khử trùng dưới lượt nhấp đầu, lượt nhấp cuối, tuyến tính và giảm dần theo thời gian. Nếu thứ hạng kênh đổi, nêu rõ quy tắc trong nhận định.
Thiếu điểm chạm làm kết quả phụ thuộc giả định. Để kết luận về đơn tăng thêm cần đối chứng.

### Mô hình hỗn hợp marketing (marketing mix modeling, MMM) — Jin và cộng sự (2017)

Hồi quy theo vùng và tuần có thể mô hình hoá tác động kéo dài (adstock) và phản hồi thay đổi theo mức chi.
Ở bước định lượng tác động, dùng doanh thu thuần đã khử trùng và chi từng kênh, kiểm soát giá, khuyến mãi, hết hàng. Nếu tách GMV Max, loại phần chi này khỏi tổng TikTok.
Nếu chi các kênh luôn biến động cùng tỷ lệ, chỉ báo hiệu quả gộp và khoảng bất định.

### Đường cong phản hồi quảng cáo (advertising response function) — Julian L. Simon và Johan Arndt (1980)

Trên đường lõm, lợi ích của mỗi đồng chi thêm giảm dần. Trên đường chữ S, lợi ích biên có thể tăng trước điểm uốn.
Khi đề xuất chuyển ngân sách, so lãi đóng góp của khoản chi kế tiếp ở Meta và TikTok sau cùng một độ trễ.
Điểm uốn ngoài miền chi quan sát **cần kiểm tra lại** bằng thử nghiệm nhiều mức chi với cùng thời gian theo dõi.

### Giá trị vòng đời khách hàng (customer lifetime value, CLV) — Sunil Gupta và Donald R. Lehmann (2003) và Fader, Hardie & Lee (2005a, 2005b)

CLV quy dòng lãi đóng góp kỳ vọng về hiện tại. BG/NBD ước lượng số lần mua lại, còn Gamma-Gamma ước lượng giá trị mỗi giao dịch.
So CLV:CAC giữa sàn và kênh sở hữu sau phí và hoàn trả. Dùng lãi đơn đầu cộng lãi mua lại đã chiết khấu để đặt CPA trần cho một khách mới tăng thêm theo kỳ hoàn vốn.
Khi lịch sử mua lại ngắn hoặc thiếu định danh xuyên kênh, báo khoảng ước lượng theo nhóm khách cùng kỳ mua đầu.

### Khuếch tán đổi mới (diffusion of innovations) — Everett M. Rogers (1962), Aral và Walker (2011)

Sự chấp nhận lan qua quan hệ xã hội theo thời gian. Hệ số lan truyền (K-factor) là quy ước đo vòng giới thiệu trong thực hành.
Với cùng kỳ mua đầu, tách nhóm đến từ Meta và TikTok. Theo mã giới thiệu, đếm người mua mới duy nhất ở thế hệ sau trên mỗi người mua thế hệ trước.
Tính cả người không mời ai trong nhóm ban đầu. Chỉ có lượt xem và GMV thì chưa đủ dữ liệu đo K theo người mua.

### Phân nhóm khách hàng (recency, frequency, monetary value — RFM) — Arthur M. Hughes (1994), Fader, Hardie & Lee (2005)

Thời gian từ lần mua cuối, tần suất mua và giá trị giao dịch mô tả các mặt khác nhau của lịch sử mua.
Chỉ ghép RFM giữa Shop, web và POS khi có định danh khớp đáng tin cậy. Nếu thiếu, ghi phạm vi từng kênh trước khi so nhóm khách mua lại.
Nguồn direct mail trước 1994 và chính sách che định danh hiện hành của Shopee Open Platform **cần kiểm tra lại**.

### Xung đột kênh (channel conflict) — Louis W. Stern & Adel I. El-Ansary (1977)

Khi nhiều kênh cùng phục vụ một nhóm khách nhưng theo đuổi mục tiêu giá khác nhau, doanh số có thể chuyển từ kênh này sang kênh khác.
Đối chiếu cùng SKU theo giá khách thực trả sau voucher và phí vận chuyển. Khi đơn sàn tăng, xem cả đơn web, cửa hàng và lãi toàn kênh.
Biến động ngược chiều giữa hai kênh chỉ gợi ý dịch chuyển nhu cầu, chưa xác định được khách nào đã chuyển.

### Phễu marketing (AIDA) — Elias St. Elmo Lewis (1898), C.P. Russell (1921), Edward K. Strong Jr. (1925)

Chuỗi chú ý, quan tâm, mong muốn và hành động giúp đặt câu hỏi về từng bước mua. Sự kiện quan sát được chỉ đại diện gián tiếp cho các trạng thái này.
Ở bước phân tích phễu, xác định mẫu số cho từng tỷ lệ từ hiển thị đến đơn hoàn tất. Nếu không nối được người xem Meta với người mua trên sàn, báo hai đoạn phễu riêng.
Chi tiết số báo gốc của Russell trên *Printers’ Ink* năm 1921 **cần kiểm tra lại**.

### Hiệu ứng mạng và truyền miệng (network effects, word of mouth) — Katz & Shapiro (1985), Bass (1969), Chevalier & Mayzlin (2006)

Giá trị mạng có thể tăng theo số người tham gia. Hành vi bắt chước và đánh giá của người mua là hai cơ chế có thể ảnh hưởng nhu cầu.
Sau chiến dịch KOC, đối chiếu tìm kiếm tên thương hiệu trên sàn với kỳ nền và lịch sale. Mức tăng đồng thời là dấu hiệu lan toả cần xác minh.
Nguồn học thuật gốc cho công thức hệ số lan truyền K = số lời mời bình quân × tỷ lệ chuyển đổi trong tiếp thị số **cần kiểm tra lại**.

### Lý thuyết danh mục (portfolio theory) — Markowitz (1952), Cardozo & Smith (1983), Dorfman & Steiner (1954)

Rủi ro danh mục phụ thuộc cả hiệp phương sai giữa các thành phần. Độ nhạy của cầu với quảng cáo và giá giúp xem xét tổng mức chi.
So các phương án chuyển chi giữa Shopee Ads, Meta và TikTok theo lợi ích biên, biến động lãi và mức các kênh cùng tăng giảm. Tách tuần sale khi đánh giá rủi ro.
Ứng dụng cho kênh quảng cáo số là phép mở rộng. Nguồn chuyên biệt cho công thức tối ưu kênh số **cần kiểm tra lại**.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-meta-tiktok.md](../../docs/research/bao-cao-meta-tiktok.md) · [docs/research/bao-cao-shopee-omnichannel.md](../../docs/research/bao-cao-shopee-omnichannel.md)

## Framework vận hành nội dung

Các khung dưới đây là phương pháp vận hành thực chiến, không phải nghiên cứu học thuật công bố, và được dùng song song với mục “Nền tảng học thuật” phía trên.

### Đo lường nội dung theo 3 tầng (Media/Brand/Business)

| Tầng | Câu hỏi | Chỉ số |
|---|---|---|
| Media | Câu mở và hình đầu có thu hút đúng tệp không? | Lượt xem, lượt xem 3 giây, tỷ lệ giữ chân, thời gian xem, lượt chia sẻ, lượt theo dõi mới |
| Brand | Người xem có nhớ và tin kênh không? | Bình luận có chất lượng, nhớ tên kênh, câu hỏi chủ động, lượt quay lại, lượt tìm kiếm tên thương hiệu |
| Business | Nội dung mang lại kết quả kinh doanh nào? | Click link/giỏ, đơn, tỷ lệ chuyển đổi, hoa hồng theo cụm nội dung, CPA |

Đặt tên theo mẫu `ngày - kênh - mã sản phẩm - tuyến (A1..A5) - nhóm hook` để lọc theo cụm. Chỉ chạy quảng cáo cho nội dung đã đạt kết quả tốt khi phân phối tự nhiên. Đặt ngưỡng chi phí rõ ràng so với mức trung bình để quyết định tắt, giữ nguyên hay tăng ngân sách. Mỗi lần tắt chiến dịch, ghi một dòng nêu lý do tắt, điều học được và lần sau sẽ làm khác gì.

Khi phân tích xuyên kênh, nhóm các chỉ số cùng tầng và nối kết quả tiếp cận với click, đơn hoặc hoa hồng của từng cụm nội dung.
