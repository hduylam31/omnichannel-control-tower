# <COMPANY_NAME> Meta account audit checklist

Severity and weights: critical 5, high 3, medium 1, informational 0.

Thresholds marked "provisional" are starting points and have yet to be finalized by Marketing. If the user supplies a different threshold, use it and state it explicitly.

Account status, ad rejection reasons, learning phase, and audiences come from the MCP backend's hourly account snapshots: `meta_account_health`, `meta_ad_policy_issues`, `meta_learning_status`, `meta_audience_inventory`. If there is no snapshot from today, include the snapshot time with the conclusion.

## 1. Measurement

Check this category first. Measurement errors invalidate conclusions in later categories.

| ID | Check | Severity | Evidence | Fails when |
|---|---|---|---|---|
| DL01 | Data is current | Critical | `data_freshness` | Meta tables end more than 1 day before yesterday, or the Meta job is `skipped` or `error` |
| DL02 | Online sales orders are measurable | Critical | `meta_measurement_check` at level `account` | A <ONLINE_GROUP> account has the `not_measurable_by_pixel` flag, or spends at least 5.000.000 VND without a website or on-Meta purchase |
| DL03 | Pixel records AddToCart and InitiateCheckout | High | `meta_funnel` (`event_coverage`, flag `add_to_cart_not_tracked`) | The tool reports missing events. This is <COMPANY_NAME>'s current situation |
| DL04 | Optimization objective matches the goal | High | `meta_measurement_check` at level `campaign` (flag `non_sales_optimization_goal`) | A <ONLINE_GROUP> campaign has this flag: it optimizes for engagement or impressions and is evaluated on purchases |
| DL05 | View-through attribution share for online sales | High | `meta_measurement_check` (`view_attribution_spend_share_pct`) | At least 50% of <ONLINE_GROUP> spend uses a window that includes views (provisional). Not applicable to brand or store groups |
| DL06 | More purchases than link clicks | Medium | `meta_measurement_check` (flag `purchases_gt_link_clicks`) | An online sales account or campaign has the flag |
| DL07 | Account time zone | Medium | `meta_measurement_check` (flag `account_timezone_not_vn`) | An account outside Vietnam time is aggregated by day with another account |
| DL08 | CAPI, event match quality (EMQ), Pixel/CAPI deduplication, and domain verification | Critical | Unavailable. The MCP backend does not read Events Manager | Always **unable to verify** until data is available |

## 2. Ad creative

Review only creatives that account for about 80% of spend in scope.

| ID | Check | Severity | Evidence | Fails when |
|---|---|---|---|---|
| ND01 | Format diversity | High | `meta_ad_creatives` (`object_type`, `video_id`, `image_hash`) for the creatives in each ad set | An ad set accounting for at least 10% of account spend has only one format (image or video) (provisional). Identify video by the presence of `video_id` and images by `image_hash`. `object_type` values `SHARE` and `STATUS` only indicate a post and do not identify format. Exclude `PRIVACY_CHECK_FAIL` creatives because their content is unreadable |
| ND02 | Enough creatives per ad set | Medium | `meta_ads_performance` at level `ad`. Count creatives with spend by `adset_id` | A high-spend sales ad set has only 1 running creative, leaving no backup for fatigue (provisional) |
| ND03 | Creative fatigue | High | `meta_trend` by campaign, `granularity: "day"`. For individual creatives, use `meta_table_query` on `meta_ads_ad_daily` grouped by `date` and `ad_id` | Average daily frequency rises while link CTR falls continuously over 7 days or more. Use the time series to assess fatigue independently of creative age |
| ND04 | Quality rankings | High | `meta_ads_performance` at level `ad` (`quality_ranking`, `engagement_rate_ranking`, `conversion_rate_ranking`) | A high-spend creative has a ranking starting with `BELOW_AVERAGE` (`_35` means bottom 35%, and `_20`, `_10` are lower). `UNKNOWN` (creative under 500 impressions) is not applicable. If too few creatives have rankings, mark unable to verify |
| ND05 | Retention through the first 3 seconds (hook rate) | Medium | `meta_video_performance` at level `ad`, `sort_by: "hook_rate"` | A high-spend video is in the account's bottom 25% for `hook_rate_pct`. Compare within the account without an absolute threshold |
| ND06 | Video completion for brand campaigns | Medium | `meta_video_performance` (`thruplay_rate_pct`, `completion_rate_pct`, `cost_per_thruplay`) | A brand campaign's cost per ThruPlay is twice the median of other brand campaigns (provisional) |
| ND07 | Underperforming variants in multi-variant ads | Medium | `meta_asset_performance` by `ad_ids` | A variant (copy, headline, image, video) accounts for at least 30% of ad spend but has less than half the link CTR of the best variant of the same type (provisional). Keep comparisons within an asset type |
| ND08 | CTA matches destination | Medium | `meta_ad_creatives` (`call_to_action`, `link_url`) and `meta_ad_settings` at level `adset` (`destination_type`) | An ad set has a messaging destination (`destination_type` starts with `MESSENGER` or `MESSAGING`) and the creative uses a purchase button (`SHOP_NOW`, `ORDER_NOW`), or the destination is a website and the creative uses `MESSAGE_PAGE`. Not applicable to creatives with empty `call_to_action` or `ON_POST`, `ON_VIDEO` ad sets |
| ND09 | Dimensions by placement (vertical for Reels and Stories) | Medium | Unavailable. The MCP backend does not read image and video dimensions | Always **unable to verify** |

## 3. Structure

| ID | Check | Severity | Evidence | Fails when |
|---|---|---|---|---|
| CT01 | Campaign names follow convention | Medium | `meta_ads_performance` at level `campaign` (`campaign_name`) | The campaign group cannot be identified (brand, <STORE_GROUP>, <ONLINE_GROUP>, <MARKETPLACE_GROUP>, <RECRUITMENT_GROUP>), preventing evaluation against the right objective |
| CT02 | Ad set fragmentation | High | `meta_ads_performance` at level `adset` | Most sales spend goes to ad sets with fewer than about 50 conversions per week. This is inferred from conversion counts and does not establish actual learning status |
| CT03 | Learning phase | High | `meta_learning_status` (`summary.spend_share_pct`, list where `status: "FAIL"`) | At least 20% of 7-day spend among ad sets with a status is in failed learning (`FAIL`) (provisional). Messaging or engagement ad sets without learning status are not applicable. Use CT02 as a substitute signal |
| CT04 | Budget and bidding | Medium | `meta_ad_settings` at levels `campaign` and `adset` (`bid_strategy`, `daily_budget`, `lifetime_budget`) | The same campaign has budgets at both campaign and ad set levels, or a bid cap has no documented rationale. Empty `bid_strategy` at campaign level means it is set at ad set level. Record this as a follow-up question without concluding it is wrong |
| CT05 | Tests are interpretable | Medium | `meta_ads_performance` at level `campaign`, filter names containing "Test" | A "Test N" campaign has no concurrent control or was paused before running for 7 days (see experiments in `channel-analytics`) |
| CT06 | Account status, spend limit, and payment | Critical | `meta_account_health` | An account has critical or high flags: unpaid, under risk review, disabled with spend in the last 30 days, at least 80% of its spend limit used, or a recent status change. State in the conclusion that the MCP backend cannot read payment methods |

## 4. Audiences

| ID | Check | Severity | Evidence | Fails when |
|---|---|---|---|---|
| TD01 | Past purchasers excluded from prospecting | High | `meta_ad_settings` at level `adset` (`excluded_custom_audiences`) | A sales ad set targeting new customers does not exclude past purchasers. If the audience name is ambiguous, mark **unable to verify** |
| TD02 | Advantage+ audience | Informational | `meta_ad_settings` at level `adset` (`advantage_audience`) | Record spend share with the feature on and off. Omit scoring |
| TD03 | Wasteful age and gender segments | Medium | `meta_audience` with `breakdown: "age_gender"` | An age and gender group accounts for at least 10% of spend and has twice the account average cost per purchase (provisional). Online sales accounts only |
| TD04 | Audience size and overlap | High | `meta_audience_inventory` with `problem: "too_small"` | For size, a spending ad set uses a `too_small` audience (cross-check `meta_ad_settings` at level `adset`). For overlap, Meta has no API, so it is always **unable to verify** |
| TD05 | Custom audiences are still updated | Medium | `meta_audience_inventory` with `problem: "error"` and `"expiring"`, and `meta_ad_policy_issues` (reason "Custom audience unavailable") | An audience fails to create or populate, or a spending creative is flagged for using an unavailable audience |

## 5. Delivery

| ID | Check | Severity | Evidence | Fails when |
|---|---|---|---|---|
| PP01 | Frequency | High | `meta_funnel` (flag `high_frequency`, `avg_daily_frequency`) | A high-spend campaign has the flag. Higher frequency is allowed for retargeting past customers |
| PP02 | Landing page arrival rate | High | `meta_funnel` (flag `low_landing_rate`) | A campaign with a website destination has the flag. Check level `ad` before concluding the page is broken |
| PP03 | Messenger order conversion | High | `meta_funnel` with `sort_by: "cost_per_conversation"` (`conversation_to_order_pct`) | A high-spend Messenger campaign has a conversation-to-order rate below about 2% (provisional, per `meta-ads-expert`) |
| PP04 | Placement | Medium | `meta_audience` with `breakdown: "placement"` and `meta_ad_settings` at level `adset` (`publisher_platforms`) | A placement accounts for at least 10% of spend and has less than half the account average link CTR (provisional). Empty `publisher_platforms` indicates automatic placement |
| PP05 | Time slot and device | Informational | `meta_audience` `hour`, `device` | Record without scoring |

## 6. Policy

| ID | Check | Severity | Evidence | Fails when |
|---|---|---|---|---|
| CS01 | Rejected or problematic creatives | High | `meta_ad_policy_issues` with `only_spending: true` (reasons in `summary`) | A creative with spend in the last 7 days is `DISAPPROVED` or `WITH_ISSUES`. Count old creatives with no current spend without scoring them |
| CS02 | Special category declaration | High | `meta_ad_settings` at level `campaign` (`special_ad_categories`) | A recruitment campaign omits the employment category (`EMPLOYMENT`) |

## Reporting notes

- For each **failed** check, give the target (ID and name), figures, and affected spend in the period.
- For each **unable to verify** check, name the missing source: Events Manager, audience overlap, asset dimensions, or Marketing figures.
