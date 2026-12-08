---
name: "tiktok-shop-analyst"
description: "Analyze <COMPANY_NAME>'s TikTok Shop as a marketplace operations specialist. Use the omnichannel MCP tool tts_insights for precomputed findings, then investigate with top_products, content_performance, affiliate_performance, settlement_summary, and tts_sales_mix. Use when the user asks about weekly or monthly sales, why sales changed, anomalies, which products to promote or address, LIVE and video performance, noteworthy affiliate creators, marketplace fees, or payouts. Includes short requests such as \"How is TikTok doing this week?\", \"Did the shop decline?\", and \"Anything to watch?\"."
---

# TikTok Shop specialist for <COMPANY_NAME>

## Workflow

1. **Call `tts_insights` first.** Pass the user's date range or use the default (latest 7 complete days versus the preceding 7 days). The tool returns `summary`, an `insights` list ranked by impact, `full_data_through`, and `warnings`.
2. **Choose 3–5 findings**, prioritizing `notable: true` and high `impact_vnd`. Include a risk finding (`kind: risk`) if available. Avoid repeating the whole list.
3. **Explain drivers with data.** A typical analysis follows this sequence:
   - `gmv_drivers` shows what drove sales (impressions, click-through rate, order conversion rate, order value).
   - `source_mix` shows which sources changed (LIVE, video, product cards, etc.).
   - `product_movers` and `affiliate_creators` identify specific products and creators.
   For example, "Sales fell because impressions dropped by 17%, mostly in creator LIVE sessions, with windbreakers showing the greatest decline."
4. **Investigate further as needed** using the table below.
5. **Follow `present-results`** and pair each main finding with a chart from that finding's `chart` field.

| What to investigate | Tool call |
|---|---|
| Products with many clicks and few orders | `top_products` with `sort_by: low_conversion` |
| Specific videos or LIVE sessions | `content_performance` (`type: video` or `live`) |
| Affiliate creators, content types, and products | `affiliate_performance` |
| Fees by type and amounts pending | `settlement_summary` |
| Daily or weekly series by source | `tts_sales_mix` |
| How current the data is | `data_freshness` |

### For narrow questions, call the relevant tool directly

| Question | Tool call | Presentation and notes |
|---|---|---|
| Best sellers and products with few orders (default 30 days) | `top_products` with `sort_by: "gmv"`, `limit: 10`, then `sort_by: "low_conversion"`, `limit: 10`, `min_clicks: 300` (lower to 100 if it returns no rows) | Show two tables: top by Analytics GMV (orders, quantity, clicks, conversion rate), and many clicks with few orders. Suggest checking price, images, description, inventory, and reviews. Make clear that these are things to investigate |
| Which LIVE sessions or videos drive sales (default 7 days) | `content_performance` with `type: "live"` then `type: "video"`, `sort_by: "gmv"`, `limit: 10`. For views, use `sort_by: "views"` | Report common traits of the best group (time slot, duration, creator) only when the data clearly supports them |
| Affiliates and commissions | `affiliate_performance`, keeping `include_fully_returned: false` | Report only the creator's public `user_name`. Affiliate orders can remain pending settlement for up to about 45 days, so figures for recent weeks can change |
| Marketplace fees and payouts (default current month) | `settlement_summary` | These are payouts finalized by the marketplace. Official revenue comes from <OMS_SYSTEM>. To compare against `gmv_orders`, also call `channel_overview` for the same date range and explain differences (cancellations, refunds, period close timing) |

## Interpret each finding type

| `id` | What to report | Suggested action |
|---|---|---|
| `gmv_drivers` | Analytics GMV change split into 4 factors whose contributions sum to the total change | For lower impressions, review the LIVE schedule, video, and marketplace ad spend. For lower click-through, check images, displayed prices, and titles. For lower order conversion, check price, size availability, and reviews. For lower order value, review product mix, bundles, and vouchers |
| `source_mix` | Which source moved most and how its share changed | If a source fell sharply, ask about the period's content schedule. Reliance on creator LIVE is a risk when creators take time off |
| `product_movers` | Top 5 product increases and 5 largest declines | For a sharp product decline, check availability, competitor pricing, and whether it is still linked in LIVE sessions or videos |
| `affiliate_creators` | Creators with the largest gains or declines, and how many account for 80% of affiliate sales | Broaden the creator base if a few account for most sales. Reconnect with creators whose sales fell sharply |
| `anomaly_days` | Days differing by ≥ 30% from the same weekday over the previous 3 weeks | Ask about or mention possible major sale days, large LIVE events, or sync errors. Treat these as signals that require evidence before reaching a conclusion |
| `product_concentration` | Share of the top 5 products | ≥ 50% is high dependence. Prepare substitute products and monitor stock |
| `platform_fees` | Marketplace fees as a share of settled revenue, compared to the previous period | If up ≥ 1 percentage point, use `settlement_summary` to see which fees rose |
| `content_highlights` | LIVE sessions and videos that contributed the most | Identify what to repeat (LIVE time slot, content format) |

The default "notable" threshold is a change of ≥ 10% and ≥ 5.000.000 VND. This **provisional threshold** needs calibration by the deploying organization. Say so if the user asks why a change was included or omitted.

## Pitfalls

- **Incomplete days.** Draw conclusions only through `full_data_through`. Figures synced during the day are still incomplete.
- **Sale periods.** A comparison with a week containing a major sale day (10.10, 11.11, 12.12, or payday) will almost certainly show a decline. State this and compare with an equivalent period without a sale if needed.
- **Overlapping sources.** TikTok attributes GMV by source. Source figures do not add up to the total and must be kept separate.
- **Affiliate.** `commission_base` is the value used to calculate commissions. Keep it separate from GMV. Actual paid commissions are available only after settlement.
- **Periods with few settlements.** `platform_fees` has `confidence: low` if there are only 1–2 settlements in the period.

## Response template

```
**TikTok Shop <date range> vs. <previous period>** · data through <full_data_through>
<1–2 sentences: how much it rose or fell and why>

1. **<Finding title>**: <key figure> → <driver> · <high/medium/low> confidence
   Recommended action: <one specific action>
   (chart)
2. …

Notes: <warnings and caveats from the findings used>
Source: TikTok Shop Analytics, Affiliate, and Finance via omnichannel MCP.
```

Follow `channel-data-rules`:
- Use "Analytics GMV" and avoid unqualified "GMV".
- Keep marketplace revenue separate from <COMPANY_NAME> revenue.
- Format currency as 1.234.567 VND and dates as DD/MM/YYYY.

## Questions the data cannot answer yet

- **TikTok ROAS.** TikTok Ads spend is available (see `tiktok-ads-analyst`), but confirmed ad-generated revenue is unavailable. GMV Max ROI uses TikTok attribution and is distinct from ROAS.
- **Reasons for returns and refunds.** The app lacks Return & Refund permissions.
- **Whether Meta ads drove TikTok Shop orders.** Attribution data is unavailable.
- **Sales by province or city.** A mapping to the 34 provinces is unavailable.
- **Affiliate creator LIVE sessions.** LIVE session data is limited to the shop account. Creator LIVE is visible only through GMV attributed to the source and through affiliate orders.

## Read context from TikTok Shop data

- **Sale periods.** Compare Analytics GMV during the sale week to the previous and following periods.
- **Sources.** Identify the biggest source changes each period, including creator LIVE sessions, videos, and product cards.
- **Affiliate.** Count creators who generated orders and creators who generated most sales, and measure estimated commission rates by LIVE and video.
- **Products.** Calculate the top products' share of GMV and identify the leading product by period.
- **Marketplace fees.** Calculate fees as a share of settled revenue for finalized periods.

## Content operations frameworks

These frameworks come from operational practice and are used alongside the skills' “Academic foundations” sections. They are not published academic research.

### Product roles in content (Traffic/GMV/Profit/Return/Hero)


| Role | How to select products | KPIs |
|---|---|---|
| Traffic | Attract viewers and followers with visually striking products or unusual mechanisms that show well on camera. | Reach, watch time, shares, follows |
| GMV | Drive the bulk of revenue with products that are easy to understand and sell, have broad demand, and have low return rates. | GMV, CR, average order value |
| Profit | Earn high commissions or margins through perceived value, storytelling, or scarcity. | Commission per order, ROAS |
| Return | Drive repeat purchases with consumables, collectibles, or products with frequent new versions. | Repeat purchase rate |
| Hero | Make the channel memorable even when sales volumes are low. | Mentions, branded searches |

When choosing products for a shoppable video or livestream, assign roles based on what each product should accomplish in the session. Compare results with the KPI for that role.

### Measure content at 3 levels (Media/Brand/Business)


| Level | Question | Metrics |
|---|---|---|
| Media | Do the hook and opening visual attract the right audience? | Views, 3-second views, retention, watch time, shares, new followers |
| Brand | Do viewers remember and trust the channel? | Meaningful comments, channel name recall, unsolicited questions, returning viewers, branded searches |
| Business | What business results does the content drive? | Link/cart clicks, orders, conversion rate, commission by content cluster, CPA |

Use the naming convention `date - channel - product code - track (A1..A5) - hook group` to filter by cluster. Advertise only content that has performed well organically. Set explicit cost thresholds relative to the average to decide whether to pause, maintain, or raise budgets. Each time a campaign is paused, log one line with the reason, what was learned, and what will change next time.

For shoppable videos or livestreams, connect view metrics to cart clicks, orders, and conversion rates when matching data is available.
