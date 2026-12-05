# AI-GUIDE: vgis-site (3dvgis.com)

A quick guide for any AI (or person) picking this repo up. Keep it short and current. Times are WAT (UTC+1).
The full history of changes is in [ACTIVITY-LOG.md](ACTIVITY-LOG.md). The architecture and SEO plan is in [docs/REBUILD-PLAN.md](docs/REBUILD-PLAN.md).

## What this is

The VGIS® website (Visual Graphics Illustration Services Limited), built with Next.js 15 and served on Vercel at https://3dvgis.com.

- **Production branch:** `claude/relaxed-ptolemy-xxos0x`. It is the repo's default branch; there is no `main`. Merging a PR into it deploys production.
- **Previews:** every PR or branch push gets a Vercel preview URL. Previews are `noindex` (see `src/app/robots.ts`).
- **Facts and copy** live in `src/content/*`. Pages, JSON-LD, the sitemap and `llms.txt` all read from there.

## House rules (owner)

- No invented facts, quotes, testimonials, stats or people. Never restore the "fourteen years / 190 engagements" claim.
- The one approved experience line is `company.experience`: "14+ years of experience · 100+ projects delivered" (Precious, 4 Dec 2026, #355). Never use "190".
- No sample or stock images presented as work. Samples were removed on 4 Dec 2026, and a post with no real image shows none.
- **info@3dvgis.com is the only public email.** Never publish the Gmail address.
- Offices are **Abuja and Bida** only. There is no Lagos address or phone. Wording: "serving Lagos, across Nigeria and worldwide".
- Spell the company **Limited**, never Ltd or LTD.
- One name for the project section: **Signature projects**.
- Don't change prices, client names or the brand. Use the official logo unaltered. Leave Google Business Profile alone.
- Anything risky, costly or hard to undo (production deploys included) needs the owner's OK first.

- **Footer credit:** the footer bottom bar (and the landing-page footer) ends with "Website by Nacham Technology & Solutions", linking only the company name to `https://nachamtns.com/?utm_source=3dvgis.com&utm_medium=referral&utm_campaign=footer-credit` (`target="_blank" rel="noopener"`, no nofollow). Spelled "Nacham", no circumflex. Keep it small and muted (task #376, 5 Dec 2026; merged to production on 5 Dec).

## Guard rails in code

- `pageMetadata()` (`src/lib/seo.ts`) **fails the build** if a meta description is over 160 characters. Use `fitDescription()` to join whole sentences without cutting one in half.
- `projects.ts` fails the build if two project pages would share a lead (share) image.
- Project cards use `alt=""` on their image, because the link already names the project. The full alt text stays on the project's own page.
- **Contact form spam guard** (`src/lib/form-token.ts`, `src/lib/contact-action.ts`): a honeypot field plus a server-signed load time. A form submitted in under 4 s, or with the honeypot filled, gets a fake "ok" and nothing is sent. A missing or forged token gets an error. The secret is `CONTACT_FORM_SECRET`, falling back to `RESEND_API_KEY`.
- **Testimonials** (`src/content/testimonials.ts`): real, approved quotes only, word for word, each with its source. The home "What clients say" section and the project-page client quote render nothing while the list is empty. No Review markup.
- **Films** (`src/content/films.ts`): every embedded YouTube film needs its record (real title, upload date, length from YouTube). The build fails without one. Self-hosted videos in `projects.ts` need a poster, an `uploadDate` and a `duration`.
- **Project pages** all use one template (`src/components/CaseStudy.tsx`): brief, approach, deliverables, result, client quote (only if real), then next. Written case studies (`case-studies.ts`) add stages; the rest are built from the project's own data. Don't add claims the data doesn't hold.
- **Outbound UTM tags:** links to a client's or product's own website (the project page "Client" link, the brand board "Visit …" link) go through `withUtm()` (`src/lib/utm.ts`): `utm_source=3dvgis.com&utm_medium=referral&utm_campaign=portfolio&utm_content=<project slug>`. JSON-LD keeps the clean URL. New outbound project links must use it.
- **Share cards:** every project gets a 1200×630 card at `/share/work/<slug>` (its lead render, or the brand logo).
- **Sitemap dates:** `npm run lastmod` writes `src/content/lastmod.generated.ts` from git history (each page's own content block). Run it after committing content changes, then commit the generated file.

## Status (4 Dec 2026)

3dvgis.com audit fixes, approved by Precious on 4 Dec (Agent OS #352/#353), done in two rounds:

- **Round 1 (quick fixes):** branch `claude/seo-round-1`, live on production since 4 Dec 2026 at 15:47 WAT (commit ba65504). Verified live, including the honeypot.
- **Round 2 (structure: JSON-LD, server-rendered testimonials, case-study template):** branch `claude/seo-round-2`, live on production since 4 Dec 2026 (commit 7501888). Verified live. No testimonials are published yet: the slots stay hidden until real quotes arrive.

- **Outbound UTM tags and project links:** live since 5 Dec 2026 (commit 298e9e9). Skyframe XR's own site is https://skyframexr.com (`company.skyframeUrl`).

## How to continue

```bash
npm ci
npm run build                 # must pass: it checks meta lengths and share images
npx next start -p 3217        # local check (3100 is often taken by another site)
```

Verify on the preview: view-source for the H1, meta and JSON-LD; validate the schema (validator.schema.org / Rich Results Test); count meta lengths; test the contact form.
