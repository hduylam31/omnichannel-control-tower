---
name: "present-results"
description: "Chọn cách trình bày kết quả số liệu kênh bán và quảng cáo <TEN_CONG_TY> (MCP omnichannel): trả lời ngắn, trả lời kèm biểu đồ (artifact dựng từ mẫu của plugin trên claude.ai, Claude Desktop, mobile), dashboard HTML bằng script dashboard.mjs (Claude Code), hoặc xuất file dữ liệu đầy đủ (csv, json, md) bằng tool data_export. Dùng mỗi khi sắp trả lời bằng số liệu TikTok Shop hoặc Meta Ads, nhất là khi người dùng hỏi tuần này thế nào, vì sao tăng giảm, tổng quan, báo cáo tuần/tháng, xu hướng, so nhiều chiều, hoặc gõ chữ dashboard, biểu đồ, chart, báo cáo, insight."
---

# Trình bày kết quả: trả lời ngắn, có biểu đồ hay dashboard

Dùng cùng `channel-data-rules` (quy tắc số), `tiktok-shop-analyst` và `meta-ads-expert` (phân tích), `kpi-dashboards` (chọn KPI, danh mục dashboard) và `channel-analytics` (quy trình phân tích).

## 1. Chọn dạng

| Dạng | Chọn khi | Ví dụ |
|---|---|---|
| **Trả lời ngắn** | Hỏi một con số, một so sánh, có hoặc không | "Hôm qua bán bao nhiêu?", "<TEN_TAI_KHOAN_QUANG_CAO> có lỗ không?" |
| **Phân tích kèm biểu đồ** (mặc định khi có phát hiện) | Hỏi "thế nào", "vì sao", "có gì bất thường", "nên đẩy gì"; tool trả về danh sách `insights` có trường `chart` (như `tts_insights`) | "TikTok tuần này sao?", "Vì sao shop tụt?", "Có gì cần chú ý không?" |
| **Dashboard** | Hỏi "tổng quan", "báo cáo tuần/tháng", "theo dõi", hoặc cần ≥ 3 góc nhìn kèm bảng chi tiết | "Tổng quan Meta tháng 10", "Báo cáo TikTok Shop tuần này" |
| **File dữ liệu** | Hỏi "xuất", "gửi file", "tải về", "cho mình bảng Excel", "toàn bộ danh sách" | "Xuất danh sách campaign ra Excel", "Xuất hết đánh giá Shopee tháng này" (mục 8) |

- Người dùng nói rõ `dashboard`, `biểu đồ` hoặc `chỉ cần chữ` thì làm theo, không cần suy luận.
- Phân vân giữa trả lời ngắn và có biểu đồ: có từ 2 phát hiện trở lên thì vẽ biểu đồ.
- Mọi dạng có số đều có nhận định, giới hạn và nguồn.

### Biết đang chạy ở đâu

| Môi trường | Dấu hiệu | Cách vẽ |
|---|---|---|
| **Claude thường** (claude.ai, Claude Desktop tab Chat, mobile) | Không có công cụ chạy lệnh (Bash, PowerShell) | Artifact HTML dựng từ mẫu (mục 3) |
| **Claude Code** | Có công cụ chạy lệnh | Dashboard: script `dashboard.mjs` (mục 4). Phân tích kèm biểu đồ: cũng dùng mẫu ở mục 3, ghi ra file `reports/<YYYY-MM-DD>-<tiêu-đề>.html` |

## 2. Khung nhận định (mọi dạng)

1. **Chuyện gì xảy ra:** 1–2 câu có số, khoảng ngày và mốc so sánh.
2. **Vì sao:** chỉ nói nguyên nhân khi số cho thấy. Không đủ căn cứ thì nói "chưa đủ dữ liệu để kết luận", và nói cần thêm gì.
3. **Nên làm gì:** 1–3 việc, kèm ngưỡng đang dùng.
4. **Mức tin cậy:** cao, trung bình hoặc thấp. Với Meta, lấy theo `meta_measurement_check`.
5. **Giới hạn của số:** khoảng ngày, nguồn, các `warnings` của tool.

Nói "bất thường", "tăng mạnh", "giảm sâu" chỉ khi có mốc: kỳ trước cùng độ dài (`compare_previous: true` hoặc `channel_overview`), trung bình 28 ngày, `anomaly_days` của `tts_insights`, hoặc `anomalies` của `meta_trend`. Không nói theo cảm giác.

## 3. Phân tích kèm biểu đồ: artifact từ mẫu

Mẫu: file `references/insight-artifact.html` nằm **cùng thư mục với file SKILL.md này**. Đọc theo đường dẫn tương đối đó; trong Claude Code đường dẫn đầy đủ là `${CLAUDE_PLUGIN_ROOT}/skills/present-results/references/insight-artifact.html`. Mẫu có sẵn bảng màu mặc định, font Montserrat, nền sáng và tối, bố cục cho điện thoại, Chart.js 4.4.1 ghim phiên bản. Thư viện không tải được thì phần chữ vẫn đọc được.

**Không đọc được file mẫu** (một số môi trường không cho đọc file của skill): vẫn dựng artifact HTML với đúng các thông số sau, không tự chọn khác:
- Chart.js `https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js`; font Montserrat từ Google Fonts;
- màu chuỗi theo thứ tự: navy `#2a2b86` (nền tối `#9293ff`), vàng `#fcaf16`, xanh ngọc `#2e8f8a` (`#46b8b1`), tím `#8a5cc7` (`#b48ae0`), "Khác" xám; tăng `#1e8e5a`, giảm `#c8463d`;
- nền tối qua `prefers-color-scheme`, khung tối đa 980px, lề 16px, KPI dạng lưới tự xuống dòng;
- vẽ từng kiểu `chart` như bảng dưới; số tiền viết kiểu Việt Nam (tỷ, triệu, VNĐ), ngày DD/MM.

Biết môi trường không đọc được file thì nói một câu trong câu trả lời, để người phụ trách plugin xử lý.

Cách làm:

1. Đọc mẫu. **Giữ nguyên** phần `<style>` và phần script dưới dòng "Không sửa phần dưới". Chỉ thay object `DATA`.
2. Điền `DATA`:
   - `title`, `subtitle` (khoảng ngày, kỳ so sánh, "số đến <full_data_through>", nguồn), `lead` (1–2 câu kết luận);
   - `kpis`: 2–4 số chính, cùng quy ước `format`, `delta_pct`, `up_is_good` như mục 4;
   - `insights`: 3–5 phát hiện đã chọn, mỗi phát hiện có `title`, `text` (số liệu và nguyên nhân), `action`, `confidence` và **chép nguyên** trường `chart` của phát hiện đó từ tool, không tự tính lại;
   - `warnings`, `sources`: lấy từ tool.
3. Claude thường: tạo artifact HTML từ file đã điền. Claude Code: ghi ra file rồi gửi cho người dùng.
4. Trong câu trả lời vẫn viết tóm tắt bằng chữ (theo khuôn của skill phân tích), vì người đọc có thể không mở artifact.

Kiểu `chart` mẫu vẽ được:

| `chart.type` | Vẽ thành | Dữ liệu cần |
|---|---|---|
| `waterfall` | Cột thác: kỳ trước → từng yếu tố → kỳ này | `labels`, `values` (đầu và cuối là tổng, giữa là phần đóng góp) |
| `stacked_area` | Vùng chồng theo ngày, tối đa 4 nguồn lớn nhất và "Khác" | `labels` (ngày), `series[{name, data}]` |
| `line_anomaly` | Đường thực tế, đường nền nét đứt, ngày bất thường tô đỏ | `labels`, `series` (thực tế, nền), `flags` |
| `bar_diverging` | Cột ngang xanh (tăng) và đỏ (giảm) | `labels`, `values` |
| `pareto` | Cột ngang, nhãn kèm phần trăm cộng dồn | `labels`, `values`, `cumulative_pct` |
| `line` | Đường theo ngày; tự nhận ra chuỗi phần trăm | `labels`, `series[{name, data}]` |

Phát hiện không có `chart` (như `content_highlights`) thì chỉ hiện chữ. Kiểu lạ thì bỏ biểu đồ, không tự chế.

Tool khác chưa trả `chart` (Meta, `top_products`…): tự dựng `chart` theo đúng bảng trên từ số của tool. Ví dụ xếp hạng tăng giảm dùng `bar_diverging`, chuỗi theo ngày dùng `line`.

## 4. Dashboard (Claude Code): điền bản mô tả JSON rồi chạy script

Không tự viết HTML dashboard. Lấy số bằng tool, điền vào bản mô tả, rồi chạy:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/dashboard.mjs" <spec.json>
```

Script ghi ra `reports/<YYYY-MM-DD>-<tiêu-đề>.html` trong thư mục làm việc (đổi bằng `--out <file>`) và in đường dẫn. Bản mô tả sai thì script báo từng lỗi cụ thể: sửa rồi chạy lại. Ghi bản mô tả vào một file tạm, không ghi vào thư mục của người dùng. Xong thì mở hoặc gửi file HTML cho người dùng, và tóm tắt 3 ý chính trong câu trả lời.

Claude thường (không chạy được script): dùng mẫu ở mục 3, thêm KPI và nhận định theo bố cục dashboard (KPI → nhận định → biểu đồ → giới hạn, nguồn). Bảng chi tiết dài thì viết bảng Markdown ngay trong câu trả lời.

### Bản mô tả

```json
{
  "title": "Meta Ads: kiểm tra đo lường",
  "subtitle": "ROAS theo Pixel tin được tới đâu",
  "period": { "from": "<NGAY_BAT_DAU>", "to": "<NGAY_KET_THUC>" },
  "compare_period": { "from": "<NGAY_BAT_DAU_KY_TRUOC>", "to": "<NGAY_KET_THUC_KY_TRUOC>" },
  "kpis": [
    { "label": "Chi tiêu", "value": 0, "format": "vnd", "delta_pct": 0, "up_is_good": null, "delta_label": "so với kỳ trước" },
    { "label": "ROAS chỉ tính website", "value": 0.2, "format": "ratio", "delta_pct": -20, "note": "Không phải doanh thu xác nhận" }
  ],
  "blocks": [
    { "type": "insights", "title": "Nhận định chính", "items": [
      { "kind": "finding", "text": "…", "confidence": "trung bình" },
      { "kind": "action", "text": "…" },
      { "kind": "warning", "text": "…", "confidence": "cao" } ] },
    { "type": "line", "title": "Chi tiêu theo ngày", "format": "vnd", "x": ["<NGAY_1>", "<NGAY_2>"], "series": [ { "name": "Chi tiêu", "values": [0, 0] } ] },
    { "type": "stacked_bar", "title": "Cơ cấu theo nguồn", "normalize": true, "format": "vnd", "categories": ["TK A"], "series": [ { "name": "Offline", "values": [90] }, { "name": "Website", "values": [10] } ] },
    { "type": "bar", "title": "ROAS website theo tài khoản", "format": "ratio", "items": [ { "label": "TK A", "value": 0.4, "note": "ROAS chung 12" } ] },
    { "type": "table", "title": "Chi tiết", "columns": [ { "key": "name", "label": "Tài khoản" }, { "key": "spend", "label": "Chi tiêu", "format": "vnd" } ], "rows": [ { "name": "TK A", "spend": 1000 } ] }
  ],
  "warnings": ["…các warnings của tool…"],
  "sources": ["…source của tool…"]
}
```

- `format`: `vnd`, `number`, `pct` (số đã là phần trăm, ví dụ 3.2), `ratio`, `text`, `date`. Riêng cột của `table` nhận thêm `status`: giá trị `Đạt`, `Không đạt`, `Chưa kiểm được`, `Không áp dụng` hiện thành nhãn màu kèm biểu tượng (xanh ✓, đỏ ▲, vàng !, xám –). Dùng cho bảng mục kiểm tra của `meta-ads-audit`.
- `stacked_bar` có thể gắn `tone` cho từng phần (`good`, `critical`, `warning`, `neutral`) để tô màu trạng thái thay cho màu chuỗi. Chỉ dùng khi các phần là trạng thái tốt, xấu (ví dụ số mục đạt, không đạt), không dùng cho cơ cấu thường.
- `up_is_good`: `true` (mặc định), `false` khi tăng là xấu (chi phí mỗi lượt mua, CPM), `null` khi trung tính (chi tiêu).
- Thay các giá trị 0 trong mẫu bằng số thô từ tool, giữ kiểu số JSON. Script tự viết kiểu Việt Nam.
- Chữ trong `text`, `note`, `subtitle` thì tự viết kiểu Việt Nam: `101,7%`, `2,5 tỷ VNĐ`, ngày DD/MM/YYYY.

## 5. Quy tắc biểu đồ (mẫu và script đã áp, nhưng phải chọn đúng loại)

- **Một con số thì dùng KPI,** không vẽ biểu đồ. Tối đa khoảng 6 KPI.
- **Xu hướng theo thời gian** dùng `line`, tối đa 4 chuỗi **cùng đơn vị**. Hai đơn vị khác nhau (chi tiêu và CTR) thì tách hai biểu đồ, **không bao giờ** dùng hai trục.
- **Xếp hạng** dùng `bar`, tối đa 25 dòng, xếp sẵn theo thứ tự muốn đọc. Phần còn lại để trong `table`.
- **Cơ cấu một tổng** dùng `stacked_bar` (`normalize: true` khi so tỉ trọng), tối đa 4 phần. Phần còn lại gộp thành "Khác".
- **Màu đi theo thực thể:** cùng một chuỗi (ví dụ "Cửa hàng (offline)") giữ cùng vị trí trong `series` ở mọi biểu đồ của dashboard.
- Mỗi dashboard **luôn có** `warnings` và `sources`, lấy từ các tool đã gọi.

## 6. Danh mục dashboard chuẩn

Chọn KPI, viết đặc tả và 6 dashboard chuẩn của <TEN_CONG_TY> (lãnh đạo tháng, Meta đo lường, Meta tuần, TikTok Shop tổng quan, nội dung, tài chính) nằm ở skill `kpi-dashboards`. Định nghĩa từng chỉ số nằm ở `references/metrics.md` của skill `kpi-dashboards` (trong Claude Code: `${CLAUDE_PLUGIN_ROOT}/skills/kpi-dashboards/references/metrics.md`). Nhận định trong dashboard viết theo phần tổng hợp nhận định của skill `channel-analytics`.

## 7. Không được

- Tự viết HTML hay CSS biểu đồ từ đầu thay cho mẫu ở mục 3 hoặc script ở mục 4.
- Đổi màu, font hay thư viện của mẫu.
- Tự tính lại số trong `chart` mà tool đã trả.
- Dashboard không có nhận định, hoặc thiếu khối giới hạn và nguồn.
- Đặt hai chuỗi khác đơn vị trên cùng một biểu đồ. Ghi số lên mọi điểm.
- Gọi số Pixel là doanh thu, hay gọi số nào là "GMV" trơn (xem `channel-data-rules`).

## 8. File dữ liệu: tool `data_export` (từ 0.7.0)

Người dùng cần dữ liệu dòng để tự xử lý thì xuất file bằng `data_export`, không chép bảng dài vào câu trả lời và không tự dựng file từ kết quả tool phân tích (tool phân tích đã cộng gộp, cắt chữ và giới hạn số dòng).

- **Chọn định dạng:** `csv` (mặc định) khi người dùng mở bằng Excel hoặc Google Sheets; `json` khi đưa cho lập trình viên hay công cụ khác, hoặc khi có cột ID dài (Meta, TikTok) mà người dùng không muốn Excel làm tròn; `md` khi muốn dán vào tài liệu.
- **Chọn cột:** người dùng chỉ cần vài cột thì truyền `columns`; chưa biết cột nào thì gọi `dry_run: true` trước.
- **Trình bày:** một câu nói file có gì (bảng, số dòng, khoảng ngày, bộ lọc), link `file.url`, giờ hết hạn (`file.expires_at_vn`), rồi các cảnh báo trong `warnings`. Kết quả có `content` (file nhỏ) thì có thể trình bày thêm bảng ngắn, vẫn đưa link.
- **Cần cả phân tích lẫn file:** trả lời phân tích theo mục 1–3 bằng tool phân tích, rồi đưa thêm link file ở cuối.
- **Không được:** dán link vào nơi nhiều người xem, xuất cột định danh người mua khi người dùng không tự xin, gọi file là "số chính thức" (file là dòng gốc, chưa loại trừ như tool phân tích).

## Nền tảng học thuật

### Thị trường hai phía (two-sided markets) — Jean-Charles Rochet & Jean Tirole (2003, 2006)

Sàn có thể trợ giá cho một phía để thu hút phía kia, nên GMV tăng vẫn có thể đi cùng tiền shop thực nhận giảm.
Khi GMV tăng nhanh hơn tiền về, trình bày chênh lệch qua phí, voucher shop chịu và đơn còn chờ đối soát. Nêu bên tài trợ ưu đãi trước khi nhận định shop hưởng lợi từ đợt sale.
Biểu phí, khoản khấu trừ theo loại shop và chu kỳ đối soát **cần kiểm tra lại** trên Shopee Seller Center.

### Giá trị vòng đời khách hàng (customer lifetime value, CLV) — Sunil Gupta và Donald R. Lehmann (2003) và Fader, Hardie & Lee (2005a, 2005b)

CLV quy dòng lãi đóng góp kỳ vọng về hiện tại. BG/NBD ước lượng số lần mua lại, còn Gamma-Gamma ước lượng giá trị mỗi giao dịch.
Khi đơn đầu lỗ, trình bày lãi đã ghi nhận riêng với lãi mua lại dự kiến, cùng kỳ hoàn vốn và khoảng CLV:CAC. Nêu phần khách chưa theo dõi đủ lâu để người đọc cân nhắc quyết định mua khách.
Khi lịch sử mua lại ngắn hoặc thiếu định danh xuyên kênh, báo khoảng ước lượng theo nhóm khách cùng kỳ mua đầu.

### Xung đột kênh (channel conflict) — Louis W. Stern & Adel I. El-Ansary (1977)

Khi nhiều kênh cùng phục vụ một nhóm khách nhưng theo đuổi mục tiêu giá khác nhau, doanh số có thể chuyển từ kênh này sang kênh khác.
Khi Shopee tăng còn web giảm, đặt hai xu hướng cạnh lãi toàn kênh và giá thực trả của cùng SKU. Nếu có dấu hiệu tranh khách, đề xuất thử gói sản phẩm riêng theo kênh rồi đánh giá lại.
Biến động ngược chiều giữa hai kênh chỉ gợi ý dịch chuyển nhu cầu, chưa xác định được khách nào đã chuyển.

### Độ co giãn cầu theo giá (price elasticity of demand) — Alfred Marshall (1890)

Độ co giãn đo phần trăm thay đổi lượng cầu khi giá thay đổi 1%, với các yếu tố khác giữ nguyên.
Khi báo kết quả voucher, đặt lượng bán thực giao và tổng lãi đóng góp cạnh nhau. Nếu lượng tăng nhưng lãi giảm, giải thích rằng số đơn tăng thêm chưa bù phần lãi mất trên từng đơn.
Ngày đôi có thể dồn đơn từ tuần trước hoặc sau. Hãy đọc cả kỳ bao quanh đợt sale.

### Chất lượng dịch vụ (SERVQUAL / RATER) — Parasuraman, Zeithaml & Berry (1985, 1988)

Khoảng cách giữa cảm nhận và kỳ vọng được xem xét theo năm chiều gồm hữu hình, tin cậy, phản hồi, đảm bảo và thấu cảm.
Khi trình bày nguyên nhân đánh giá xấu, ghép chủ đề review với lý do trả hàng hoặc số liệu giao trễ tương ứng. Nêu phần trách nhiệm của shop hay vận chuyển còn chưa xác định.
Review chỉ phản ánh trải nghiệm sau mua. Tiêu chí, trọng số và ngưỡng phạt Shop Health Score **cần kiểm tra lại** trên Seller Center.

### Lý thuyết danh mục (portfolio theory) — Markowitz (1952), Cardozo & Smith (1983), Dorfman & Steiner (1954)

Rủi ro danh mục phụ thuộc cả hiệp phương sai giữa các thành phần. Độ nhạy của cầu với quảng cáo và giá giúp xem xét tổng mức chi.
Trình bày hai phương án ngân sách cùng mức chi, kèm lãi kỳ vọng của phần chi thêm và mức sụt giảm có thể chịu. Giải thích tác động khi nhiều kênh cùng giảm trong một tuần.
Ứng dụng cho kênh quảng cáo số là phép mở rộng. Nguồn chuyên biệt cho công thức tối ưu kênh số **cần kiểm tra lại**.

Chi tiết và giới hạn áp dụng: [docs/research/bao-cao-shopee-omnichannel.md](../../docs/research/bao-cao-shopee-omnichannel.md)
