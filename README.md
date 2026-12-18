# Balaram Web Dev

GitHub Pages serves the root of main. The Vercel function is api/bot.js.
Set private Vercel production variables BOT_TOKEN (BotFather), ADMIN_ID (numeric Telegram user ID), WEBHOOK_SECRET (random 32-byte hex), CONTENT_TOKEN (fine-grained token, Contents read/write only on this repository). Redeploy. Set a Vercel firewall rate limit for POST /api/bot excluding webhook requests. Set the webhook from a trusted terminal with these variables exported.

```bash
curl -fsS "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" --data-urlencode "url=https://balaram-web-dev-bot.vercel.app/api/bot" --data-urlencode "secret_token=${WEBHOOK_SECRET}"
```

Open the bot in private chat, /start, /prices. Use /price 1 45000 to update the first price. /export returns content.json. Keep revision, edit the bilingual arrays and upload as a document captioned /publish. Site entries contain RU and EN names, RU and EN descriptions, a local image number or HTTPS URL, and an HTTPS project URL. Studio entries use a section ID instead of a URL. Bot entries use command cards with two titles and two instructions. Publish triggers Pages. Verify the change on the live URL. The website form sends to the admin chat, with a prefilled direct Telegram link on delivery failure.
