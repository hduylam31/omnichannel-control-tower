---
name: "meta-ads-audit"
description: "Audit the health of <COMPANY_NAME>'s Meta ad accounts (Facebook, Instagram) against a fixed checklist using omnichannel MCP tools. Covers measurement, creative, structure, audiences, delivery, and policy. Each check is marked pass, fail, unable to verify, or not applicable. Report evidence coverage and prioritized actions with measurement windows and rollback conditions. Use when users ask to check, review, or audit Meta accounts, identify problems or what to fix first, or get an overall assessment rather than a response about one metric."
argument-hint: "[date range, defaults to the last 30 days] [account_id or group: brand, <STORE_GROUP>, <ONLINE_GROUP>, <MARKETPLACE_GROUP>]"
---

# Meta account health audit for <COMPANY_NAME>

The method (checklist categories, statuses, evidence coverage, and recommendation requirements) is adapted from [claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT). Checks, thresholds, and interpretations are illustrative and based on the tools currently available in the MCP backend.

Use with:
- `meta-ads-expert` for measurement pitfalls, objective-based evaluation, and provisional thresholds.
- `channel-data-rules` for data and formatting rules.
- `present-results` for presenting 2 or more findings.

Read `references/checklist.md` before calling tools. In Claude Code, the path is `${CLAUDE_PLUGIN_ROOT}/skills/meta-ads-audit/references/checklist.md`.

## When to use this skill

For **one** metric or campaign ("How is the ROAS for <AD_ACCOUNT_NAME>?", "Which campaigns waste spend?"), use `meta-ads-expert`. Use this checklist for overall questions such as "Audit the Meta account", "What's wrong with the online account?", or "What should we fix first?"

## Workflow

1. **Set the scope.**
   - Default date range: the last 30 days. For checks that rely on purchases, exclude the last 7 days because purchase counts can still rise under 7-day click attribution.
   - Audit one account (`account_id`), one group by prefix (brand, <STORE_GROUP>, <ONLINE_GROUP>, <MARKETPLACE_GROUP>), or all accounts. For `<RECRUITMENT_GROUP>`, run policy checks only.
2. **Call tools by category**, once per category, then reuse the results for all checks in that category:

   | Order | Tool | Purpose |
   |---|---|---|
   | 1 | `data_freshness` | Freshness check |
   | 2 | `meta_measurement_check` with `level: "account"`, adding `level: "campaign"` as needed | Measurement |
   | 3 | `meta_funnel` with `level: "campaign"` | Measurement, delivery |
   | 4 | `meta_ads_performance` with `level: "adset"` and `level: "ad"`, each with `limit: 25` | Structure, creative |
   | 5 | `meta_ad_settings` with `level: "campaign"`, `"adset"`, and `"ad"`, passing `ids` from step 4. Use `limit: 15` for `adset` and `ad` | Structure, audiences, policy |
   | 6 | `meta_ad_creatives`, `meta_video_performance`, `meta_asset_performance` for the highest-spend ads | Creative |
   | 7 | `meta_trend` for the highest-spend campaigns | Creative fatigue |
   | 8 | `meta_audience` with `age_gender` and `placement` | Audiences, delivery |
   | 9 | `meta_account_health`, `meta_ad_policy_issues` with `only_spending: true`, `meta_learning_status`, `meta_audience_inventory` | Account status, policy, learning phase, audiences |

   Usually 10–15 calls are enough. Avoid repeating the same tool with identical parameters. For large accounts, investigate only campaigns accounting for about 80% of spend.

   **Keep each result short.** Claude Code saves results longer than about 45.000 characters to a file, while Claude chat may truncate them and interrupt the audit. Use `limit: 25` for `meta_ads_performance` at `ad` or `adset` and `limit: 40` at `campaign`. `meta_ad_settings` is longer (about 2.200 characters per row at `adset`), so use `limit: 15` at `ad` or `adset`. The tool sorts by descending spend, so the first rows already show the highest spend. If more rows are needed, use `offset` set to `page.next_offset` or filter subsequent calls by high-spend `account_id` or `campaign_id`. Keep `limit` unchanged. When `page.has_more` is `true`, the list is incomplete, so avoid treating it as the full campaign or creative count. If the result is still saved to a file, use Read or Grep to read it without running a script.

   The four tools in step 9 read account snapshots taken hourly by a job on the pod. If a tool returns `snapshot_available: false` (the job has yet to finish its first run) or an error, mark CT03, CT06, TD04, TD05, and CS01 **unable to verify** because "no account snapshot is available yet", then continue with the remaining checks. Avoid quoting ClickHouse errors verbatim.
3. **Score each check** using `checklist.md`. Give each check exactly one of four statuses:
   - **Pass.** Evidence is available and falls within the threshold.
   - **Fail.** Evidence is available and exceeds the threshold. Name what failed and how much spend was affected.
   - **Unable to verify.** The MCP backend lacks data, a tool failed, or the sample is too small to draw a conclusion. Specify what is missing.
   - **Not applicable.** The check does not apply to the account group (for example, hook rate for an account with no video ads).

   Avoid guessing. If data is unavailable, mark **unable to verify** even if it would "probably pass".
4. **Calculate evidence coverage.** Severity weights: critical 5, high 3, medium 1, informational 0.

   Coverage = total weight of passed or failed checks ÷ total weight of applicable checks (exclude those marked not applicable).

   | Coverage | What to conclude |
   |---|---|
   | At least 80% | An overall account assessment is supported |
   | 60–79% | Give a provisional assessment and specify categories that still lack evidence |
   | Below 60% | Omit an overall assessment. Report only failed and unverifiable checks |

   **Omit an overall 0–100 score.** Two accounts with the same score can have very different problems. A total also obscures unverifiable checks. Count checks by status within each category.
5. **Prioritize** failed checks by **weight × affected spend**. Critical measurement checks always come first because measurement errors invalidate subsequent conclusions.
6. **Write recommendations** for up to the top 5 checks using the requirements below.

## Recommendation requirements

Every recommendation must include all of the following. Incomplete entries are observations.

| Component | Content |
|---|---|
| Evidence | Figures, date range, tool, and target (account, campaign, creative) |
| Benchmark | Previous period of equal length, account average, or the provisional threshold used |
| Mechanism | How the action should change the metric |
| Confidence | High, medium, or low, based on `meta_measurement_check` and sample size |
| Action | A concrete, small, reversible step. Pause without deleting, reduce a portion of the budget without fully stopping it, or test on one group before applying it to the account |
| Measurement window | When to review and which metric to use. For purchases, allow at least 7 days after the change plus 7 days for attribution |
| Rollback condition | Which metric must deteriorate and by how much to trigger reversal |

The MCP backend is read-only. Marketing implements actions in Ads Manager.

## Response structure

1. **Key conclusion** in 2–3 sentences with coverage and scope reviewed.
2. **Summary table by category** with counts for pass, fail, unable to verify, and not applicable.
3. **Failed checks** in priority order, with check ID, target, figures, and affected spend.
4. **Up to 5 priority actions** meeting the recommendation requirements.
5. **Unable to verify.** List checks and missing data by unavailable source (Events Manager, audience overlap, Marketing figures).
6. **Limitations.** Date range, source (Meta Insights via ClickHouse), tool `warnings`, and which thresholds are provisional.

Format currency as `1.234.567 VND` and dates as DD/MM/YYYY.

## Charts and colors

Always include a visual presentation following `present-results`. Use consistent status colors: green for **pass**, red for **fail**, yellow for **unable to verify**, and gray for **not applicable**. Always pair color with text or an icon.

**Claude Code dashboard with `dashboard.mjs`** (section 4 of `present-results`):

| Order | Block | Content |
|---|---|---|
| 1 | KPI | Evidence coverage (`pct`), failed check count, spend affected by failed checks (`vnd`), spend in scope (`vnd`, `up_is_good: null`) |
| 2 | `insights` | Critical `meta_account_health` flags first (`warning`, with resolution links in the text), then key conclusions (`finding` with `confidence`), 5 priority actions (`action`), and important unverifiable checks (`warning`) |
| 3 | `stacked_bar` "Checks by status" | `categories` are the 6 categories. Order the 4 segments Pass (`tone: "good"`), Fail (`"critical"`), Unable to verify (`"warning"`), and Not applicable (`"neutral"`) |
| 4 | `bar` "Affected spend" | One row per failed check with label `ID – check name`, `format: "vnd"`, sorted descending |
| 5 | `table` "Checklist" | Columns ID, Category, Check, Severity, Status (`format: "status"`), Target, Figure, Affected spend (`vnd`) |
| 6 | `warnings`, `sources` | From the tools used. Add a line identifying provisional thresholds |

**Regular Claude artifact from the template** (section 3 of `present-results`):
- Use `kpis` as in block 1 above.
- Make each priority action an `insights` item. Attach a `pareto` `chart` to the first item (cumulative spend affected by failed checks). If there is a creative fatigue trend (ND03), add a `line` `chart` of daily link CTR.
- Show the checklist in Markdown in the response. Use the exact Status labels "Pass", "Fail", "Unable to verify", and "Not applicable".

## Restrictions

- Avoid giving accounts an overall score or A–F grade.
- Mark checks **pass** only when figures are available.
- Evaluate brand or store accounts using metrics other than ROAS and evaluate `<MARKETPLACE_GROUP>` accounts without Pixel purchases (see `meta-ads-expert`).
- Keep Pixel purchase value separate from revenue.
- Explain the consequences before proposing irreversible actions such as deleting campaigns or Pixels or changing attribution windows in bulk.

## When the user runs `/omnichannel-control-tower:meta-ads-audit`

Read the text after the command (`$ARGUMENTS`):
- **Date range.** Accept `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `last week`, `month 9`, and similar inputs. Convert to `from`/`to` in `YYYY-MM-DD` format in Vietnam time. Default to the last 30 days.
- **Scope.** One `account_id` (`act_…` or numeric) or an account group name. If omitted, audit all and organize by group.

Follow the workflow above. Read `references/checklist.md`, call tools in the specified order, score each check, calculate coverage, and prioritize. You may delegate to `meta-analyst` when the scope includes all accounts.

Include:
1. **Key conclusion** in 2–3 sentences, with coverage and scope.
2. **Table by category** covering measurement, creative, structure, audiences, delivery, and policy. Give counts for pass, fail, unable to verify, and not applicable in each category.
3. **Failed checks** ranked by severity × affected spend.
4. **Up to 5 priority actions** with evidence, benchmark, mechanism, confidence, action, measurement window, and rollback condition.
5. **Unable to verify** checks and missing data.
6. **Data limitations.**

Follow the "Charts and colors" section above. In Claude Code, build a dashboard (coverage KPI, stacked bars by status, affected spend, checklist table with colored badges). In regular Claude, use the `present-results` artifact template.

Omit an overall score. If the user requests a file, export Excel or Word with the corresponding skill if available.

When invoked by command, invite feedback as the final step following section 8 of `channel-data-rules`. If any tool result includes `csat.due` or the agent report includes "CSAT: due", use `trigger: "sessions"`. If there is no `due` but a result includes `csat.eligible`, use `trigger: "after_report"`. Without a `csat` block, skip the invitation.

## Academic foundations

### Customer journey attribution models — Eva Anderl et al. (2016), Lloyd S. Shapley (1953)

Click-based rules allocate credit by position. Markov models assess purchase probability when a channel is removed from the journey model. Shapley averages the channel's marginal contributions across the orders in which channels can enter.
Review the view-through and click windows and check for duplicated Meta and OMS orders when matching IDs exist. Compare ROAS across rules using the same set of orders before judging performance.
Missing touchpoints make the result assumption-dependent. Assessing incremental orders requires a control.

### Auction theory — William Vickrey (1961)

In a sealed-bid second-price auction for one item, the highest bidder wins and pays the second-highest bid.
Meta ranks by bid, estimated action rate, and quality. When CPC rises, separate CPM and CTR by the same placement and click type using CPC = CPM / (1.000 × CTR), with decimal CTR.
**Needs verification** — check the payment rules for each product. Average CPM does not reveal competitors' bids.

Details and limitations: [docs/research/meta-tiktok-research.md](../../docs/research/meta-tiktok-research.md)
