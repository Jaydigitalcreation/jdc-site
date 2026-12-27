# JDC live activity counter

Gives the "Live: N people viewed this piece in the last hour" line real numbers.

Status: written and tested locally (test-live-activity.mjs). NOT deployed. It needs a free Cloudflare account that Jay owns.

## What it costs
Nothing at JDC's expected traffic: Cloudflare Workers free tier (100,000 requests per day) and D1 free tier.
Each visitor makes one report on a product page and one read per minute while the tab is open.

## Deploy (about 10 minutes, once Jay approves)
1. Create a free Cloudflare account (Jay).
2. `npm i -g wrangler` then `wrangler login`.
3. `wrangler d1 create jdc-live`, paste the printed id into wrangler.toml (uncomment the d1 block).
4. `wrangler d1 execute jdc-live --remote --file=schema.sql`
5. `wrangler deploy` and copy the workers.dev address.
6. Put that address in `ENDPOINT` at the top of `live.js`, commit, push, re-pin live.js in the Webflow site footer.
7. Open a product page in two different browsers: the count goes 0 to 2, a refresh does not change it.

## Privacy
Only a random session id (kept in sessionStorage, not a cookie), the product id and "prod" or "staging" are stored, with the time of the last view. No IP address, no user agent. Rows are deleted after 60 minutes.
The browser sends nothing when Do Not Track or Global Privacy Control is on. Whether a consent banner is required for this anonymous counter in the EU is a question for a qualified reviewer: see the launch checklist.
