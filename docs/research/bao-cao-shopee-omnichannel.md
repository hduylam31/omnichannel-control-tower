# Báo cáo Nghiên cứu Học thuật: Các Framework và Nguyên lý Kinh tế học ứng dụng cho Shopee & Phân tích Omnichannel

> **Mục đích tài liệu:** Cung cấp nền tảng lý thuyết kinh tế học, khoa học marketing (marketing science), lý thuyết nền tảng (platform economics) và thống kê có nguồn gốc kiểm chứng được để làm cơ sở nâng cấp các skill phân tích (`shopee-analyst`, `channel-analytics`, `kpi-dashboards`, `present-results`).
>
> **Quy ước độ chính xác học thuật:** Mọi tác giả, năm công bố và khái niệm được giữ sát theo tài liệu gốc. Những điểm liên quan đến chuyển giao liên ngành chưa có một bài báo chuẩn hoá duy nhất hoặc phụ thuộc vào chính sách vận hành thay đổi của sàn TMĐT đều được gắn cờ **`cần kiểm tra lại`**.

---

## 1. Lý thuyết thị trường hai mặt (Two-Sided Markets / Platform Economics)

### Tác giả và nguồn gốc học thuật
- **Jean-Charles Rochet & Jean Tirole (2003):** *"Platform Competition in Two-Sided Markets"*, *Journal of the European Economic Association*, Vol. 1, No. 4, pp. 990–1029.
- **Jean-Charles Rochet & Jean Tirole (2006):** *"Two-Sided Markets: A Progress Report"*, *The RAND Journal of Economics*, Vol. 37, No. 3, pp. 645–667.
- **Bối cảnh Nobel:** Năm 2014, **Jean Tirole** được trao Giải thưởng Khoa học Kinh tế tưởng nhớ Alfred Nobel (*Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel*) cho phân tích về sức mạnh thị trường và điều tiết (*"for his analysis of market power and regulation"*), trong đó công trình về thị trường hai mặt và cạnh tranh nền tảng là một trụ cột khoa học quan trọng.

### Nội dung cốt lõi
Trong kinh tế học truyền thống (thị trường một mặt), giá chỉ là tín hiệu cân bằng cung – cầu cho một sản phẩm đơn lẻ. Ngược lại, một **thị trường hai mặt (two-sided market)** tồn tại khi một **nền tảng (platform)** kết nối hai nhóm người dùng riêng biệt (ví dụ: Người mua và Người bán trên sàn TMĐT), và lợi ích mà một bên nhận được phụ thuộc trực tiếp vào quy mô/sự hiện diện của bên kia — gọi là **ngoại ứng mạng chéo (cross-side / indirect network externalities)**.

Đóng góp cốt lõi của Rochet & Tirole là chứng minh **tính không trung lập của cấu trúc giá (failure of price structure neutrality / failure of the Coase Theorem)**: khối lượng giao dịch qua nền tảng không chỉ phụ thuộc vào **tổng mức phí (price level)** mà hai bên cộng lại phải trả, mà còn phụ thuộc mạnh mẽ vào **cách phân bổ phí giữa hai bên (price structure)**. Để tối đa hoá giao dịch, nền tảng thường vận hành cơ chế:
- **Bên được trợ giá (subsidy side):** Nhóm người dùng nhạy cảm với giá hơn hoặc tạo ra giá trị ngoại ứng lớn hơn cho bên còn lại (thường được miễn phí hoặc trợ giá âm, tức tặng thêm ưu đãi).
- **Bên trả tiền (money side):** Nhóm người dùng sẵn sàng chi trả để tiếp cận tập người dùng đông đảo ở phía bên kia.

Ngoài ra, bài báo năm 2006 hợp nhất hai loại ngoại ứng: **ngoại ứng thành viên (membership externalities)** — giá trị từ việc có mặt trên sàn, và **ngoại ứng sử dụng (usage externalities)** — giá trị phát sinh trên từng giao dịch thực tế.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
Mô hình kinh tế của Shopee là một ví dụ điển hình của thị trường hai mặt:
1. **Cân bằng Người mua (subsidy side) và Người bán (money side):** Shopee thường trợ giá cho người mua thông qua mã miễn phí vận chuyển (freeship), voucher toàn sàn, hoặc hoàn xu để giữ lưu lượng truy cập (traffic) và tần suất mua; đồng thời thu tiền từ người bán qua phí cố định, phí thanh toán, phí gói dịch vụ (như Freeship Xtra, Voucher Xtra) và **Shopee Ads** (đấu giá hiển thị).
2. **Chỉ số đo lường thực tế cho nhà bán hàng (`shopee-analyst`, `kpi-dashboards`):**
   - **Tỉ lệ phí thực tế trên GMV (Effective Take Rate):** Thay vì chỉ nhìn phí cố định danh nghĩa, cần tách riêng: `(Tổng phí sàn + Phí thanh toán + Phí dịch vụ + Chi phí voucher/trợ giá do shop chịu + Chi phí Shopee Ads) / GMV thực giao`.
   - **Độ phụ thuộc trợ giá sàn (Platform Subsidy Dependency):** Tỉ trọng đơn hàng sử dụng voucher sàn/freeship sàn trên tổng đơn. Nếu phần lớn đơn hàng đến từ người mua nhạy cảm giá nhờ sàn trợ giá, doanh thu của shop rất dễ sụt giảm khi sàn cắt giảm ngân sách khuyến mãi hoặc tăng phí gói Xtra.
   - **Biên đối soát ròng (Net Settlement Margin):** Đo trên tiền thực nhận về ví người bán (**settlement**) sau khi trừ toàn bộ khấu trừ của sàn và đơn huỷ/trả, thay vì dựa vào **GMV** (Gross Merchandise Value — tổng giá trị hàng hoá gộp chưa trừ huỷ/trả và trợ giá).
3. **Góc nhìn Omnichannel — Hiện tượng Multi-homing:** Trong lý thuyết nền tảng, khi người mua và người bán dùng đồng thời nhiều nền tảng (**multi-homing** — ví dụ: bán trên Shopee, TikTok Shop, website riêng và cửa hàng vật lý), sức mạnh định giá của một sàn bị giới hạn. Phân tích omnichannel cần so sánh *Effective Take Rate* của Shopee với chi phí sở hữu khách hàng (CAC) trên website/mạng xã hội để quyết định vai trò của Shopee: là kênh tạo lợi nhuận trực tiếp hay kênh phễu thu hút khách mới với chi phí chấp nhận được.

### Giới hạn khi áp dụng thực tế
- **Chủ thể tối ưu hoá khác nhau:** Mô hình Rochet & Tirole giả định góc nhìn của *nhà điều hành nền tảng* (người thiết kế cấu trúc phí cho cả hai bên). Khi phân tích dữ liệu cho *nhà bán hàng*, shop là bên chấp nhận giá (price-taker), không kiểm soát được cấu trúc phí hay thuật toán phân phối traffic của Shopee.
- **Độ trễ đối soát (settlement delay) và cấu trúc phí biến động:** Phí sàn và các gói dịch vụ thay đổi theo từng giai đoạn chính sách (cần kiểm tra lại biểu phí hiện hành trên Shopee Seller Center). Trong dữ liệu xuất ra, khoản đối soát về chậm hơn ngày đặt hàng (tuỳ chu kỳ xác nhận nhận hàng/hoàn trả), gây lệch pha thời gian giữa chi phí quảng cáo bỏ ra hôm nay và dòng tiền thực nhận.
- **Chi phí ẩn của "ưu đãi ép buộc":** Trên thực tế, để nhận được hiển thị từ thuật toán sàn, người bán thường phải tham gia các gói dịch vụ hoặc chương trình giảm giá của sàn — khiến ranh giới giữa "chi phí marketing tự nguyện" và "phí tiếp cận nền tảng bắt buộc" bị mờ đi.

---

## 2. Phân tích RFM (Recency, Frequency, Monetary)

### Tác giả và nguồn gốc học thuật
- **Nguồn gốc thực tiễn:** Khái niệm RFM bắt nguồn từ ngành tiếp thị trực tiếp qua thư / catalog (direct mail marketing) tại Mỹ từ giữa thế kỷ 20 nhằm tối ưu chi phí gửi ấn phẩm quảng cáo *(nguồn gốc sơ khai trước thập niên 1990s không gắn với một bài báo học thuật gốc duy nhất được công nhận rộng rãi — **cần kiểm tra lại** nếu muốn trích dẫn lịch sử sâu hơn)*.
- **Tài liệu chuẩn hoá hiện đại:** **Arthur Middleton Hughes (1994)**, *Strategic Database Marketing: The Masterplan for Starting and Managing a Profitable, Customer-Based Marketing Program*, Probus Publishing Company (đặc biệt Chương 5: *"Building Profits with Recency, Frequency, and Monetary Analysis"*). Hughes là người hệ thống hoá và phổ biến RFM thành công cụ cốt lõi trong quản trị cơ sở dữ liệu khách hàng (CRM).
- **Cơ sở thống kê học thuật bổ sung:** **Peter S. Fader, Bruce G. S. Hardie & Ka Lok Lee (2005)**, *"RFM and CLV: Using Iso-Value Curves for Customer Base Analysis"*, *Journal of Marketing Research*, Vol. 42, No. 4, pp. 415–430 (kết nối RFM truyền thống với mô hình xác suất hành vi).

### Nội dung cốt lõi
RFM phân loại khách hàng dựa trên 3 biến hành vi quá khứ dễ quan sát từ lịch sử giao dịch:
1. **Recency ($R$ — Độ mới):** Khoảng thời gian kể từ lần mua hàng gần nhất đến thời điểm phân tích. Khách hàng mới mua gần đây có xác suất phản hồi cao hơn với chiến dịch tiếp theo.
2. **Frequency ($F$ — Tần suất):** Tổng số lần mua hàng thành công trong một khoảng thời gian quan sát.
3. **Monetary ($M$ — Giá trị tiền tệ):** Tổng giá trị hoặc giá trị trung bình chi tiêu của khách hàng.

Theo phương pháp kinh điển của Hughes, dữ liệu khách hàng được chia thành 5 nhóm đều nhau (**quintiles**, chấm điểm từ 1 đến 5) cho từng trục $R, F, M$, tạo ra các phân khúc hành động (ví dụ: *Champions / VIP*, *Loyal*, *At-Risk*, *Hibernating*) để ưu tiên ngân sách chăm sóc và cá nhân hoá thông điệp thay vì gửi khuyến mãi đại trà.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Làm sạch biến $F$ và $M$ trước khi tính điểm (`shopee-analyst`):**
   - Tuyệt đối không tính RFM trên tổng đơn đặt hàng thô. Cần lọc chỉ giữ **đơn hàng hoàn tất sau cửa sổ trả hàng/hoàn tiền** (hoặc đơn đã có **settlement**). Nếu không, một khách đặt 5 đơn rồi huỷ/bom 4 đơn sẽ bị chấm $F = 5$ và xếp nhầm vào nhóm khách hàng trung thành.
   - Với $M$, cần phân biệt rõ **GMV khách trả (Buyer Paid)** với **doanh thu thực nhận của shop (Net Settlement)** — tránh việc một "thợ săn voucher sàn" mua hàng giá cao bằng mã giảm giá sàn hoặc xả hàng tồn biên lợi nhuận âm bị xếp ngang hàng với khách VIP mua hàng nguyên giá biên cao.
2. **Phân khúc hành động đa kênh (`channel-analytics`, `kpi-dashboards`):**
   - Trong dữ liệu omnichannel (kết hợp Shopee + Website D2C + Zalo/Facebook + Cửa hàng offline), RFM giúp phát hiện:
     - Nhóm *High $F$, High $M$ nhưng chuyển dịch $R$*: Khách từng mua đều trên website nhưng gần đây chỉ thấy phát sinh đơn (nếu nối được định danh) hoặc giảm tương tác ở kênh sở hữu.
     - Nhóm *Shopee-only One-timers ($F=1, M$ thấp)*: Khách chỉ mua một lần trong ngày Mega Sale (9.9, 11.11) — không nên chi ngân sách remarketing trả phí cao nếu sản phẩm không có tính tiêu dùng lặp lại.

### Giới hạn khi áp dụng thực tế
- **Định danh khách hàng không nhất quán và bị che khuất (Masked PII):** Đây là rào cản lớn nhất trên Shopee. Vì chính sách bảo mật dữ liệu của sàn TMĐT, tên/số điện thoại/địa chỉ chi tiết của người mua thường bị ẩn hoặc mã hoá trên giao diện xuất báo cáo đơn hàng sau khi hoàn tất giao hàng (hoặc tuỳ cấp độ tích hợp API/chính sách từng giai đoạn — *cần kiểm tra lại chính sách dữ liệu Shopee Open Platform hiện hành*). Hệ quả là không thể ghép chính xác một khách hàng Shopee với hồ sơ của chính người đó trên Website/POS/Social để tính $R, F, M$ hợp nhất toàn kênh.
- **Tính chất nhìn lại quá khứ (Backward-looking) và giả định tuyến tính:** Fader, Hardie & Lee (2005) chỉ ra rằng hai khách hàng có cùng điểm RFM có thể có giá trị tương lai rất khác nhau (ví dụ: một người mua 4 lần trong 1 tháng đầu rồi im lặng 11 tháng khác hoàn toàn một người mua đều 4 lần rải đều trong 12 tháng).
- **Nhiễu từ tính mùa vụ và ngày đôi (Double-Day Distortion):** Trên Shopee, hành vi mua sắm bị nén mạnh vào các ngày 9.9, 10.10, 11.11, 12.12 hoặc ngày 15/25 giữa tháng. Biến $R$ tính ngay sau ngày 11.11 sẽ làm toàn bộ tệp khách săn sale trông như vừa hoạt động tích cực, tạo ra ảo giác về độ mới của tệp khách.

---

## 3. Giá trị vòng đời khách hàng (Customer Lifetime Value — CLV)

### Tác giả và nguồn gốc học thuật
- **Công thức tổng hợp tài chính (Aggregate CLV):** **Sunil Gupta & Donald R. Lehmann (2003)**, *"Customers as Assets"*, *Journal of Interactive Marketing*, Vol. 17, No. 1, pp. 9–24 (và mở rộng trong sách *Managing Customers as Investments*, 2005).
- **Mô hình xác suất cấp cá nhân (Probabilistic "Buy Till You Die" Models):**
  - **Peter S. Fader, Bruce G. S. Hardie & Ka Lok Lee (2005a):** *"'Counting Your Customers' the Easy Way: An Alternative to the Pareto/NBD Model"*, *Marketing Science*, Vol. 24, No. 2, pp. 275–284 — giới thiệu mô hình **BG/NBD** (Beta-Geometric / Negative Binomial Distribution) thay thế mô hình Pareto/NBD gốc của Schmittlein, Morrison & Colombo (1987).
  - **Peter S. Fader, Bruce G. S. Hardie & Ka Lok Lee (2005b):** *"RFM and CLV: Using Iso-Value Curves for Customer Base Analysis"*, *Journal of Marketing Research*, Vol. 42, No. 4, pp. 415–430 — kết hợp **Gamma-Gamma submodel** để ước lượng giá trị tiền tệ ($M$) kỳ vọng độc lập với tần suất mua.

### Nội dung cốt lõi
CLV là giá trị hiện tại ròng (Net Present Value) của toàn bộ dòng lợi nhuận ròng tương lai mà một khách hàng tạo ra trong suốt thời gian gắn bó với doanh nghiệp.

1. **Cách tiếp cận đơn giản của Gupta & Lehmann (2003):**
   Giả định biên lợi nhuận định kỳ $m$, tỉ lệ giữ chân khách hàng $r$ và tỉ lệ chiết khấu vốn $i$ không đổi trên chân trời vô hạn:
   $$\text{CLV} = m \times \left(\frac{r}{1 + i - r}\right) - AC$$
   Trong đó $\frac{r}{1 + i - r}$ được gọi là **hệ số nhân biên (margin multiple)**, $AC$ là chi phí thu hút khách hàng mới (Acquisition Cost). Công thức này giúp ban lãnh đạo nhanh chóng định giá tài sản khách hàng từ dữ liệu tổng hợp mà không cần mô hình hoá phức tạp từng cá nhân.
2. **Cách tiếp cận xác suất BG/NBD + Gamma-Gamma (Fader, Hardie & Lee 2005):**
   Áp dụng cho **bối cảnh không hợp đồng (non-contractual setting)** — nơi khách hàng có thể âm thầm ngừng mua (churn) mà không cần thông báo huỷ hợp đồng (đúng với bán lẻ TMĐT).
   - **BG/NBD** mô phỏng hai quá trình đồng thời: (a) khi còn "sống" (active), khách hàng mua lặp lại theo phân phối Poisson với tốc độ mua $\lambda$ khác nhau giữa các khách hàng (theo phân phối Gamma); (b) ngay sau mỗi giao dịch, khách hàng có xác suất $p$ rời bỏ vĩnh viễn (theo phân phối Beta). Từ lịch sử $(x, t_x, T)$ (số lần mua lặp lại, thời điểm mua gần nhất, độ dài quan sát), mô hình tính được xác suất khách còn hoạt động $P(\text{Alive})$ và số giao dịch kỳ vọng trong tương lai.
   - **Gamma-Gamma** ước lượng giá trị trung bình kỳ vọng cho mỗi giao dịch tương lai dựa trên chi tiêu lịch sử.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Dùng biên lợi nhuận ròng sau đối soát làm đầu vào $m$ (`kpi-dashboards`, `channel-analytics`):**
   - Sai lầm phổ biến nhất khi tính CLV trên sàn là lấy GMV hoặc doanh thu gộp thay cho biên lợi nhuận $m$. Đầu vào đúng phải là: `m = Settlement_Amount - COGS - Packaging_Cost - Pro-rata_Ads_Cost - Return_Loss`.
2. **Định chuẩn ngân sách CAC đa kênh (CLV : CAC Ratio):**
   - Nhiều ngành hàng (mỹ phẩm, thực phẩm chức năng, mẹ & bé, thú cưng) có đơn hàng đầu tiên trên Shopee/TikTok hoà vốn hoặc lỗ nhẹ sau khi trừ phí sàn và quảng cáo. Nếu dùng mô hình Gupta & Lehmann hoặc BG/NBD để ước tính CLV 12 tháng, doanh nghiệp biết được mức **CAC trần** có thể chấp nhận ở phễu đầu (ví dụ: chạy Meta/TikTok Ads kéo khách mới) dựa trên kỳ vọng mua lại ở lần 2, lần 3 qua kênh có **take rate** thấp hơn (website D2C, Zalo OA, cửa hàng).
3. **Phát hiện "Im lặng rời bỏ" ($P(\text{Alive})$) trên kênh sở hữu:**
   - Trên tệp khách đã có định danh (Web/POS/CRM), BG/NBD giúp phân biệt khách "vẫn còn sống nhưng chu kỳ mua chậm" với khách "khả năng cao đã rời bỏ hẳn" để kích hoạt chiến dịch win-back đúng lúc.

### Giới hạn khi áp dụng thực tế
- **Đứt gãy định danh đa kênh (Cross-channel Identity Fragmentation):** Nếu cùng một người mua đơn đầu trên Shopee, đơn thứ hai trên TikTok Shop và đơn thứ ba tại cửa hàng, hệ thống không liên kết được ID sẽ ghi nhận 3 khách hàng mới với $F=1$, làm đánh giá thấp nghiêm trọng $r$ (tỉ lệ giữ chân) và CLV thực, đồng thời tính sai CAC.
- **Vi phạm giả định ổn định (Stationarity) của BG/NBD:** BG/NBD giả định tốc độ mua $\lambda$ của một khách hàng là cố định theo thời gian khi họ còn active, và xác suất rời bỏ chỉ xảy ra ngay sau một giao dịch (mô hình Beta-Geometric). Thực tế trên Shopee bị chi phối mạnh bởi mùa vụ, chu kỳ Mega Sale, tồn kho hết hàng (stock-out), và thay đổi thuật toán hiển thị hoặc thay đổi giá của đối thủ.
- **Vi phạm giả định độc lập giữa tần suất và giá trị đơn hàng:** Mô hình Gamma-Gamma giả định giá trị mỗi giao dịch độc lập với tần suất mua hàng. Trong thực tế TMĐT, khách mua nhiều lần trong tháng thường mua các đơn nhỏ lẻ (bổ sung), còn khách mua thưa (chỉ mua đợt sale lớn) thường gộp giỏ hàng giá trị cao để săn mã giảm giá sâu.
- **Chính sách hoàn trả và độ trễ settlement:** Đơn hàng có thể bị huỷ hoặc hoàn tiền một phần sau nhiều ngày nhận hàng, khiến $m$ tại thời điểm phát sinh đơn chưa ổn định để cập nhật mô hình theo thời gian thực.

---

## 4. Lý thuyết kênh phân phối và xung đột kênh (Channel Conflict Theory / Marketing Channels)

### Tác giả và nguồn gốc học thuật
- **Louis W. Stern & Adel I. El-Ansary (1977):** *Marketing Channels*, Prentice-Hall (ấn bản đầu tiên năm 1977; các ấn bản kế tiếp mở rộng cùng đồng tác giả Anne T. Coughlan, Erin Anderson và sau này là Robert W. Palmatier trong các giáo trình *Marketing Channels* / *Marketing Channel Strategy*).

### Nội dung cốt lõi
Stern & El-Ansary xem kênh phân phối không chỉ là dòng chảy hàng hoá vật lý mà là một **hệ thống hành vi liên tổ chức (interorganizational behavioral system)**.
- **Định nghĩa xung đột kênh (Channel Conflict):** Là trạng thái khi một thành viên trong kênh nhận thức (perceives) rằng hành vi của thành viên khác đang cản trở hoặc làm suy giảm khả năng đạt được mục tiêu của mình.
- **4 nguyên nhân gốc rễ:**
  1. **Goal incompatibility (Mục tiêu không tương thích):** Ví dụ: thương hiệu muốn giữ giá bán lẻ ổn định và bảo vệ biên lợi nhuận, trong khi sàn/đại lý muốn giảm giá sâu để tối đa hoá lưu lượng truy cập và sản lượng.
  2. **Domain dissension (Tranh chấp lãnh địa/phạm vi):** Bất đồng về việc ai được bán cho tập khách hàng nào, ở khu vực nào, hoặc bán dòng SKU nào.
  3. **Perceptual differences (Khác biệt nhận thức):** Các bên nhìn nhận khác nhau về độ co giãn giá hoặc tác động dài hạn của khuyến mãi.
  4. **Interdependence (Tính phụ thuộc lẫn nhau):** Quyết định của một kênh (ví dụ: tung Flash Sale) lập tức ảnh hưởng đến doanh số và tồn kho của kênh kia.
- **Phân loại xung đột:**
  - *Xung đột dọc (Vertical conflict):* Giữa các cấp khác nhau (Nhà sản xuất / Thương hiệu vs. Sàn TMĐT hoặc Nhà phân phối).
  - *Xung đột ngang (Horizontal conflict):* Giữa các chủ thể cùng cấp (các đại lý / shop cùng bán một thương hiệu phá giá lẫn nhau trên sàn).
  - *Xung đột đa kênh (Multichannel / Omnichannel conflict):* Khi doanh nghiệp mở thêm kênh trực tuyến (như Shopee Mall, Website D2C) cạnh tranh trực tiếp với kênh đại lý/cửa hàng truyền thống.
- **Xung đột chức năng vs. phi chức năng:** Ở mức vừa phải, xung đột có thể mang tính xây dựng (thúc đẩy cải tiến); nhưng khi mất kiểm soát sẽ dẫn đến **ăn thịt lẫn nhau (cannibalization)**, chiến tranh giá và phá huỷ niềm tin kênh.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Phát hiện dấu hiệu Cannibalization giữa Shopee và Website/Cửa hàng (`channel-analytics`, `present-results`):**
   - **Hiện tượng Showrooming ngược & Chênh lệch giá ròng:** Khách hàng nhận tư vấn tại cửa hàng vật lý hoặc xem quảng cáo Facebook/Website của thương hiệu, nhưng lại sang Shopee để đặt hàng vì thấy giá sau voucher/freeship rẻ hơn.
   - **Chỉ số theo dõi đề xuất:**
     - *Chênh lệch giá hiệu dụng đa kênh (Cross-channel Effective Price Gap):* So sánh giá thanh toán cuối cùng khách phải trả trên Shopee (sau áp voucher sàn + freeship) với giá trên Website/POS cho cùng SKU.
     - *Kiểm định tăng trưởng ròng (Total System Incrementality):* Khi GMV Shopee tăng đột biến vào tuần khuyến mãi, tổng doanh thu toàn hệ thống (Shopee + Web + Store) có tăng tương ứng không, hay doanh thu Web/Store sụt giảm đúng phần đó? Nếu chỉ dịch chuyển kênh từ nơi có **take rate = 0%–2%** (cửa hàng/web) sang Shopee nơi **take rate cao hơn đáng kể**, doanh nghiệp bị **xói mòn biên lợi nhuận ròng (margin erosion)** dù tổng GMV nhìn bề ngoài vẫn giữ nguyên.
2. **Quản trị xung đột kênh bằng phân tách danh mục (Domain Boundaries) theo Stern & El-Ansary:**
   - Dữ liệu bán hàng theo SKU trên từng kênh giúp tách biệt ranh giới: dùng các **SKU độc quyền theo kênh** (ví dụ: dung tích/combo riêng cho Shopee vs. bản tiêu chuẩn tại cửa hàng), hoặc tách tầng giá trị (Shopee chạy sản phẩm phễu giá dễ tiếp cận, Web/Store tập trung bộ sản phẩm biên cao và dịch vụ tư vấn chuyên sâu).

### Giới hạn khi áp dụng thực tế
- **Bối cảnh thể chế khác với lý thuyết cổ điển:** Mô hình Stern & El-Ansary được xây dựng cho các tổ chức *độc lập về pháp lý* thương lượng với nhau bằng quyền lực kênh (channel power: thưởng, phạt, uy tín). Trong mô hình D2C hiện đại, thương hiệu tự vận hành cả gian hàng Shopee lẫn Website/Cửa hàng, còn Shopee đóng vai trò trung gian công nghệ vận hành bằng **thuật toán tự động** (ví dụ: công cụ quét giá hoặc thuật toán ưu tiên hiển thị theo giá thấp nhất) chứ không đàm phán song phương như đại lý truyền thống.
- **Khó tách biệt Cannibalization với mở rộng thị trường (Market Expansion):** Do thiếu định danh khách hàng thống nhất giữa sàn TMĐT và kênh offline/web, dữ liệu quan sát thông thường rất khó chứng minh chắc chắn một đơn hàng Shopee đã "cướp" đơn của website hay thực chất đến từ khách hàng mới chỉ mua trên sàn. Cần thiết kế thử nghiệm đối chứng (geo-holdout hoặc theo dõi cụm thời gian) chứ không thể kết luận chỉ từ hệ số tương quan đơn thuần.

---

## 5. Độ co giãn cầu theo giá (Price Elasticity of Demand)

### Tác giả và nguồn gốc học thuật
- **Alfred Marshall (1890):** *Principles of Economics*, Book III, Chapter IV (*"The Elasticity of Wants"*). Marshall là người chính thức định nghĩa khái niệm và phương pháp đo lường độ nhạy của lượng cầu trước biến động giá, đặt nền móng cho kinh tế học vi mô định lượng.

### Nội dung cốt lõi
Độ co giãn cầu theo giá ($\varepsilon_d$) đo tỉ lệ phần trăm thay đổi của lượng cầu ($Q$) khi giá ($P$) thay đổi $1\%$:
$$\varepsilon_d = \frac{\%\Delta Q}{\%\Delta P} = \frac{\Delta Q / Q}{\Delta P / P}$$
*(Vì giá và lượng cầu thường biến động ngược chiều, $\varepsilon_d < 0$; trong thực hành thường xét trị tuyệt đối $|\varepsilon_d|$).*

- **Cầu co giãn ($|\varepsilon_d| > 1$):** Giảm giá $1\%$ làm lượng bán tăng **hơn $1\%$** $\rightarrow$ **Tổng doanh thu ($P \times Q$) tăng**.
- **Cầu ít co giãn / không co giãn ($|\varepsilon_d| < 1$):** Giảm giá $1\%$ làm lượng bán tăng **ít hơn $1\%$** $\rightarrow$ **Tổng doanh thu giảm** (chỉ tự làm mất tiền trên các đơn vốn dĩ khách vẫn mua ở giá cũ).
- **Cầu co giãn đơn vị ($|\varepsilon_d| = 1$):** Tổng doanh thu đạt đỉnh tại điểm này.

**Lưu ý kinh tế học cốt lõi — Tối đa hoá Doanh thu $\neq$ Tối đa hoá Lợi nhuận:** Theo quy tắc định giá tối ưu gắn với **chỉ số Lerner** (từ kinh tế học vi mô chuẩn), doanh nghiệp chỉ có lợi nhuận ròng tăng khi mức tăng sản lượng bù đắp được cả phần giá bị giảm lẫn chi phí biên ($MC$) tăng thêm trên mỗi đơn vị hàng bán thêm. Công thức kiểm tra nhanh điểm hoà vốn lợi nhuận gộp khi giảm giá $\Delta P$: lượng bán mới cần tăng tối thiểu $\frac{-\Delta P}{Margin_{cũ} + \Delta P}$.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Đánh giá hiệu quả Voucher Shop & Flash Sale (`shopee-analyst`, `kpi-dashboards`):**
   - Không đánh giá Flash Sale bằng tổng GMV ngày hôm đó. Cần đo **độ co giãn hiệu dụng dựa trên biên đóng góp (Contribution Margin Elasticity)**:
     - Ví dụ minh hoạ cấu trúc: Một SKU giá $200{.}000$đ, giá vốn + đóng gói = $110{.}000$đ, phí sàn + thanh toán $\approx 10\%$ ($20{.}000$đ) $\rightarrow$ biên lợi nhuận trước Ads là $70{.}000$đ ($35\%$). Nếu giảm giá $20\%$ xuống $160{.}000$đ (phí sàn $10\%$ còn $16{.}000$đ), biên trên 1 đơn chỉ còn $160{.}000 - 110{.}000 - 16{.}000 = 34{.}000$đ. Để **tổng lợi nhuận gộp bằng trước khi giảm**, lượng bán phải tăng gấp $70{.}000 / 34{.}000 \approx 2{,}06$ lần ($+106\%$ sản lượng), tức độ co giãn thực tế phải vượt ngưỡng rất xa mức $|\varepsilon_d| = 1$ của doanh thu!
2. **Đo tác động "Tích trữ / Đẩy sớm nhu cầu" (Forward-Buying / Stockpiling):**
   - Trong dữ liệu theo ngày trên Shopee và omnichannel, khi giảm giá mạnh vào ngày Flash Sale/Mega Sale, cần cộng dồn cửa sổ $7$–$14$ ngày (trước, trong và sau khuyến mãi) để tính $\Delta Q$ ròng. Nếu doanh số tăng vọt ngày 11.11 nhưng giảm sâu suốt 10 ngày tiếp theo, độ co giãn dài hạn thực chất thấp hơn nhiều so với số liệu trong ngày sale.
3. **Phân biệt Độ co giãn giữa các kênh (`channel-analytics`):**
   - Khách trên Shopee (đặc biệt qua thanh tìm kiếm so sánh giá trực tiếp) thường có $|\varepsilon_d|$ cao hơn khách mua tại cửa hàng offline hoặc qua tư vấn chuyên sâu trên Zalo/Website. Đây là cơ sở định lượng để thiết kế bậc giá/combo hợp lý giữa các kênh.

### Giới hạn khi áp dụng thực tế
- **Vi phạm giả định *Ceteris Paribus* (các yếu tố khác không đổi):** Trong kinh tế học cổ điển, $\varepsilon_d$ giả định chỉ có giá thay đổi. Trên Shopee, việc giảm giá vào khung Flash Sale hoặc gắn nhãn "Giảm giá sâu" **đồng thời thay đổi vị trí hiển thị (traffic boost)** và hiệu ứng khan hiếm đếm ngược. Do đó, mức tăng sản lượng quan sát được là tổng hoà của *hiệu ứng giá* + *hiệu ứng hiển thị thuật toán*, nếu quy toàn bộ cho độ co giãn giá sẽ ước lượng quá cao (overestimate) sức mạnh của việc tự giảm giá ngày thường.
- **Định giá động của đối thủ và giá tham chiếu (Reference Price):** Khi đối thủ cùng giảm giá vào ngày Mega Sale, độ co giãn chéo (cross-price elasticity) làm sai lệch tính toán; ngược lại, giảm giá quá thường xuyên làm hạ "giá tham chiếu nội tại" trong tâm trí khách hàng, khiến họ không còn mua ở giá niêm yết nữa.
- **Đơn huỷ và hoàn trả làm méo $Q$:** Các chiến dịch giảm giá sốc/Flash Sale thường đi kèm tỉ lệ đặt nhầm, đặt giữ chỗ rồi huỷ hoặc hoàn hàng cao hơn ngày thường; nếu tính $\Delta Q$ từ đơn đặt trước khi trừ hoàn/huỷ và chưa đối soát **settlement**, kết quả co giãn sẽ bị thổi phồng giả tạo.

---

## 6. Lý thuyết phễu chuyển đổi (Marketing Funnel / AIDA Model)

### Tác giả và nguồn gốc học thuật
- **Elias St. Elmo Lewis (1898):** Nhà tiên phong về quảng cáo người Mỹ, người đầu tiên đề xuất chuỗi tâm lý tuần tự trong bán hàng và quảng cáo năm 1898 (thu hút chú ý $\rightarrow$ tạo hứng thú $\rightarrow$ thuyết phục/tạo niềm tin hành động).
- **C.P. Russell (1921) & Edward K. Strong Jr. (1925):** Thuật ngữ viết tắt **AIDA** (**Attention – Interest – Desire – Action**) được ghi nhận phổ biến rộng rãi bởi C.P. Russell (1921, tạp chí *Printers' Ink* — *chi tiết bản gốc của Russell 1921 chủ yếu được dẫn lại qua tài liệu thứ cấp, cần kiểm tra lại nếu trích dẫn chính xác số báo*); sau đó **Edward K. Strong Jr.** (1925) đặt nền móng tâm lý học hành vi học thuật cho quy trình mua hàng trong tác phẩm *The Psychology of Selling and Advertising*.

### Nội dung cốt lõi
Mô hình AIDA mô tả hành trình nhận thức tuần tự gồm 4 bước mà một khách hàng trải qua trước khi mua hàng:
1. **Attention (Chú ý):** Người tiêu dùng nhận biết sự tồn tại của sản phẩm/thương hiệu giữa nhiễu thông tin.
2. **Interest (Hứng thú):** Bị thu hút bởi thông tin liên quan đến nhu cầu của họ.
3. **Desire (Khao khát):** Chuyển từ "thích" sang "muốn sở hữu" nhờ hiểu rõ lợi ích, uy tín và giải pháp sản phẩm mang lại.
4. **Action (Hành động):** Thực hiện hành vi chuyển đổi cụ thể (bấm đặt hàng, thanh toán).

Trong phân tích thương mại điện tử hiện đại, AIDA được lượng hoá thành **Phễu chuyển đổi (Conversion Funnel)** để đo tỉ lệ rơi rụng (drop-off rate) qua từng chặng và tìm nút thắt cổ chai (bottleneck).

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Bản đồ hoá phễu dữ liệu Shopee (`shopee-analyst`, `kpi-dashboards`):**
   Dữ liệu từ Shopee Business Insights (Phân tích bán hàng) và Shopee Ads ánh xạ trực tiếp vào các tầng phễu mở rộng (kéo dài qua cả giai đoạn sau Action):
   - **Attention:** Lượt hiển thị (*Impressions*) trên trang tìm kiếm, đề xuất, Ads $\rightarrow$ **CTR (Click-Through Rate)** đo chất lượng ảnh bìa, giá niêm yết hiển thị, huy hiệu Mall/Yêu thích, điểm sao.
   - **Interest:** Lượt truy cập trang sản phẩm (*Product Visitors / Views*) và tỉ lệ thoát trang / thời gian xem.
   - **Desire:** **Tỉ lệ thêm vào giỏ hàng (Add-to-Cart Rate = ATC / Visitors)**. Nếu lượt xem cao nhưng ATC thấp, vấn đề nằm ở mô tả, thiếu biến thể (hết size/màu), đánh giá xấu, hoặc phí vận chuyển dự kiến quá cao.
   - **Action (Đặt hàng):** **Tỉ lệ chuyển đổi đơn hàng (Order Conversion Rate = Orders / Visitors)** hoặc tỉ lệ chốt giỏ hàng (*Orders / ATC*). Nếu ATC cao nhưng Order thấp, khách thường đang "bỏ giỏ chờ mã giảm giá / chờ ngày đôi" hoặc gặp trở ngại lúc thanh toán.
   - **Post-Action (Thực thu — phần mở rộng bắt buộc cho TMĐT):** **Tỉ lệ hoàn tất thực tế = Đơn giao thành công không hoàn / Tổng đơn đặt** (loại bỏ tỉ lệ huỷ đơn + tỉ lệ trả hàng hoàn tiền để ra doanh thu **settlement** thực tế).
2. **Phễu Omnichannel xuyên nền tảng (`channel-analytics`, `present-results`):**
   - Trong thực tế, các kênh thường chia vai trò theo phễu: TikTok/Meta Video đóng vai trò **Attention & Interest** (tạo nhu cầu), trong khi Shopee Search / Shopee Mall đóng vai trò **Desire & Action** (khách hàng chủ động tìm tên thương hiệu trên Shopee để đọc thêm review và áp freeship để chốt đơn). Do đó, không nên dùng cùng một tiêu chuẩn ROAS cuối phễu (last-click) để đánh giá kênh đầu phễu như nhau.

### Giới hạn khi áp dụng thực tế
- **Hành trình thực tế không tuyến tính (Non-linear Loop):** AIDA giả định khách hàng đi thẳng một chiều từ A $\rightarrow$ I $\rightarrow$ D $\rightarrow$ A. Người mua omnichannel thực tế thường nhảy cóc và lặp vòng (xem video TikTok $\rightarrow$ vào Shopee thêm giỏ $\rightarrow$ qua Google/Facebook hỏi review $\rightarrow$ ra cửa hàng xem mẫu $\rightarrow$ quay lại Shopee đặt lúc 0h).
- **Đứt gãy dữ liệu đa chạm (Cross-platform Attribution Blindness):** Shopee là một hệ sinh thái đóng (walled garden); dữ liệu nội sàn không ghi nhận được lượt tiếp xúc trước đó của khách trên Meta, TikTok hay Google (ngoại trừ các đường dẫn có gắn tracking đặc biệt hoặc chiến dịch CPAS/affiliate có tham số). Vì vậy, phễu đo trên Shopee chỉ phản ánh đoạn cuối của hành trình tổng thể.
- **AIDA kết thúc ở "Action" (Đặt hàng) là chưa đủ:** Trong vận hành TMĐT Việt Nam (đặc biệt với thanh toán COD), nút bấm "Đặt hàng" chưa phải là doanh thu. Một phễu phân tích đạt chuẩn cho plugin cần kéo dài đến **Post-Action (Giao thành công $\rightarrow$ Hết hạn trả hàng $\rightarrow$ Settlement)** để không tối ưu nhầm vào những quảng cáo kéo về đơn ảo hoặc tỉ lệ hoàn cao.

---

## 7. Hiệu ứng mạng lưới và lan truyền tăng trưởng (Network Effects, Word-of-Mouth Economics & Viral Coefficient)

### Tác giả và nguồn gốc học thuật
- **Kinh tế học hiệu ứng mạng (Network Externalities):** **Michael L. Katz & Carl Shapiro (1985)**, *"Network Externalities, Competition, and Compatibility"*, *American Economic Review*, Vol. 75, No. 3, pp. 424–440.
- **Mô hình khuếch tán đổi mới & truyền miệng (Diffusion & Word-of-Mouth):** **Frank M. Bass (1969)**, *"A New Product Growth Model for Consumer Durables"*, *Management Science*, Vol. 15, No. 5, pp. 215–227 — phân tách tốc độ chấp nhận sản phẩm mới thành **hệ số đổi mới $p$** (tác động ngoại sinh từ quảng cáo/truyền thông) và **hệ số bắt chước $q$** (tác động nội sinh từ truyền miệng / hiệu ứng xã hội của những người đã mua).
- **Kinh tế học đánh giá trực tuyến (eWOM):** **Judith A. Chevalier & Dina Mayzlin (2006)**, *"The Effect of Word of Mouth on Sales: Online Book Reviews"*, *Journal of Marketing Research*, Vol. 43, No. 3, pp. 345–354 — chứng minh bằng thực nghiệm (trên Amazon và Barnes & Noble) rằng đánh giá trực tuyến tác động nhân quả lên doanh số và **tác động bất đối xứng**: đánh giá 1 sao làm giảm doanh số mạnh hơn mức đánh giá 5 sao làm tăng doanh số.
- **Hệ số lan truyền (Viral Coefficient / $K$-factor):** Công thức $K = i \times c$ (trong đó $i$ là số lời mời/chia sẻ trung bình từ mỗi người dùng, $c$ là tỉ lệ chuyển đổi của người nhận lời mời) được mượn từ **dịch tễ học (epidemiology)** (tương tự hệ số lây nhiễm cơ bản $R_0$) và phổ biến trong giới khởi nghiệp công nghệ / growth marketing từ kỷ nguyên Web 2.0 *(chưa xác minh được một bài báo kinh tế học gốc chuẩn hoá duy nhất đặt ra công thức $K = i \times c$ cho marketing số — **cần kiểm tra lại**)*.

### Nội dung cốt lõi
1. **Hiệu ứng mạng & Truyền miệng (Katz & Shapiro 1985; Bass 1969):** Khi số người sử dụng/mua sản phẩm tăng lên, giá trị cảm nhận và niềm tin của người mua tiếp theo tăng theo (social proof). Trong mô hình Bass, $q$ (truyền miệng) thường lớn hơn $p$ (quảng cáo) rất nhiều ở các sản phẩm thành công, tạo ra đường cong tăng trưởng chữ S (S-curve) tăng tốc mạnh mà không cần tăng chi phí quảng cáo tương ứng.
2. **Cơ chế tăng trưởng lan truyền ($K$-factor & Viral Cycle Time):** Nếu $K > 1$, mỗi khách hàng mới tạo ra nhiều hơn 1 khách hàng tiếp theo $\rightarrow$ tăng trưởng tự duy trì theo cấp số nhân. Nếu $K < 1$, lan truyền chỉ đóng vai trò khuếch đại (multiplier $1 / (1 - K)$) giúp giảm CAC của quảng cáo trả phí chứ không thể tự tăng trưởng độc lập. Tốc độ vòng lặp (**Viral Cycle Time** — thời gian từ lúc mua đến lúc chia sẻ và người kia mua lại) quan trọng ngang với độ lớn của $K$.
3. **Bất đối xứng của eWOM (Chevalier & Mayzlin 2006):** Lan truyền tiêu cực (1 sao, phốt chất lượng) có sức huỷ diệt mạnh hơn sức đẩy của lời khen tích cực.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Đo lường hiệu quả Affiliate Marketing & KOC (`channel-analytics`, `shopee-analyst`):**
   - Trong mạng lưới **Shopee Affiliate**, mỗi KOC/KOL hoặc người chia sẻ đóng vai trò một nút phát tán ($i$ = số lượt click qua link affiliate; $c$ = tỉ lệ chuyển đổi từ click sang đơn hàng hợp lệ).
   - **Kiểm tra tăng trưởng thực (Organic Lift / Bass $q$ proxy):** Theo dõi xem sau các đợt bùng nổ KOC/affiliate, **doanh số tìm kiếm tự nhiên (Branded Search / Organic GMV)** trên cả Shopee và Google/Website có tăng lên không (hiệu ứng lan toả sang các kênh khác).
   - Tính **ROI Affiliate ròng trên Settlement:** Loại bỏ hoa hồng phát sinh từ đơn huỷ/trả và kiểm tra tỉ lệ **trùng lặp đơn tự nhiên** (nếu phần lớn đơn affiliate là khách vốn đã vào shop xem từ trước rồi mới bấm link KOC để nhận mã giảm giá, hệ số $K$ thực tế đang bị thổi phồng do cơ chế ghi nhận lượt bấm cuối — last-click).
2. **Phân tích Livestream bán hàng (Shopee Live / TikTok Live):**
   - Livestream kích hoạt đồng thời *tính bắt chước tức thời* (số mắt xem, bình luận hỏi hàng, thông báo "X người vừa mua" tạo ra xung lực $q$ tức thời trong phiên live).
   - Chỉ số cần theo dõi: Tỉ lệ tương tác bình luận/chia sẻ phiên live $\rightarrow$ Tỉ lệ thêm giỏ trong live $\rightarrow$ **Tỉ lệ huỷ/trả hàng riêng của đơn Live** (đơn livestream thường có xu hướng mua bốc đồng cao, dẫn đến tỉ lệ hoàn/huỷ cao hơn đơn từ tìm kiếm chủ động; cần đo doanh thu thực nhận sau settlement chứ không chỉ nhìn GMV hiển thị trên màn hình live).

### Giới hạn khi áp dụng thực tế
- **Nền tảng giữ vòng lặp, không thuộc về người bán:** Khác với sản phẩm SaaS có $K$-factor nội tại (như Dropbox hay Slack), người mua qua link affiliate hoặc livestream trên Shopee vẫn nằm trong hệ sinh thái của Shopee. Người bán không sở hữu dữ liệu để chủ động kích hoạt lại vòng chia sẻ với chi phí 0đ nếu không tiếp tục trả phí hoa hồng hoặc chạy quảng cáo/trợ giá.
- **Ảo giác quy kết Last-Click trong Affiliate:** Cơ chế phân bổ lượt nhấp cuối (last-click attribution) khiến các kênh tổng hợp mã giảm giá hoặc KOC review muộn "hưởng công" của những khách hàng vốn đã bị thuyết phục bởi quảng cáo Meta/TikTok hoặc uy tín sẵn có của shop — làm sai lệch tham số $p$ và $q$.
- **Khó duy trì $K > 1$ bền vững:** Trên TMĐT bán hàng vật lý, gần như không có sản phẩm nào duy trì được $K > 1$ tự nhiên kéo dài (hiệu ứng lan truyền sẽ bão hoà nhanh hoặc phụ thuộc vào đốt tiền hoa hồng/voucher live). Áp dụng máy móc khái niệm "viral growth" dễ dẫn tới kỳ vọng sai lầm khi lập kế hoạch doanh số.

---

## 8. Chất lượng dịch vụ và đo lường sự hài lòng khách hàng (SERVQUAL)

### Tác giả và nguồn gốc học thuật
- **A. Parasuraman, Valarie A. Zeithaml & Leonard L. Berry:**
  - **1985:** Đề xuất **Mô hình Khoảng cách Chất lượng Dịch vụ (Gap Model)** trong *"A Conceptual Model of Service Quality and Its Implications for Future Research"*, *Journal of Marketing*, Vol. 49, No. 4, pp. 41–50.
  - **1988:** Công bố thang đo **SERVQUAL** trong *"SERVQUAL: A Multiple-Item Scale for Measuring Consumer Perceptions of Service Quality"*, *Journal of Retailing*, Vol. 64, No. 1, pp. 12–40.

### Nội dung cốt lõi
Theo Parasuraman, Zeithaml & Berry (1988), chất lượng dịch vụ được định nghĩa là **khoảng cách (Gap 5)** giữa **Cảm nhận thực tế của khách hàng ($P$ — Perception)** và **Kỳ vọng ban đầu của họ ($E$ — Expectations)**:
$$\text{Service Quality} = P - E$$
Qua quá trình tinh chỉnh thống kê từ 10 chiều ban đầu, nhóm tác giả rút gọn thành **5 chiều chất lượng cốt lõi (mô hình RATER)** gồm 22 cặp câu hỏi Likert:
1. **Tangibles (Phương tiện hữu hình):** Diện mạo cơ sở vật chất, giao diện, bao bì, tài liệu trực quan.
2. **Reliability (Độ tin cậy):** Khả năng thực hiện dịch vụ đã cam kết một cách chính xác và đáng tin cậy ngay từ lần đầu (giao đúng hàng, đúng hẹn).
3. **Responsiveness (Mức độ phản hồi):** Sự sẵn sàng hỗ trợ và tốc độ phục vụ khách hàng kịp thời.
4. **Assurance (Sự đảm bảo):** Năng lực, sự lịch thiệp và khả năng tạo dựng lòng tin, cảm giác an toàn cho khách hàng.
5. **Empathy (Sự thấu cảm):** Sự quan tâm, chăm sóc mang tính cá nhân hoá dành cho từng khách hàng.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
Trong vận hành TMĐT, doanh nghiệp hiếm khi thu thập được bảng khảo sát 22 câu hỏi SERVQUAL đầy đủ, nhưng hoàn toàn có thể **ánh xạ các tín hiệu hành vi và đánh giá (reviews)** sẵn có lên 5 chiều RATER (`shopee-analyst`, `kpi-dashboards`, `present-results`):

| Chiều SERVQUAL | Chỉ số & tín hiệu tương ứng trên Shopee / Omnichannel |
| :--- | :--- |
| **Reliability (Độ tin cậy)** | Tỉ lệ giao hàng trễ (*Late Shipment Rate*), Tỉ lệ đơn không thành công (*Non-Fulfillment Rate*), Tỉ lệ trả hàng/hoàn tiền do giao sai/thiếu/lỗi kỹ thuật, chỉ số trong **Điểm sức khoẻ shop (Shop Health Score)**. |
| **Responsiveness (Phản hồi)** | Tỉ lệ phản hồi chat (*Chat Response Rate*), Thời gian phản hồi trung bình (*Response Time*), tốc độ xử lý yêu cầu đổi/trả hàng trên sàn và qua Zalo/Fanpage. |
| **Tangibles (Hữu hình)** | Chất lượng hình ảnh/video gian hàng, nội dung đánh giá (reviews) nhắc về "đóng gói chắc chắn", "hộp móp méo", "hình thức sản phẩm giống ảnh". |
| **Assurance (Đảm bảo)** | Điểm đánh giá sao trung bình (Shop Rating / Product Rating), huy hiệu Mall / Shop Yêu thích, tỷ lệ đánh giá tiêu cực (1–2 sao) nghi ngờ hàng giả/kém chất lượng (tác động mạnh theo phát hiện bất đối xứng của Chevalier & Mayzlin 2006). |
| **Empathy (Thấu cảm)** | Phân tích văn bản review về thái độ tư vấn, giải quyết khiếu nại linh hoạt, chính sách hỗ trợ đổi size/đổi mẫu xuyên kênh (mua online đổi tại cửa hàng). |

**Kết nối vào vận hành:** Kết hợp theo dõi **Tỉ lệ trả hàng (Return/Refund Rate)** phân tách theo *lý do trả hàng* với phân loại chủ đề review tiêu cực giúp phát hiện sớm **Gap 5 ($P < E$)** trước khi chỉ số **Điểm sức khoẻ shop** bị trừ điểm dẫn đến mất huy hiệu Shop Yêu thích hoặc bị sàn bóp hiển thị.

### Giới hạn khi áp dụng thực tế
- **Không đo được trực tiếp biến Kỳ vọng ($E$):** Thang đo SERVQUAL gốc đòi hỏi đo lường song song cả $E$ (kỳ vọng trước mua) và $P$ (cảm nhận sau mua). Dữ liệu Shopee chỉ ghi nhận đầu ra hậu kiểm ($P$ hoặc phản ứng khi $P \ll E$ như 1 sao, trả hàng). Khi một sản phẩm tăng giá hoặc chuyển đối tượng khách từ Flash Sale sang khách mua nguyên giá, kỳ vọng $E$ tự động tăng lên mà hệ thống log không đo được.
- **Thiên lệch tự chọn và "nhiễu tặng xu" trong Reviews (Selection & Incentive Bias):** Người tiêu dùng bình thường ít khi viết review chi tiết trừ khi quá hài lòng hoặc quá thất vọng; đồng thời trên Shopee, tính năng tặng Shopee Xu hoặc thiệp cảm ơn tặng voucher của shop khiến tỉ lệ đánh giá 5 sao bị bão hoà, làm giảm độ nhạy của điểm sao trung bình như một tín hiệu cảnh báo sớm.
- **Nhập nhằng trách nhiệm trong trải nghiệm đa bên:** Trong TMĐT, trải nghiệm giao hàng (Reliability/Tangibles khi hộp móp méo hoặc giao chậm) phụ thuộc phần lớn vào đơn vị vận chuyển (3PL) do sàn chỉ định, nhưng khách hàng thường trút giận vào đánh giá 1 sao của shop hoặc bấm trả hàng. Ngoài ra, tỉ lệ trả hàng còn chứa phần lớn lý do "đổi ý / không còn nhu cầu" (buyer's remorse) chứ không hẳn là lỗi chất lượng dịch vụ.
- **Công thức Điểm sức khoẻ shop (Shop Health Score) mang tính quy định nền tảng:** Các ngưỡng phạt sao quả tạ, NFR, LSR phụ thuộc vào chính sách từng kỳ của Shopee *(cần kiểm tra lại bộ tiêu chí Điểm sức khoẻ tài khoản hiện hành trên Shopee Seller Center)*.

---

## 9. Lý thuyết phân bổ ngân sách đa kênh dưới ràng buộc nguồn lực (Portfolio Theory ứng dụng Marketing)

### Tác giả và nguồn gốc học thuật
- **Nền tảng tài chính gốc — Lý thuyết Danh mục Hiện đại (Modern Portfolio Theory — MPT):** **Harry M. Markowitz (1952)**, *"Portfolio Selection"*, *The Journal of Finance*, Vol. 7, No. 1, pp. 77–91 (đạt giải Nobel Kinh tế năm 1990).
- **Chuyển giao vào khoa học Marketing:** **Richard N. Cardozo & David K. Smith (1983)**, *"Applying Financial Portfolio Theory to Product Portfolio Decisions: An Empirical Study"*, *Journal of Marketing*, Vol. 47, No. 1, pp. 110–119 — nghiên cứu tiên phong kiểm nghiệm việc áp dụng khung cân bằng lợi nhuận – rủi ro (mean-variance) của Markowitz vào danh mục sản phẩm/đầu tư marketing (và khởi đầu chuỗi tranh luận học thuật về sự khác biệt giữa tài sản tài chính với tài sản marketing).
- **Bổ trợ từ kinh tế học tối ưu ngân sách quảng cáo:** **Robert Dorfman & Peter O. Steiner (1954)**, *"Optimal Advertising and Optimal Quality"*, *American Economic Review*, Vol. 44, No. 5, pp. 826–836 — **Định lý Dorfman–Steiner**, xác định tỉ lệ ngân sách quảng cáo trên doanh thu tối ưu phụ thuộc vào tỉ số giữa độ co giãn cầu theo quảng cáo và độ co giãn cầu theo giá.
- *(Ghi chú kiểm chứng: Việc dùng khung Mean-Variance của Markowitz 1952 để tối ưu trực tiếp giữa các kênh quảng cáo số hiện đại như Shopee Ads, Meta Ads, TikTok Ads là sự mở rộng ứng dụng từ khoa học marketing và thực tiễn Media Mix Modeling, không phải trực tiếp từ bài báo 1952 hay 1983 vốn bàn về chứng khoán và danh mục sản phẩm — **cần kiểm tra lại** nếu muốn trích dẫn một paper chuyên biệt gần đây về digital channel portfolio optimization).*

### Nội dung cốt lõi
Trước Markowitz (1952), nhà đầu tư thường đánh giá từng tài sản riêng lẻ và dồn toàn bộ vốn vào tài sản có lợi suất kỳ vọng cao nhất. Markowitz chứng minh rằng **rủi ro của danh mục không chỉ bằng trung bình rủi ro các thành phần**, mà phụ thuộc vào **hiệp phương sai / độ tương quan ($\text{Covariance / Correlation}$)** giữa chúng:
- Mỗi kênh được đặc trưng bởi **Lợi nhuận kỳ vọng ($\mu$)** và **Phương sai / Độ biến động ($\sigma^2$)**.
- **Đa dạng hoá (Diversification):** Kết hợp các kênh không tương quan hoàn toàn giúp giảm biến động tổng thể của doanh thu mà không nhất thiết phải hy sinh toàn bộ lợi nhuận kỳ vọng.
- **Đường biên hiệu quả (Efficient Frontier):** Tập hợp các phương án phân bổ ngân sách (dưới ràng buộc tổng vốn và hạn mức tối thiểu/tối đa mỗi kênh) mang lại lợi nhuận kỳ vọng cao nhất tương ứng với từng mức độ chấp nhận rủi ro.

### Cách áp dụng vào dữ liệu Shopee và Omnichannel
1. **Không dồn 100% ngân sách theo ROAS trung bình cao nhất (`channel-analytics`, `kpi-dashboards`):**
   - Trong thực tế, Shopee Ads (đặc biệt quảng cáo tìm kiếm từ khoá sát nhu cầu mua) thường hiển thị ROAS cao hơn Meta Ads hoặc TikTok Ads. Tuy nhiên, nếu dồn hết ngân sách vào Shopee Ads, doanh nghiệp đối mặt hai rủi ro lớn: (a) **cạn trần nhu cầu tìm kiếm có sẵn** (chỉ thu hoạch những người đã biết thương hiệu/sản phẩm, không mở rộng tệp khách mới); (b) **rủi ro phụ thuộc nền tảng đơn lẻ** (Shopee thay đổi thuật toán đấu thầu, tăng giá CPC tối thiểu, hoặc khoá tài khoản/bóp hiển thị).
2. **Xây dựng ma trận Lợi nhuận – Rủi ro – Tương quan cho 3 kênh (Shopee Ads, Meta, TikTok):**
   - **$\mu$ (Lợi nhuận kỳ vọng chuẩn hoá):** Phải tính bằng **Net Margin ROAS dựa trên doanh thu thực nhận (settlement)** sau trừ giá vốn và tỉ lệ huỷ/trả, thay vì dùng *Platform-reported ROAS* (vốn tính trên GMV thô).
   - **$\sigma$ (Rủi ro biến động kênh):** Đo độ lệch chuẩn của ROAS theo tuần/tháng (ví dụ: TikTok Ads có thể bùng nổ ở một video viral nhưng chi phí CPA dao động rất mạnh khi hết vòng đời creative hoặc khi chính sách kiểm duyệt thay đổi).
   - **$\text{Cov}$ (Hiệp phương sai / Tương tác chéo kênh):** Đo xem khi tăng chi tiêu Meta/TikTok (kênh tạo nhu cầu), lượng tìm kiếm tự nhiên và hiệu suất Shopee Ads có tăng theo không (**hiệu ứng cộng hưởng — positive spillover**), hay hai kênh cùng chạy quảng cáo nhắm vào đúng một tệp khách hàng cũ (**trùng lặp / cannibalization**).
3. **Kết hợp nguyên lý Dorfman–Steiner (1954) cho tổng mức chi:** Xác định tổng trần ngân sách quảng cáo dựa trên biên lợi nhuận thực của ngành hàng và độ nhạy của cầu với quảng cáo so với độ nhạy theo giá (khi nào nên chi thêm tiền mua traffic thay vì giảm giá bán).

### Giới hạn khi áp dụng thực tế
- **Vi phạm giả định lợi suất tuyến tính (Non-linearity & Diminishing Returns):** Thị trường chứng khoán của Markowitz giả định mua $2\times$ lượng cổ phiếu vẫn cho cùng mức tỉ suất lợi nhuận kỳ vọng $\mu$. Ngược lại, mọi kênh quảng cáo số (Shopee Ads, Meta, TikTok) đều tuân theo **quy luật lợi suất giảm dần (diminishing marginal returns / đường cong chữ S bão hoà)**: tăng ngân sách từ $10$ triệu lên $100$ triệu/tháng làm giá thầu (CPM/CPC) tăng vọt và ROAS biên giảm mạnh. Do đó, tối ưu ngân sách bắt buộc phải dùng **ROAS biên (Marginal ROAS / Response Curve)** chứ không thể dùng ROAS trung bình lịch sử làm $\mu$ cố định.
- **Nhiễu nghiêm trọng từ phân bổ đa nền tảng (Overlapping Attribution):** Meta, TikTok và Shopee đều có cơ chế ghi nhận chuyển đổi riêng (view-through, click-through với cửa sổ 1–7 ngày). Nếu cộng tổng doanh thu báo cáo từ 3 trình quản lý quảng cáo, tổng GMV được báo cáo thường lớn hơn doanh thu thực tế của shop — làm sai lệch hoàn toàn cả $\mu$ lẫn ma trận hiệp phương sai ($\text{Cov}$). Cần hiệu chỉnh bằng thử nghiệm tăng trưởng (Geo/Conversion Lift) hoặc mô hình Marketing Mix Modeling (MMM) cấp tổng hợp.
- **Markowitz phạt cả biến động tăng đột biến có lợi (Symmetric Variance Penalty):** Độ lệch chuẩn $\sigma$ coi cú nhảy doanh số 11.11/12.12 cũng là "rủi ro" ngang với cú sụt giảm doanh số khi tài khoản quảng cáo bị khoá. Trong phân tích kinh doanh thực tế, cần dùng thước đo rủi ro bất lợi (downside risk) hoặc tách riêng giai đoạn ngày thường với Mega Sale.

---

## Bảng tổng hợp và Đề xuất tích hợp vào Skill

| STT | Framework / Nguyên lý | Nguồn học thuật chính | Độ tin cậy nguồn | Mục skill nên bổ sung |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Two-Sided Markets / Platform Economics** | Rochet & Tirole (2003, 2006); Giải Nobel Tirole (2014) | **Cao** *(lưu ý biểu phí Shopee thay đổi theo chính sách: **cần kiểm tra lại** theo Seller Center hiện hành)* | `shopee-analyst` (tính Effective Take Rate & độ phụ thuộc trợ giá sàn), `kpi-dashboards` (tách GMV vs. Net Settlement), `present-results` |
| 2 | **RFM Analysis** | Arthur M. Hughes (1994); Fader, Hardie & Lee (2005) | **Cao** *(nguồn sơ khai direct mail trước 1994: **cần kiểm tra lại**)* | `shopee-analyst` (lọc đơn huỷ/trả trước khi tính F, M), `channel-analytics` (cảnh báo giới hạn mất PII khi nối tệp đa kênh), `kpi-dashboards` |
| 3 | **Customer Lifetime Value (CLV & BG/NBD)** | Gupta & Lehmann (2003); Fader, Hardie & Lee (2005a, 2005b) | **Cao** | `channel-analytics` (so sánh CLV:CAC giữa sàn và kênh sở hữu), `kpi-dashboards` (chuẩn hoá $m$ bằng Net Settlement), `present-results` |
| 4 | **Channel Conflict Theory** | Stern & El-Ansary (1977) & các ấn bản kế tiếp | **Cao** | `channel-analytics` (phân tích cannibalization & chênh lệch giá hiệu dụng đa kênh), `present-results` (khuyến nghị tách SKU/domain giữa Shopee và Web/Store) |
| 5 | **Price Elasticity of Demand** | Alfred Marshall (1890) | **Cao** | `shopee-analyst` (đánh giá Flash Sale/Voucher dựa trên Contribution Margin Elasticity & hiệu ứng gộp đơn ngày đôi), `present-results` |
| 6 | **Marketing Funnel / AIDA** | Elias St. Elmo Lewis (1898); Edward K. Strong Jr. (1925); C.P. Russell (1921) | **Cao / Trung bình** *(chi tiết ấn phẩm gốc C.P. Russell 1921: **cần kiểm tra lại**)* | `shopee-analyst` (phễu Impressions $\to$ CTR $\to$ Visitors $\to$ ATC $\to$ Order $\to$ Completed Settlement), `kpi-dashboards`, `channel-analytics` |
| 7 | **Network Effects, WOM & Viral Coefficient** | Katz & Shapiro (1985); Bass (1969); Chevalier & Mayzlin (2006); $K$-factor từ dịch tễ học | **Cao** (Katz-Shapiro, Bass, Chevalier-Mayzlin) / **Cần kiểm tra lại** (nguồn học thuật gốc cho công thức $K = i \times c$ trong digital marketing) | `shopee-analyst` (đo tỉ lệ hoàn/huỷ riêng cho Livestream & kiểm tra trùng lặp last-click Affiliate), `channel-analytics` (hiệu ứng lan toả Branded Search sau chiến dịch KOC) |
| 8 | **Service Quality (SERVQUAL / RATER)** | Parasuraman, Zeithaml & Berry (1985, 1988) | **Cao** *(lưu ý chính sách & trọng số Shop Health Score thay đổi theo từng kỳ Shopee: **cần kiểm tra lại**)* | `shopee-analyst` (ánh xạ reviews, lý do trả hàng, Chat Response, LSR/NFR vào 5 chiều RATER), `kpi-dashboards`, `present-results` |
| 9 | **Portfolio Theory & Resource Allocation** | Markowitz (1952); Cardozo & Smith (1983); Dorfman & Steiner (1954) | **Cao** (gốc tài chính & product portfolio) / **Cần kiểm tra lại** (trích dẫn chuyên biệt gần đây cho phân bổ ad channels số) | `channel-analytics` (phân bổ ngân sách Shopee Ads / Meta / TikTok theo Marginal ROAS, rủi ro nền tảng & hiệu ứng spillover), `kpi-dashboards`, `present-results` |

---

## Phụ lục: Danh sách các điểm tự gắn cờ `cần kiểm tra lại`
Để đảm bảo tính trung thực học thuật tuyệt đối cho việc xây dựng tài liệu nội bộ về sau, người phát triển skill cần lưu ý kiểm tra thêm các điểm sau trước khi đưa thành trích dẫn cứng:
1. **Chính sách phí và đối soát Shopee (Mục 1):** Biểu phí sàn, tỉ lệ khấu trừ theo loại gian hàng (Mall vs. Thường) và chu kỳ đối soát thay đổi theo từng giai đoạn — cần kiểm tra lại trực tiếp trên tài liệu chính sách Shopee Seller Center hiện hành.
2. **RFM (Mục 2) & Chính sách dữ liệu Shopee:** Nguồn gốc lịch sử sơ khai của RFM trong ngành direct mail trước cuốn sách của Arthur M. Hughes (1994); đồng thời kiểm tra chính sách che/mã hoá thông tin người mua (PII masking) hiện hành của Shopee Open Platform tại thời điểm triển khai plugin.
3. **AIDA (Mục 6):** Chi tiết số báo gốc năm 1921 của C.P. Russell trên tạp chí *Printers' Ink* (hiện ghi nhận qua tổng hợp thứ cấp).
4. **Viral Coefficient / $K$-factor (Mục 7):** Chưa có một bài báo kinh tế học gốc chuẩn hoá duy nhất cho công thức $K = i \times c$ trong tiếp thị số (khái niệm được vay mượn từ dịch tễ học $R_0$ và phổ biến qua thực tiễn tăng trưởng Web 2.0).
5. **Chính sách nền tảng về Điểm sức khoẻ shop (Mục 8):** Bộ tiêu chí, trọng số và ngưỡng phạt cụ thể của *Điểm sức khoẻ shop (Shop Health Score)* phụ thuộc vào quy định vận hành hiện hành trên Shopee Seller Center.
6. **Portfolio Theory cho Digital Ads (Mục 9):** Markowitz (1952) và Cardozo & Smith (1983) là nguồn gốc cao về mặt nguyên lý danh mục, nhưng việc mô hình hoá danh mục trực tiếp cho các kênh quảng cáo số hiện đại (Shopee Ads, Meta, TikTok) kèm hàm bão hoà phi tuyến (Marketing Mix Modeling / Response Curves) cần kiểm tra bổ sung tài liệu học thuật chuyên ngành marketing science gần đây nếu muốn trích dẫn công thức tối ưu cụ thể.
