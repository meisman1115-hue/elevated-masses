# Elevated Masses

Urban hydroponics website — React + Vite + Tailwind CSS.

## Running it on your computer

You need [Node.js](https://nodejs.org) installed (already set up on this machine).

Open a terminal in this folder and run:

```bash
npm install     # first time only — downloads the building blocks
npm run dev     # starts the site locally
```

Then open the address it prints (usually http://localhost:5173) in your browser.
The site reloads automatically as changes are made.

## Building for the web (to publish)

```bash
npm run build   # creates an optimized "dist" folder to upload
npm run preview # preview that production build locally
```

## Pages

| Page | URL | Status |
|------|-----|--------|
| Home | `/` | Layout + placeholders |
| Blog | `/blog` | Layout — ready for real posts |
| Gear | `/gear` | Recommendations stay up. Amazon shop links are hidden until `SHOW_AFFILIATE_LINKS` is turned back on (`mrgrowurown-20`) |
| Seeds | `/seeds` | FastBuds partner link is live. Empty / “Link coming soon” slots stay hidden |
| Events | `/events` | Layout + placeholder events |
| Forum | `/forum` | Live once Supabase is connected (accounts + threads + replies) |
| About | `/about` | Placeholder copy |
| Contact | `/contact` | Placeholder form |

## Connecting Supabase (accounts + live forum)

The forum and user accounts run on [Supabase](https://supabase.com) (free tier). Until it's
connected, the site runs in a graceful "demo" mode. To go live:

1. Create a free project at https://supabase.com (New project).
2. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.
3. In this folder, copy `.env.example` to `.env` and paste those two values in.
   Also add them in Vercel: Project → Settings → Environment Variables, named
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. In Supabase, open **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. This creates the
   profiles / threads / replies tables with security policies. On a brand-new
   database, also run the files in [`supabase/migrations`](supabase/migrations)
   in filename order. The live project already has them (forum moderation
   `20261218115727`, newsletter and contact `20261218153910`). Do not run them
   again there.
5. Restart `npm run dev`. Sign up, confirm your email, and the forum is live.

The anon key is a **public** key — it's safe in the browser. Forum access is controlled by
the Row Level Security policies in `schema.sql` (anyone can read; only signed-in users can post;
you can only edit or delete your own posts).

## Contact and newsletter

The footer "Stay Elevated" form inserts into `public.newsletter_subscribers`.
The contact page inserts into `public.contact_messages`. Both tables allow
`anon` and `authenticated` to insert only — there is no public `SELECT` policy,
so the client does not chain `.select()` after `.insert()`. A duplicate
newsletter email (`23505`) is shown as "You're already subscribed!". The schema
already applied on the live project (version `20261218153910`) is documented in
[`supabase/migrations/20261218154000_add_newsletter_and_contact.sql`](supabase/migrations/20261218154000_add_newsletter_and_contact.sql).

## Affiliate links

Amazon Associates is paused until the site has real traffic. Product names, kit prices, and seed write-ups stay on the pages. Amazon shop buttons, placeholder product links, and “Link coming soon” buttons stay off.

To turn Amazon links back on after the Associates account is active again:

1. Set `SHOW_AFFILIATE_LINKS` to `true` in [`src/lib/nav.js`](src/lib/nav.js).
2. Leave that flag as the only switch. Real `amzn.to` and `amazon.com` URLs in [`src/lib/gear.js`](src/lib/gear.js) and [`src/lib/kits.js`](src/lib/kits.js) render again, with the `mrgrowurown-20` tag added to full Amazon URLs.
3. URLs that are empty or contain `PLACEHOLDER` stay hidden until they are replaced with a real product link. The Gear disclosure banner comes back once that page is showing an Amazon link again. The Seeds banner stays while a real partner URL (FastBuds today) is on the page. The footer note switches back to “Affiliate disclosure on Gear & Seeds pages” with the same flag.

Non-Amazon partner links with a real URL (the FastBuds seed link) are not gated by this flag.

## Amazon affiliate links — automatic weekly check

Amazon does not allow scraping product prices/titles, and only grants API access (the official
Product Advertising API, for pulling live prices automatically) once an Associate has 3+
qualifying sales in the last 180 days. Until then, [`.github/workflows/check-affiliate-links.yml`](.github/workflows/check-affiliate-links.yml)
runs every Monday on GitHub's servers (no computer needs to be on) and:

- Checks every affiliate link used on the Gear page and in the budget kit builder
- Opens a GitHub issue (and emails you, if GitHub notifications are on) if a real link breaks
- Ignores categories that are still placeholders (clearly listed in the report) so it doesn't
  cry wolf over products that were never real yet
- Closes the issue automatically once links are fixed

Run it manually anytime with `npm run check-links` — it writes `link-check-report.md` locally
(gitignored). To see past runs on GitHub: repo → **Actions** tab → "Weekly affiliate link check".

Once you qualify for the Product Advertising API, this can be upgraded to pull live prices and
titles automatically instead of just checking links — ask to have that wired in at that point.

## Design system

- **Colors:** neon green `#8BFF3C` / `#A3E635`, ultraviolet purple `#A855F7` / `#C77DFF`,
  near-black background `#080A0C`. Defined in `tailwind.config.js`.
- **Fonts:** Space Grotesk (headings) + Inter (body), loaded in `index.html`.
- **Logo:** `public/elevated-masses-logo.jpg`.

## Replacing placeholders

- **Images/videos:** search the code for `MediaPlaceholder` / `VideoPlaceholder` and swap in real files.
- **Amazon products:** edit `src/lib/gear.js` (individual products) or `src/lib/kits.js` (budget kit
  builder categories/tiers). Full `amazon.com/...` links get the affiliate tag added automatically;
  `amzn.to` short links already carry it.
- **Blog posts / events / seeds:** edit the arrays at the top of the matching file in `src/pages/`.
