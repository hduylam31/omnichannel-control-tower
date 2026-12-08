# <COMPANY_NAME> TikTok Ads account audit checklist

Severity and weights: critical 5, high 3, medium 1, informational 0. The "claude-ads" column gives the matching item in its TikTok catalog for reference. Thresholds and checks are illustrative.

Thresholds marked "provisional" are starting points and have yet to be finalized by Marketing. If the user supplies a different threshold, use it and state it explicitly.

Group standard ads by objective, such as `VIDEO_VIEWS`, `REACH`, and `TRAFFIC`. Evaluate awareness groups using viewing and engagement metrics. Check orders for sales objectives such as GMV Max.

## 1. Measurement and data

| ID | Check | Severity | claude-ads | Evidence | Fails when |
|---|---|---|---|---|---|
| DL01 | Data is current | Critical | | `data_freshness` and `data_through` from `tiktok_ads_trend` | `tiktok_ads_daily` or `tiktok_ads_gmv_max_daily` ends more than 1 day before yesterday, or a TikTok Ads job is `skipped` or `error` |
| DL02 | Advertiser time zone | Medium | | `tiktok_ads_performance` with `level: "advertiser"` (`timezone`) | An advertiser uses a time zone other than Vietnam time and is being aggregated by day with another advertiser |
| DL03 | Website orders are measurable | High | T01, T02, T-EA1 | `tiktok_ads_performance` with `level: "campaign"` (`objective_type`, `pixel_purchase_count`) | A website-focused campaign (`TRAFFIC`, `WEB_CONVERSIONS`) spends at least 5.000.000 VND with `pixel_purchase_count` of 0 (provisional). Not applicable to `VIDEO_VIEWS` or `REACH`. The MCP backend cannot read TikTok Events Manager, so Pixel installation and Events API cannot be checked |

## 2. Ad creative

Review only the creatives that account for about 80% of spend in scope. Compare within the same advertiser and objective. Avoid general industry thresholds.

| ID | Check | Severity | claude-ads | Evidence | Fails when |
|---|---|---|---|---|---|
| ND01 | Enough creatives per ad group | Medium | T05 | `tiktok_ads_performance` with `level: "ad"`. Count creatives with spend by `adgroup_id` | An ad group spending at least 10% of advertiser spend has only 1 running creative, leaving no backup for fatigue (provisional). Not applicable to groups promoting a specific Spark Ads post (`identity_type` `BC_AUTH_TT`, `TT_USER`, `AUTH_CODE`, as <COMPANY_NAME> does with KOL posts), since the objective is to promote that exact post |
| ND02 | Retention through the first 6 seconds | Medium | T08 | `tiktok_ads_performance` with `level: "ad"`. Rate = `video_6s_count` / `video_play_count` | A high-spend creative is in the advertiser's bottom 25% by this rate |
| ND03 | Cost per engaged view | High | T18 | `tiktok_ads_performance` with `level: "ad"` (`cost_per_engaged_view`) | A high-spend `VIDEO_VIEWS` creative has twice the median cost per engaged view for the advertiser's creatives with the same objective (provisional) |
| ND04 | Video completion | Informational | T19 | `tiktok_ads_performance` with `level: "ad"`. Rate = `video_complete_count` / `video_play_count` | A high-spend creative is in the advertiser's bottom 25% by this rate. The MCP backend lacks video duration and longer videos have lower completion rates, so use this for context with ND03. Not applicable to LIVE creatives (`ad_format: LIVE_CONTENT`) |
| ND05 | Creative fatigue | High | T09 | `tiktok_ads_performance` with `level: "ad"` and `compare_previous: true` (`cost_per_engaged_view_change_pct`, `spend_change_pct`, `prev_spend_total`) | A high-spend creative's cost per engaged view rose by at least 30% versus the prior period of equal length, while spend changed within ±30% (provisional). If spend rose by more than 30%, higher spend itself can raise costs, so mark **unable to verify** and explain in the findings. Not applicable if prior spend was below 5.000.000 VND (new creative) |
| ND06 | Spark Ads share | Informational | T07, T10 | `tiktok_ads_performance` with `level: "ad"` (`identity_type`) | No failure threshold. Report spend share for creatives posted from TikTok accounts (`BC_AUTH_TT`, `TT_USER`, `AUTH_CODE`) versus uploaded creatives (`CUSTOMIZED_USER`), with the cost per engaged view for each |
| ND07 | Vertical video, safe zone, music, captions, CTA button | Medium | T06, T22–T25 | Unavailable. The MCP backend does not read video dimensions, audio, or CTA buttons | Always **unable to verify** |

## 3. Structure and budget

| ID | Check | Severity | claude-ads | Evidence | Fails when |
|---|---|---|---|---|---|
| CT01 | Campaign name indicates purpose | Medium | T03 | `tiktok_ads_performance` with `level: "campaign"` (`campaign_name`, `objective_type`) | A high-spend campaign's name does not show its purpose (awareness, product, sale, LIVE), preventing objective-based assessment |
| CT02 | Campaign reaches its budget cap | High | T12 | `tiktok_ads_performance` with `level: "campaign"` (`secondary_status`, `budget_mode`, `budget`) | An enabled campaign has `secondary_status: CAMPAIGN_STATUS_BUDGET_EXCEED` while it is still expected to deliver in the period |
| CT03 | Spend is spread too thin | Medium | T03 | `tiktok_ads_performance` with `level: "campaign"` | An advertiser runs at least 5 campaigns in parallel with the same objective, each below 10% of advertiser spend (provisional) |
| CT04 | Bid strategy, learning phase, and ad group budget | High | T11, T13 | Unavailable. The MCP backend stores ad group bids and budgets (`tiktok_ads_adgroups`) but has no tool to read them. TikTok reports omit learning status | Always **unable to verify** |

## 4. Delivery and audience

| ID | Check | Severity | claude-ads | Evidence | Fails when |
|---|---|---|---|---|---|
| PP01 | Placement | Medium | T15 | `tiktok_ads_audience` with `breakdown: "placement"` | A placement accounting for at least 20% of spend has twice the cost per engaged view of the highest-spend placement (provisional) |
| PP02 | Time slot | Informational | T16 | `tiktok_ads_audience` with `breakdown: "hour"` | At least 15% of spend falls in hours where cost per engaged view is twice the median across hours (provisional). Treat this as a reason to review the schedule |
| PP03 | Age and gender segments | Medium | | `tiktok_ads_audience` with `breakdown: "age_gender"` (`spend_share_pct`, `cost_per_engaged_view`) | An age and gender segment accounting for at least 20% of spend has more than 1,5 times the advertiser's overall cost per engaged view (provisional). Exclude CTR because `VIDEO_VIEWS` ads generate almost no clicks |
| PP04 | CTR against the account benchmark | Medium | T17 | `tiktok_ads_performance` with `level: "campaign"` (`ctr_pct`) | A high-spend `TRAFFIC` or conversion campaign ranks in the bottom 25% for CTR among campaigns with the same objective within the advertiser. Avoid industry-wide CTR thresholds. Not applicable to `VIDEO_VIEWS` or `REACH`, for which near-zero CTR is normal |
| PP05 | Delivery frequency | Medium | | Unavailable. `reach_daily_sum` sums daily reach and cannot identify unique people | Always **unable to verify** |

## 5. GMV Max and TikTok Shop

GMV Max runs only on advertiser <GMV_MAX_ACCOUNT_NAME>. GMV Max ROI reflects TikTok order attribution and does not measure profit. Compare only between GMV Max campaigns or with the previous period.

| ID | Check | Severity | claude-ads | Evidence | Fails when |
|---|---|---|---|---|---|
| GM01 | ROI by campaign | High | T-GM1 | `tiktok_ads_gmv_max` with `group_by: "campaign"` (`roi_gmv_max`, `order_count`) | A campaign accounting for at least 10% of GMV Max cost has `roi_gmv_max` below half the period's overall GMV Max ROI (`summary.roi_gmv_max`) (provisional). Under 30 orders, mark unable to verify due to small sample size |
| GM02 | ROI over time | High | T-GM1 | `tiktok_ads_gmv_max` with `group_by: "week"` | ROI in the latest complete week fell by at least 20% from the prior weeks' average while cost rose, or ROI fell week over week in each of the 2 latest complete weeks (provisional). Exclude first or last weeks with fewer than 7 days. Compare weeks with major sales (10.10, 11.11, 12.12) to the previous sale week |
| GM03 | Balance between LIVE and product | Medium | T20, T21 | `tiktok_ads_gmv_max` with `group_by: "promotion_type"` (`cost_per_order`) | The type accounting for most cost has 1,5 times the other type's cost per order (provisional). Each type needs at least 30 orders. Not applicable when only one type is running |

## 6. Policy and status

| ID | Check | Severity | claude-ads | Evidence | Fails when |
|---|---|---|---|---|---|
| CS01 | Disapproved creatives | High | | `tiktok_ads_performance` with `level: "ad"` (`secondary_status`) | A creative with spend in the period is now disapproved (`AD_STATUS_NOT_APPROVE`). Status comes from the latest attribute sync. The tool omits disapproved creatives that had no spend in the period |
| CS02 | Ad account status, balance, and payments | Critical | | Unavailable. The MCP backend does not read advertiser status | Always **unable to verify** |

## Items excluded from scoring

The remaining claude-ads items cover new or market-specific features: Smart+ (T04, T31–T34), Search Ads (T14, T-SR1, T37), TikTok Ads MCP and Skills (T29, T30), Symphony, TopReach, Branded Buzz, Mini Series, Collage Carousel, One Asset Manager, Pulse, Market Scope, TikTok GO, the UK ad-free plan, and GMV Max expansion to other markets (T35–T46). Omit these from scoring because choosing not to use a feature is not a fault. Mention them only when asked and verify availability in Vietnam before recommending one.
