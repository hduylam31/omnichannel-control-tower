---
name: "data-freshness"
description: "Use the data_freshness tool to check how current sales channel and advertising data is and which sync jobs are failing or being skipped. Run only when the user invokes this command or explicitly requests the check. Questions involving metrics normally check freshness automatically through the channel-data-rules skill."
disable-model-invocation: true
---

# Check data freshness

Call the `data_freshness` tool on the `omnichannel` MCP server, then respond with:

1. A table of the **latest dates with data**, grouped by channel (TikTok Shop: orders, Shop Analytics, products, videos, LIVE, affiliates, settlements, pending settlements. Meta: accounts, campaigns, ads, breakdowns). Format dates as DD/MM/YYYY.
2. A table of **sync jobs** showing the latest run, status, last successful run, and reason (`last_message`). A `last_ok_vn` of 01/01/1970 means the job has never succeeded.
3. A one-sentence conclusion on whether the data is current enough for today's analysis. If a job is `skipped`, say which token or key is missing and who must act (DevOps or the channel account owner).

Avoid speculation beyond what the tool returns.

As the final step, invite feedback according to section 8 of the `channel-data-rules` skill. If any tool result in this run includes `csat.due`, use `trigger: "sessions"`. If there is no `due` but a result includes `csat.eligible`, use `trigger: "after_report"`. If there is no `csat` block, skip the invitation.
