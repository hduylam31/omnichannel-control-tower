# <COMPANY_NAME> sales channel and advertising metrics dictionary

This is the single source of metric definitions for dashboards (`kpi-dashboards`) and analysis (`channel-analytics`). Field names match what the `omnichannel` MCP tools return. Change definitions here first.

**Improves when**: ▲ higher is better, ▼ lower is better, — neutral (set dashboard `up_is_good` to `true`, `false`, or `null`).
**Level**: C = strategic (executives, monthly), T = tactical (team leads, weekly), V = operational (daily).

## TikTok Shop: sales

| Metric | Field (tool) | Formula or meaning | Unit | Improves when | Level | Notes |
|---|---|---|---|---|---|---|
| Order GMV | `gmv_orders` (`channel_overview`) | Total value of non-canceled orders by order creation date, Vietnam time | VND | ▲ | C | Avoid unqualified "GMV". Already in <OMS_SYSTEM>, so do not add to <COMPANY_NAME> revenue |
| Analytics GMV | `gmv_analytics` (`channel_overview`, `tts_sales_mix`, `top_products`) | GMV calculated by TikTok Shop Analytics | VND | ▲ | C | Usually available only through yesterday. Differs from `gmv_orders` for the same day |
| Order count | `order_count` (`channel_overview`) | Non-canceled orders by creation date | orders | ▲ | C | |
| Average order value | `gmv_orders / order_count` | Calculate directly | VND | ▲ | T | Isolate the effects of more orders and larger orders |
| GMV by source | `live_shop_gmv`, `live_creator_gmv`, `video_shop_gmv`, `video_creator_gmv`, `product_card_gmv`, `product_card_affiliate_gmv`, `shop_tab_gmv`, `search_gmv` (`tts_sales_mix`) | Attributed by TikTok | VND | ▲ | T | Sources overlap. **Do not add** them into a total |
| Refunds | `refund_amount` (`tts_sales_mix`, `top_products`) | | VND | ▼ | T | |
| Product impressions and clicks | `product_impression_count`, `product_click_count` (`tts_sales_mix`); `impression_count`, `click_count` (`top_products`) | | count | ▲ | V | |
| Click-to-order rate | `click_to_order_pct` (`top_products`) | Orders / clicks × 100 | % | ▲ | V | Compare within the same category and price range |

## TikTok Shop: content and affiliate

| Metric | Field (tool) | Formula or meaning | Unit | Improves when | Level | Notes |
|---|---|---|---|---|---|---|
| LIVE session GMV | `live_gmv`, `live_attributed_gmv` (`content_performance` type `live`) | | VND | ▲ | V | |
| LIVE GMV per hour | `gmv_per_hour` | `live_gmv / duration_min × 60` | VND/hour | ▲ | T | Makes comparisons across session lengths fairer |
| Viewers, PCU | `viewers`, `pcu` | PCU = peak concurrent viewers | people | ▲ | V | |
| Video | `content_performance` type `video` | GMV and views by video | | ▲ | V | `account_username` is the creator's public name |
| Affiliate commission | `est_commission`, `actual_commission`, `est_commission_pct` (`affiliate_performance`) | | VND, % | — | T | Orders can remain pending settlement for up to about 45 days, so recent figures can change |
| Creator count | `creator_count` (`affiliate_performance`) | | people | ▲ | T | |

## TikTok Shop: finance

| Metric | Field (tool) | Formula or meaning | Unit | Improves when | Level | Notes |
|---|---|---|---|---|---|---|
| Settled revenue | `revenue_total` (`settlement_summary.totals`) | Finalized by the marketplace | VND | ▲ | C | <OMS_SYSTEM> remains the source of official revenue |
| Total marketplace fees | `fee_total` | | VND | ▼ | C | |
| Fees as a percentage of revenue | `fee_pct_of_revenue` | `fee_total / revenue_total × 100` | % | ▼ | C | |
| Fees by type | `fee_breakdown[].fee_type, amount` | | VND | ▼ | T | |
| Amount pending settlement | `unsettled_latest.est_settlement` | Latest snapshot | VND | — | T | |

## Meta Ads: delivery

| Metric | Field (tool) | Formula or meaning | Unit | Improves when | Level | Notes |
|---|---|---|---|---|---|---|
| Spend | `spend_total` (all Meta tools) | | VND | — | C | Neutral. Increases and decreases depend on the plan |
| CPM | `cpm` (`meta_funnel`, `meta_trend`, `meta_audience`) | `1000 × spend / impressions` | VND | ▼ | T | Rises during sale periods (auction pressure) |
| Link CTR | `link_ctr_pct` (`meta_funnel`, `meta_trend`) | `link clicks / impressions × 100` | % | ▲ | T | Avoid `ctr_pct`, which includes all clicks |
| Cost per link click | `cost_per_link_click` (`meta_funnel`) | | VND | ▼ | V | |
| Landing page arrival rate | `landing_rate_pct` (`meta_funnel`) | `page views / link clicks × 100` (≥ 10 page views) | % | ▲ | V | A low rate may reflect campaigns that mix in a Messenger destination |
| Average daily frequency | `avg_daily_frequency` | Weighted by impressions | times | — | V | 3 or higher can indicate saturation |

## Meta Ads: results (Pixel/CAPI metrics, separate from revenue)

| Metric | Field (tool) | Formula or meaning | Unit | Improves when | Level | Notes |
|---|---|---|---|---|---|---|
| Overall purchase value | `purchase_value_total`, `value_all` | `omni_purchase`: offline, website, and on Meta | VND | ▲ | C | Check each source's share with `meta_measurement_check` |
| Purchase value by source | `value_offline`, `value_web`, `value_onsite` (`meta_measurement_check`, `meta_trend`) | | VND | ▲ | T | Always distinguish sources when discussing performance |
| Overall ROAS | `roas_pixel_all` / `roas_pixel` | `overall purchase value / spend` | times | ▲ | T | Avoid using it to compare accounts (offline, view-through) |
| Website ROAS | `roas_web_only` | `value_web / spend` | times | ▲ | T | Compare with break-even ROAS (pending from Marketing) |
| On-Meta ROAS | `roas_onsite_only` | `value_onsite / spend` | times | ▲ | T | |
| Cost per purchase | `cost_per_purchase` (`meta_ads_performance`) | `spend / overall purchases` | VND | ▼ | T | Overall purchases include offline |
| Offline share | `offline_value_share_pct` | | % | — | T | A high share reduces the reliability of overall ROAS |
| Confidence level | `confidence`, `flags` (`meta_measurement_check`) | | high/medium/low | | T | Required when using ROAS |

## Meta Ads: Messenger

| Metric | Field (tool) | Formula or meaning | Unit | Improves when | Level | Notes |
|---|---|---|---|---|---|---|
| Conversations started | `conversations_started` | `messaging_conversation_started_7d` | conversations | ▲ | V | |
| Cost per conversation | `cost_per_conversation` | At least 5 conversations | VND | ▼ | T | Low cost only helps when conversations generate orders |
| Conversation-to-order rate | `conversation_to_order_pct` | `messaging_order_created_v2 / conversations × 100` (at least 20 conversations) | % | ▲ | T | Measures audience quality and the customer service script |

## Data health

| Metric | Field (tool) | Meaning | Notes |
|---|---|---|---|
| Latest date with data | `data_through` (`data_freshness`) | Per table | Check before reporting on recent dates |
| Job status | `sync_jobs[].last_status`, `last_ok_vn` | `skipped` or `error` means updates have stopped | `last_ok_vn` of 01/01/1970 means the job has never succeeded |

## Unavailable metrics (do not estimate)

- MER (actual revenue / total ad spend), individually identified transactions, and revenue by campaign require <OMS_SYSTEM> data.
- Profit margins, return rates, target costs, and break-even ROAS by product category are pending from Marketing.
- Provincial and city data is limited to Meta and TikTok Ads spend (meta_audience, tiktok_ads_audience, account level, 34 provinces). Provincial sales data is unavailable.
- Shopee: the app is awaiting approval and has not synced.
- TikTok Ads has spend for standard ads and GMV Max, but no confirmed revenue. GMV Max `gross_revenue` is attributed by TikTok and partly overlaps with TikTok Shop orders.
