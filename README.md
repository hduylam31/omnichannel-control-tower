<p align="center"><img src="assets/brand/readme-banner.svg" alt="Omnichannel Control Tower" width="100%"></p>

# <img src="logo.png" alt="W4" width="44" align="absmiddle"> Omnichannel Control Tower

![License thương mại](https://img.shields.io/badge/license-commercial-2466DB) ![Phiên bản 1.0.0-outsource](https://img.shields.io/badge/version-1.0.0--outsource-193D77) ![16 skill](https://img.shields.io/badge/skill-16-2466DB) ![3 agent](https://img.shields.io/badge/agent-3-193D77)

## Kiến trúc

<p align="center"><img src="assets/brand/architecture-diagram.svg" alt="Kiến trúc: nguồn dữ liệu, MCP backend, plugin, đầu ra" width="100%"></p>

## Phiên bản Outsource v1

Plugin Claude bằng tiếng Việt phục vụ phân tích kênh bán và quảng cáo. Bản `1.0.0-outsource` gồm 16 skill, 3 agent, script dựng dashboard HTML và mẫu biểu đồ.

<p align="center"><img src="assets/brand/skill-map.svg" alt="Bản đồ 16 skill theo 6 nhóm" width="100%"></p>

| Công việc | Skill |
|---|---|
| Cấp quyền ứng dụng, kết nối kênh | `app-registration-setup`, `tiktok-connect` |
| Kiểm tra ngày đủ dữ liệu, quy tắc số liệu, phân tích nguyên nhân | `data-freshness`, `channel-data-rules`, `channel-analytics` |
| Meta Ads và báo cáo tuần | `meta-ads-expert`, `meta-ads-audit`, `meta-weekly` |
| TikTok Shop, TikTok Ads và nội dung kênh | `tiktok-shop-analyst`, `tiktok-ads-analyst`, `tiktok-ads-audit`, `tiktok-channel-insights` |
| Shopee và tổng hợp liên kênh | `shopee-analyst`, `weekly-overview` |
| Thiết kế KPI và trình bày kết quả | `kpi-dashboards`, `present-results` |

Ba agent `meta-analyst`, `tiktok-shop-agent` và `tiktok-ads-agent` xử lý câu hỏi nhiều bước theo kênh. Các thư mục `references/` chứa từ điển chỉ số, hai checklist audit và mẫu HTML. Script `scripts/dashboard.mjs` dựng dashboard từ bản mô tả JSON theo skill `present-results`.

## Cài đặt với Claude Code

1. Giải nén hoặc sao chép toàn bộ thư mục plugin, giữ cả `.claude-plugin/` và `.mcp.json`.
2. Trong `.mcp.json`, thay `<MCP_DOMAIN_CUA_BAN>` bằng tên miền của backend có endpoint HTTPS `/mcp`. Giữ tên server `omnichannel` để khớp với các skill. Server `tiktok-organic-social` là kết nối riêng do chủ kênh TikTok ủy quyền khi cần.
3. Chạy `claude --plugin-dir "<DUONG_DAN_THU_MUC_PLUGIN>"`. Trong phiên Claude Code, mở `/mcp` để kiểm tra kết nối và xác thực theo yêu cầu của server.
4. Gõ `/omnichannel-control-tower:app-registration-setup` để xem cách cấp quyền nguồn dữ liệu. Sau khi backend hoạt động, chạy `/omnichannel-control-tower:data-freshness` để kiểm tra khoảng ngày đủ dữ liệu trước khi dùng `/omnichannel-control-tower:weekly-overview`.

## Còn thiếu / cần tự triển khai

- MCP backend đọc dữ liệu các kênh chưa đi kèm. Cần tự xây hoặc mua riêng bộ kết nối API, đồng bộ dữ liệu và triển khai đúng tên tool, tham số, trường kết quả và cảnh báo mà các skill sử dụng. “Hub” trong tài liệu là backend của đơn vị triển khai.
- Các ngưỡng và benchmark audit là ví dụ chung. Hiệu chỉnh theo ngành hàng, mục tiêu chiến dịch, biên lợi nhuận và dữ liệu thực trước khi dùng để phân bổ ngân sách.
- Điền tên chủ sở hữu trong LICENSE và manifest, đầu mối trong PRIVACY.md, tên shop, ID, nhóm tài khoản và quy ước tên campaign theo cấu hình thực tế. Xác nhận độ phủ lịch sử, lịch đồng bộ, phạm vi OMS, thời hạn tải tệp và lưu phản hồi với backend. Lấy ngày bắt đầu dữ liệu từ kết quả tool.
- Quyền sử dụng và chuyển giao theo [LICENSE](LICENSE). Các thành phần MIT và thông báo bản quyền tương ứng nằm trong [NOTICE.md](NOTICE.md).
