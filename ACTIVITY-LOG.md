# Activity log: vgis-site

Newest first. Times are WAT (UTC+1). Earlier history is in `git log`.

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
