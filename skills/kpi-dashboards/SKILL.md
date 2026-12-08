---
name: "kpi-dashboards"
description: "Thiết kế dashboard KPI cho dữ liệu kênh bán và quảng cáo <TEN_CONG_TY> (TikTok Shop, Meta Ads, MCP omnichannel): chọn KPI theo cấp lãnh đạo, trưởng nhóm, vận hành; viết đặc tả dashboard; dùng danh mục dashboard chuẩn của <TEN_CONG_TY>; định nghĩa chỉ số thống nhất. Dùng khi người dùng muốn một dashboard hay báo cáo định kỳ mới, hỏi nên theo dõi chỉ số nào, muốn sửa một dashboard khó đọc, hoặc khi hai báo cáo dùng định nghĩa khác nhau."
---

# Dashboard KPI cho kênh bán <TEN_CONG_TY>

Chuyển thể từ hai skill `kpi-dashboard-design` (wshobson/agents, MIT) và `dashboard-specification` (nimrodfisher/data-analytics-skills, MIT), gắn với dữ liệu và tool của <TEN_CONG_TY>.

Định nghĩa từng chỉ số (trường, công thức, tăng là tốt hay xấu, cấp) nằm ở `references/metrics.md`. Đọc file đó trước khi chọn KPI. Cách dựng HTML xem skill `present-results` (script `dashboard.mjs`).

## 1. Một câu cho mỗi dashboard

Trước khi chọn chỉ số, viết được câu: **"Dashboard này trả lời [câu hỏi] cho [ai] để họ [quyết định gì]."**
Không viết được thành một câu thì phạm vi đang quá rộng: tách thành nhiều dashboard, không nhồi thêm bộ lọc. Người dùng khác nhau thì cần dashboard khác nhau.

## 2. Ba cấp KPI

| Cấp | Ai xem | Bao lâu một lần | Câu hỏi | KPI gợi ý (xem `metrics.md`) |
|---|---|---|---|---|
| **Chiến lược** | Lãnh đạo, Senior PM | Tháng, quý | Kênh có đang lớn lên và có lời không? | `gmv_orders`, số đơn, `fee_pct_of_revenue`, chi tiêu Meta, ROAS website và trên Meta (kèm mức tin cậy) |
| **Chiến thuật** | Trưởng nhóm Marketing, vận hành sàn | Tuần | Nhóm hay campaign nào cần dồn hay cắt tiền? | CPM, CTR link, chi phí mỗi hội thoại, tỉ lệ hội thoại ra đơn, GMV theo nguồn, giá trị trung bình mỗi đơn |
| **Vận hành** | Người chạy quảng cáo, host LIVE, vận hành shop | Ngày | Hôm nay có gì bất thường, phiên hay sản phẩm nào cần xử lý? | `anomalies` của `meta_trend`, `gmv_per_hour`, tỉ lệ click ra đơn theo sản phẩm, tỉ lệ đến trang |

Mỗi dashboard **chỉ một cấp**. Lãnh đạo không cần CTR từng mẫu quảng cáo; người chạy quảng cáo không cần % phí sàn.

## 3. Chọn KPI

- **4–6 KPI chính** ở đầu trang. Tổng số chỉ số trên một dashboard không quá 10–12.
- **KPI phải dẫn tới hành động.** Hỏi: "Nếu số này đổi 20% thì ai làm gì?" Không ai làm gì thì đó là chỉ số cho đẹp, bỏ đi. Ví dụ: lượt hiển thị Meta đứng riêng, hay ROAS chung không tách nguồn.
- **Luôn có bối cảnh:** kỳ trước cùng độ dài (`compare_previous`), xu hướng (`meta_trend`, `channel_overview` theo ngày), mục tiêu (khi Marketing đã chốt; chưa có thì ghi "chưa có mục tiêu").
- **Cặp chỉ số cân nhau,** để không tối ưu lệch: chi tiêu đi cùng ROAS website; hội thoại rẻ đi cùng tỉ lệ ra đơn; `gmv_orders` đi cùng hoàn tiền và % phí.
- **Chỉ số đo lường đi trước hiệu quả:** dashboard Meta nào cũng có tỉ trọng nguồn của giá trị mua và mức tin cậy.

## 4. Bố cục: chính → xu hướng → chia nhỏ → chi tiết

1. **KPI** (hàng đầu), kèm % so với kỳ trước và mũi tên. Màu theo `up_is_good` trong `metrics.md`.
2. **Nhận định**: 3–5 dòng, mỗi dòng có số và mức tin cậy (skill `channel-analytics`, phần tổng hợp nhận định).
3. **Xu hướng**: biểu đồ đường theo ngày hoặc tuần, mỗi biểu đồ một đơn vị.
4. **Chia nhỏ**: cột ngang xếp hạng (campaign, sản phẩm, phiên LIVE), cột chồng cơ cấu (nguồn giá trị mua, nguồn GMV).
5. **Bảng chi tiết**: cho người muốn tra số.
6. **Giới hạn của số và nguồn.**

Về màu: skill gốc khuyên "đỏ = xấu, xanh = tốt". Ở <TEN_CONG_TY>, màu trạng thái **luôn đi kèm mũi tên hoặc chữ** (▲ ▼, "Tin cậy thấp"), theo chuẩn `dataviz`. Script `dashboard.mjs` đã làm điều này.

## 5. Mẫu đặc tả (viết trước khi dựng dashboard mới)

```
Tên: …
Một câu: Dashboard này trả lời … cho … để họ …
Cấp: chiến lược / chiến thuật / vận hành   ·   Tần suất: …   ·   Khoảng ngày mặc định: …
KPI chính (≤ 6): tên — trường — công thức — tốt khi — mục tiêu (hoặc "chưa có")
Chỉ số hỗ trợ: …
Khối: [loại khối dashboard.mjs] — tiêu đề — tool và tham số — đơn vị
So sánh: kỳ trước cùng độ dài / trung bình 28 ngày / mục tiêu
Độ mới dữ liệu: bảng nào, thường trễ bao lâu (data_freshness)
Cảnh báo bắt buộc: …
Thành công khi: (ví dụ: họp tuần dùng thay file Excel tự làm)
```

Dashboard mới **phải** có đặc tả được người dùng đồng ý trước khi dựng. Dashboard trong danh mục dưới đây thì dùng luôn.

## 6. Danh mục dashboard chuẩn của <TEN_CONG_TY>

Báo cáo định kỳ dùng đúng công thức này, để các kỳ so được với nhau. Màu đi theo thực thể: cùng một chuỗi giữ cùng vị trí trong `series` ở mọi biểu đồ.

### 6.1 Lãnh đạo: kênh bán tháng (chiến lược)
- **Một câu:** Kênh TikTok Shop và quảng cáo Meta tháng này lớn lên và hiệu quả hơn hay kém đi, để lãnh đạo quyết định dồn hay giữ nguồn lực.
- **Tool:** `channel_overview` (granularity `week`, `compare_previous: true`), `settlement_summary`, `meta_measurement_check` (`compare_previous: true`).
- **KPI:** `gmv_orders`, số đơn, giá trị trung bình mỗi đơn, % phí sàn, chi tiêu Meta (trung tính), ROAS website và trên Meta.
- **Khối:** nhận định (≤ 5); `gmv_orders` theo tuần; cơ cấu giá trị mua Meta theo nguồn; bảng tóm tắt theo kênh.

### 6.2 Meta: đo lường (chiến thuật, chạy đầu tiên mỗi kỳ)
- **Một câu:** ROAS theo Pixel tin được tới đâu, để Marketing biết con số nào được dùng khi so tài khoản và campaign.
- **Tool:** `meta_measurement_check` (`compare_previous`), `meta_trend`.
- **KPI:** chi tiêu, giá trị mua chung, ROAS chung, ROAS website.
- **Khối:** nhận định; chi tiêu theo ngày; giá trị mua theo nguồn theo ngày; cơ cấu nguồn theo tài khoản; ROAS website theo tài khoản; bảng có mức tin cậy.

### 6.3 Meta: hiệu quả tuần (chiến thuật)
- **Một câu:** Tuần này nhóm, campaign nào hiệu quả hay đốt tiền, để quyết định tắt, giảm, tăng, thay nội dung.
- **Tool:** `meta_trend`, `meta_ads_performance` (`compare_previous`), `meta_funnel`, `meta_audience`.
- **KPI:** chi tiêu, CPM, CTR link, chi phí mỗi hội thoại, tỉ lệ hội thoại ra đơn, ROAS website.
- **Khối:** nhận định và việc cần làm; CPM theo ngày; CTR link theo ngày (biểu đồ riêng); top và đáy campaign theo ROAS website; phễu Messenger theo campaign; tuổi và giới tính.

### 6.4 TikTok Shop: tổng quan (chiến thuật)
- **Một câu:** Doanh số TikTok Shop đến từ đâu và đang đi về đâu, để vận hành sàn biết nên đẩy nguồn nào.
- **Tool:** `tts_insights` (nhận định và biểu đồ chính), `channel_overview` (`compare_previous`, để có `gmv_orders`), `top_products` (bảng chi tiết).
- **KPI:** `gmv_orders`, `gmv_analytics`, số đơn, giá trị trung bình mỗi đơn, hoàn tiền.
- **Khối:** nhận định từ `tts_insights` (3–5 phát hiện, xếp theo tác động); tách nguyên nhân thay đổi (`gmv_drivers`); cơ cấu nguồn GMV theo ngày (`source_mix`, nhắc chồng lấn); sản phẩm tăng giảm nhiều nhất (`product_movers`); hai số GMV theo ngày (cùng biểu đồ, ghi rõ tên); sản phẩm nhiều click mà ít đơn.
- Trường `chart` của mỗi phát hiện dùng được ngay trong mẫu artifact của `present-results`. Với `dashboard.mjs`, đổi `bar_diverging` thành khối `bar`, `stacked_area` thành `stacked_bar` hoặc `line`.

### 6.5 TikTok Shop: nội dung (vận hành)
- **Một câu:** Phiên LIVE, video và creator nào mang về doanh số, để lên lịch LIVE và chọn creator.
- **Tool:** `content_performance` (`live` và `video`), `affiliate_performance` (`creator`, `content_type`); phát hiện `affiliate_creators` và `content_highlights` của `tts_insights` cho phần nhận định.
- **KPI:** GMV LIVE, GMV mỗi giờ LIVE, số phiên, GMV video, hoa hồng ước tính.
- **Khối:** top phiên LIVE theo `gmv_per_hour`; top video; affiliate theo loại nội dung; top creator (tên công khai).

### 6.6 TikTok Shop: tài chính (chiến lược)
- **Một câu:** Sàn thu bao nhiêu phí và còn giữ bao nhiêu tiền, để Tài chính đối soát.
- **Tool:** `settlement_summary`, `channel_overview`.
- **KPI:** doanh thu quyết toán, tổng phí, % phí, tiền đang chờ.
- **Khối:** phí theo loại; `gmv_orders` so với doanh thu quyết toán (giải thích chênh); bảng kỳ quyết toán.

## 7. Quản trị định nghĩa

- Một chỉ số chỉ có **một** định nghĩa, nằm trong `references/metrics.md`. Dashboard ghi công thức ở `subtitle` hoặc `note` khi chỉ số dễ hiểu nhầm (ROAS, GMV, tần suất).
- Hai báo cáo lệch số nhau thì dùng phần đối chiếu chỉ số của skill `channel-analytics`, không tự chọn một số.
- Đổi định nghĩa thì sửa `metrics.md`, ghi ngày, và nhắc trong dashboard kỳ đầu tiên áp dụng.
- Không có mục tiêu thì ghi rõ "chưa có mục tiêu", không tự đặt.

## Nền tảng học thuật

### Thị trường hai phía (two-sided markets) — Jean-Charles Rochet & Jean Tirole (2003, 2006)

Sàn có thể trợ giá cho một phía để thu hút phía kia, nên GMV tăng vẫn có thể đi cùng tiền shop thực nhận giảm.
Đặt GMV thực giao cạnh tiền thực nhận theo cùng nhóm đơn đã đối soát. Với Effective Take Rate, ghi rõ tử số gồm phí sàn, thanh toán, dịch vụ, trợ giá shop chịu và Shopee Ads, mẫu số là GMV thực giao.
Biểu phí, khoản khấu trừ theo loại shop và chu kỳ đối soát **cần kiểm tra lại** trên Shopee Seller Center.

### Phân nhóm khách hàng (recency, frequency, monetary value — RFM) — Arthur M. Hughes (1994), Fader, Hardie & Lee (2005)

Thời gian từ lần mua cuối, tần suất mua và giá trị giao dịch mô tả các mặt khác nhau của lịch sử mua.
Trong đặc tả KPI, chốt ngày quan sát, cửa sổ giao dịch và cách loại đơn huỷ/trả. Hiển thị tỷ trọng từng nhóm trên số khách có định danh dùng được.
Nguồn direct mail trước 1994 và chính sách che định danh hiện hành của Shopee Open Platform **cần kiểm tra lại**.

### Giá trị vòng đời khách hàng (customer lifetime value, CLV) — Sunil Gupta và Donald R. Lehmann (2003) và Fader, Hardie & Lee (2005a, 2005b)

CLV quy dòng lãi đóng góp kỳ vọng về hiện tại. BG/NBD ước lượng số lần mua lại, còn Gamma-Gamma ước lượng giá trị mỗi giao dịch.
Lập KPI CLV theo nhóm khách cùng kỳ mua đầu, dùng lãi đóng góp từ tiền thực nhận sau đối soát và chi phí biến đổi, ghi rõ kỳ theo dõi bên cạnh CAC.
Khi lịch sử mua lại ngắn hoặc thiếu định danh xuyên kênh, báo khoảng ước lượng theo nhóm khách cùng kỳ mua đầu.

### Phễu marketing (AIDA) — Elias St. Elmo Lewis (1898), C.P. Russell (1921), Edward K. Strong Jr. (1925)

Chuỗi chú ý, quan tâm, mong muốn và hành động giúp đặt câu hỏi về từng bước mua. Sự kiện quan sát được chỉ đại diện gián tiếp cho các trạng thái này.
Ghi tử số, mẫu số và cửa sổ đo cho từng bước từ hiển thị đến đơn đã đối soát. Tách tỷ lệ đặt đơn và tỷ lệ hoàn tất để thấy thất thoát sau mua.
Chi tiết số báo gốc của Russell trên *Printers’ Ink* năm 1921 **cần kiểm tra lại**.

### Chất lượng dịch vụ (SERVQUAL / RATER) — Parasuraman, Zeithaml & Berry (1985, 1988)

Khoảng cách giữa cảm nhận và kỳ vọng được xem xét theo năm chiều gồm hữu hình, tin cậy, phản hồi, đảm bảo và thấu cảm.
Đặt giao trễ, đơn không thành công và thời gian phản hồi chat cạnh lý do trả hàng. Ghi tên từng chỉ số vận hành để người đọc biết chiều dịch vụ nào đang được theo dõi.
Review chỉ phản ánh trải nghiệm sau mua. Tiêu chí, trọng số và ngưỡng phạt Shop Health Score **cần kiểm tra lại** trên Seller Center.

### Lý thuyết danh mục (portfolio theory) — Markowitz (1952), Cardozo & Smith (1983), Dorfman & Steiner (1954)

Rủi ro danh mục phụ thuộc cả hiệp phương sai giữa các thành phần. Độ nhạy của cầu với quảng cáo và giá giúp xem xét tổng mức chi.
Đặt lợi ích của khoản chi kế tiếp cạnh độ biến động theo tuần và tương quan giữa các kênh. Dùng lãi từ tiền thực nhận, tách kỳ Mega Sale để cú tăng thuận lợi không bị đọc thành rủi ro giảm.
Ứng dụng cho kênh quảng cáo số là phép mở rộng. Nguồn chuyên biệt cho công thức tối ưu kênh số **cần kiểm tra lại**.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-shopee-omnichannel.md](../../docs/research/bao-cao-shopee-omnichannel.md)
