---
name: "tiktok-channel-insights"
description: "Analyze <COMPANY_NAME>'s TikTok channel (<TIKTOK_CHANNEL_NAME>) using Tiktoday data from the MCP backend and the omnichannel MCP tools: tiktoday_channels (total followers, likes, and channel GMV by snapshot), tiktoday_videos (cumulative public views and likes for each video, including videos without shopping links, joined to TikTok Shop GMV), tiktoday_video_script (timestamped dialogue), tiktoday_similar_creators (similar channels), and kol_video_performance (views of booked KOC videos and Spark Ads, with estimated organic views). Use for questions about which channels have the most followers, follower growth, the most viewed video, whether a viral video generated orders, what strong videos say in the first 3 seconds, how they prompt purchases, channels similar to <COMPANY_NAME>'s, or how many views a booked KOC video received organically or through ads. Includes short requests such as \"How many followers does <TIKTOK_CHANNEL_NAME> have?\", \"Which video is trending most?\", or \"Script for the top video\"."
---

# <COMPANY_NAME> TikTok channel (Tiktoday data)

## Keep the two sources separate

| Question | Tool | Source |
|---|---|---|
| Total followers, likes, and channel GMV | `tiktoday_channels` | Tiktoday (unavailable in TikTok Shop) |
| Public views and likes since posting, including videos without shopping links | `tiktoday_videos` | Tiktoday |
| Video GMV, items sold, CTR, and completion rate | `content_performance` (or the `hub_gmv` column from `tiktoday_videos`) | TikTok Shop |
| Script and music | `tiktoday_video_script` | Tiktoday |
| Similar channels and KOCs in the same segment | `tiktoday_similar_creators` | Tiktoday |
| Booked KOC videos and Spark Ads: views, ad plays, and estimated organic views | `kol_video_performance` | Apify snapshots of public views, TikTok Ads |

- `public_views_cumulative` is the cumulative public view count from Tiktoday. `views` from `content_performance` is TikTok Shop's daily view count. Avoid adding or calculating ratios across sources.
- Tiktoday rounds followers, likes, and channel GMV (`72,2 k`). Channel GMV is Tiktoday's estimate and must be kept separate from <COMPANY_NAME> revenue.
- Check script coverage by view tier. If scripts are available only for high-view videos, there is insufficient evidence to draw conclusions about dialogue in the other groups.
- For channels absent from Tiktoday, check the TikTok organic connection and explain the source limitation.

## Workflow

**Which channels perform well:** Call `tiktoday_channels` and report followers, likes, channel GMV, and video count in a table. If `history` is available, give the follower change between snapshots and the date range.

**Which videos perform well:** Use `tiktoday_videos` with `sort_by: "views"` (default) or `"engagement_rate"`. For videos with `in_hub = 1`, include `hub_gmv`. High-view videos with low or null `hub_gmv` are branding videos that did not generate orders. Videos absent from the MCP backend (`in_hub: "no"`) typically have no shopping link.

**What the best videos say:** Use `tiktoday_videos` with `with_script: true`, then `tiktoday_video_script` for the top 3–5 videos. Summarize the hook (first 2 lines), purchase call to action (left corner, shopping cart, running out), whether it mentions price or subsidies, and whether it covers sizing by weight or returns and exchanges. Quote brief excerpts with timestamps in seconds. Check automated scripts for errors in proper names.

**Find KOCs:** Call `tiktoday_similar_creators` for the channel you want to expand. Filter for a sufficiently high `follower_count` and exclude accounts with 0 GMV and only a few hundred followers. Count by `unique_id` when combining multiple channels.

## KOC videos

`kol_video_performance` reads <COMPANY_NAME>'s booked KOC videos (manually entered, with booking month) and KOC videos used in Spark Ads. Public views, likes, comments, shares, and saves are captured on the backend's sync schedule. Give the snapshot time when reconciling results.

- `view: "videos"` (default) shows individual videos. `"koc"` aggregates by KOC. `"booking_month"` aggregates by booking month (a video may belong to several months, so avoid adding months together). Filter by `koc`, `video_ids`, `booking_month` (YYYY-MM), or `source` (manual, spark).
- `organic_est` = public views minus `ads_plays` (TikTok Ads plays for ads using the video). Always call it an "estimate" because the figures come from separate counting systems. Videos with `ads_data_complete = false` had ads before the MCP backend had daily ad data, so organic estimates are inflated. Flag this explicitly. GMV Max is not subtracted.
- `period` is the increase between the two most recent snapshots or from `from` to `to`. It includes `play_delta`, `ads_plays`, and `organic_delta_est`. For "How much did it grow this week?", set `from` and `to`.
- TikTok rounds view counts above 1 million, so large videos can show `play_delta` of 0 or a rounded multiple of one hundred thousand.
- `public_views_cumulative` is the cumulative public view count from Tiktoday. `views` from `content_performance` is TikTok Shop's daily view count. Avoid adding or calculating ratios across sources.

In every answer give the source (Tiktoday or TikTok Shop), snapshot date (`pulled_at`), and `warnings`.

## Content operations frameworks

These frameworks come from operational practice and are used alongside the skills' “Academic foundations” sections. They are not published academic research.

### Content architecture with 5 functions (A1–A5)

Customers move back and forth between discovery and evaluation. Use five psychological functions to show up consistently and give customers more cues to remember the channel. One video can combine several functions, for example 70% A1 + 30% A2.

| Track | Purpose and approach | Signals |
|---|---|---|
| A1 Attention | Attract unfamiliar viewers and build familiarity through interesting stories, relatable situations, or trends relevant to the niche. | Views, reach, shares, new followers |
| A2 Authority | Demonstrate expertise through in-depth analysis, comparisons, or correcting a misconception. | Saves, completions, substantive comments |
| A3 Trust | Show how the work is done through behind-the-scenes footage, difficult cases, or professional standards. | Compliments, returning viewers |
| A4 Conversion | Help customers decide to buy with real demos, before-and-after comparisons, or answers to concerns. | Cart clicks, orders, CR, CPA |
| A5 Hero | Combine attention, depth, trust, and selling in a real story or short documentary. It can be split into A1–A4 videos. | Watch time, view-to-order rate |

Prioritize A1 for a new channel. Increase A2/A3 once the channel has recognition. Increase A3/A4 once there is an interested audience. Across industries, the longer customers take to decide and the more risk they perceive, the more they need A2/A3 before an A4 push.

### 5-stage content scoring framework (PAAST)

Read the two-way funnel in order: Prefer → Acknowledge → Action → Stick → Trust. Each stage has 6 criteria, for a total of 30.

| Stage | Question to ask | Six criteria |
|---|---|---|
| Prefer | Do the cover, opening visual, and opening line stop viewers within the first 3 seconds? | Curiosity · strong emotion · visually or aurally satisfying · a chance to experience a different life · learning something · feeling distinctive |
| Acknowledge | Do viewers know who we are, what we sell, and who it is for? | What the product is · why to choose it · who it is for · when to use it · emotional benefit · distinctive story |
| Action | Do viewers like, comment, share, or save? | Watch beyond the first 3 seconds · match the emotion of each experience · prompt questions or debate · useful enough to share · worth saving as a tip or checklist · a segment worth replaying |
| Stick | Do viewers remember the channel? | Recognizable face or character · distinctive setting · recurring props · recurring phrase · signature gesture · distinctive sound or voice |
| Trust | Do viewers trust the channel enough to buy? | Transparent behind-the-scenes footage · accountability · independent expert validation · genuine social proof · specific figures or certifications · real people telling their stories |

Score before posting to find weak stages. When a video performs well, review each stage to identify the criteria behind the result. When replicating it, preserve that stage and vary only the others.

### Product roles in content (Traffic/GMV/Profit/Return/Hero)

| Role | How to select products | KPIs |
|---|---|---|
| Traffic | Attract viewers and followers with visually striking products or unusual mechanisms that show well on camera. | Reach, watch time, shares, follows |
| GMV | Drive the bulk of revenue with products that are easy to understand and sell, have broad demand, and have low return rates. | GMV, CR, average order value |
| Profit | Earn high commissions or margins through perceived value, storytelling, or scarcity. | Commission per order, ROAS |
| Return | Drive repeat purchases with consumables, collectibles, or products with frequent new versions. | Repeat purchase rate |
| Hero | Make the channel memorable even when sales volumes are low. | Mentions, branded searches |

Pair Traffic with A1, GMV with A4, Profit with A2/A3/A5, and Hero with A5.

### Measure content at 3 levels (Media/Brand/Business)

| Level | Question | Metrics |
|---|---|---|
| Media | Do the hook and opening visual attract the right audience? | Views, 3-second views, retention, watch time, shares, new followers |
| Brand | Do viewers remember and trust the channel? | Meaningful comments, channel name recall, unsolicited questions, returning viewers, branded searches |
| Business | What business results does the content drive? | Link/cart clicks, orders, conversion rate, commission by content cluster, CPA |

Use the naming convention `date - channel - product code - track (A1..A5) - hook group` to filter by cluster. Advertise only content that has performed well organically. Set explicit cost thresholds relative to the average to decide whether to pause, maintain, or raise budgets. Each time a campaign is paused, log one line with the reason, what was learned, and what will change next time.

Review views and saves alongside cart clicks and orders for each video cluster when data is available.
