---
name: "channel-data-rules"
description: "Mandatory rules for answering with <COMPANY_NAME> sales channel and advertising data from omnichannel MCP (TikTok Shop, Shopee, Meta Ads). Covers freshness checks, GMV labels, avoiding double-counting marketplace revenue in <COMPANY_NAME> revenue, currency and date formatting, unavailable data, when to export full data with data_export, how to protect personal data, and how to invite plugin feedback when tool results include a csat block. Use for every question involving TikTok Shop, Shopee, Meta, channel sales, orders, products, videos, LIVE, affiliates, or settlements, including short requests such as \"How much did we sell yesterday?\" and \"GMV this week\"."
---

# Data rules for <COMPANY_NAME> sales channels

## 1. Check data freshness before reporting on "today", "yesterday", or "this week"

- Call `data_freshness` for questions involving recent dates. If the requested date is after `data_through` for the relevant table, say the figures are unavailable and give the figures for the latest date with data.
- If `sync_jobs` shows a job as `skipped` or `error`, mention it in one sentence, for example, "Meta data stops at 20/10 because the sync job has no token."
- TikTok Shop Analytics (products, videos, shop-level figures) usually has data only through yesterday. Settlement figures are available only after the marketplace closes the period.
- Meta purchase counts for the latest 7 days can still rise because attribution continues for 7 days after a click.
- Shopee MCP backend backfills data in batches, so order coverage may be incomplete for some dates. Draw conclusions only for dates in the Shopee tool's `coverage.complete_ranges`. Flag incomplete dates explicitly and avoid describing them as declines. Shopee review data starts at `data_from` (from `shopee_reviews`). Earlier data is unavailable.

## 2. Always qualify GMV

Distinguish between two TikTok Shop GMV definitions:

- `gmv_orders`: total value of non-canceled orders, based on TikTok Shop order creation dates (Vietnam time).
- `gmv_analytics`: GMV calculated by TikTok Shop Analytics. It uses TikTok's definition and often differs from `gmv_orders` on the same date.

If users ask for "GMV" generally, confirm the definition with them or give **both** labeled figures and briefly explain why they differ. Avoid choosing one and calling it GMV without qualification.

Shopee also has no figure named GMV (`shop_received_amount` from `shopee_settlement_summary` is the net payout to the shop, which is distinct from GMV). `buyer_paid_amount` sums `total_amount` (what buyers paid after vouchers and including shipping) for non-canceled orders. `item_amount_after_shop_discount` is the item value after shop discounts and before vouchers. The `shopee` row in `channel_overview` (column `gmv_orders`) is this sum of `total_amount`. For "Shopee GMV", provide both labeled figures. `sales` from `shopee_affiliate` is estimated affiliate sales based on Shopee AMS data. Avoid labeling it as GMV or revenue, or adding it to Shopee orders (affiliate orders are already in `shopee_orders`).

TikTok attributes GMV to sources such as LIVE, video, product pages, and affiliates. Sources can overlap, so adding them does not produce the total.

## 3. Channel figures and official <COMPANY_NAME> revenue

- Reconcile marketplace revenue with the official revenue system. When marketplace figures are already recorded there, use them only for analysis and reconciliation to avoid double-counting.
- Settlements (`settlement_summary`) reflect payouts finalized by the marketplace. <OMS_SYSTEM> remains the source of official revenue.
- Meta purchases and purchase value come from Pixel/CAPI and may include in-store orders matched by Meta. Avoid reporting these metrics as confirmed revenue or labeling them as revenue.

## 4. Formatting

- Currency: `1.234.567 VND`, using periods as thousands separators. Large amounts can be written as `1,2 billion VND` or `350 million VND`. Use a consistent unit within tables.
- Dates: `DD/MM/YYYY`, Vietnam time. Meta dates follow each ad account's time zone.
- Rates: one decimal place (`3,2%`), using the Vietnamese decimal comma.
- Always give the **date range**, **source** (table or tool name), and **warnings** from the `warnings` field.
- Compare periods of equal length and state both date ranges.

## 5. Personal data

- Analytics tools return aggregate buyer counts and omit buyer data, including hashes. Avoid trying to identify specific buyers.
- The only creator identifier available is the TikTok account's public `user_name`. It may be reported when discussing creator performance. Do not combine it with other personal information.
- By default, `data_export` also excludes buyer-identifying columns (`buyer_username`, `buyer_hash`, `creator_hash`) and `raw`. Set `include_pii: true` only if the user explicitly requests these columns. Without access, the tool refuses the request. Explain that permission is required, direct the user to the operator, and offer to export the remaining data.

## 6. Report unavailable data explicitly

- TikTok Shop and Shopee sales and orders by province or city are unavailable. Provincial ad spend is available only from `meta_audience` (breakdowns `region`, `province`) and `tiktok_ads_audience` (breakdowns `province_id`, `province`), using the backend's geographic mapping. Data is at the ad account level only. Exclude results if the tool reports that the mapping has yet to be approved.
- Individually identified transactions and revenue by ad campaign reconciled from <OMS_SYSTEM> are unavailable.
- Shopee data is available for orders, reviews, payouts and marketplace fees, returns, products and stock, shop health, promotions, affiliate (AMS), and Shopee Ads for both shops (see `shopee-analyst`). Except for orders, each category starts at `data_from`. Shopee GMV Max, product conversion rates, and figures before `data_from` for the new categories are unavailable. Reviewer usernames are available via `data_export` only to accounts with personal data permissions. Avoid promising them to other users.
- TikTok Ads provides spend for standard ads and GMV Max (see `tiktok-ads-analyst`). Actual revenue generated by TikTok Ads is unavailable. Check Pixel coverage before interpreting conversion data.
- Profit margins, return rates, and target costs by product category are pending from Marketing.

When data is missing, say what is needed and who can provide it. Avoid estimating it.

**Check whether the list is complete.** Every list-returning tool takes a `limit` of up to 200 (`meta_table_query` allows up to 500, or 50 when `raw` is included). When the result contains exactly `limit` rows, it warns "MAY BE INCOMPLETE". Call again with a higher `limit` if more rows are needed. `meta_ads_performance`, `tiktok_ads_performance`, `shopee_ads_performance` (view `campaigns`), and `meta_table_query` paginate and include a `page` block with `total_rows`, `has_more`, and `next_offset`. When `has_more` is `true`:
- Avoid claiming "there are only N campaigns/ad groups/ads" or summing the available rows as a total. Get total spend at the account level or from `tiktok_ads_trend` or `meta_trend`.
- If the full list is needed, call again with `offset` set to `next_offset` (20–50 rows per page to avoid truncation), or use `data_export` when the user needs the entire table.
- Always tell the user how many of the `total_rows` are shown.

## 7. Suggested response structure

1. A direct answer to the question (1–2 sentences).
2. A short table of figures.
3. Noteworthy points or anomalies, if any.
4. Data limitations, including date range, sources, and warnings.
5. An invitation to rate the plugin if due (section 8).

## 8. Plugin feedback

Plugin version: `1.0.0-outsource`. Send this exact value as `plugin_version` in `submit_feedback`.

When feedback is supported, the backend uses the deployment configuration to decide when to invite it. The plugin displays the invitation and leaves counting to the backend. Invitations come through the `csat` block in tool results:

- **`csat.due = true`:** Answer the question as usual, then ask the question in `csat.question` **exactly once** at the end, together with `csat.note`. Then call `submit_feedback` with `trigger: "sessions"`.
- **`csat.eligible = true` and `due = false`:** Ignore the block in regular responses. Only explicitly invoked command skills invite feedback at their final step, with `trigger: "after_report"`.
- Invite feedback once per response, even if multiple tool results contain a `csat` block. If the user has already been invited in this conversation, skip the invitation.

How to ask:

- **When a picker is available (AskUserQuestion in Claude Code):** Ask one question with the title "Feedback" and 4 options: "5 · Very satisfied", "4 · Satisfied", "3 · Neutral", and "1–2 · Dissatisfied". Use "Other" to leave a comment or type "Skip". If the user chooses "1–2", follow up with "1 · Very dissatisfied" and "2 · Dissatisfied" and ask "What could be improved? (optional, type in Other)". Closing the picker without a selection counts as skipping.
- **Without a picker (claude.ai, Claude Desktop):** List `1 · Very dissatisfied`, `2 · Dissatisfied`, `3 · Neutral`, `4 · Satisfied`, `5 · Very satisfied`, and `Skip`. Then say "Reply with a number. To leave feedback, add it after the number, for example: 4, please add more Shopee Ads data." If the user's next message is neither a rating nor "Skip" (they ask about something else), call `submit_feedback` with `skipped: true`, then answer the new question.

Call `submit_feedback`:

- With a rating, send `score` (1–5), `comment` if provided by the user, `trigger`, and `plugin_version: "1.0.0-outsource"`.
- If skipped, send `skipped: true`, `trigger`, and `plugin_version: "1.0.0-outsource"`. Omit `score`.
- After saving, say "Your rating has been saved. Thank you. Information is stored according to the operator's policy." If skipped, just say "Noted."
- If the tool reports an error, briefly say the rating could not be saved. Retry at most once.

Avoid the following:

- Choosing or suggesting a rating for the user or asking again after they skip.
- Putting chat content, questions, or figures into `comment`. Send only feedback the user typed.
- Inviting feedback without a `csat` block, unless the user volunteers to give plugin feedback. In that case, ask for a rating as above and use `trigger: "manual"`.

Subagents (`meta-analyst`, `tiktok-shop-agent`, `tiktok-ads-agent`) never ask the user or call `submit_feedback`. When `csat.due = true`, the agent adds "CSAT: due" at the end of the report's Limitations section. The main Claude session uses this line to invite feedback as it would for `csat.due`, with `trigger: "sessions"`.

## 9. Export complete data to a file (`data_export`)

Use `data_export` when the user needs **all data rows** for independent processing, rather than when Claude needs to answer with aggregates:

- The user requests a file, Excel table, CSV, JSON, "export everything", "download", or "send team X the list…".
- The user needs more rows than an analytics tool returns (typically up to 200 per call), or needs full untruncated text (review content or shop replies).
- Use the analytics tools for totals. The file contains raw rows, without the canceled order exclusions or aggregation that analytics tools apply.

How to call:

1. If the columns or row counts are unclear, call first with `dry_run: true` to get `columns_available`, `row_count`, `data_from`, and `data_through`.
2. Choose a `dataset` (for example, `shopee_reviews`, `shopee_orders`, `tts_orders`, `meta_ads_ad_daily`, or `tiktok_ads_daily`), a `format` (`csv` by default, readable in Excel, or `json` or `md`), `columns` if the user needs only certain columns, `from`/`to`, and filters (`shop`, `account_id`, `advertiser_id`, `item_id`, `stars`, `replied`, `filters`).
3. Above 200.000 rows, the tool reports monthly row counts. Split `from`/`to` into multiple calls, each below the cap.

Respond to the user:

- Give `file.url` along with row counts, columns, date range, source, and any `warnings`. State the expiration time (`file.expires_at_vn`, link valid for 30 minutes). Remind users that anyone with the link can download the file, so they should share it only with those who need it and keep it out of group chats.
- Files of 200 rows or fewer also provide `content`. You can summarize it or make a table from it, while still providing the link.
- When opening a CSV in Excel, import long ID columns (Meta, TikTok) via Data → From Text/CSV and set the data type to Text to prevent Excel from rounding them.
