---
name: "tiktok-ads-audit"
description: "Audit the health of <COMPANY_NAME>'s TikTok Ads accounts (standard ads and GMV Max) against a fixed checklist using omnichannel MCP tools. Covers measurement, creative, structure and budget, delivery and audiences, GMV Max, and policy. Each check is marked pass, fail, unable to verify, or not applicable. Report evidence coverage and prioritized actions with measurement windows and rollback conditions. Use when users ask to check, review, or audit TikTok Ads accounts, identify problems or what to fix first, or get an overall assessment rather than a response about one metric."
argument-hint: "[date range, defaults to the last 30 days] [advertiser_id]"
---

# TikTok Ads account health audit for <COMPANY_NAME>

Follow the same method as `meta-ads-audit` (four statuses, evidence coverage, and recommendation requirements). The checklist was adapted from the TikTok section of [claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT, version 17/10/2026). The original lists check names only. Thresholds, checks, and interpretations here are illustrative and based on the MCP backend's 4 TikTok Ads tools.

Use with:
- `tiktok-ads-analyst` for the two ad types and interpretation of GMV Max ROI and `gross_revenue`.
- `channel-data-rules` for data and formatting rules.
- `present-results` for presenting 2 or more findings.

Read `references/checklist.md` before calling tools. In Claude Code, the path is `${CLAUDE_PLUGIN_ROOT}/skills/tiktok-ads-audit/references/checklist.md`.

## When to use this skill

For **one** metric or campaign ("How much did TikTok Ads spend this week?", "Is GMV Max profitable?"), use `tiktok-ads-analyst`. Use this checklist for overall questions such as "Audit the TikTok Ads account", "What's wrong with TikTok Ads?", or "What should we fix first?"

## Workflow

1. **Set the scope.**
   - Default date range: the last 30 days. Exclude today because data is incomplete.
   - Audit one advertiser (`advertiser_id`) or all advertisers. GMV Max is available only on <GMV_MAX_ACCOUNT_NAME>. Mark the GMV Max category not applicable for others.
2. **Call tools by category**, once per category, then reuse the results for all checks in that category:

   | Order | Tool | Purpose |
   |---|---|---|
   | 1 | `data_freshness` | DL01 |
   | 2 | `tiktok_ads_trend` with `compare_previous: true`, `by_advertiser: true` | Spend overview for standard ads and GMV Max, and top-spending advertisers |
   | 3 | `tiktok_ads_performance` with `level: "advertiser"` | DL02 |
   | 4 | `tiktok_ads_performance` with `level: "campaign"`, `limit: 100` (if `page.has_more`, call again with `offset: 100`) | DL03, CT01–CT03, PP04 |
   | 5 | `tiktok_ads_performance` with `level: "ad"`, `compare_previous: true`, `limit: 20` | ND01–ND06, CS01 |
   | 6 | `tiktok_ads_audience` with `breakdown` set to `placement`, `hour`, then `age_gender` | PP01–PP03 |
   | 7 | `tiktok_ads_gmv_max` with `group_by` set to `campaign`, `week`, then `promotion_type` | GM01–GM03 |

   Usually 9–11 calls are enough. Avoid repeating the same tool with identical parameters. When auditing many advertisers, run steps 5 and 6 individually for the advertisers that account for about 80% of standard ad spend.

   **Keep each result short.** Claude Code saves results longer than about 45.000 characters to a file, while Claude chat may truncate them and interrupt the audit. The `ad` level with `compare_previous` returns about 1.600 characters per row, so set `limit: 20` in step 5. The tool sorts by descending spend, so the first rows already show the highest-spend creatives. If more rows are needed (for example, ND01 needs every creative in a high-spend group), use `offset` set to `page.next_offset` or filter by `advertiser_id` or `campaign_id` on the next call. Keep `limit` unchanged. When `page.has_more` is `true`, the list is incomplete, so avoid treating it as the full campaign, group, or creative count. If the result is still saved to a file, use Read or Grep to read it without running a script.

   If a tool returns no data, reports an error, or warns of missing sync data, mark the dependent checks **unable to verify**, explain why, and continue with the remaining checks.
3. **Score each check** using `checklist.md`. Give each check exactly one of four statuses:
   - **Pass.** Evidence is available and falls within the threshold.
   - **Fail.** Evidence is available and exceeds the threshold. Name what failed and how much spend was affected.
   - **Unable to verify.** The MCP backend lacks data, a tool failed, or the sample is too small to draw a conclusion. Specify what is missing.
   - **Not applicable.** The check does not apply in scope (for example, DL03 for an advertiser running only `VIDEO_VIEWS`).

   Avoid guessing. If data is unavailable, mark **unable to verify** even if it would "probably pass".
4. **Calculate evidence coverage.** Severity weights: critical 5, high 3, medium 1, informational 0.

   Coverage = total weight of passed or failed checks ÷ total weight of applicable checks (exclude those marked not applicable).

   | Coverage | What to conclude |
   |---|---|
   | At least 80% | An overall account assessment is supported |
   | 60–79% | Give a provisional assessment and specify categories that still lack evidence |
   | Below 60% | Omit an overall assessment. Report only failed and unverifiable checks |

   Checks that are always **unable to verify** (ND07, CT04, PP05, CS02, total weight 10) keep coverage below 100%. The current MCP backend typically supports only about 65–75% coverage, so the result is a **provisional assessment**. Explain that these gaps reflect missing backend data and do not indicate account problems.

   **Omit an overall 0–100 score.** Count checks by status in each category.
5. **Prioritize** failed checks by **weight × affected spend**. Critical measurement checks always come first.
6. **Write recommendations** for up to the top 5 checks using the requirements below.

## Recommendation requirements

Every recommendation must include all of the following. Incomplete entries are observations.

| Component | Content |
|---|---|
| Evidence | Figures, date range, tool, and target (advertiser, campaign, creative) |
| Benchmark | Previous period of equal length, advertiser median, or the provisional threshold used |
| Mechanism | How the action should change the metric |
| Confidence | High, medium, or low depending on sample size and tool warnings |
| Action | A concrete, small, reversible step. Pause without deleting, reduce a portion of the budget without fully stopping it, or replace creative in one group first |
| Measurement window | When to review and which metric to use. For views and engagement, allow at least 7 days after the change. For GMV Max, allow at least 7 days and at least 30 orders |
| Rollback condition | Which metric must deteriorate and by how much to trigger reversal |

The MCP backend is read-only. Marketing implements actions in TikTok Ads Manager.

## Response structure

1. **Key conclusion** in 2–3 sentences with coverage, scope reviewed, and total spend (standard ads and GMV Max).
2. **Summary table by category** with counts for pass, fail, unable to verify, and not applicable.
3. **Failed checks** in priority order, with check ID, target, figures, and affected spend.
4. **Up to 5 priority actions** meeting the recommendation requirements.
5. **Unable to verify.** List checks and missing data, grouped by the unavailable source (Events Manager, ad group settings, advertiser status, video attributes).
6. **Limitations.** Date range, source (TikTok API for Business via ClickHouse), tool `warnings`, and which thresholds are provisional.

Format currency as `1.234.567 VND` and dates as DD/MM/YYYY.

Follow the charts and colors section of `meta-ads-audit` (dashboard in Claude Code, artifact in regular Claude), substituting the 6 categories in this checklist for the 6 Meta categories. Add a line chart for creative fatigue trends (ND05) or weekly GMV Max ROI (GM02).

## Restrictions

- Avoid giving accounts an overall score or A–F grade.
- Mark checks **pass** only when figures are available.
- Evaluate `VIDEO_VIEWS` and `REACH` ads using metrics other than orders and revenue.
- Avoid calling GMV Max ROI profit, comparing it to Meta ROAS, or adding `gross_revenue` to TikTok Shop figures.
- Compare within the advertiser instead of using industry-wide CTR, CPM, or cost thresholds.
- Avoid treating unused new features (Smart+, Search Ads, etc.) as errors.
- Explain the consequences before proposing irreversible actions such as deleting campaigns or creatives with good historical performance.

## When the user runs `/omnichannel-control-tower:tiktok-ads-audit`

Read the text after the command (`$ARGUMENTS`):
- **Date range.** Accept `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `last week`, `month 9`, and similar inputs. Convert to `from`/`to` in `YYYY-MM-DD` format in Vietnam time. Default to the last 30 days.
- **Scope.** One `advertiser_id` (numeric ID). If omitted, audit all and group by advertiser.

Follow the workflow above. Read `references/checklist.md`, call tools in the specified order, score each check, calculate coverage, and prioritize. You may delegate to `tiktok-ads-agent` when the scope includes all advertisers.

Include:
1. **Key conclusion** in 2–3 sentences, with coverage, scope, and total spend (standard ads and GMV Max).
2. **Table by category** covering measurement, creative, structure and budget, delivery and audience, GMV Max, and policy. Give counts for pass, fail, unable to verify, and not applicable in each category.
3. **Failed checks** ranked by severity × affected spend.
4. **Up to 5 priority actions** with evidence, benchmark, mechanism, confidence, action, measurement window, and rollback condition.
5. **Unable to verify** checks and missing data.
6. **Data limitations.**

Follow this skill's format. In Claude Code, build a dashboard (coverage KPI, stacked bars by status, affected spend, checklist table with colored badges). In regular Claude, use the `present-results` artifact template.

Omit an overall score.

When invoked by command, invite feedback as the final step following section 8 of `channel-data-rules`. If any tool result includes `csat.due` or the agent report includes "CSAT: due", use `trigger: "sessions"`. If there is no `due` but a result includes `csat.eligible`, use `trigger: "after_report"`. Without a `csat` block, skip the invitation.

## Academic foundations

### Repetition and ad wear-out — Schmidt and Eisend (2015)

Repeated exposure can improve recall initially, but response to a creative can decline with continued repetition.
For videos with impression and reach data, review frequency, CTR, and CPA across periods of equal length. Compare old and new creatives or test two frequency caps when the objective supports them, keeping budgets comparable.
**Needs verification** — test wear-out thresholds and frequency caps by objective locally.

### Auction theory — William Vickrey (1961)

In a sealed-bid second-price auction for one item, the highest bidder wins and pays the second-highest bid.
TikTok describes ranking by bid and relevance. For ads with enough data, compare CPC = CPM / (1.000 × CTR) for the same click type and placement, using decimal CTR.
**Needs verification** — check the payment rules for each product. Average CPM does not reveal competitors' bids.

### Sequential learning and GMV Max (multi-armed bandit) — Herbert Robbins (1952)

Testing new options informs future delivery, while favoring options with positive signals makes use of current results.
Check when objectives changed against order lag before concluding that a campaign is learning poorly. Product GMV Max ROI divides gross revenue from paid and organic orders by ad spend. Estimate baseline sales and variable costs to assess incremental profit.
**Needs verification** — the internal algorithm, which bandit GMV Max uses, and the threshold at which a product exits learning.

Details and limitations: [docs/research/meta-tiktok-research.md](../../docs/research/meta-tiktok-research.md)
