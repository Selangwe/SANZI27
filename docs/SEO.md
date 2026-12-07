# SEO: what is in place, and what only you can do

Everything in "Built in" ships with the site and needs no upkeep. The two
sections after it need a human with account access — I cannot do them from here.

## Built in

| Item | Where it lives | Notes |
| --- | --- | --- |
| XML sitemap | `src/app/sitemap.ts` → `/sitemap.xml` | Both pages, `lastmod` = build time. Add a page here when you add a route. |
| robots.txt | `src/app/robots.ts` → `/robots.txt` | Allows everything but `/api/`, points at the sitemap. |
| Canonical URLs | `src/app/page.tsx`, `src/app/stay/page.tsx` | Set **per page**. Never move these into `layout.tsx` — see the warning below. |
| Meta title + description | `layout.tsx` (home), `stay/page.tsx` | Built from `src/content/wedding.ts`, so they follow the content. |
| Open Graph + Twitter | both pages | `/stay` reuses the invitation's preview card. |
| OG image | `src/app/opengraph-image.tsx` | 1200×630 PNG drawn at build time. |
| Structured data | `src/lib/schema.ts` | `WebSite` + `Event` (with each celebration as a `subEvent`) on `/`; `BreadcrumbList` + `ItemList` of hotels on `/stay`. |
| Indexable | `src/lib/site.ts` | `index, follow` by default. There are **no** `noindex` tags in production. |
| HTTPS | `next.config.ts` | HSTS, two years, `includeSubDomains`, preload-eligible. |
| Headings | components | One `<h1>` per page; `h2` per section; `h3` for items. No skipped levels. |
| Image alt text | `src/content/wedding.ts` | Every photo has alt text; decorative art is `alt=""` on purpose. |
| Image weight | `public/images/` | Cropped to each slot's ratio, mozjpeg, EXIF stripped. Served as AVIF/WebP by `next/image` — the cover is ~24 KB at 1080px wide. |

> **Warning — the canonical trap.** A `alternates.canonical` in `app/layout.tsx`
> is inherited by *every* route. It was set to `/` there, so `/stay` was telling
> Google it was a duplicate of the home page. Canonicals now live in each
> `page.tsx`. If you add a page, give it its own canonical.

## You have to do this: verify Google Search Console

I can emit the verification tag but I cannot log into your Google account.

1. Go to <https://search.google.com/search-console>, add property
   **`https://www.sanzi27.uk`** (URL prefix, with the `www` — that is the host
   the site actually serves; the bare domain 308-redirects to it).
2. Choose **HTML tag**. Copy only the `content="..."` value.
3. In Vercel → Project → Settings → Environment Variables, add
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` = that value. Redeploy.
4. Back in Search Console, press **Verify**.
5. Then **Sitemaps** → submit `sitemap.xml`.

Alternatively verify by DNS TXT record, which survives redeploys and needs no
code — if you do that, skip the env var entirely.

## You have to do this: decide whether this site should rank at all

Everything above is now wired for indexing, as asked. Before you submit the
sitemap, it is worth knowing what being indexed means for *this* site, because
it is not a business page:

- The pages carry guest-facing detail — venues and times, a WhatsApp number for
  replies, hotel recommendations. Indexed means anyone can find it, not only
  people who were sent the link.
- Nothing here needs search traffic. Guests arrive from a link you send them.

If you would rather it stay unlisted, set `NEXT_PUBLIC_NOINDEX=1` in Vercel.
That flips every page to `noindex, nofollow` and makes robots.txt disallow
everything — one variable, no code change, reversible. The choice is yours; the
site works either way.

## Backlinks

An honest answer first: **a wedding invitation cannot win at backlinks, and does
not need to.** Backlink building earns authority so a page outranks competitors
for commercial queries. This site has no competitors and one query that matters
— your own names, or `sanzi27` — which it will own almost immediately because
nothing else on the web uses that word. Buying, exchanging or mass-posting links
would be a Google Search Essentials violation (link spam) with real downside and
no upside here.

What actually helps, in rough order of value:

1. **Be the only SANZI27.** The hashtag is in the page, the OG card and the
   footer. That is the whole brand-query strategy, and it is already done.
2. **Share the link directly.** WhatsApp, email and SMS are how guests will
   arrive. These produce no backlinks (they are `nofollow` or invisible to
   crawlers) and that is fine — they are the traffic that matters.
3. **A few natural, honest mentions**, if they happen to exist:
   - Your wedding photographer's or planner's portfolio page.
   - The venues or hotels, if they list couples.
   - A personal blog or social profile with a link in the bio.
   Ask once, politely, and accept no for an answer. Three real links from people
   genuinely involved in the wedding are worth more than three hundred bought
   ones, and are the only kind Google will not penalise.
4. **Do not** buy links, post in directories, spam comments, or use a "wedding
   website SEO" package. Those are the exact patterns link-spam detection is
   built to catch.

If the goal behind "backlink strategy" is really *"make sure guests can find
this when they search our names"*, that is a Search Console job, not a link
job — do the verification above and the sitemap submission, and it will be
indexed within days.
