---
name: "present-results"
description: "Choose how to present <COMPANY_NAME> sales channel and ad data from omnichannel MCP: a short answer, an answer with charts (an artifact from the plugin template on claude.ai, Claude Desktop, or mobile), an HTML dashboard with dashboard.mjs (Claude Code), or a full data export (csv, json, md) with data_export. Use before answering with TikTok Shop or Meta Ads figures, especially for weekly performance, reasons for changes, overviews, weekly or monthly reports, trends, comparisons across dimensions, or requests mentioning dashboards, charts, reports, or insights."
---

# Present results in a short answer, with charts, or in a dashboard

Use with `channel-data-rules` (data rules), `tiktok-shop-analyst` and `meta-ads-expert` (analysis), `kpi-dashboards` (KPI selection and dashboard catalog), and `channel-analytics` (analysis workflow).

## 1. Choose a format

| Format | When to choose it | Example |
|---|---|---|
| **Short answer** | A single figure, a single comparison, or a yes/no question | "How much did we sell yesterday?", "Is <AD_ACCOUNT_NAME> losing money?" |
| **Analysis with charts** (default when there are findings) | "How is it going?", "Why?", "Anything unusual?", or "What should we promote?" A tool returns an `insights` list with a `chart` field (such as `tts_insights`) | "How is TikTok doing this week?", "Why did the shop decline?", "Anything to watch?" |
| **Dashboard** | An overview, weekly or monthly report, ongoing tracking, or ≥ 3 views with a detailed table | "October Meta overview", "This week's TikTok Shop report" |
| **Data file** | An export, file, download, Excel table, or complete list | "Export the campaign list to Excel", "Export all Shopee reviews this month" (section 8) |

- Follow explicit requests for a `dashboard`, `chart`, or `text only`.
- When deciding between a short answer and charts, use charts if there are 2 or more findings.
- Include findings, limitations, and sources in every format that contains figures.

### Identify the environment

| Environment | How to identify it | How to chart |
|---|---|---|
| **Regular Claude** (claude.ai, Claude Desktop Chat tab, mobile) | No command execution tools (Bash, PowerShell) | Create an HTML artifact from the template (section 3) |
| **Claude Code** | Command execution tools are available | For dashboards, use `dashboard.mjs` (section 4). For analysis with charts, also use the section 3 template and write to `reports/<YYYY-MM-DD>-<title>.html` |

## 2. Findings framework for every format

1. **What happened.** Give 1–2 sentences with figures, a date range, and a benchmark.
2. **Why.** Name a cause only when the data supports it. Otherwise say "There is insufficient data to draw a conclusion" and specify what is needed.
3. **What to do.** Give 1–3 actions and the thresholds in use.
4. **Confidence.** High, medium, or low. For Meta, use `meta_measurement_check`.
5. **Data limitations.** State the date range, sources, and tool `warnings`.

Use terms such as "unusual", "sharp increase", and "steep decline" only with a benchmark, such as the preceding period of equal length (`compare_previous: true` or `channel_overview`), a 28-day average, `anomaly_days` from `tts_insights`, or `anomalies` from `meta_trend`. Avoid subjective judgments.

## 3. Analysis with charts using the artifact template

The `references/insight-artifact.html` template is relative to **this SKILL.md file**. Read it using that relative path. In Claude Code, the full path is `${CLAUDE_PLUGIN_ROOT}/skills/present-results/references/insight-artifact.html`. It includes a default palette, the system font stack, light and dark themes, a mobile layout, and Chart.js pinned at 4.4.1. The text stays readable if the library fails to load.

**If the template cannot be read** (some environments restrict access to skill files), still build an HTML artifact using these exact specifications:
- Chart.js `https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js`; use the system font stack (no web fonts).
- Series colors in order: blue `#2466DB` (dark `#6EA0FF`), orange `#E8743B`, teal `#2e8f8a` (`#46b8b1`), purple `#8a5cc7` (`#b48ae0`), and gray for "Other". Use `#1e8e5a` for increases and `#c8463d` for decreases.
- Dark theme through `prefers-color-scheme`, 980px maximum width, 16px margins, and a wrapping KPI grid.
- Render each `chart` type as described below. Use Vietnamese formatting for money (billions, millions, VND) and DD/MM for dates.

If the environment cannot read the file, mention it in one sentence so the plugin maintainer can address it.

Steps:

1. Read the template. **Keep the `<style>` section and script below "Do not edit below this line" intact.** Replace only the `DATA` object.
2. Fill in `DATA`:
   - `title`, `subtitle` (date range, comparison period, "data through <full_data_through>", source), and `lead` (1–2 sentences of conclusions).
   - `kpis`: 2–4 key figures, following the section 4 conventions for `format`, `delta_pct`, and `up_is_good`.
   - `insights`: 3–5 selected findings, each with `title`, `text` (figures and cause), `action`, and `confidence`. **Copy the finding's `chart` field exactly** from the tool without recalculating it.
   - `warnings` and `sources` from the tool.
3. In regular Claude, create the HTML artifact from the completed file. In Claude Code, write it to a file and give it to the user.
4. Include a text summary in the answer, following the relevant analysis skill's template, since the reader may not open the artifact.

Supported `chart` types:

| `chart.type` | Visualization | Required data |
|---|---|---|
| `waterfall` | Waterfall from previous period through each driver to current period | `labels`, `values` (first and last are totals, intermediate values are contributions) |
| `stacked_area` | Daily stacked area chart with up to the 4 largest sources and "Other" | `labels` (dates), `series[{name, data}]` |
| `line_anomaly` | Actual line, dashed baseline, anomalous dates in red | `labels`, `series` (actual, baseline), `flags` |
| `bar_diverging` | Green horizontal bars for increases and red for decreases | `labels`, `values` |
| `pareto` | Horizontal bars with cumulative percentages in the labels | `labels`, `values`, `cumulative_pct` |
| `line` | Daily line chart with automatic recognition of percentage series | `labels`, `series[{name, data}]` |

Show findings without `chart` (such as `content_highlights`) as text only. Omit charts for unrecognized types.

For tools that do not return `chart` yet (Meta, `top_products`, etc.), build `chart` from their figures using the table above. For example, use `bar_diverging` to rank changes and `line` for a daily series.

## 4. Dashboard in Claude Code from a JSON specification

Use the script to render dashboard HTML. Get the figures from the tools, fill in the specification, and run:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/dashboard.mjs" <spec.json>
```

The script writes `reports/<YYYY-MM-DD>-<title>.html` in the working directory and prints the path. Override it with `--out <file>`. When the specification is invalid, the script reports individual errors. Correct them and rerun it. Save the specification to a temporary file outside the user's directory. Open or deliver the HTML file and summarize the 3 key points in the response.

In regular Claude, where the script cannot run, use the section 3 template and add KPIs and findings in dashboard order (KPIs → findings → charts → limitations and sources). Put long detail tables in the response as Markdown.

### Specification

```json
{
  "title": "Meta Ads: Measurement check",
  "subtitle": "How reliable is Pixel ROAS?",
  "period": { "from": "<START_DATE>", "to": "<END_DATE>" },
  "compare_period": { "from": "<PREVIOUS_PERIOD_START_DATE>", "to": "<PREVIOUS_PERIOD_END_DATE>" },
  "kpis": [
    { "label": "Spend", "value": 0, "format": "vnd", "delta_pct": 0, "up_is_good": null, "delta_label": "vs. previous period" },
    { "label": "Website-only ROAS", "value": 0.2, "format": "ratio", "delta_pct": -20, "note": "Does not represent confirmed revenue" }
  ],
  "blocks": [
    { "type": "insights", "title": "Key findings", "items": [
      { "kind": "finding", "text": "…", "confidence": "medium" },
      { "kind": "action", "text": "…" },
      { "kind": "warning", "text": "…", "confidence": "high" } ] },
    { "type": "line", "title": "Daily spend", "format": "vnd", "x": ["<DATE_1>", "<DATE_2>"], "series": [ { "name": "Spend", "values": [0, 0] } ] },
    { "type": "stacked_bar", "title": "Breakdown by source", "normalize": true, "format": "vnd", "categories": ["Account A"], "series": [ { "name": "Offline", "values": [90] }, { "name": "Website", "values": [10] } ] },
    { "type": "bar", "title": "Website ROAS by account", "format": "ratio", "items": [ { "label": "Account A", "value": 0.4, "note": "Overall ROAS 12" } ] },
    { "type": "table", "title": "Details", "columns": [ { "key": "name", "label": "Account" }, { "key": "spend", "label": "Spend", "format": "vnd" } ], "rows": [ { "name": "Account A", "spend": 1000 } ] }
  ],
  "warnings": ["…tool warnings…"],
  "sources": ["…tool source…"]
}
```

- `format`: `vnd`, `number`, `pct` (the value is already a percentage, e.g. 3.2), `ratio`, `text`, `date`. A `table` column also accepts `status`. The values `Pass`, `Fail`, `Unable to verify`, and `Not applicable` display as colored badges with icons (green ✓, red ▲, yellow !, gray –). Use this for the `meta-ads-audit` checklist table.
- A `stacked_bar` segment can use `tone` (`good`, `critical`, `warning`, `neutral`) to use a status color in place of a series color. Use this only for status segments (such as counts of passed or failed checks), and use regular series colors for other breakdowns.
- `up_is_good`: `true` (default), `false` when higher is worse (cost per purchase, CPM), and `null` when neutral (spend).
- Replace the 0 values in the sample with raw numbers from the tools. Keep the JSON number type. The script applies Vietnamese number formatting.
- Use Vietnamese number formatting in `text`, `note`, and `subtitle`: `101,7%`, `2,5 billion VND`, and DD/MM/YYYY dates.

## 5. Chart rules

The template and script implement these rules, but you still need to choose the correct type.

- **For one figure, use a KPI** without a chart. Use up to about 6 KPIs.
- **For a time trend**, use `line` with up to 4 series **in the same unit**. Split different units (such as spend and CTR) into separate charts. Never use dual axes.
- **For a ranking**, use `bar` with up to 25 rows, sorted in the intended reading order. Put the remaining rows in a `table`.
- **For parts of a total**, use `stacked_bar` (`normalize: true` to compare shares), with up to 4 segments. Group the rest as "Other".
- **Keep colors consistent by entity.** Give each series (for example, "In-store (offline)") the same position in `series` across dashboard charts.
- Every dashboard **must include** `warnings` and `sources` from the tools called.

## 6. Standard dashboard catalog

The `kpi-dashboards` skill covers KPI selection, specifications, and 6 standard <COMPANY_NAME> dashboards (monthly executive, Meta measurement, weekly Meta, TikTok Shop overview, content, and finance). Metric definitions are in `references/metrics.md` in the `kpi-dashboards` skill (in Claude Code: `${CLAUDE_PLUGIN_ROOT}/skills/kpi-dashboards/references/metrics.md`). Write dashboard findings using the synthesis section of `channel-analytics`.

## 7. Restrictions

- Use the section 3 template or section 4 script for chart HTML and CSS.
- Keep the template's colors, font, and library.
- Keep the figures in tool-provided `chart` objects as returned.
- Include findings, limitations, and sources in every dashboard.
- Keep series with different units on separate charts. Avoid labeling every data point.
- Avoid labeling Pixel figures as revenue or using unqualified "GMV" (see `channel-data-rules`).

## 8. Data files with `data_export` (since 0.7.0)

When the user needs row-level data for independent processing, export a file with `data_export`. Avoid pasting long tables into the response or building files from analytics tool output, which aggregates figures, truncates text, and limits rows.

- **Choose a format.** Use `csv` (default) for Excel or Google Sheets, `json` for developers, other tools, or long IDs (Meta, TikTok) that Excel might round, and `md` for pasting into a document.
- **Choose columns.** Pass `columns` if only certain columns are needed. If the available columns are unclear, call with `dry_run: true` first.
- **Present the export.** In one sentence say what the file contains (table, row count, date range, filters), give the `file.url` link, state its expiration time (`file.expires_at_vn`), then list `warnings`. When `content` is provided (small files), you can also show a short table. Always provide the link.
- **For both analysis and a file**, analyze with the analytics tools as in sections 1–3, then include the link at the end.
- **Restrictions.** Keep links out of widely visible locations and export buyer identifiers only when explicitly requested. Describe the file as raw data, which lacks the exclusions applied by the analytics tools, and avoid calling it "official figures".

## Academic foundations

### Two-sided markets — Jean-Charles Rochet & Jean Tirole (2003, 2006)

A marketplace can subsidize one side to attract the other, so GMV can rise while the shop receives less.
If GMV rises faster than payouts, explain the gap through fees, shop-funded vouchers, and orders pending reconciliation. Identify who funded the promotion before judging whether the shop benefited.
**Needs verification** — check fee schedules, deductions by shop type, and reconciliation cycles in Shopee Seller Center.

### Customer lifetime value (CLV) — Sunil Gupta and Donald R. Lehmann (2003) and Fader, Hardie & Lee (2005a, 2005b)

CLV discounts expected contribution profit to the present. BG/NBD estimates the number of repeat purchases, while Gamma-Gamma estimates the value per transaction.
When the first order loses money, report realized profit separately from expected repeat-purchase profit, alongside the payback period and CLV:CAC range. Note which customers lack sufficient follow-up so readers can assess the acquisition decision.
When repeat-purchase history is short or cross-channel identifiers are missing, report an estimate range by first-purchase cohort.

### Channel conflict — Louis W. Stern & Adel I. El-Ansary (1977)

When multiple channels serve the same customers but pursue different pricing objectives, sales can shift from one channel to another.
When Shopee grows while web sales decline, show both trends with total cross-channel profit and the effective price of the same SKU. If there is evidence the channels are competing for the same customers, suggest testing channel-specific product bundles and reevaluating.
Opposing trends suggest demand may be shifting and cannot identify which customers switched.

### Price elasticity of demand — Alfred Marshall (1890)

Elasticity measures the percentage change in demand for a 1% price change, holding other factors constant.
When reporting voucher results, show fulfilled sales volume alongside total contribution profit. If volume rose and profit fell, explain that the additional orders did not offset the lost profit per order.
Double-date sales can pull orders forward or back from adjacent weeks. Review the full period surrounding the sale.

### Service quality (SERVQUAL / RATER) — Parasuraman, Zeithaml & Berry (1985, 1988)

The gap between perceptions and expectations is examined across five dimensions: tangibles, reliability, responsiveness, assurance, and empathy.
When explaining negative reviews, pair review themes with the corresponding return reasons or late-delivery figures. State where responsibility between the shop and the carrier is still unclear.
Reviews reflect the post-purchase experience only. **Needs verification** — check Shop Health Score criteria, weights, and penalty thresholds in Seller Center.

### Portfolio theory — Markowitz (1952), Cardozo & Smith (1983), Dorfman & Steiner (1954)

Portfolio risk depends in part on the covariance between components. The sensitivity of demand to advertising and prices helps assess total spend.
Present two budget options with the same total spend, expected profit on incremental spend, and the decline that can be tolerated. Explain the impact if several channels decline in the same week.
Applying this to digital ad channels is an extension of the theory. **Needs verification** — specialized sources for formulas to optimize digital channels.

Details and limitations: [docs/research/shopee-omnichannel-research.md](../../docs/research/shopee-omnichannel-research.md)
