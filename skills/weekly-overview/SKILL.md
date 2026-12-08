---
name: "weekly-overview"
description: "Overview of sales channels and advertising (TikTok Shop, Meta Ads), comparing the current period with the previous period and recommending actions. Run only when the user invokes this command or explicitly requests a weekly overview. Use the relevant channel specialist skill for narrow questions about one channel."
argument-hint: "[date range, defaults to the latest 7 days with complete data]"
disable-model-invocation: true
---

# Sales channel overview

Read the date range from the text after the command (`$ARGUMENTS`). Accept `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `last week`, `month 9`, and similar inputs. Convert them to `from`/`to` in `YYYY-MM-DD` format in Vietnam time. Default to the latest 7 days **with complete data** (call `data_freshness` first. TikTok Shop Analytics usually has data only through yesterday).

Follow the `channel-data-rules` skill for data freshness, GMV labels, currency and date formatting, sources, and warnings.

Steps:
1. Use `data_freshness` to finalize the date range.
2. Call `channel_overview` with `compare_previous: true` (granularity `day` for ranges ≤ 14 days, and `week` for longer ranges).
3. Call `tts_insights` for the same range to get precomputed TikTok Shop findings (drivers, sources, products, creators, anomalous days, and marketplace fees). Interpret them using the `tiktok-shop-analyst` skill.
4. Call `meta_measurement_check` (level `account`) for the same range and use only the `summary` section, which contains Meta spend, the purchase value share by source, overall ROAS, and website-only ROAS.

Follow the `present-results` skill and present the analysis with charts:
- Lead with **3 key points** (increases, decreases, and anomalies), each in one sentence with a figure.
- TikTok Shop table for `gmv_orders`, `gmv_analytics`, order count, and average order value, showing the current period, previous period, and percentage change.
- 3–5 TikTok Shop findings from `tts_insights`, each with a chart from the `chart` field.
- Meta table showing spend, overall ROAS, website-only ROAS, and offline order share.
- Data limitations.

As the final step, invite feedback according to section 8 of the `channel-data-rules` skill. If any tool result in this run includes `csat.due`, use `trigger: "sessions"`. If there is no `due` but a result includes `csat.eligible`, use `trigger: "after_report"`. If there is no `csat` block, skip the invitation.
