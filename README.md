<p align="center"><img src="assets/brand/readme-banner.svg?v=2" alt="Omnichannel Control Tower" width="100%"></p>

# <img src="logo.png?v=2" alt="W4" width="44" align="absmiddle"> Omnichannel Control Tower

![Commercial license](https://img.shields.io/badge/license-commercial-2466DB) ![Version 1.0.0-outsource](https://img.shields.io/badge/version-1.0.0--outsource-193D77) ![16 skills](https://img.shields.io/badge/skill-16-2466DB) ![3 agents](https://img.shields.io/badge/agent-3-193D77)

## Architecture

<p align="center"><img src="assets/brand/architecture-diagram.svg?v=2" alt="Architecture: data sources, MCP backend, plugin, and outputs" width="100%"></p>

## Outsource v1 edition

A Claude plugin for analyzing sales and advertising channels. Version `1.0.0-outsource` includes 16 skills, 3 agents, an HTML dashboard generation script, and chart templates.

<p align="center"><img src="assets/brand/skill-map.svg?v=2" alt="Map of the 16 skills and 3 agents, and how they relate" width="100%"></p>

| Task | Skills |
|---|---|
| Authorize apps and connect channels | `app-registration-setup`, `tiktok-connect` |
| Check which dates have complete data, review metric rules, and analyze causes | `data-freshness`, `channel-data-rules`, `channel-analytics` |
| Analyze Meta Ads and prepare weekly reports | `meta-ads-expert`, `meta-ads-audit`, `meta-weekly` |
| Analyze TikTok Shop, TikTok Ads, and channel content | `tiktok-shop-analyst`, `tiktok-ads-analyst`, `tiktok-ads-audit`, `tiktok-channel-insights` |
| Analyze Shopee and summarize results across channels | `shopee-analyst`, `weekly-overview` |
| Design KPIs and present results | `kpi-dashboards`, `present-results` |

Three agents handle multistep questions for their respective channels: `meta-analyst`, `tiktok-shop-agent`, and `tiktok-ads-agent`. The `references/` directories contain metric dictionaries, two audit checklists, and HTML templates. The `scripts/dashboard.mjs` script builds a dashboard from a JSON specification as described in the `present-results` skill.

## How a question is answered

<p align="center"><img src="assets/brand/question-sequence.svg?v=2" alt="Sequence: a question goes through a skill and MCP tools, then comes back as a report" width="100%"></p>

## Install with Claude Code

<p align="center"><img src="assets/brand/setup-flow.svg?v=2" alt="Setup flow: from app registration to the first question" width="100%"></p>


1. Extract or copy the entire plugin directory, including `.claude-plugin/` and `.mcp.json`.
2. In `.mcp.json`, replace `<YOUR_MCP_DOMAIN>` with the domain of the backend that serves the HTTPS `/mcp` endpoint. Keep the server name `omnichannel` to match the skills. The `tiktok-organic-social` server is a separate connection that the TikTok channel owner authorizes when needed.
3. Run `claude --plugin-dir "<PLUGIN_DIR>"`. In your Claude Code session, open `/mcp` to check connectivity and authenticate as required by the server.
4. Enter `/omnichannel-control-tower:app-registration-setup` for instructions on authorizing data sources. Once the backend is running, use `/omnichannel-control-tower:data-freshness` to check which date range has complete data before running `/omnichannel-control-tower:weekly-overview`.

## What you need to supply

- The MCP backend that reads channel data is sold or built separately. Build or purchase the API connectors, synchronize the data, and implement the exact tool names, parameters, result fields, and warnings the skills use. “Hub” in the documentation refers to your deployment’s backend.
- Audit thresholds and benchmarks are general examples. Calibrate them against your product category, campaign objectives, margins, and actual data before using them to allocate budget.
- Fill in the owner’s name in LICENSE and the manifest, the contact in PRIVACY.md, and the shop names, IDs, account groups, and campaign naming conventions for your deployment. Confirm historical coverage, sync schedules, OMS scope, download expiration, and feedback retention with your backend provider. Use the tool results to determine the data start date.
- The [LICENSE](LICENSE) governs use and transfer. [NOTICE.md](NOTICE.md) lists the MIT-licensed components and their copyright notices.
