---
name: "kpi-dashboards"
description: "Design KPI dashboards for <COMPANY_NAME> sales channel and advertising data (TikTok Shop, Meta Ads, omnichannel MCP). Select KPIs for executives, team leads, and operators, write dashboard specifications, use the standard <COMPANY_NAME> dashboard catalog, and standardize metric definitions. Use when the user wants a new dashboard or recurring report, asks which metrics to track, wants to fix a hard-to-read dashboard, or sees conflicting definitions across reports."
---

# KPI dashboards for <COMPANY_NAME> sales channels

Adapted from `kpi-dashboard-design` (wshobson/agents, MIT) and `dashboard-specification` (nimrodfisher/data-analytics-skills, MIT) for <COMPANY_NAME> data and tools.

`references/metrics.md` defines each metric's field, formula, desired direction, and level. Read it before choosing KPIs. See `present-results` for HTML rendering with `dashboard.mjs`.

## 1. One sentence per dashboard

Before choosing metrics, write this sentence: **"This dashboard answers [question] for [audience] so they can [decision]."**
If it does not fit into one sentence, the scope is too broad. Split it into multiple dashboards instead of adding filters. Different audiences need different dashboards.

## 2. Three KPI levels

| Level | Audience | Frequency | Question | Suggested KPIs (see `metrics.md`) |
|---|---|---|---|---|
| **Strategic** | Executives, Senior PM | Monthly, quarterly | Is the channel growing and profitable? | `gmv_orders`, order count, `fee_pct_of_revenue`, Meta spend, website and on-Meta ROAS (with confidence) |
| **Tactical** | Marketing team leads, marketplace operations | Weekly | Which teams or campaigns need more or less budget? | CPM, link CTR, cost per conversation, conversation-to-order rate, GMV by source, average order value |
| **Operational** | Ad buyers, LIVE hosts, shop operators | Daily | What is unusual today, and which session or product needs attention? | `anomalies` from `meta_trend`, `gmv_per_hour`, click-to-order rate by product, landing page arrival rate |

Give each dashboard **one level**. Executives do not need per-ad CTR, and ad buyers do not need marketplace fees as a percentage.

## 3. Select KPIs

- Put **4–6 primary KPIs** at the top. Keep the total metric count to 10–12 or fewer per dashboard.
- **Use KPIs that lead to action.** Ask, "If this figure changes by 20%, who does what?" Exclude metrics that prompt no action, such as Meta impressions on their own or overall ROAS without sources.
- **Always provide context.** Include the previous period of equal length (`compare_previous`), trends (`meta_trend`, `channel_overview` by day), and targets when Marketing has finalized them. Otherwise say "No target yet".
- **Pair balancing metrics** to prevent one-sided optimization. Pair spend with website ROAS, cheap conversations with order conversion rate, and `gmv_orders` with refunds and fee percentage.
- **Check measurement before performance.** Include purchase value share by source and confidence on every Meta dashboard.

## 4. Layout from KPIs to details

1. **KPIs** in the top row, with arrows and percentage changes versus the previous period. Use colors based on `up_is_good` in `metrics.md`.
2. **Findings.** 3–5 lines, each with a figure and confidence level (see the synthesis section of `channel-analytics`).
3. **Trends.** Daily or weekly line charts with one unit per chart.
4. **Breakdowns.** Horizontal bar rankings for campaigns, products, and LIVE sessions, and stacked bar compositions for purchase value and GMV sources.
5. **Detail table** for readers looking up figures.
6. **Data limitations and sources.**

The original skill recommends "red = bad, green = good". At <COMPANY_NAME>, **always pair status colors with an arrow or text** (▲ ▼, "Low confidence") according to the `dataviz` standard. `dashboard.mjs` already does this.

## 5. Specification template to complete before building a dashboard

```
Name: …
One sentence: This dashboard answers … for … so they can …
Level: strategic / tactical / operational   ·   Frequency: …   ·   Default date range: …
Primary KPIs (≤ 6): name — field — formula — desired direction — target (or "No target yet")
Supporting metrics: …
Blocks: [dashboard.mjs block type] — title — tool and parameters — unit
Comparison: previous period of equal length / 28-day average / target
Data freshness: which tables, typical lag (data_freshness)
Required warnings: …
Success criteria: (e.g. the weekly meeting uses it in place of a manually assembled Excel file)
```

Get the user's agreement on the specification before building any new dashboard. Use the dashboards below directly.

## 6. Standard <COMPANY_NAME> dashboard catalog

Follow these recipes for recurring reports so periods remain comparable. Keep colors consistent by entity by giving each series the same position in `series` in every chart.

### 6.1 Executive: monthly sales channels (strategic)
- **One sentence.** Show whether TikTok Shop and Meta ads grew and became more or less effective this month so executives can decide whether to concentrate or maintain resources.
- **Tools.** `channel_overview` (granularity `week`, `compare_previous: true`), `settlement_summary`, `meta_measurement_check` (`compare_previous: true`).
- **KPIs.** `gmv_orders`, order count, average order value, marketplace fee percentage, Meta spend (neutral), website and on-Meta ROAS.
- **Blocks.** Findings (≤ 5), weekly `gmv_orders`, Meta purchase value composition by source, and summary table by channel.

### 6.2 Meta: measurement (tactical, run first each period)
- **One sentence.** Show how reliable Pixel ROAS is so Marketing knows which figures it can use to compare accounts and campaigns.
- **Tools.** `meta_measurement_check` (`compare_previous`), `meta_trend`.
- **KPIs.** Spend, overall purchase value, overall ROAS, website ROAS.
- **Blocks.** Findings, daily spend, daily purchase value by source, source composition by account, website ROAS by account, and a confidence table.

### 6.3 Meta: weekly performance (tactical)
- **One sentence.** Show which groups and campaigns perform well or waste spend this week so the team can decide what to turn off, cut, increase, or refresh.
- **Tools.** `meta_trend`, `meta_ads_performance` (`compare_previous`), `meta_funnel`, `meta_audience`.
- **KPIs.** Spend, CPM, link CTR, cost per conversation, conversation-to-order rate, website ROAS.
- **Blocks.** Findings and actions, daily CPM, daily link CTR (separate chart), best and worst campaigns by website ROAS, Messenger funnel by campaign, age and gender.

### 6.4 TikTok Shop: overview (tactical)
- **One sentence.** Show where TikTok Shop sales come from and how they are trending so marketplace operators can decide which sources to promote.
- **Tools.** `tts_insights` (main findings and charts), `channel_overview` (`compare_previous`, for `gmv_orders`), `top_products` (detail table).
- **KPIs.** `gmv_orders`, `gmv_analytics`, order count, average order value, refunds.
- **Blocks.** `tts_insights` findings (3–5 ranked by impact), drivers of change (`gmv_drivers`), daily GMV by source (`source_mix`, with an overlap warning), products with the largest gains and losses (`product_movers`), both daily GMV measures on one clearly labeled chart, and products with many clicks and few orders.
- Use each finding's `chart` field directly in the `present-results` artifact template. For `dashboard.mjs`, convert `bar_diverging` to a `bar` block and `stacked_area` to `stacked_bar` or `line`.

### 6.5 TikTok Shop: content (operational)
- **One sentence.** Show which LIVE sessions, videos, and creators drive sales so the team can schedule LIVE sessions and choose creators.
- **Tools.** `content_performance` (`live` and `video`), `affiliate_performance` (`creator`, `content_type`). Use `affiliate_creators` and `content_highlights` findings from `tts_insights`.
- **KPIs.** LIVE GMV, LIVE GMV per hour, session count, video GMV, estimated commissions.
- **Blocks.** Top LIVE sessions by `gmv_per_hour`, top videos, affiliate by content type, and top creators (public names).

### 6.6 TikTok Shop: finance (strategic)
- **One sentence.** Show how much the marketplace charges in fees and how much it still holds so Finance can reconcile payments.
- **Tools.** `settlement_summary`, `channel_overview`.
- **KPIs.** Settled revenue, total fees, fee percentage, amount pending.
- **Blocks.** Fees by type, `gmv_orders` versus settled revenue with an explanation of the gap, and a settlement-period table.

## 7. Metric governance

- Give each metric **one** definition in `references/metrics.md`. Show the formula in the dashboard `subtitle` or `note` when it could be misunderstood (ROAS, GMV, frequency).
- If two reports disagree, follow the metric reconciliation section of `channel-analytics` before choosing a figure.
- When changing a definition, update `metrics.md`, record the date, and note the change in the first dashboard period that uses it.
- If no target exists, say "No target yet" and avoid setting one yourself.

## Academic foundations

### Two-sided markets — Jean-Charles Rochet & Jean Tirole (2003, 2006)

A marketplace can subsidize one side to attract the other, so GMV can rise while the shop receives less.
Compare fulfilled GMV with actual payouts for the same group of reconciled orders. For Effective Take Rate, state that the numerator includes marketplace, payment, and service fees, shop-funded subsidies, and Shopee Ads, and that the denominator is fulfilled GMV.
**Needs verification** — check fee schedules, deductions by shop type, and reconciliation cycles in Shopee Seller Center.

### Customer segmentation (recency, frequency, monetary value — RFM) — Arthur M. Hughes (1994), Fader, Hardie & Lee (2005)

Time since last purchase, purchase frequency, and transaction value describe different aspects of purchase history.
In the KPI specification, define the observation date, transaction window, and how canceled or returned orders are excluded. Show the share of each segment among customers with usable identifiers.
**Needs verification** — pre-1994 direct mail sources and Shopee Open Platform's current identity masking policy.

### Customer lifetime value (CLV) — Sunil Gupta and Donald R. Lehmann (2003) and Fader, Hardie & Lee (2005a, 2005b)

CLV discounts expected contribution profit to the present. BG/NBD estimates the number of repeat purchases, while Gamma-Gamma estimates the value per transaction.
Define a CLV KPI by first-purchase cohort. Calculate contribution profit from reconciled actual payouts and variable costs, and show the observation period alongside CAC.
When repeat-purchase history is short or cross-channel identifiers are missing, report an estimate range by first-purchase cohort.

### Marketing funnel (AIDA) — Elias St. Elmo Lewis (1898), C.P. Russell (1921), Edward K. Strong Jr. (1925)

Attention, interest, desire, and action help frame questions about each purchase step. Observed events are only indirect proxies for these states.
Give the numerator, denominator, and measurement window for each stage from impression to reconciled order. Separate order placement and completion rates to show losses after purchase.
Publication information for Russell's original 1921 issue of *Printers’ Ink* **needs verification**.

### Service quality (SERVQUAL / RATER) — Parasuraman, Zeithaml & Berry (1985, 1988)

The gap between perceptions and expectations is examined across five dimensions: tangibles, reliability, responsiveness, assurance, and empathy.
Show late deliveries, failed orders, and chat response time alongside reasons for returns. Name each operational metric so readers know which service dimension it tracks.
Reviews reflect the post-purchase experience only. **Needs verification** — check Shop Health Score criteria, weights, and penalty thresholds in Seller Center.

### Portfolio theory — Markowitz (1952), Cardozo & Smith (1983), Dorfman & Steiner (1954)

Portfolio risk depends in part on the covariance between components. The sensitivity of demand to advertising and prices helps assess total spend.
Compare the benefit of incremental spend with weekly volatility and correlations across channels. Use profit based on actual payouts and treat Mega Sale periods separately so a favorable spike does not register as downside risk.
Applying this to digital ad channels is an extension of the theory. **Needs verification** — specialized sources for formulas to optimize digital channels.

Details and limitations: [docs/research/shopee-omnichannel-research.md](../../docs/research/shopee-omnichannel-research.md)
