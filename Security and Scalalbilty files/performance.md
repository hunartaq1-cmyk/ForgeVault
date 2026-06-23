# Web Performance — Issues & Solutions
> Sources: web.dev, Google Search Central, RoastWeb, W3Era, OwlClaw, aTeam Soft Solutions, Medium (Foursets), DigitalApplied, Strapi, freeCodeCamp
> Last updated: Session 1 (5 PM run)

---

## Poor Largest Contentful Paint (LCP > 2.5s)

**Problem:** The largest visible element on the page (hero image, heading, banner) takes more than 2.5 seconds to render. LCP is Google's primary loading performance metric. A slow LCP directly impacts search rankings and conversions. Amazon found a 1% revenue loss per 100ms delay.

**Solutions:**
1. Preload the LCP element: `<link rel="preload" as="image" href="hero.webp">` for hero images.
2. Convert LCP images to WebP or AVIF (25-35% smaller than JPEG).
3. Serve images from a CDN geographically close to users.
4. Inline critical CSS above the fold — don't let render-blocking CSS delay the LCP element.
5. Use server-side rendering (SSR) or static generation (SSG) so LCP content is in the initial HTML, not dependent on JavaScript.
6. Remove render-blocking scripts: use `defer` or `async` on non-critical scripts.
7. Target LCP < 2.5s at the p75 (75th percentile) of real users.

---

## High Cumulative Layout Shift (CLS > 0.1)

**Problem:** Content visually shifts after initial render — images without dimensions pop in and push text down, web fonts load and change text size, ads inject late, dynamic content inserts above existing content. Google penalizes CLS > 0.1. Users accidentally click wrong elements when layout shifts happen during interaction.

**Solutions:**
1. Always set explicit `width` and `height` attributes on `<img>`, `<video>`, and `<iframe>` elements.
2. Use `font-display: swap` on web fonts and preload critical fonts. Reserve space with `font-size-adjust`.
3. Reserve space for ads, embeds, and banners with CSS `min-height` or `aspect-ratio` before they load.
4. Never insert content above existing content dynamically after page load.
5. Use skeleton screens that match the exact dimensions of incoming content.
6. Measure CLS with Chrome DevTools Performance tab and filter by "Layout Shift" events.

---

## Slow Interaction to Next Paint (INP > 200ms)

**Problem:** Clicks, taps, and keystrokes feel sluggish — the browser takes more than 200ms to visually respond to an interaction. This is now Google's interactivity metric (replaced FID). 43% of sites still fail the 200ms threshold. Caused by long JavaScript tasks blocking the main thread during interactions.

**Solutions:**
1. Break up long JavaScript tasks: any task > 50ms should be split using `setTimeout(fn, 0)` or `scheduler.postTask()`.
2. Offload CPU-heavy work to Web Workers so the main thread remains responsive.
3. Use `passive: true` on scroll and touch event listeners to avoid blocking the main thread.
4. Defer third-party scripts (analytics, chat widgets, ads) — they're often the biggest INP culprits.
5. Profile interactions in Chrome DevTools → Performance tab → look for "Long Tasks" during click events.
6. Reduce JavaScript execution time: code split, tree shake, and defer unnecessary JS.

---

## No CDN for Static Assets

**Problem:** Static files (JS bundles, CSS, images, fonts) are served from a single origin server. Users in distant locations experience high latency. A server in New York serving users in Tokyo adds 150-200ms of network latency to every asset request — before any processing.

**Solutions:**
1. Deploy all static assets to a CDN (Cloudflare, AWS CloudFront, Fastly, Akamai).
2. Set aggressive cache headers on static assets: `Cache-Control: public, max-age=31536000, immutable`.
3. Use content-addressed filenames (hash in filename: `main.a3f9c2.js`) so cache can be permanent without staleness.
4. Enable HTTP/2 or HTTP/3 on your CDN — multiplexed connections dramatically reduce asset loading time.
5. Use `dns-prefetch` and `preconnect` hints for third-party domains: `<link rel="preconnect" href="https://fonts.googleapis.com">`.

---

## Render-Blocking Resources

**Problem:** `<script>` tags in `<head>` without `defer` or `async`, and CSS stylesheets, block HTML parsing. The browser stops building the page to download, parse, and execute scripts. Every millisecond of blocking time delays First Contentful Paint.

**Solutions:**
1. Add `defer` to all non-critical scripts: `<script src="app.js" defer>` — executes after HTML parsing, in order.
2. Add `async` to independent scripts (analytics, third-party widgets): executes as soon as downloaded, out of order.
3. Move scripts to the bottom of `<body>` as a fallback for older setups.
4. Inline critical CSS (above-the-fold styles) in a `<style>` tag in `<head>`.
5. Load non-critical CSS asynchronously: `<link rel="preload" as="style" onload="this.rel='stylesheet'">`.
6. Identify render-blocking resources with Google PageSpeed Insights or WebPageTest.

---

## No Browser Caching Strategy

**Problem:** Every page visit re-downloads the same JavaScript, CSS, and image files. Repeat visitors experience the same load time as first-time visitors. Unnecessary bandwidth is consumed. The browser cache is never utilized.

**Solutions:**
1. Set `Cache-Control: public, max-age=31536000, immutable` on versioned static assets (CSS, JS with content hashes in filenames).
2. Set `Cache-Control: no-cache` on HTML files so browsers always check for the latest version.
3. Use ETags and `Last-Modified` headers for conditional requests on dynamic resources.
4. Use Service Workers for advanced caching strategies: cache-first, network-first, stale-while-revalidate.
5. Split vendor bundles (`react`, `lodash`) from application code — vendor code changes rarely and can be cached longer.

---

## Excessive Third-Party Scripts

**Problem:** Marketing, analytics, A/B testing, chat widgets, social sharing buttons, ad networks — each is a third-party script that blocks rendering, uses network bandwidth, and executes JavaScript that you don't control. A site with 20 third-party tags can have 5+ seconds of main thread blocking from them alone.

**Solutions:**
1. Audit all third-party scripts — remove any that aren't actively providing value.
2. Load non-critical third parties with `async` or `defer`.
3. Lazy load third-party widgets: don't load the Intercom chat script until the user scrolls to the bottom or hovers near the chat button.
4. Use a tag manager (Google Tag Manager) and enforce a script governance policy — require approval for new tags.
5. Use `<link rel="dns-prefetch">` and `<link rel="preconnect">` for essential third-party origins.
6. Self-host fonts and icon libraries rather than loading from Google Fonts or CDNs on every page view.
7. Replace heavyweight analytics (Google Analytics with many plugins) with privacy-first lightweight alternatives (Plausible, Fathom).

---

## No Font Optimization

**Problem:** Custom web fonts are downloaded on every page load without optimization. Multiple font weights and styles are loaded even when only two are used. Fonts block rendering, causing Flash of Invisible Text (FOIT) or Flash of Unstyled Text (FOUT).

**Solutions:**
1. Use `font-display: swap` so text is visible immediately with a fallback font while the custom font loads.
2. Preload critical fonts: `<link rel="preload" as="font" href="/fonts/inter.woff2" crossorigin>`.
3. Use WOFF2 format — 30% smaller than WOFF, supported by all modern browsers.
4. Subset fonts: include only the character sets you actually use (Latin, not full Unicode) using `pyftsubset` or Fonttools.
5. Load only the font weights you use — don't include 100, 200, 300, 400, 500, 600, 700, 800, 900 if you only use 400 and 700.
6. Use `font-size-adjust` to match fallback font metrics and reduce layout shift on font load.

---

## JavaScript Executed Before Page is Interactive

**Problem:** A 2.1-second JavaScript parse delay on mid-tier Android devices before any UI is visible. JavaScript is downloaded, parsed, compiled, and executed before the page appears interactive. Total Blocking Time (TBT) is high. Users tap buttons that haven't registered their handlers yet.

**Solutions:**
1. Reduce JavaScript bundle size — every KB of JS requires parsing and compilation, not just download time.
2. Use dynamic imports for non-critical features: `const modal = await import('./Modal.js')` on user action.
3. Use SSR or SSG to deliver pre-rendered HTML — the page is readable before JS loads.
4. Implement Islands Architecture (Astro, Qwik) — only hydrate interactive components, leave static content as plain HTML.
5. Defer hydration: use `requestIdleCallback` or `IntersectionObserver` to hydrate below-fold components only when needed.
6. Profile JavaScript execution time by device type — test on a low-end Android device, not a MacBook Pro.

---

## No Performance Budget Enforcement in CI

**Problem:** Performance regressions ship silently. A developer adds a new dependency that balloons the bundle by 50KB. Nobody notices until page load time increases and conversions drop. By then, the change is buried in months of git history.

**Solutions:**
1. Set bundle size limits in `webpack.config.js` performance hints or Vite's `build.chunkSizeWarningLimit`.
2. Use `bundlesize` or `size-limit` in CI to fail the build if bundle exceeds thresholds.
3. Track Core Web Vitals in CI with Lighthouse CI (`lhci`): fail on LCP > 2.5s, CLS > 0.1, INP > 200ms.
4. Use WebPageTest's budget API or Calibre for continuous performance monitoring.
5. Report performance metrics in pull requests — developers see the impact of their changes before merging.
6. Define budgets per route, not just total bundle size — a marketing page has different requirements than a dashboard.

---

## HTTP/1.1 Instead of HTTP/2 or HTTP/3

**Problem:** HTTP/1.1 allows only one request per TCP connection at a time. Loading 30 assets means 30 sequential round trips, or browsers opening multiple TCP connections (limited to 6 per domain) causing connection overhead. Modern sites with many small assets are severely handicapped.

**Solutions:**
1. Enable HTTP/2 on your server or CDN — it multiplexes multiple requests over a single connection.
2. Enable HTTP/3 (QUIC) where supported — eliminates head-of-line blocking entirely, massive improvement on mobile/lossy networks.
3. With HTTP/2, you don't need domain sharding or CSS spriting hacks — they actually hurt performance.
4. Use `<link rel="preload">` to hint the server to push critical assets proactively.
5. Verify HTTP/2 support with `curl -I --http2 https://yourdomain.com` or Chrome DevTools Network panel protocol column.

---
