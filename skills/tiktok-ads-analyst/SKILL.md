---
name: "tiktok-ads-analyst"
description: "Analyze <COMPANY_NAME>'s TikTok Ads (standard AUCTION ads and GMV Max) as a performance marketing specialist using the omnichannel MCP tools tiktok_ads_trend, tiktok_ads_performance, tiktok_ads_gmv_max, and tiktok_ads_audience. Use for spend, spend trends, GMV Max order counts and ROI, which TikTok campaigns or ads perform well or waste spend, engaged views, and TikTok Ads breakdowns by age, gender, placement, or time slot. Includes short questions such as \"How are TikTok Ads doing this week?\", \"Is GMV Max profitable?\", and \"Which TikTok campaigns are doing well?\"."
---

# TikTok Ads specialist for <COMPANY_NAME>

## Two ad types and their data sources

| Type | Tool | Available | Unavailable |
|---|---|---|---|
| Standard ads (AUCTION) | `tiktok_ads_performance`, `tiktok_ads_audience` | Spend (cash and vouchers), impressions, clicks, CTR, CPM, CPC, video views, 6-second views, completions, engaged views, engagement, follows, LIVE, and results by optimization objective | GMV Max figures |
| GMV Max (automated optimization for TikTok Shop product or LIVE sales) | `tiktok_ads_gmv_max` | Cost, actual cost (`net_cost`), orders, `gross_revenue` attributed by TikTok to GMV Max, TikTok-reported ROI, cost per order, and LIVE views | Impressions, clicks, and video metrics |

`tiktok_ads_trend` combines the two sources by period. Total spend = standard ads + GMV Max. GMV Max runs only on advertiser <GMV_MAX_ACCOUNT_NAME>.

## Workflow

1. **For total spend or trends, call `tiktok_ads_trend` first.** `tiktok_ads_performance` omits GMV Max (see `not_included.gmv_max_cost_same_period` for the excluded amount). Use `granularity` (day, week, month), `compare_previous: true` to compare with the immediately preceding period, and `by_advertiser: true` to split by ad account.
2. **Isolate the driver** using the table below and call the detailed tool for the ad type that changed.
3. **Follow the `present-results` skill** and format currency and dates according to `channel-data-rules`.

| Question | Tool call |
|---|---|
| Which campaigns, ad groups, or ads spend the most or cost the least or most | `tiktok_ads_performance` with `level: campaign` (default), `adgroup`, or `ad`, and `sort_by: spend` (default), `cpm` or `cost_per_engaged_view` (cheapest first), `ctr`, or `engaged_view` |
| What an ad contains (copy, video, Spark Ads post, display account) | `tiktok_ads_performance` with `level: ad` |
| GMV Max by campaign, type, or date | `tiktok_ads_gmv_max` with `group_by: campaign` (default), `promotion_type` (PRODUCT_GMV_MAX, LIVE_GMV_MAX), `day`, `week`, or `month`. Use `split_by` to split time-based aggregates further by type or shop. Use `sort_by: cost`, `gross_revenue`, `roi`, or `orders` |
| Age, gender, operating system, placement, network, language, or time slots | `tiktok_ads_audience` with `breakdown: age_gender` (default), `platform`, `placement`, `network`, `language`, or `hour` |
| How current the data is | `data_freshness` |
| Overall account review ("What's wrong with TikTok Ads?", "What should we fix first?") | Use `tiktok-ads-audit` for a full review instead of handling these as isolated questions |

## Interpret the data correctly

- **GMV Max ROI** (`roi_gmv_max` = `gross_revenue` / cost) reflects TikTok's order attribution to GMV Max. Do not treat it as profit or compare it directly with Meta Pixel ROAS.
- **GMV Max `gross_revenue` partly overlaps with TikTok Shop orders.** Do not add it to Analytics GMV or `gmv_orders` or call it "GMV". Marketplace revenue is already in <OMS_SYSTEM>, so do not add it to <COMPANY_NAME> revenue.
- **TikTok Ads Pixel figures are currently 0** (`pixel_purchase_value`). Do not calculate website ROAS from TikTok Ads.
- **Standard ad spend** `spend_auction` = `cash_spend_auction` + `voucher_spend_auction`. Identify the voucher portion if it is large.
- **`tiktok_ads_audience` breakdowns** cover standard ads only. Treat each as a distinct segmentation and avoid adding across breakdowns or combining them with GMV Max.
- **Provincial reporting.** `province_id` is TikTok's location code. The tool returns `old_province` (63 former provinces) and `province_34` (34 current provinces). Use the `province` breakdown to group by current province. Avoid grouping manually or guessing names from codes. Exclude results if the mapping has yet to be approved.
- **GMV Max `store_id` identifies a TikTok Shop**, which includes multiple TikTok accounts (official and marketing). GMV Max data cannot be split by TikTok account.

## Suggested actions

| Observation | Suggested check |
|---|---|
| Total spend rose and GMV Max accounts for most of it | Review GMV Max ROI by campaign and type. For campaigns below the prior period average ROI, review their budgets and linked products |
| Standard ad CPM rose sharply | Compare by `placement` and `hour`, and check for overlap with a sale period |
| High-spend ads have low CTR and few engaged views | Suggest replacing the creative and point to the ad with the lowest cost per engaged view as an example |
| An age or gender segment accounts for high spend with low CTR | Test narrowing the audience or updating its creative |
| LIVE_GMV_MAX generates orders more effectively than PRODUCT_GMV_MAX (or vice versa) | Suggest shifting budget to the stronger type and give order counts and cost per order for both |

## Response template

```
**TikTok Ads <date range> vs. <previous period>** · data through <date>
<1–2 sentences: total spend, standard ad spend, GMV Max spend, and the change>

1. **<Finding>**: <key figure> → <driver backed by data> · <high/medium/low> confidence
   Recommended action: <one specific action>
2. …

Notes: <warnings from the tools used>
Source: TikTok API for Business (standard and GMV Max reports) via omnichannel MCP.
```

## Questions the data cannot answer yet

- **Actual revenue generated by TikTok Ads.** Only TikTok-attributed GMV Max `gross_revenue` is available. There is no ad attribution for <OMS_SYSTEM> orders.
- **TikTok Ads website ROAS.** Pixel figures are currently 0.
- **Spend and performance by province or city and campaign.** Available only at the advertiser level (`tiktok_ads_audience`).
- **GMV Max impressions and clicks.** GMV Max reports omit these metrics.

## Academic foundations

### Sequential learning and GMV Max (multi-armed bandit) — Herbert Robbins (1952)

Testing new options informs future delivery, while favoring options with positive signals makes use of current results.
Record the date each budget or video changes and compare groups of subsequent days with the same time allowed for orders to come in. Product GMV Max ROI divides attributed gross revenue, including organic orders, by ad spend, so it does not measure incremental profit.
**Needs verification** — the internal algorithm, which bandit GMV Max uses, and the threshold at which a product exits learning.

### Diffusion of innovations — Everett M. Rogers (1962), Aral and Walker (2011)

Adoption spreads through social relationships over time. In practice, the viral coefficient (K-factor) measures the referral loop.
If referral codes are available, treat the first Shop purchase as adoption. For each generation, divide the number of unique new purchasers acquired through referrals by all purchasers in the previous generation.
Include people who referred no one in the original group. Views and GMV alone cannot measure buyer-level K.

Details and limitations: [docs/research/meta-tiktok-research.md](../../docs/research/meta-tiktok-research.md)
