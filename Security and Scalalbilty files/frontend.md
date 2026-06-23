# Frontend Development — Issues & Solutions
> Sources: Crystallize, Strapi, freeCodeCamp, web.dev, MDN, Fireship, Medium (ashwinKumar, tianyaschool), itpathsolutions, motion.dev, GSAP docs
> Last updated: Session 1 (extended run)

---

## No Code Splitting — Sending the Entire Bundle Upfront

**Problem:** All JavaScript is bundled into one massive file. The browser must download, parse, and execute the entire bundle before any page is interactive — even for pages that only use 10% of that code. A checkout page loads the admin dashboard's JavaScript. This is one of the most common frontend performance killers.

**Solutions:**
1. Use route-based code splitting: React `React.lazy()` + `Suspense`, Next.js automatic route splitting, Vue async components.
2. Use dynamic `import()` for heavy features loaded conditionally (rich text editors, charts, video players).
3. Analyze bundle size with `webpack-bundle-analyzer` or Vite's `rollup-plugin-visualizer` — find what's bloating the bundle.
4. Set performance budgets in CI: fail the build if bundle size exceeds a threshold.
5. Aim for less than 150KB of compressed JavaScript for initial page load.
6. Tree-shake unused exports — ensure your bundler eliminates dead code.

---

## Images Not Optimized

**Problem:** Images are uploaded at full resolution (4MB+ PNGs, uncompressed JPEGs) and served directly to users. Images often account for 60%+ of a page's total weight. No WebP, no lazy loading, no responsive images, no proper sizing. Every page load downloads megabytes of unused pixels.

**Solutions:**
1. Convert images to WebP or AVIF — WebP is 25-35% smaller than JPEG at equivalent quality.
2. Use the `<picture>` element with fallbacks: `<source type="image/webp">` + `<img>` fallback.
3. Implement lazy loading: `<img loading="lazy">` for below-the-fold images.
4. Serve responsive images: `srcset` and `sizes` attributes so mobile devices download smaller images.
5. Always set explicit `width` and `height` attributes to prevent layout shift (CLS).
6. Use image CDNs (Cloudinary, Imgix, next/image) for automatic optimization, resizing, and format conversion.
7. Compress images before upload with tools like `squoosh`, `imagemin`, or Sharp.

---

## Layout Shift (CLS) Problems

**Problem:** Content visually jumps as the page loads — text moves down when an image loads, buttons shift when a font loads, ads push content around. This is measured as Cumulative Layout Shift (CLS). Google penalizes CLS > 0.1 in rankings. Users accidentally click wrong elements.

**Solutions:**
1. Set explicit `width` and `height` on all images and videos — browsers reserve space before the resource loads.
2. Use `font-display: swap` for web fonts and preload critical fonts with `<link rel="preload">`.
3. Reserve space for ads, embeds, and dynamic content using CSS aspect-ratio boxes or min-height.
4. Avoid inserting content above existing content after page load.
5. Use skeleton screens to hold layout space while async content loads.
6. Measure CLS in production with Chrome User Experience Report (CrUX) and Google Search Console.

---

## No Error Boundaries in React Applications

**Problem:** A JavaScript error in one React component crashes the entire React tree, showing users a blank white page with no indication of what went wrong. The error is swallowed silently. Users have no way to recover.

**Solutions:**
1. Wrap every major section (routes, sidebars, widgets) in a React Error Boundary component.
2. Error boundaries catch rendering errors and display a fallback UI instead of crashing the whole app.
3. Log caught errors to an error tracking service (Sentry, Bugsnag, LogRocket) from `componentDidCatch`.
4. Provide a "Try again" button in the fallback UI — let users recover without a full page reload.
5. Use `react-error-boundary` package for a hook-friendly implementation.

---

## No Loading and Empty States

**Problem:** Components render nothing (or crash) while data is loading or when the data set is empty. Users see blank spaces, broken layouts, or infinite spinners with no context. This is especially common in AI-generated code which only handles the happy path.

**Solutions:**
1. Always handle three states for any async data: loading, error, and empty.
2. Use skeleton screens (content-shaped placeholders) rather than spinners for content-heavy UIs.
3. Show meaningful empty states: "No results found. Try adjusting your filters." with a clear action.
4. Show inline error messages with retry options, not just a generic "Something went wrong."
5. Use React Query, SWR, or TanStack Query which manage loading/error/data states automatically.

---

## Prop Drilling / Unmanaged State

**Problem:** State is passed through 5+ layers of components as props. Changing a piece of state requires updating every intermediate component. This creates tightly coupled components, makes refactoring painful, and causes unnecessary re-renders.

**Solutions:**
1. Use React Context for genuinely global state (theme, auth, user preferences).
2. Use a state management library (Zustand, Jotai, Redux Toolkit) for complex shared application state.
3. Colocate state: lift it only as high as necessary, not to the root by default.
4. Use component composition to avoid prop drilling — pass components as children instead of data.
5. For server state (API data): use React Query or SWR to avoid putting server data in global state.

---

## Memory Leaks in JavaScript

**Problem:** Event listeners, timers (`setInterval`, `setTimeout`), WebSocket connections, and subscriptions are set up in components but never cleaned up when the component unmounts. Over time, these accumulate, consuming memory, causing ghost event handlers to fire, and degrading performance until the tab crashes.

**Solutions:**
1. Clean up effects in React's `useEffect` return function: remove event listeners, clear timers, close connections.
2. Use `AbortController` to cancel in-flight fetch requests when a component unmounts.
3. Unsubscribe from observables (RxJS), pub/sub, and WebSocket listeners on unmount.
4. Use Chrome DevTools Memory Profiler to detect memory leak patterns (growing heap over time).
5. Be suspicious of closures capturing references to large objects.

---

## Not Debouncing / Throttling Expensive Operations

**Problem:** A search input fires an API request on every keystroke. A scroll handler runs complex calculations 60 times per second. A resize handler recalculates layout on every pixel of resize. This floods the server with requests and bogs down the browser.

**Solutions:**
1. Debounce search inputs: wait for the user to stop typing for 300-500ms before firing the request.
2. Throttle scroll and resize handlers: limit execution to once per animation frame (`requestAnimationFrame`) or a fixed interval.
3. Use `lodash.debounce` / `lodash.throttle` or implement manually with `setTimeout`.
4. Cancel previous pending requests when a new one is fired (React Query does this automatically; use `AbortController` manually).
5. Use `IntersectionObserver` instead of scroll event listeners for lazy loading — it's natively efficient.

---

## Accessibility (a11y) Ignored Completely

**Problem:** No semantic HTML, missing `alt` text on images, no keyboard navigation, buttons implemented as `<div>`s, poor color contrast, no ARIA labels on interactive elements, forms with no associated labels. 15-20% of users have disabilities. WCAG non-compliance can result in legal liability in many countries.

**Solutions:**
1. Use semantic HTML: `<button>`, `<nav>`, `<main>`, `<header>`, `<footer>`, `<section>`, `<article>` — not `<div>` for everything.
2. All images need descriptive `alt` text. Decorative images: `alt=""`.
3. Ensure keyboard navigability: every interactive element must be reachable and activatable via keyboard.
4. Maintain color contrast ratio: 4.5:1 for normal text, 3:1 for large text (WCAG AA).
5. Add ARIA labels to icon buttons, modals, and dynamic content: `aria-label`, `aria-labelledby`, `aria-live`.
6. Associate form inputs with labels: `<label for="email">` or wrapping label elements.
7. Test with a screen reader (NVDA, VoiceOver) and keyboard-only navigation regularly.
8. Use `axe-core` in CI to catch automated accessibility violations.

---

## JavaScript Errors Not Tracked in Production

**Problem:** JavaScript errors happen in users' browsers and you never know about them. The browser console error stays in the user's browser. You learn about bugs from user complaints weeks later.

**Solutions:**
1. Integrate an error tracking service: Sentry, Bugsnag, LogRocket, or Rollbar.
2. Track: error message, stack trace, browser, OS, user ID, page URL, and recent user actions.
3. Set up error rate alerts — a spike after a deployment signals a broken release.
4. Use source maps in production (kept private) so minified error stacks are readable.
5. Track unhandled promise rejections with `window.addEventListener('unhandledrejection', ...)`.

---

## CSS Specificity Conflicts and Global Styles Bleeding

**Problem:** Global CSS styles unintentionally override component styles. Specificity wars (`!important` everywhere). Changing one CSS file breaks an unrelated page. Styles from third-party libraries conflict with your own. This becomes unmanageable in large projects.

**Solutions:**
1. Use CSS Modules, CSS-in-JS (styled-components, Emotion), or Tailwind CSS utility classes to scope styles to components.
2. Avoid `!important` — if you need it, it's a sign the specificity architecture is wrong.
3. Use BEM (Block Element Modifier) naming convention for global CSS to prevent conflicts.
4. Reset browser defaults with a CSS reset or `normalize.css`.
5. Define CSS custom properties (variables) for design tokens: colors, spacing, typography.
6. Use a design system with pre-defined component styles to enforce consistency.

---

## Overusing Heavy Animation Libraries

**Problem:** Loading GSAP (70KB+) or Framer Motion (50KB+) for a single fade-in animation. Animating properties like `width`, `height`, `margin`, `top`, `left` which trigger layout reflow on every frame — causing jank and dropped frames. Blocking the main thread with animation work.

**Solutions:**
1. Only animate `transform` and `opacity` — these run on the GPU compositor thread and never trigger layout reflow.
2. For simple animations: use CSS transitions and animations — zero JS bundle cost.
3. Use `motion.dev` (Motion One) for lightweight animations (3.8KB) when CSS is insufficient.
4. Use GSAP or Framer Motion only when the complexity justifies the bundle weight.
5. Use `will-change: transform` on elements that will animate — but sparingly, as it consumes GPU memory.
6. Use `requestAnimationFrame` for custom JS animations — never `setInterval` for animation loops.
7. Test animation smoothness on low-end mobile devices, not just developer machines.

---

## Hydration Mismatch (SSR/SSG)

**Problem:** Server renders HTML with one value (e.g., a timestamp, random number, or browser-only API result). React/Vue/Next.js hydrates on the client and finds the DOM doesn't match what it would have rendered. This causes a hydration mismatch error, potentially rendering the wrong content or throwing in production.

**Solutions:**
1. Never use `Math.random()`, `Date.now()`, or browser-only APIs (`window`, `localStorage`) during server rendering.
2. Use `useEffect` / `onMounted` for client-only side effects — they only run in the browser.
3. Use Next.js `dynamic(() => import('./Component'), { ssr: false })` for components that cannot be server-rendered.
4. Use `suppressHydrationWarning` only as a last resort for genuinely server/client-different content (e.g., timestamps).
5. Test SSR output explicitly: compare server-rendered HTML to client-rendered HTML in CI.

---

## No Performance Monitoring in Production

**Problem:** You optimize based on local Lighthouse scores, but real users on slow mobile devices and poor connections have a completely different experience. You don't know your real-world p75 LCP or INP until you start losing conversions.

**Solutions:**
1. Implement Real User Monitoring (RUM): Google CrUX, web-vitals.js, Datadog RUM, Vercel Speed Insights.
2. Track Core Web Vitals in production: LCP < 2.5s, INP < 200ms, CLS < 0.1.
3. Segment performance data by device type and connection speed — mobile 4G is the real benchmark.
4. Set performance budgets and alert when real-world p75 metrics exceed thresholds.
5. Use `PerformanceObserver` API to collect LCP, FCP, CLS, and INP metrics and report to your analytics.

---
