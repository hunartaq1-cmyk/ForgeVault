# SEO & Discoverability — Issues & Solutions
> Sources: uSERP, OGP.me, Thatware, LinkGraph, DigitalThriveAI, DiagnoSEO, DiscoveredLabs, StackMatix, Google Search Central
> Last updated: Session 2

---

## Client-Side Rendering (CSR) Killing Your SEO

**Problem:** Single-page apps (React, Vue, Angular) built with CSR send Google an empty HTML shell with a `<div id="root"></div>`. JavaScript runs, fetches data, and renders content — but Googlebot has to wait. Google's indexing of CSR pages enters a secondary queue that can take **days to weeks**. During that delay your pages are either absent or indexed with empty content. Sites switching from CSR to SSR regularly see 40–80% traffic growth.

**Solutions:**
1. Use **Server-Side Rendering (SSR)** for all public, crawlable pages: Next.js `getServerSideProps`, Nuxt SSR mode, Remix default behaviour.
2. Use **Static Site Generation (SSG)** for content that changes infrequently: Next.js `getStaticProps`, Astro, Gatsby. Pre-rendered HTML is the fastest and most reliable for SEO.
3. Use a **hybrid approach**: SSR/SSG for public pages (landing, blog, product), CSR for authenticated/dashboard routes that don't need to rank.
4. Verify Google is indexing your pages correctly: Google Search Console → URL Inspection → "Test Live URL" → check Rendered HTML.
5. Use `<noscript>` tags with key content as a fallback for crawlers that don't execute JS.
6. Tools to test JS rendering: [Google Rich Results Test](https://search.google.com/test/rich-results), [Screaming Frog](https://www.screamingfrog.co.uk) with JS rendering enabled.

---

## Missing or Incorrect Meta Tags

**Problem:** No `<title>`, no `<meta name="description">`, duplicate titles across pages, titles over 60 characters getting truncated in SERPs, or the same generic description on every page. These are the most basic signals Google uses to understand and rank your pages.

**Solutions:**
1. Every page needs a unique `<title>` (50–60 characters) and `<meta name="description">` (150–160 characters).
2. Title formula: `Primary Keyword — Brand Name`. Description: write a compelling summary that includes the target keyword naturally.
3. Use dynamic meta tags per page in Next.js with the `<Head>` component or the `metadata` export in App Router.
4. Avoid: duplicate titles, keyword stuffing, generic descriptions ("Welcome to our website").
5. Audit with Google Search Console → Coverage → check for "Duplicate, Google chose different canonical".
6. Use `<meta name="robots" content="index, follow">` on pages you want indexed. Use `noindex` on: admin pages, thank-you pages, duplicate parameter URLs, staging environments.

---

## Open Graph Tags Not Implemented (Broken Social Previews)

**Problem:** When someone shares your link on WhatsApp, LinkedIn, Slack, or Twitter/X, the preview shows no image, no title, or pulls random content from the page. This decimates click-through rates on shared links. Many sites set OG tags once at the site level and every page shows the same generic preview.

**Solutions:**
1. Add to every page's `<head>`:
```html
<meta property="og:title" content="Your Page Title" />
<meta property="og:description" content="A compelling description under 200 chars" />
<meta property="og:image" content="https://yoursite.com/og/page-specific.png" />
<meta property="og:url" content="https://yoursite.com/exact-canonical-url" />
<meta property="og:type" content="website" /> <!-- or "article" for blog posts -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://yoursite.com/og/page-specific.png" />
```
2. `og:image` should be **1200×630px**, under 1MB, hosted on your own domain (not a CDN that sets no-hotlink headers).
3. `og:url` must **exactly match** the canonical URL — mismatch splits engagement signals.
4. Generate dynamic OG images per page using `@vercel/og` or Cloudinary's URL-based image generation.
5. Test before publishing: [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/), [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/), [Twitter Card Validator](https://cards-dev.twitter.com/validator).
6. Platforms cache OG data aggressively — use the debugger tools to force a cache refresh after updating tags.

---

## No Structured Data / Schema Markup

**Problem:** Google doesn't know if your page is an article, a product, a recipe, an event, or a FAQ. Without structured data, you miss out on rich results (star ratings, FAQ accordions, product prices, event dates in SERPs) which dramatically improve click-through rates.

**Solutions:**
1. Use **JSON-LD** format (Google's recommended method) — add a `<script type="application/ld+json">` block to the `<head>`.
2. Match schema type to page content:
   - Blog posts → `Article` or `BlogPosting`
   - Products → `Product` with `Offer` and `AggregateRating`
   - FAQ pages → `FAQPage` with `Question`/`Answer` pairs
   - Local business → `LocalBusiness` with address, phone, hours
   - Events → `Event` with date, location, price
3. Example for an article:
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Your Article Title",
  "author": { "@type": "Person", "name": "Author Name" },
  "datePublished": "2025-06-01",
  "image": "https://yoursite.com/images/article.jpg"
}
```
4. Validate with [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org).
5. Don't mark up content that isn't visible on the page — Google penalises misleading structured data.

---

## Missing or Misconfigured XML Sitemap

**Problem:** No sitemap, or a sitemap that includes noindex pages, redirected URLs, paginated URLs, or URLs with parameters. Google wastes crawl budget on these and may miss your important pages entirely.

**Solutions:**
1. Generate a sitemap at `/sitemap.xml` listing all canonical, indexable URLs.
2. Use Next.js `next-sitemap`, Astro's sitemap integration, or a CMS-generated sitemap.
3. Exclude from sitemap: `noindex` pages, admin routes, thank-you pages, paginated pages beyond page 2, URLs with tracking parameters.
4. Submit sitemap in Google Search Console → Sitemaps.
5. For large sites, use a sitemap index file that references multiple sub-sitemaps (one per content type).
6. Include `<lastmod>` dates on pages — helps Google prioritise re-crawling updated content.
7. Limit each sitemap file to 50,000 URLs and 50MB uncompressed.

---

## robots.txt Blocking Critical Pages

**Problem:** `robots.txt` accidentally blocks CSS, JavaScript, or important page paths. Googlebot can't render JS-heavy pages if it can't access the scripts. Pages critical to business are blocked from indexing without anyone knowing.

**Solutions:**
1. Never block CSS and JavaScript resources — Google needs them to render your pages.
2. Correct `robots.txt` minimal template:
```
User-agent: *
Disallow: /admin/
Disallow: /api/
Disallow: /dashboard/
Allow: /

Sitemap: https://yoursite.com/sitemap.xml
```
3. Test your `robots.txt` with Google Search Console → robots.txt Tester.
4. Use `noindex` meta tags (not `robots.txt`) to prevent indexing while still allowing crawling.
5. Staging environments: block entirely in `robots.txt` AND set `noindex` in `<meta robots>` — belt and suspenders.

---

## Duplicate Content and Missing Canonical Tags

**Problem:** The same content is accessible at multiple URLs (`/products`, `/products?sort=price`, `/products/`, `www.site.com/products`, `site.com/products`). Google indexes multiple versions, splits link equity, and may rank the wrong version or none at all.

**Solutions:**
1. Add `<link rel="canonical" href="https://yoursite.com/the-one-true-url" />` on every page.
2. Canonicals must be self-referencing on the preferred version, and point to the preferred version from all duplicates.
3. Force HTTPS and non-www (or www) with a 301 redirect at the server level — don't rely on canonical tags alone.
4. For pagination: use `rel="prev"`/`rel="next"` or canonicalize all paginated pages to the first page (if content is substantially similar).
5. For filter/sort URLs (`?sort=price&color=red`): canonicalize to the base URL or use `noindex` on filtered variants.
6. Use a consistent URL format: trailing slash or no trailing slash — pick one and enforce it with redirects.

---

## Core Web Vitals Hurting Rankings

**Problem:** Google uses LCP, INP, and CLS as a ranking factor. A site with poor Core Web Vitals (LCP > 4s, CLS > 0.25, INP > 500ms) is explicitly demoted compared to competitors with better scores. This is measured on real user data (CrUX), not lab scores.

**Solutions:**
1. Fix LCP: preload hero image, use WebP/AVIF, serve from CDN, inline critical CSS.
2. Fix CLS: set explicit `width` and `height` on images, reserve space for ads and dynamic content.
3. Fix INP: break up long JavaScript tasks, defer third-party scripts, use web workers.
4. Monitor real-user CWV in Google Search Console → Core Web Vitals report.
5. See `performance.md` for comprehensive CWV solutions.

---

## No Internal Linking Strategy

**Problem:** Pages exist as islands — no internal links connect them. Google discovers new content through internal links. Pages with no internal links (orphan pages) may never be crawled. Link equity from high-authority pages is never distributed to important conversion pages.

**Solutions:**
1. Every important page should be reachable within 3 clicks from the homepage.
2. Link from high-traffic content (blog posts) to key conversion pages (pricing, product pages).
3. Use descriptive anchor text: "See our pricing plans" not "Click here".
4. Implement breadcrumbs for deep content — they're both UX and internal linking.
5. Audit for orphan pages with Screaming Frog or Ahrefs — any page with 0 internal links pointing to it needs fixing.
6. Add a related content section to blog posts that links to topically related articles.

---
