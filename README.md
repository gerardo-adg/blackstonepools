# Blackstone Pools quiz funnel

Leads are saved by Netlify Forms (form name `estimate`; turn on form detection in Netlify and add an email notification). If `webhookUrl` is set in config.js they are also sent there.

Static 4-step quiz: service (resurface, remodel, new build, not sure), pool condition, timing, contact details, then a separate thank-you page (thank-you.html), where the Meta Lead event fires.

## Run it
    python3 -m http.server 8000

Host the folder as-is on any static host (Netlify, Vercel, Cloudflare Pages).

## Before running ads
- [ ] `config.js`: GoHighLevel webhook URL, Meta Pixel ID, privacy policy URL
- [ ] Send a test lead and confirm it arrives in GoHighLevel
- [ ] Get permission to show the customer reviews (copied from the Google Business Profile; the "5.0, 10 reviews" count is typed in and will not update itself)
- [ ] Confirm the before/after pair shows the same pool

Confirmed: phone (530) 441-2230, CSLB #1112947, and use of the photos from blkstonepools.com.

The top bar says "Financing available" (confirm with the client that financing is offered). No offer, discount or guarantee is mentioned.
