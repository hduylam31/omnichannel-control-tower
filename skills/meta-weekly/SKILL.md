---
name: "meta-weekly"
description: "Weekly Meta Ads report covering measurement, performance by account group, funnel, audiences, and actions. Run only when the user invokes this command or explicitly requests a weekly Meta report. Use the meta-ads-expert skill for individual Meta questions."
argument-hint: "[date range, defaults to the most recent 7 days with stable figures]"
disable-model-invocation: true
---

# Weekly Meta report

Read the date range from the text after the command (`$ARGUMENTS`). Accept `YYYY-MM-DD YYYY-MM-DD`, `DD/MM/YYYY DD/MM/YYYY`, `7d`, `30d`, `last week`, `month 9`, and similar inputs. Convert them to `from`/`to` in `YYYY-MM-DD` format in Vietnam time. Default to the last 7 days. If the range overlaps the last 7 days, note that purchase counts can still rise.

Delegate to the `meta-analyst` agent if available, or follow the `meta-ads-expert` skill directly:

1. `data_freshness`.
2. `meta_measurement_check` at level `account`, with a comparison to the previous period of equal length.
3. `meta_ads_performance` at level `campaign`, sort `spend`, `limit: 20`.
4. `meta_funnel` at level `campaign`, `limit: 15`.
5. `meta_audience` with `age_gender` and `placement`.

Include these sections:
1. **Executive summary** in 5 bullets.
2. **Measurement**, including purchase sources and figures that cannot be used for comparison.
3. **Performance by group** (brand, <STORE_GROUP>, <ONLINE_GROUP>, <MARKETPLACE_GROUP>), using metrics appropriate to each group's objective.
4. **Funnel and Messenger.**
5. **Audiences and placements.**
6. **Actions for next week**, including what to turn off, reduce, increase, replace in creative, or fix in measurement. State the provisional thresholds in use.
7. **Data limitations.**

Follow the `present-results` skill. In Claude Code, build a "Weekly Meta" dashboard using the recipe in `kpi-dashboards`. In regular Claude, build an artifact from the template and choose charts using the "Charts for Meta responses" section of `meta-ads-expert`. Still provide a text summary in the response.

If the user requests a file, export to Excel or Word using the corresponding skill when available.

As the final step, invite feedback according to section 8 of the `channel-data-rules` skill. If any tool result in this run includes `csat.due`, use `trigger: "sessions"`. If there is no `due` but a result includes `csat.eligible`, use `trigger: "after_report"`. If there is no `csat` block, skip the invitation.
