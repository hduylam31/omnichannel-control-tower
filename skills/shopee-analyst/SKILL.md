---
name: "shopee-analyst"
description: "Analyze <COMPANY_NAME>'s Shopee shops (<SHOP_NAME_1>, <SHOP_NAME_2>) through omnichannel MCP: orders (shopee_orders_overview, shopee_top_products, shopee_cancellations_returns), reviews (shopee_reviews), payouts and marketplace fees (shopee_settlement_summary), returns and refunds (shopee_returns), products and stock (shopee_inventory), shop health (shopee_shop_health), promotions (shopee_promotions), Shopee affiliate (shopee_affiliate), Shopee Ads (shopee_ads_performance), and review and order exports (data_export). Use for questions about Shopee sales, which shops grew or declined, best-selling items, reasons for high cancellations or returns, fees, payouts, low stock, shop penalties, voucher or flash sale performance, affiliates or Live/Video content that generates orders, affiliate commissions, Shopee Ads spend and ROAS, wasteful campaigns, or customer complaints. Includes short questions such as \"How is Shopee doing this week?\" and \"How much did <SHOP_NAME_2> sell?\"."
---

# Shopee analytics for <COMPANY_NAME>

## Two shops

| `shop` | Name | shop_id |
|---|---|---|
| `<SHOP_CODE_1>` | <SHOP_NAME_1> (main shop) | <SHOP_ID_1> |
| `<SHOP_CODE_2>` | <SHOP_NAME_2> | <SHOP_ID_2> |

Omitting `shop` or using `all` aggregates both shops. Results still include `by_shop` for comparisons. When the user says "Shopee" generally, report both shops and break out their figures.

## Check coverage before reporting figures

The MCP backend is backfilling Shopee data in batches, so some date ranges have incomplete order data. Each order tool returns `coverage`:

- `complete_ranges`: ranges with all orders fetched (by order creation date). Draw conclusions only for these dates.
- `incomplete_ranges`: dates with missing orders. Their figures understate actual results, so avoid calling them a decline.
- If `compare_previous` returns `comparable: false`, avoid drawing a conclusion from the percentage change. State which period is incomplete and suggest comparing two periods within `complete_ranges`.

If the user asks about an incomplete range, say "Shopee order data is incomplete for <date range>. The MCP backend is backfilling it." Then give the latest complete range.

For prior-year, quarterly, or year-to-date comparisons, always check `coverage` from the call to identify the complete data.

## Reviews are available from `data_from`

- Check the sync schedule and `data_from` in `shopee_reviews`. If the requested period starts earlier, give the date data begins and avoid comparing against incomplete periods.
- The latest day's reviews may be incomplete because the job runs once a day. Check `last_pulled_at_vn`.
- `replied_pct` close to 100% likely reflects automated templated replies. Check `distinct_reply_texts`. If it is very small relative to the number of reviews with a reply, avoid praising the shop for "responding to all reviews". For negative reviews, read `reply_text` to see whether the shop addressed the actual complaint.
- `shopee_reviews` omits reviewer usernames and truncates text (500 characters for reviews and 300 for replies), with a maximum of 200 rows. Use `data_export` for all reviews in full (see "File export" below). Reviewer usernames can be exported only by accounts with personal data permissions. Avoid promising access to others. To track one review, use `order_sn` and the review text.

## Payouts, returns, stock, shop health, and promotions are available from `data_from`

- Check each category's sync schedule and coverage. The tool returns `available: false` when the backend has no data for that category. Report the data as unavailable and avoid treating it as 0.
- If the requested period starts before data is available, the tool warns and returns `data_from`. Avoid comparing with periods before that date.
- Stock, product status, shop health, and promotion status are snapshots from the most recent pull. They do not provide complete histories.
- Return requests omit buyer names, addresses, and evidence photos. Avoid offering to view them.

## Affiliate (AMS) figures come from Shopee

- `shopee_affiliate` reads Shopee Affiliate Marketing Solution data (separate AMS app, daily AMS sync job). `sales` is estimated affiliate sales from confirmed orders and `est_commission` is estimated commission. Avoid calling these revenue or adding them to <COMPANY_NAME> revenue or `shopee_orders` (affiliate orders are already included there).
- Data is available through yesterday (Shopee updates daily) and may change for several days. The API returns only the 3 most recent calendar months. If the requested period begins before `data_from`, the tool warns. Say that data is unavailable and avoid comparison with that period. `available: false` means unavailable, so do not infer 0.
- `channel` AllChannel = LiveStreaming + ShopeeVideo + SocialMedia. Do not add AllChannel to its subchannels. Live/Video content has no content-level commissions.
- Affiliate data includes only public Shopee display names and usernames. Conversion reports omit buyer information apart from new versus returning status.

## Shopee Ads figures come from Shopee and start at `data_from`

- `shopee_ads_performance` reads Shopee ad data (search, discovery, and pay-per-click) via a separate Ads app. The shop-level job runs hourly, and hourly campaign detail and recommendations sync daily. If the requested period begins before `data_from`, report it as unavailable and avoid comparisons to that period. `available: false` means unavailable, so do not infer 0.
- Ad GMV is what Shopee Ads attributes. `direct_gmv` is for the advertised product, while `broad_gmv` includes other products in the shop within 7 days after a click. Call it "Ad GMV (attributed by Shopee Ads)" and keep it separate from <COMPANY_NAME> revenue and `shopee_orders`. ROAS = ad GMV / cost. Report `broad_roas` by default and label it as broad.
- **Get total cost at shop level** (`totals`, `series` in the overview view). Campaign totals are usually lower than the shop total. Check whether campaign detail covers GMV Max. The tool returns `campaign_coverage` and a warning with the share for the requested period. Avoid summing campaigns as a total and report the gap when discussing campaign mix.
- Shopee GMV Max is unavailable because Shopee blocks the API request. Campaign status, budget, and bidding are from the latest configuration snapshot (`config_snapshot_date`). They do not represent historical status for the period.
- The most recent days can still change because broad orders are attributed within 7 days after a click. Today's data is partial.

## Questions and tools

| Question | Tool call | Reporting notes |
|---|---|---|
| How is Shopee doing this week or month, and which shops grew or declined? | `shopee_orders_overview` with `compare_previous: true` and `granularity: "day"` for a week or `"week"` for a month | Main figures: `order_count_not_cancelled`, `buyer_paid_amount`, `units_sold`, `cancel_pct`. Split using `by_shop`. Check `comparable` before giving percentages |
| Which products sell best? | `shopee_top_products` with `sort_by: "units"` or `"amount"`, `limit: 10`. Use `level: "model"` for color or size | Exclude gift-only rows (`gift_units` equals `units_sold`, item value 0). `item_sku` and `model_sku` are <COMPANY_NAME> codes for reconciliation |
| Which products are often canceled or returned? | `shopee_top_products` with `sort_by: "cancel_pct"` or `"returns"`, `min_units` 20–50 | Product cancellation rates are often driven by buyers changing variants. Include `cancel_reasons` from `shopee_cancellations_returns` |
| Why were there many cancellations, who canceled, and which deliveries failed? | `shopee_cancellations_returns` | Translate `cancel_reason` into Vietnamese and retain the original in parentheses. Separate buyer cancellations, system cancellations (`Unpaid Order` means nonpayment), and failed deliveries |
| Order return rate | `shopee_cancellations_returns` (`return_units_pct`, `to_return_count`) | For return reasons or refund amounts, call `shopee_returns` |
| Why did customers return items, which items are returned most, how much was refunded, and which requests are about to expire? | `shopee_returns`. Use `level: "model"` for color or size | Translate `reason` into Vietnamese and retain the original code in parentheses. `open_requests` is sorted by the shop's response deadline. Report the most urgent first. Exclude gifts (`gift_units_returned` equals `units_returned`) from the most-returned items. Use `returns_per_100_orders` only for comparisons across periods or shops |
| What percentage is the marketplace fee, how much was paid out, and how much is pending? | `shopee_settlement_summary` | Group by payout date rather than order date. Main figures: `shop_received_amount`, `platform_fee_total`, `fee_pct_of_item_amount`. When `pending_complete = 0`, the pending order count is understated |
| Which products are low on stock, which best-selling sizes are out, and which products have reduced visibility? | `shopee_inventory` (`at_risk`, `deboosted`) | Stock is the Shopee sellable inventory snapshot, separate from <COMPANY_NAME> inventory. Give `available_stock`, `units_per_day`, and `days_of_cover` for each variant |
| Is the shop penalized, which targets are missed, and which orders shipped late? | `shopee_shop_health` | Lead with `meets_target: false` metrics and their values and targets, then penalty points, active penalties, and late orders. Preserve violation and penalty codes |
| Which vouchers or flash sales are active, which promotions generate many orders, and has a voucher run out? | `shopee_promotions` (filter by `kind`, `status`) | `usage_pct` is uses divided by maximum uses. Avoid adding orders across promotions. Product discounts (`discount`) cannot yet be linked to orders (`orders` is 0), so say they are unmeasurable. Gifts (`gift_units`) are already in `units_sold`. `voucher_orders_released` includes settled orders only and is lower than `current_usage` |
| How is Shopee affiliate doing? Which affiliates, products, Live/Video content, or campaigns generate orders, what are commissions, and which affiliate orders are valid or canceled? | `shopee_affiliate` with `view` overview (default), affiliates, products, content (filter `channel`), campaigns, or orders | Call `sales` "estimated affiliate sales (Shopee AMS)". ROI = sales / estimated commission. The `orders` view uses order placement time and includes all statuses |
| How much did Shopee Ads spend, how was ROAS, and how does it compare with last week? | `shopee_ads_performance` (overview view, `granularity` day/week) | Cost, `broad_gmv`, `broad_roas`, CPC, and CTR by shop from `totals`. Percentage change comes from `vs_previous` (null when prior figures are unavailable). For budget questions, give `account.total_balance`. Compare with Meta or TikTok Ads spend using `channel_overview` (`shopee_ads` row) |
| Which Shopee campaigns waste spend and which work well? | `shopee_ads_performance` campaigns view, `sort_by` expense (default) or broad_roas (with `min_expense`), filter `ad_type` manual/auto | High-spend campaigns with `broad_roas` below the shop average are candidates for lower bids or pausing. Give current `campaign_status` and mention costs outside campaign coverage (`campaign_coverage`) |
| Which hours perform best for Shopee ads and when should we run them? | `shopee_ads_performance` hourly view (add `campaign_id` for one campaign) | Vietnam time, aggregated across days in the period. Compare `broad_roas` and `cost_per_broad_order` by hour. Avoid strong conclusions for low-spend hours, where figures fluctuate |
| Which products and keywords should we advertise, and at what bid? | `shopee_ads_performance` recommendations view | Latest Shopee recommendations snapshot, independent of reporting period. Empty `ongoing_ad_types` means no ads are running for that product. Give `sku_tags` (recommendation reason), suggested target ROI, and keywords with search volumes and suggested bids. Attribute recommendations to Shopee rather than the MCP backend |
| What are customers complaining about, which products get complaints, and which reviews lack replies? | `shopee_reviews` (default 30 days, `stars: "negative"`). For reviews that need replies, use `unreplied_only: true` | Data starts at `data_from`. Group complaints by theme (size, fabric, color, delivery, packaging) and quote a few short examples. For frequently criticized products, check `negative_per_1000_units_sold`. `reviews_available: false` means the MCP backend has yet to fetch reviews. Report unavailability without inferring quality |
| Export all reviews, orders, or returns (Excel, CSV, JSON) | `data_export` with `dataset: "shopee_reviews"` (or `shopee_orders`, `shopee_order_lines`, `shopee_returns`, etc.), filtering by `shop`, `from`/`to`, `stars`, `replied`, and `item_id` | See "File export". Use analytics tools for totals |
| How current is the data? | `data_freshness` (tables `shopee_orders`, `shopee_reviews`, `shopee_order_income`, `shopee_returns`, `shopee_product_stats_daily`, `shopee_shop_health_daily`, `shopee_promotions`, `shopee_ams_shop_daily`, `shopee_ads_campaign_daily`; jobs `shopee`, `shopee_reviews`, and newer Shopee jobs) | Mention in one sentence if the `shopee` job repeatedly errors or is `skipped` |

For "How are the channels doing this week?", still use `channel_overview`. Its `shopee` row sums `total_amount` for non-canceled orders across all shops. Call `shopee_orders_overview` for more Shopee detail.

## Metric labels

| Field | Meaning | Label |
|---|---|---|
| `buyer_paid_amount` | Sum of `total_amount` for non-canceled orders: what buyers paid after vouchers and including shipping | "Amount paid by buyers" |
| `item_amount_after_shop_discount` | Selling price after shop discounts × quantity, before vouchers and shipping | "Item value after shop discounts" |
| `item_amount_list_price` | List price × quantity | "Item value at list price" |
| `order_count_not_cancelled` | Orders in any status except CANCELLED (including unpaid and pending cancellation) | "Non-canceled orders" |
| `cancel_pct` | CANCELLED orders / all orders created in the period | "Cancellation rate" |
| `avg_buyer_paid_per_order` | `buyer_paid_amount` / non-canceled orders | "Average order value" |
| `shop_received_amount` | Sum of `escrow_amount`: actual shop payout after marketplace fees, shop vouchers, shipping fees, and refunds | "Net payout to the shop" |
| `platform_fee_total` | Fixed fees + service fees + payment fees + affiliate commissions + other Shopee fees | "Marketplace fees" |
| `fee_pct_of_item_amount` | `platform_fee_total` / item value after product discounts | "Marketplace fees as a share of item value" |
| `buyer_refund_amount` | Buyer refunds from requests that were not canceled | "Customer refunds" |
| `days_of_cover` | Sellable stock / recent units sold per day | "Days of stock cover" |

Avoid calling any of these figures "GMV" or "revenue". If the user asks for "Shopee GMV", explain that no official definition is available. Give labeled `buyer_paid_amount` and `item_amount_after_shop_discount` figures and explain the difference (vouchers and shipping fees).

## File export (`data_export`)

For requests such as "review file", "export all reviews to Excel", "unanswered 1–3-star reviews for Customer Service", or "all canceled orders this month", use `data_export` instead of calling `shopee_reviews` repeatedly.

- `dataset: "shopee_reviews"` includes `shop_name`, `item_name`, `model_name`, `model_sku` (purchased variant), and `media_urls` (customer photos and videos). Review and reply text is preserved verbatim, with phone numbers and email addresses masked.
- Filter by `shop` (`<SHOP_CODE_1>`, `<SHOP_CODE_2>`), `from`/`to` by review date, `stars` (`negative` means 1–3 stars), `replied: false` for unanswered reviews, and `item_id`. For orders, `from`/`to` uses order creation dates. Filter status with `filters: { "status": "CANCELLED" }`.
- Excel can open the CSV directly (UTF-8 with BOM). Give the link, row count, date range, link expiration time (30 minutes), and warnings. Remind users to keep the link out of group chats.
- Order exports contain raw rows, including canceled orders and days with incomplete coverage. When users calculate totals, remind them to exclude `status = CANCELLED` and use only dates in `coverage.complete_ranges` from `shopee_orders_overview`.

## Pitfalls

- **Sale days.** 11.11, 12.12, other double-date sales, and paydays cause order spikes and often raise cancellation rates. Disclose when comparing to a sale period.
- **Statuses can change.** Orders from the past few days are mostly in transit (SHIPPED, PROCESSED). Return and completion figures for these days are still open.
- **High cancellations need context.** Most canceled orders come from buyers changing variants, addresses, or vouchers and placing a new order. Give the mix of reasons before concluding.
- **The two shops can share buyers.** When requesting `all`, `buyer_count` counts each buyer once.

## Questions the data cannot answer yet

- **Shopee GMV Max.** Shopee blocks GMV Max API calls, so the MCP backend has no figures. Shop-level costs outside campaign coverage may be GMV Max, but this is unconfirmed.
- **Shopee Ads before `data_from`.** Not fetched.
- **Product conversion rates and clicks.** Unavailable. Shopee views and units sold are daily snapshots (`shopee_inventory`, `stats`). It is unclear whether these figures are cumulative or period-based.
- **Payouts, returns, stock, shop health, and promotions before `data_from`.** Not fetched.
- **Names, addresses, and evidence photos from buyers requesting returns.** The MCP backend does not store them.
- **Provincial or city figures.** A mapping to the 34 provinces is unavailable.
- **Reviews before `data_from`.** The MCP backend does not backfill earlier reviews.
- **Reviewer usernames.** Available through `data_export` (`include_pii: true`) only to accounts granted personal data permissions. Other accounts are denied.
- **Shopee revenue in <COMPANY_NAME> revenue.** Marketplace revenue is already in <OMS_SYSTEM>, so do not add it again.

## Response template

```
**Shopee <date range>** · complete order ranges: <complete_ranges> · latest orders: <data_through>
<1–2 sentences of conclusions>

| Shop | Non-canceled orders | Amount paid by buyers | Units sold | Cancellation rate |
| … |

Noteworthy: <1–3 points with figures>
Notes: <coverage, warnings>
Source: Shopee Open Platform via omnichannel MCP.
```

Format currency as 1.234.567 VND and dates as DD/MM/YYYY (see `channel-data-rules`). Follow `present-results` for charts when showing daily series or comparing multiple shops.

## Read the reporting period in context

- Compare sale periods by shop. Separate cancellation rates and payment mix when explaining order changes.
- Reconcile affiliate sales and confirmed order counts with Shopee AMS for the same period and shop.
- Compare settled order counts and fees as a share of item value after discounts across shops.
- Review negative review rate, reply diversity, and response times. Repeated templates and short response times may signal automation.

## Academic foundations

### Two-sided markets — Jean-Charles Rochet & Jean Tirole (2003, 2006)

A marketplace can subsidize one side to attract the other, so GMV can rise while the shop receives less.
For each shop, calculate the Effective Take Rate as marketplace, payment, and service fees plus shop-funded vouchers and Shopee Ads, divided by fulfilled GMV. Separate the marketplace-funded portion to show dependence on subsidies.
**Needs verification** — check fee schedules, deductions by shop type, and reconciliation cycles in Shopee Seller Center.

### Customer segmentation (recency, frequency, monetary value — RFM) — Arthur M. Hughes (1994), Fader, Hardie & Lee (2005)

Time since last purchase, purchase frequency, and transaction value describe different aspects of purchase history.
Filter canceled and returned orders before counting purchases and totaling value by customer. Use the same observation date for both shops and segment only customers with stable identifiers.
**Needs verification** — pre-1994 direct mail sources and Shopee Open Platform's current identity masking policy.

### Price elasticity of demand — Alfred Marshall (1890)

Elasticity measures the percentage change in demand for a 1% price change, holding other factors constant.
For the same SKU in a Flash Sale, compare the effective price paid and units fulfilled, then check whether additional units offset the per-order profit lost to shop-funded vouchers.
Double-date sales can pull orders forward or back from adjacent weeks. Review the full period surrounding the sale.

### Marketing funnel (AIDA) — Elias St. Elmo Lewis (1898), C.P. Russell (1921), Edward K. Strong Jr. (1925)

Attention, interest, desire, and action help frame questions about each purchase step. Observed events are only indirect proxies for these states.
When data is sufficient, trace impressions, click-through rate, shop visitors, add-to-cart events, placed orders, and reconciled orders. Flag missing steps before concluding where customers dropped out.
Publication information for Russell's original 1921 issue of *Printers’ Ink* **needs verification**.

### Network effects and word of mouth — Katz & Shapiro (1985), Bass (1969), Chevalier & Mayzlin (2006)

Network value can grow as participation rises. Imitation and buyer reviews are two mechanisms that can affect demand.
Break out livestream return and cancellation rates and reconcile confirmed AMS orders against shop orders. Last affiliate clicks can get credit for customers who already knew the product.
The original academic source for the digital marketing viral coefficient formula K = average invitations × conversion rate **needs verification**.

### Service quality (SERVQUAL / RATER) — Parasuraman, Zeithaml & Berry (1985, 1988)

The gap between perceptions and expectations is examined across five dimensions: tangibles, reliability, responsiveness, assurance, and empathy.
Cross-check wrong-item reviews with return reasons and failed order rates, and review complaints awaiting support alongside chat response speed. Separate carrier and shop errors when evidence allows.
Reviews reflect the post-purchase experience only. **Needs verification** — check Shop Health Score criteria, weights, and penalty thresholds in Seller Center.

Details and limitations: [docs/research/shopee-omnichannel-research.md](../../docs/research/shopee-omnichannel-research.md)

## Content operations frameworks

These frameworks come from operational practice and are used alongside “Academic foundations” above. They are not published academic research.

### Product roles in content (Traffic/GMV/Profit/Return/Hero)


| Role | How to select products | KPIs |
|---|---|---|
| Traffic | Attract viewers and followers with visually striking products or unusual mechanisms that show well on camera. | Reach, watch time, shares, follows |
| GMV | Drive the bulk of revenue with products that are easy to understand and sell, have broad demand, and have low return rates. | GMV, CR, average order value |
| Profit | Earn high commissions or margins through perceived value, storytelling, or scarcity. | Commission per order, ROAS |
| Return | Drive repeat purchases with consumables, collectibles, or products with frequent new versions. | Repeat purchase rate |
| Hero | Make the channel memorable even when sales volumes are low. | Mentions, branded searches |

When reviewing a livestream or affiliate content, assign each product a role based on the content objective. For Profit products, check commission per order. For Return products, track repeat purchase rate.

### Measure content at 3 levels (Media/Brand/Business)


| Level | Question | Metrics |
|---|---|---|
| Media | Do the hook and opening visual attract the right audience? | Views, 3-second views, retention, watch time, shares, new followers |
| Brand | Do viewers remember and trust the channel? | Meaningful comments, channel name recall, unsolicited questions, returning viewers, branded searches |
| Business | What business results does the content drive? | Link/cart clicks, orders, conversion rate, commission by content cluster, CPA |

Use the naming convention `date - channel - product code - track (A1..A5) - hook group` to filter by cluster. Advertise only content that has performed well organically. Set explicit cost thresholds relative to the average to decide whether to pause, maintain, or raise budgets. Each time a campaign is paused, log one line with the reason, what was learned, and what will change next time.

For livestreams and affiliate content, connect views to clicks, orders, and commissions from the same content cluster when matching data is available.
