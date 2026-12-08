---
name: "tiktok-connect"
description: "Guide users through connecting their own TikTok accounts to Claude. TikTok for Business gives access to TikTok Ads accounts they manage. The plugin's tiktok-organic-social server gives access to a TikTok business account's organic followers, videos, views, and comments. Use when users want to connect, sign in to, or authorize TikTok, ask for real-time channel data (current followers, video comments, or audience) that the tools cannot access yet, or receive an authentication requirement from a TikTok tool. This includes short requests such as \"connect my TikTok\", \"connect TikTok\", or \"why can't you get TikTok comments?\"."
---

# Connect the user's own TikTok account

Each user must sign in and connect their own TikTok account. Claude can see only the data that account is authorized to view.

## Two connection types

| Connection | Available data | Who should connect |
|---|---|---|
| **TikTok for Business** (available in Claude's connector directory) | TikTok Ads data: ad accounts, campaigns, ad groups, performance reports, audiences, pixels, and catalogs | Anyone running TikTok ads |
| **tiktok-organic-social** (preconfigured in this plugin) | TikTok business channel data: followers, videos, views, likes, comments, and audience for the authorized channel | The person who holds the TikTok channel login (<TIKTOK_CHANNEL_NAME>) |

TikTok Shop data (orders, GMV, and videos and LIVE sessions that generate orders) and Tiktoday require a compatible MCP backend. See the README to configure the `omnichannel` server.

## When the user wants to connect

Provide the steps for the environment they are using.

**Claude on the web or in the Claude app (Chat tab)**
1. Click the user icon → **Settings** → **Connectors**.
2. For TikTok for Business, click **Browse connectors**, find "TikTok for Business", click **Connect**, sign in to TikTok for Business, and select the ad accounts to authorize.
3. For an organic TikTok channel, find **tiktok-organic-social** (included with the Omnichannel Control Tower plugin) in the connector list, click **Connect**, sign in to the TikTok account for that channel, and grant access.
4. Return to the conversation. If the connector is off, enable it under **+** → **Connectors**, then ask again.

**Claude Code**. Enter `/mcp`, select the server, and choose Authenticate.

Remind users:
- Connect with their own account. Never ask for or accept passwords or authentication codes in chat.
- Each organic TikTok channel requires one-time authorization by its owner (the person who holds the login). They can revoke access at any time using **Disconnect** on the connector page.
- If TikTok tools do not appear after connecting, reload the page and start a new conversation.

## When answering with data from these connections
- Identify the source: TikTok for Business (ads), TikTok organic (channel), TikTok Shop (MCP backend), or Tiktoday.
- Followers and views from TikTok organic are exact TikTok figures. Tiktoday figures are rounded or estimated. Use TikTok organic when they differ.
- For comments that include TikTok usernames, summarize content and themes only. List commenter names or links only if the user owns the channel and explicitly asks.
- Create, edit, or pause ads or change budgets through TikTok for Business only when the user explicitly requests and confirms each action.
