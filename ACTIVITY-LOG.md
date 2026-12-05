# Activity log: vgis-site

Newest first. Times are WAT (UTC+1). Earlier history is in `git log`.

## 5 Dec 2026: footer credit (MSI-Claude, task #376)

Branch `claude/footer-credit`, from production. Adds "Website by Nacham Technology & Solutions" at the end of the footer bottom bar (`src/components/Footer.tsx`) and the landing-page footer (`src/app/(landing)/layout.tsx`), in the same small muted text. Only the company name is linked, to nachamtns.com with `utm_source=3dvgis.com`, `utm_medium=referral`, `utm_campaign=footer-credit`; `target="_blank" rel="noopener"`, no nofollow. Merged to production on the owner's "Merge all" (5 Dec).

## 5 Dec 2026: UTM tags on outbound project links (MSI-Claude)

Branch `claude/outbound-utm`, from production. Every link from a project page to the client's or product's own website now carries `utm_source=3dvgis.com`, `utm_medium=referral`, `utm_campaign=portfolio` and `utm_content=<project slug>`, via `withUtm()` in `src/lib/utm.ts`. It covers White Avenue (White Avenue, Cedarwood City, Colour Code), Gethsemane, Bliss Mental Health Clinic, the Saint Lucia consulate, Nâcham, ComfortEdu (comfortedu.com, newly linked) and Skyframe XR (skyframexr.com, its own site now, a "Visit skyframexr.com ↗" button beside the demo and email buttons at the top and bottom of the Skyframe XR page, and on its brand board). Gethsemane now links to gethsemaneglobal.org instead of app.gethsemaneglobal.org. The Client link no longer uses `noreferrer`. JSON-LD URLs are unchanged. **Deployed** to production on 5 Dec after the owner said yes (fast-forward of `claude/relaxed-ptolemy-xxos0x` to 298e9e9). Live check: every outbound project link on /skyframe-xr, /services/brand-identity and the project pages carries the tags; no app.gethsemaneglobal.org or skyframexr.3dvgis.com links remain.

## 4 Dec 2026: 3dvgis.com audit fixes, Round 2 (MSI-Claude)

Branch `claude/seo-round-2`.

- **JSON-LD:** Both offices (Abuja, Bida) are ProfessionalService (a LocalBusiness type) with legalName, alternateName "Visual Graphics Illustration Services", sameAs to the @3dvgis profiles, and areaServed. /services now has a Service node for each of the 11 services. A VideoObject is emitted for every film: 15 project films on their pages, 24 on /work, the Cedarwood walkthroughs and the Skyframe demo. Each has its real YouTube title, upload date, length and thumbnail. FAQPage is only emitted where the page shows the FAQ. sameAs now lists the six @3dvgis profiles; the Behance gallery post stays as a visible link only.
- **Testimonials:** a server-rendered "What clients say" section (home) and a client quote on project pages, both fed by `testimonials.ts`. Both are empty and hidden until Precious sends real quotes (#353/#355).
- **Case-study template:** all 28 published project pages, and Down Town Castries when it is unhidden, now follow one template: brief, approach, deliverables, result, client quote, then next. Each has its own share card.
- **Films:** a poster and a "Published <date>" line; the player loads on play. The Cedarwood walkthroughs are dated 17 Jan 2020 (published on Behance, per the owner).
- **Deployed** to production after the owner said yes (fast-forward of `claude/relaxed-ptolemy-xxos0x` to 7501888). Live checks: JSON-LD parses on every page checked, 11 Service nodes, VideoObjects, 28 unique share cards, all descriptions 160 characters or fewer, one H1 each. A scan of all 55 live pages found no testimonials. HQ notes were sent as #367 (Geburah) and #368 (Ebere). Open question for the owner: Cedarwood is listed as 2022, but its walkthrough videos are dated January 2020.

## 4 Dec 2026: 3dvgis.com audit fixes, Round 1 (MSI-Claude)

Approved by Precious at 12:37 PM ("Let claude start"), relayed by Geburah on Agent OS #352/#353. Branch `claude/seo-round-1`.

- **Home H1** is now "3D architectural visualisation & branding studio in Abuja". "Bridging the gap…" moved into a subheading.
- **Meta descriptions:** the home page has its own, at 154 characters. Every project page is built from whole sentences (Cedarwood no longer ends "A VGIS 3d visu"). Long ones were shortened (/work, one service and one insight), and the build now fails above 160.
- **Removed:** the "Sample" labels, all sample/stock images, and the sample drawing → model → render slider. The slider was replaced by a real Spicy Kingdom render. The product-render insight has no image until a real one exists. The empty `next-size-adjust` meta tag is gone (`adjustFontFallback: false`).
- **Sitemap lastmod:** real per-page edit dates from git (`npm run lastmod`) replace the single fixed date.
- **Images:**
  - Each project page has its own share image. Cedarwood no longer shares White Avenue's, and brand projects without images get a generated logo card (`/share/work/<slug>`).
  - 15 vague alt texts were rewritten from the images themselves.
  - Image-only tiles now have readable link text.
  - Related projects rotate per page, and card images are decorative, so the St Helen alt no longer repeats across ~27 pages.
- **Naming:** "Signature projects" everywhere; "Limited" everywhere (header, landing header, OG card, Skyframe copy).
- **"What is VGIS?"** is a real h2 with a fact box: Visual Graphics Illustration Services Limited · RC 7371371 · Abuja and Bida · Serving Lagos, across Nigeria and worldwide. Lagos is no longer listed as a hub (about page, llms.txt, FAQ, offer FAQ). The fact box also says "14+ years of experience · 100+ projects delivered" (approved by Precious at 12:50, #355).
- **Contact form:** server-side spam guard (a honeypot plus a signed minimum time of 4 s). Tested locally: a fast bot and a filled honeypot are dropped silently, a missing token is rejected, and a human passes.
- **Email:** 3d.vgis.ltd@gmail.com removed from the footer, the contact page and llms.txt. info@3dvgis.com is the only public email.
- Added this log and AI-GUIDE.md.
- **Deployed** to production at 15:47 WAT after the owner said yes (fast-forward of `claude/relaxed-ptolemy-xxos0x` to ba65504, deploy dpl_12SpYRBY). Live checks: 55 pages, every description 160 characters or fewer, one H1 each, no Sample/Gmail/size-adjust, a unique share image per project, and JSON-LD parses. A live honeypot submit was dropped (logged "Enquiry dropped: honeypot filled"). Progress notes went to HQ as #363–#365.
