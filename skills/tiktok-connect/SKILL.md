---
name: "tiktok-connect"
description: "Hướng dẫn người dùng tự kết nối tài khoản TikTok của mình với Claude: TikTok for Business (quảng cáo TikTok Ads của tài khoản họ quản lý) và TikTok tài khoản doanh nghiệp, organic (follower, video, lượt xem, bình luận của kênh họ giữ, server tiktok-organic-social trong plugin). Dùng khi người dùng muốn kết nối, đăng nhập, uỷ quyền TikTok, hỏi số liệu kênh TikTok của họ theo thời gian thực (follower hiện tại, bình luận video, khán giả) mà tool chưa có, hoặc khi gọi tool TikTok báo cần xác thực; kể cả câu ngắn như \"kết nối TikTok\", \"connect TikTok\", \"sao không lấy được bình luận TikTok\"."
---

# Kết nối TikTok của chính người dùng

Plugin không tự đăng nhập thay người dùng. Mỗi người tự kết nối bằng tài khoản TikTok của họ; Claude chỉ thấy dữ liệu mà tài khoản đó được quyền xem.

## Có hai loại kết nối

| Kết nối | Lấy được gì | Ai nên kết nối |
|---|---|---|
| **TikTok for Business** (connector có sẵn trong danh mục của Claude) | Quảng cáo TikTok Ads: tài khoản quảng cáo, campaign, nhóm quảng cáo, báo cáo hiệu quả, tệp khán giả, pixel, catalog | Người chạy quảng cáo TikTok |
| **tiktok-organic-social** (khai sẵn trong plugin này) | Kênh TikTok doanh nghiệp: follower, video, lượt xem, like, bình luận, khán giả của kênh đã uỷ quyền | Người giữ đăng nhập kênh TikTok (<TEN_KENH_TIKTOK>) |

Số liệu TikTok Shop (đơn, GMV, video và LIVE ra đơn) và Tiktoday cần backend MCP tương thích. Xem README để cấu hình server `omnichannel`.

## Khi người dùng muốn kết nối

Hướng dẫn đúng các bước dưới, theo nơi họ đang dùng:

**Claude trên web hoặc ứng dụng Claude (tab Chat)**
1. Bấm biểu tượng người dùng → **Settings** (Cài đặt) → **Connectors**.
2. TikTok for Business: bấm **Browse connectors**, tìm "TikTok for Business", bấm **Connect**, đăng nhập TikTok for Business và chọn tài khoản quảng cáo cho phép.
3. Kênh TikTok organic: trong danh sách connector, tìm **tiktok-organic-social** (đi kèm plugin Omnichannel Control Tower), bấm **Connect**, đăng nhập đúng tài khoản TikTok của kênh và bấm cho phép.
4. Quay lại cuộc trò chuyện, bật connector vừa kết nối ở nút **+** → **Connectors** nếu đang tắt, rồi hỏi lại.

**Claude Code**: gõ `/mcp`, chọn server, chọn Authenticate.

Nhắc người dùng:
- Kết nối bằng tài khoản của chính họ; không xin, không nhận mật khẩu hay mã xác thực trong khung chat.
- Mỗi kênh TikTok organic phải được chủ kênh (người giữ đăng nhập) uỷ quyền một lần; thu hồi được bất cứ lúc nào bằng **Disconnect** ở trang connector.
- Kết nối xong mà không thấy tool TikTok: tải lại trang, bắt đầu cuộc trò chuyện mới.

## Khi trả lời bằng số từ các kết nối này
- Ghi rõ nguồn: TikTok for Business (quảng cáo), TikTok organic (kênh), TikTok Shop (backend MCP), hay Tiktoday.
- Follower, lượt xem từ TikTok organic là số chính xác của TikTok; số Tiktoday là số làm tròn hoặc ước tính. Khi hai nguồn khác nhau, tin TikTok organic.
- Bình luận có tên người dùng TikTok: chỉ tóm tắt nội dung và chủ đề, không liệt kê tên hay đường dẫn người bình luận trừ khi người dùng là chủ kênh và tự yêu cầu.
- Không tạo, sửa, tắt quảng cáo hay đổi ngân sách qua TikTok for Business khi người dùng chưa nói rõ và xác nhận từng thao tác.
