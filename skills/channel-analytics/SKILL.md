---
name: "channel-analytics"
description: "An in-depth analysis workflow for <COMPANY_NAME> sales channel and advertising data (TikTok Shop, Meta Ads, omnichannel MCP). Plan analyses, investigate unusual metric changes, reconcile sources that disagree, analyze funnels, trends, and seasonality, quantify proposed actions, synthesize and rank findings, write executive summaries, and review work before sending. Use when users ask why figures changed, which of two reports is right, whether to shift or cut budgets, for a report for leadership, or for any multi-step analysis."
---

# <COMPANY_NAME> sales channel analytics

Adapted from `nimrodfisher/data-analytics-skills` (MIT): `analysis-planning`, `root-cause-investigation`, `metric-reconciliation`, `funnel-analysis`, `time-series-analysis`, `impact-quantification`, `insight-synthesis`, `executive-summary-generator`, and `analysis-qa-checklist`. The methods are retained, and examples and data use the MCP backend's tools and metrics.

Use with:
- `channel-data-rules` for data rules.
- `meta-ads-expert` for Meta measurement pitfalls.
- `present-results` for presenting results.
- `tiktok-shop-analyst` for interpreting `tts_insights` findings.
- Metric definitions in `references/metrics.md` in `kpi-dashboards` (in Claude Code: `${CLAUDE_PLUGIN_ROOT}/skills/kpi-dashboards/references/metrics.md`).

## Choose a workflow

| Question | Workflow |
|---|---|
| "Why did X rise or fall?", "What was unusual this week?" | §2 Investigate drivers |
| "Why does report A differ from report B?", "Which figure is correct?" | §3 Reconcile metrics |
| "Where do users drop off?", "Why so many clicks and so few orders?" | §4 Funnel |
| "What's the trend?", "Is it due to promotion season?" | §5 Trends and seasonality |
| "What if we shift or cut budget?", "Is it worth doing?" | §6 Quantify impact |
| "Which test won?", "Did Campaign Test 6 perform better?" | §6 Interpret test results |
| "Summarize for leadership", "Monthly report" | §7 Synthesize findings, §8 Executive summary |

Start every analysis with §1 and finish with §9.

## 1. Plan before calling tools

Write a short plan for yourself, or for the user if the work is substantial:
1. **Underlying question.** Restate the question as a decision. For example, turn "ROAS fell" into "Should we cut group X's budget?"
2. **Initial hypotheses** (2–4) and what data would confirm or rule out each one.
3. **Scope.** Date range (Vietnam time), comparison period of equal length, channel, account, or campaign.
4. **Tools to call**, in order. Always include `data_freshness` for recent dates and `meta_measurement_check` for Meta.
5. **Unavailable data** that could affect the conclusions (see the end of `metrics.md`).

If the question is ambiguous and the interpretations would produce substantially different results, ask one clarifying question. Otherwise choose the most reasonable interpretation and state it in the response.

## 2. Investigate why a metric changed

**For TikTok Shop, call `tts_insights` first.** The tool already performs steps 1–4 below. It decomposes Analytics GMV into impressions, click-through rate, order conversion rate, and order value (contributions add to the total change). It also reports source mix, product and creator gains and declines, and days that diverge from the same weekday over the past 3 weeks. Figures have been checked against an independent ClickHouse Dev query. Avoid recomputing these with two-period `channel_overview` or `top_products` calls. Call additional detail tools only to investigate a finding or get order-based `gmv_orders`, since `tts_insights` uses Analytics GMV. See `tiktok-shop-analyst` for interpreting each finding.

1. **Confirm that the change is real.** Compare with the previous period of equal length or the 28-day average.
   - Meta: `meta_trend` → `anomalies` (deviation ≥ 2,5 standard deviations and ≥ 20%).
   - TikTok Shop: `summary` from `tts_insights`. For order-based figures, use `channel_overview` with `compare_previous: true`.
   - If deviation is under about ±1,5 standard deviations or under 10%, describe it as **normal variation** and stop.
   - Check `data_freshness` first. Stalled sync jobs and incomplete final days often create apparent changes.
2. **Identify when it happened.** Inspect the daily series. A sudden step often reflects an event (sale, budget change, campaign enabled or paused). Gradual drift often reflects a structural shift (creative saturation, seasonal CPM).
3. **Decompose the metric** before breaking it down by dimension:

   | Metric | Components |
   |---|---|
   | Meta spend | impressions × CPM / 1000 |
   | Meta purchase value | offline + website + on-Meta value (which source changed?) |
   | Overall ROAS | purchase value ÷ spend (did the numerator or denominator change?) |
   | Messenger conversations | spend ÷ cost per conversation |
   | `gmv_orders` | order count × average order value |
   | Analytics GMV | reported by LIVE, video, product card, and affiliate source (overlapping sources: compare individually without adding them) |

4. **Break down by dimension and rank by absolute contribution.**
   - Meta: account → campaign → ad. Use `meta_ads_performance` or `meta_measurement_check` with `compare_previous: true`, then sort by absolute change. Add `meta_audience` (age, gender, placement) if needed.
   - TikTok Shop: `tts_insights` already covers products, sources, and creators (`product_movers`, `source_mix`, `affiliate_creators`). For more detail, use source-level daily series (`tts_sales_mix`) and LIVE sessions and videos (`content_performance`).
   - For each part, separate the **volume effect** (size of the part), **rate effect** (performance per unit), and **mix effect** (change in share).
5. **Test each hypothesis** and record the outcome (supported, ruled out, or insufficient data). Common hypotheses at <COMPANY_NAME>:
   - Promotions (9.9, 10.10, 11.11, 12.12, Black Friday, Lunar New Year) or paydays (end and middle of month). CPM and spend rise, and ROAS tapers as spending increases.
   - Budget changes or a major campaign being switched on or off.
   - Changes in the attribution window or offline match rate. Overall ROAS jumps while website ROAS stays stable.
   - Data issues. Sync job skipped, incomplete final day, accounts outside Vietnam time, or purchase counts still rising for the last 7 days.
   - TikTok Shop. A flagship product went out of stock, pricing or promotions changed, a LIVE session was canceled, or order returns increased.
   - Day-of-week variation. Compare with the same weekday in preceding weeks.
6. **Conclude.** Give the main cause and its **share of the change** (e.g. "Campaign X contributed 70% of the decline"), evidence, ruled-out hypotheses, immediate, weekly, and long-term actions, and confidence.

## 3. Reconcile figures across sources

1. **Confirm both definitions and scopes**: numerator, denominator, filters, time zone, creation or closing date, and date range.
2. **Get figures from both sources** for the same period and calculate absolute and percentage differences.
3. **Check the acceptable tolerance**:

   | Type | Acceptable difference |
   |---|---|
   | Finalized financial figures (settlement) | 0% |
   | Operational figures (orders, order GMV) | < 0,5% |
   | Ad figures (same level and window) | < 1% |
   | Meta account level versus ad level | Up to about 10% |

4. **Common discrepancies at <COMPANY_NAME> and their usual causes**:

   | Pair | Reason for the difference |
   |---|---|
   | `gmv_orders` and `gmv_analytics` | Different definitions (TikTok applies its own calculation), Analytics lag, canceled or returned orders |
   | `gmv_orders` and settled revenue | Order creation and settlement closing dates differ, plus refunds, fees, and adjustments |
   | Meta account and ad levels | Deleted ads, rounding, rows without impressions |
   | Meta and Ads Manager | Attribution windows, account time zones, and figures from the last 7 days still rising |
   | Channel data and <OMS_SYSTEM> | Reconcile the same scope when OMS data is available. Disclose any missing source |

5. **Conclude.** Name the specific cause and which figure to use for each purpose. If the definition is not standardized, recommend documenting it in `metrics.md`.

## 4. Funnel

- **Meta website:** impressions → link clicks → page views → (add to cart → checkout, only if Pixel records them) → website purchases. Use `meta_funnel`. Avoid inventing steps Pixel does not track.
- **Meta Messenger:** conversation → reply received → order created in conversation → on-Meta purchase. Use `cost_per_conversation` and `conversation_to_order_pct`.
- **TikTok Shop:** product impressions → clicks → orders. Use the `gmv_drivers` finding in `tts_insights` to identify the driver. By product, use `top_products` (`click_to_order_pct`, `sort_by: "low_conversion"`). By day, use `tts_sales_mix`.
- Rank drop-offs by **absolute volume lost × value** as well as rates. Compare funnels across accounts, campaigns, or products in the same category to see where underperformers diverge from stronger groups.

## 5. Trends and seasonality

- Review at least 28 days of daily figures, ideally with the comparable prior-year sale period. Disclose year-over-year comparison limits when history is missing.
- **Day of week.** Compare Mondays with Mondays. Use `granularity: "week"` to smooth the series.
- **Sales events** distort averages. Separate sale periods when comparing baseline performance.
- **Anomalies** (`anomalies`) are signals to investigate. Cross-check the sale calendar and change logs before identifying a problem.
- **Do not forecast** without at least 2 seasonal cycles. If the user needs an estimate, give low, base, and high cases and state your assumptions.

## 6. Quantify the impact of a recommendation

1. **Impact type.** Higher sales, lower costs, or reduced risk.
2. **Inputs.** Current level, affected scope, expected change, time horizon, and confidence in each input.
3. **Always give 3 cases** (low, base, high) instead of one figure. State which assumption the result is most sensitive to.
4. **For <COMPANY_NAME>:**
   - **Diminishing returns.** Compare changes in spend with changes in purchase value. Avoid assuming that doubling budgets doubles orders.
   - Use **website and on-Meta ROAS**. Overall ROAS can include offline view-through matches.
   - Without profit margins and return rates, describe the impact on **sales** only. If the user supplies a margin, also calculate profit impact.

### Interpret test results

Adapted from `ads-test` in [claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT) for sales channel and ad data.

- **Identify tests.** Meta campaigns ending in "Test N", such as `…landing.women. Test 6`, are tests. Get figures from `meta_ads_performance` at level `campaign` or `ad`. Group variants with the same SKU, destination, and gender before comparing.
- **Match test conditions.** Use the same dates, optimization objective, and attribution window (see `meta_measurement_check`). A test in a sale week cannot be compared with one in a regular week.
- **Define the primary metric in advance.** For online sales, use cost per website or on-Meta purchase. For awareness, use cost per ThruPlay. Avoid selecting a metric after seeing which variant looks better.
- **Wait for a sufficient sample.** Each variant needs about 50 conversions on the primary metric and at least 7 days to cover a full weekly cycle (provisional). If the sample is insufficient, say so and estimate how much longer to run at the current spend.
- **Avoid stopping early** because one variant leads for the first few days. Early gaps often narrow as the sample grows.
- **Exclude the last 7 days** for purchase comparisons because attribution can still add purchases.
- Report results using §6 with an impact range (low, base, high), confidence, and the next action (scale the winner, run longer, or stop both).
- To measure the causal impact of ads on in-store orders, use Meta Conversion Lift or a geo-split experiment. The MCP backend does not have this data yet.

## 7. Synthesize and rank findings

1. List each finding as a factual statement without interpretation.
2. Turn each finding into an insight: **What it means** for the business → **Why** it happened (the best-supported explanation) → **What to do** (a specific action).
3. **Quantify its size** (VND, orders, percentage of spend). Unquantified findings are observations.
4. Score from 1 to 3 on **impact × confidence × actionability**. Lead with findings high in all three. Place high-impact, low-confidence findings under "Needs validation".
5. If findings conflict, say so and identify the data that would resolve the conflict.
6. **Keep only 3–5 findings** for the reader.

## 8. Executive summary

- **Lead with the conclusion** (pyramid principle). Open each paragraph with a conclusion and a figure, then provide evidence.
- **Context.** Use one paragraph to explain why the analysis was done and why now.
- **3–5 findings**, each with quantified impact and confidence.
- **Specific recommendations.** State what to do, who should do it, the expected outcome, and when. "Optimize ads" is too vague.
- **Decision block.** State what leadership needs to approve, required resources, expected results, and deadline.
- Avoid unnecessary jargon (for "view-through", say "includes people who only saw the ad") and vague hedging.
- For a visual format, use dashboard 6.1 of `kpi-dashboards`.

## 9. Review before sending

- [ ] The answer addresses the question and decision in §1.
- [ ] It states the date range, comparison period of equal length, time zone, and latest date with data.
- [ ] Each GMV metric is qualified. Pixel figures are kept separate from revenue, and marketplace revenue is kept separate from <COMPANY_NAME> revenue.
- [ ] Meta ROAS includes source breakdown and confidence.
- [ ] Figures reconcile. Totals equal their components except for overlapping GMV sources, and recalculated percentages are correct.
- [ ] Conclusions have evidence, and ruled-out hypotheses have reasons.
- [ ] Assumptions are explicit. Impact estimates include low, base, and high cases.
- [ ] Recommendations are specific and actionable.
- [ ] Sources and tool `warnings` are included, along with how unavailable data affects conclusions.
- [ ] Formatting follows `1.234.567 VND`, `3,2%`, DD/MM/YYYY.

## Optional supporting scripts

If the original `nimrodfisher/data-analytics-skills` skills are installed locally (in `~/.claude/skills`) along with pandas and numpy, you can export tool `rows` to CSV and use their scripts: `time-series-analysis/scripts/ts_analyzer.py` (trend, seasonality, forecasting), `root-cause-investigation/scripts/drilldown_analyzer.py` (rank contributions), and `impact-quantification/scripts/confidence_interval.py` (confidence intervals). The MCP tools and direct calculations are sufficient to perform the steps above.

## Academic foundations

### Customer journey attribution models — Eva Anderl et al. (2016), Lloyd S. Shapley (1953)

Click-based rules allocate credit by position. Markov models assess purchase probability when a channel is removed from the journey model. Shapley averages the channel's marginal contributions across the orders in which channels can enter.
Compare ROAS on the same deduplicated orders under first-click, last-click, linear, and time-decay rules. If channel ranks change, name the rule in the finding.
Missing touchpoints make the result assumption-dependent. Assessing incremental orders requires a control.

### Marketing mix modeling (MMM) — Jin et al. (2017)

Regression by region and week can model carryover (adstock) and changes in response with spend.
When quantifying impact, use deduplicated net revenue and channel spend, controlling for price, promotions, and stockouts. When modeling GMV Max separately, exclude its spend from the TikTok total.
If channel spend always changes proportionally, give only aggregate effects and an uncertainty range.

### Advertising response function — Julian L. Simon and Johan Arndt (1980)

On a concave curve, the benefit of each additional unit of spend falls. On an S-shaped curve, the marginal benefit can rise before the inflection point.
When recommending a budget shift, compare incremental contribution profit for Meta and TikTok after allowing the same lag.
**Needs verification** — test for inflection points outside the observed spend range at multiple spend levels with equal observation windows.

### Customer lifetime value (CLV) — Sunil Gupta and Donald R. Lehmann (2003) and Fader, Hardie & Lee (2005a, 2005b)

CLV discounts expected contribution profit to the present. BG/NBD estimates the number of repeat purchases, while Gamma-Gamma estimates the value per transaction.
Compare CLV:CAC between marketplaces and owned channels after fees and returns. Use first-order profit plus discounted repeat-purchase profit to set a CPA ceiling for an incremental new customer by payback period.
When repeat-purchase history is short or cross-channel identifiers are missing, report an estimate range by first-purchase cohort.

### Diffusion of innovations — Everett M. Rogers (1962), Aral and Walker (2011)

Adoption spreads through social relationships over time. In practice, the viral coefficient (K-factor) measures the referral loop.
Within the same first-purchase period, separate customers acquired through Meta and TikTok. Use referral codes to count unique new purchasers in the next generation per purchaser in the previous generation.
Include people who referred no one in the original group. Views and GMV alone cannot measure buyer-level K.

### Customer segmentation (recency, frequency, monetary value — RFM) — Arthur M. Hughes (1994), Fader, Hardie & Lee (2005)

Time since last purchase, purchase frequency, and transaction value describe different aspects of purchase history.
Combine RFM across Shop, web, and POS only when identifiers can be matched reliably. If they cannot, state each channel's scope before comparing repeat-purchase groups.
**Needs verification** — pre-1994 direct mail sources and Shopee Open Platform's current identity masking policy.

### Channel conflict — Louis W. Stern & Adel I. El-Ansary (1977)

When multiple channels serve the same customers but pursue different pricing objectives, sales can shift from one channel to another.
Compare the same SKU by the price customers actually paid after vouchers and shipping. If marketplace orders grow, also examine web orders, in-store orders, and total cross-channel profit.
Opposing trends suggest demand may be shifting and cannot identify which customers switched.

### Marketing funnel (AIDA) — Elias St. Elmo Lewis (1898), C.P. Russell (1921), Edward K. Strong Jr. (1925)

Attention, interest, desire, and action help frame questions about each purchase step. Observed events are only indirect proxies for these states.
In funnel analysis, define the denominator for each rate from impressions to completed orders. If Meta viewers cannot be linked to marketplace buyers, report the two funnel segments separately.
Publication information for Russell's original 1921 issue of *Printers’ Ink* **needs verification**.

### Network effects and word of mouth — Katz & Shapiro (1985), Bass (1969), Chevalier & Mayzlin (2006)

Network value can grow as participation rises. Imitation and buyer reviews are two mechanisms that can affect demand.
After a KOC campaign, compare branded marketplace searches with the baseline and sale calendar. A concurrent increase suggests a possible spillover that should be confirmed.
The original academic source for the digital marketing viral coefficient formula K = average invitations × conversion rate **needs verification**.

### Portfolio theory — Markowitz (1952), Cardozo & Smith (1983), Dorfman & Steiner (1954)

Portfolio risk depends in part on the covariance between components. The sensitivity of demand to advertising and prices helps assess total spend.
Compare shifts in spending across Shopee Ads, Meta, and TikTok using marginal benefits, profit volatility, and how much channels rise or fall together. Treat sale weeks separately when assessing risk.
Applying this to digital ad channels is an extension of the theory. **Needs verification** — specialized sources for formulas to optimize digital channels.

Details and limitations: [docs/research/meta-tiktok-research.md](../../docs/research/meta-tiktok-research.md) · [docs/research/shopee-omnichannel-research.md](../../docs/research/shopee-omnichannel-research.md)

## Content operations frameworks

These frameworks come from operational practice and are used alongside “Academic foundations” above. They are not published academic research.

### Measure content at 3 levels (Media/Brand/Business)


| Level | Question | Metrics |
|---|---|---|
| Media | Do the hook and opening visual attract the right audience? | Views, 3-second views, retention, watch time, shares, new followers |
| Brand | Do viewers remember and trust the channel? | Meaningful comments, channel name recall, unsolicited questions, returning viewers, branded searches |
| Business | What business results does the content drive? | Link/cart clicks, orders, conversion rate, commission by content cluster, CPA |

Use the naming convention `date - channel - product code - track (A1..A5) - hook group` to filter by cluster. Advertise only content that has performed well organically. Set explicit cost thresholds relative to the average to decide whether to pause, maintain, or raise budgets. Each time a campaign is paused, log one line with the reason, what was learned, and what will change next time.

For cross-channel analyses, group metrics at the same level and connect reach to clicks, orders, or commissions for each content cluster.
