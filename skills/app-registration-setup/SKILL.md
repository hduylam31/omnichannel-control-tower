---
name: app-registration-setup
description: "Guide to registering apps and requesting read-only access for Meta Ads, TikTok Ads, TikTok Shop, TikTok organic, and Shopee to connect an MCP backend."
---

# Register apps for the MCP backend

Identify the platform, market, and data you need to read. Prepare the <COMPANY_NAME> details, privacy page, data deletion instructions, and HTTPS authorization callback URL provided by the backend. Register that exact URL in the developer portal. The person responsible signs in directly and stores the secret in a server-side secrets vault.

## Meta for Developers

1. Go to My Apps, create an app for your business, choose the Marketing API use case, and link the business that manages the app.
2. Get the App ID and App Secret from the app settings. Configure the login flow and redirect URI for requesting customer authorization.
3. Request `ads_read` for spend, campaign, and Ads Insights reports. The person authorizing access needs permission to view the selected ad account. Attributed orders in Insights are an ad metric. Connect the relevant order source to read actual orders.
4. For external accounts, check the requirements for Advanced Access, business verification, and App Review. Submit the description, demo video, and testing instructions as requested. After approval, test with a read-only Insights query. [Marketing API](https://developers.facebook.com/documentation/ads-commerce/marketing-api)

## TikTok

- **Ads.** In TikTok API for Business, register as a developer, create a Marketing API app, and obtain the App ID and Secret. Select the permissions to read advertiser information and performance reports. If you need GMV Max, check its separate reporting permissions. Submit the requested permissions for review, then have the manager select the advertiser on the authorization screen. Test reading a report for that advertiser. [TikTok API for Business](https://business-api.tiktok.com/portal/)
- **Orders.** In TikTok Shop Partner Center, select the market and app type appropriate for serving customer shops, create an app, and obtain the App Key and App Secret. Register the callback and the permissions to read order lists and order details in the Order group. Select separate Finance or Affiliate permissions if needed. Complete any review required for the market, then have the shop owner authorize access and test reading one page of orders. [TikTok Shop Partner Center](https://partner.tiktokshop.com/)
- **Organic channel.** If building your own integration through TikTok for Developers, create an app, obtain the Client Key and Client Secret, and add the relevant products and scopes, such as `user.info.basic` and `video.list`. Verify the URL, describe how you use each scope, and submit the app for review. For an existing connector, follow the `tiktok-connect` skill. [App registration guide](https://developers.tiktok.com/docs/en/getting-started-create-an-app)

## Shopee Open Platform

1. Register a developer account and choose the appropriate market and partner type. Create an app for the shop that will authorize access. Obtain the Partner ID and Partner Key for the correct testing or production environment.
2. Register the redirect URL. Check the Order permissions for APIs that read order lists and order details. For Shopee Ads, check the Ads reporting permissions and any separate requirements for Ads apps in the market. Order read access does not grant Ads access automatically.
3. Test on a sandbox shop if one is available. Submit the app details, purpose of data use, and authorization flow when prompted by the portal. Once production access is granted, have the shop owner complete authorization. The backend exchanges the authorization code, signs requests according to Shopee's documentation, and checks the report's shop and period against Seller Centre. [Shopee Open Platform](https://open.shopee.com/)

## Checks before connecting the plugin

Compare the authorized shops or advertisers with the backend configuration. Check how expired tokens, revoked permissions, and missing data are handled. If the portal has yet to grant access, identify which sources are unavailable. Keep App Secrets, Partner Keys, and tokens out of chat, source code, sample files, and logs.
