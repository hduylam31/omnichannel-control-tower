---
name: app-registration-setup
description: "Hướng dẫn đăng ký ứng dụng và xin quyền chỉ đọc cho Meta Ads, TikTok Ads, TikTok Shop, TikTok organic và Shopee để kết nối MCP backend."
---

# Đăng ký ứng dụng cho MCP backend

Xác định nền tảng, thị trường và dữ liệu cần đọc. Chuẩn bị thông tin của `<TEN_CONG_TY>`, trang quyền riêng tư, hướng dẫn xóa dữ liệu và địa chỉ HTTPS nhận kết quả ủy quyền do backend cung cấp. Đăng ký chính xác địa chỉ này trong cổng nhà phát triển. Người phụ trách tự đăng nhập và lưu secret trong kho bí mật phía máy chủ.

## Meta for Developers

1. Vào My Apps, tạo ứng dụng phục vụ doanh nghiệp, chọn trường hợp sử dụng Marketing API và liên kết doanh nghiệp quản lý ứng dụng.
2. Trong phần cấu hình ứng dụng, lấy App ID và App Secret. Cấu hình luồng đăng nhập và redirect URI dùng để xin quyền của khách hàng.
3. Với báo cáo chi tiêu, campaign và Ads Insights, xin `ads_read`. Người ủy quyền cần có quyền xem tài khoản quảng cáo đã chọn. Đơn quy kết trong Insights là chỉ số quảng cáo. Muốn đọc đơn hàng thực tế phải kết nối nguồn đơn tương ứng.
4. Khi phục vụ tài khoản bên ngoài, kiểm tra yêu cầu Advanced Access, xác minh doanh nghiệp và App Review. Nộp mô tả, video minh họa và hướng dẫn kiểm thử theo yêu cầu. Sau khi được duyệt, kiểm tra bằng một truy vấn Insights chỉ đọc. [Marketing API](https://developers.facebook.com/documentation/ads-commerce/marketing-api)

## TikTok

- **Quảng cáo.** Trong TikTok API for Business, đăng ký nhà phát triển, tạo app cho Marketing API, lấy App ID và Secret. Chọn quyền đọc thông tin advertiser và báo cáo hiệu quả. Nếu cần GMV Max, kiểm tra quyền báo cáo GMV Max riêng. Gửi duyệt các quyền yêu cầu rồi để người quản lý chọn advertiser trên màn hình ủy quyền. Thử đọc báo cáo cho advertiser đó. [TikTok API for Business](https://business-api.tiktok.com/portal/)
- **Đơn hàng.** Trong TikTok Shop Partner Center, chọn thị trường và loại ứng dụng phù hợp với việc phục vụ shop của khách, tạo app, lấy App Key và App Secret. Đăng ký callback và quyền đọc danh sách, chi tiết đơn trong nhóm Order. Chọn quyền Finance hoặc Affiliate riêng nếu có nhu cầu. Hoàn tất xét duyệt áp dụng cho thị trường, sau đó để chủ shop ủy quyền và thử đọc một trang đơn. [TikTok Shop Partner Center](https://partner.tiktokshop.com/)
- **Kênh organic.** Nếu tự xây tích hợp qua TikTok for Developers, tạo app, lấy Client Key và Client Secret, thêm sản phẩm và scope phù hợp như `user.info.basic`, `video.list`. Xác minh URL, mô tả cách dùng từng scope và gửi app review. Với connector sẵn có, làm theo skill `tiktok-connect`. [Hướng dẫn đăng ký app](https://developers.tiktok.com/docs/en/getting-started-create-an-app)

## Shopee Open Platform

1. Đăng ký tài khoản nhà phát triển, chọn thị trường và loại đối tác phù hợp. Tạo ứng dụng cho shop sẽ ủy quyền. Lấy Partner ID và Partner Key cho đúng môi trường thử nghiệm hoặc vận hành.
2. Đăng ký redirect URL. Kiểm tra quyền Order cho các API đọc danh sách và chi tiết đơn. Với Shopee Ads, kiểm tra quyền đọc báo cáo Ads và điều kiện app Ads riêng của thị trường. Quyền đọc đơn không tự cấp quyền Ads.
3. Thử trên shop thử nghiệm nếu có. Nộp hồ sơ ứng dụng, mục đích dùng dữ liệu và luồng ủy quyền khi cổng yêu cầu. Sau khi được cấp quyền vận hành, cho chủ shop hoàn tất ủy quyền. Backend đổi mã ủy quyền, ký yêu cầu theo tài liệu Shopee rồi đối chiếu shop và kỳ của báo cáo với Seller Centre. [Shopee Open Platform](https://open.shopee.com/)

## Kiểm tra trước khi nối plugin

Đối chiếu danh sách shop hoặc advertiser được ủy quyền với cấu hình backend. Kiểm tra xử lý token hết hạn, quyền bị thu hồi và dữ liệu thiếu. Nếu cổng chưa cấp quyền, báo rõ nguồn nào chưa đọc được. Không đưa App Secret, Partner Key hoặc token vào chat, mã nguồn, tệp mẫu hay nhật ký.
