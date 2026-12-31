# Amaze Pharmaceuticals Limited

Run `node build.mjs` and `node --test server/test.mjs` with Node 24. The preview uses isolated, in-memory SQLite with a synthetic user and no external notification credentials. Only the bundled Worker and the schema ship. The production Site uses D1 and the platform authentication headers. Keep the site private during review.

## Enquiries

Open /#inbox using the account matching INBOX_OWNER_EMAIL. Only that authenticated address can read enquiries. The public form has no lookup endpoint. A successful submission persists before either provider is called. Five submissions per visitor per ten minutes limit abuse. Repeated requests with the same id and data do not re-send. The inbox stores off, pending, accepted, failed or unconfirmed for each channel. Accepted means the provider returned an identifier. There is no delivery receipt webhook or automatic retry. Check exceptions in the inbox. Agree retention and deletion procedures before public launch.

## Enable notifications

Configure through the private deployment environment and redeploy. Never add credentials to web files or Git. Use one or both channels.

- Email requires RESEND_API_KEY and RESEND_FROM, an address on a verified sending domain. The recipient is info@amazepharma.com. Reply-To is the visitor's email. Check current quota and any other use of the same account.
- For an internal reference-only WhatsApp notification, use an approved sender different from the recipient +91 90142 62850. Configure WA_TOKEN, WA_PHONE_ID, WA_GRAPH_VERSION (the supported Graph version including v), WA_TEMPLATE and WA_LANGUAGE (default en_US). Obtain consent from the receiving team number and confirm Meta eligibility and fees before setting WA_ALERT_OPT_IN to confirmed. The approved template must have one positional body variable. Example wording for review is “A website enquiry was received. Reference {{1}}. Please check the Amaze inbox.” No visitor identity or product data is passed to WhatsApp. Never use the channel for drug transactions.
- Verify a controlled submission with an authorised recipient after each integration is connected. Check the stored reference, provider logs and receiving inbox. Removing the channel credentials disables new notifications after redeployment. Past enquiries are not replayed.

## References

- https://resend.com/pricing
- https://resend.com/docs/dashboard/domains/introduction
- https://business.whatsapp.com/products/platform-pricing
- https://business.whatsapp.com/policy
- https://www.postman.com/meta/whatsapp-business-platform/request/o65u5m5/send-message-template-text

Cloudflare Pages build: npm run build:cloudflare
