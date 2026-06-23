# Browser & Device Compatibility — Issues & Solutions
> Sources: TestMu AI, Hoverify, amino.dev, BrowserStack, ContextQA, T-Plan, TestDino, Interop 2025 data
> Last updated: Session 2

---

## Safari is the New IE — WebKit-Specific Bugs

**Problem:** Safari's WebKit engine is maintained independently by Apple and is installed on **every iOS device** regardless of which browser the user installs (Chrome on iOS is still WebKit). Safari regularly lags behind Chrome and Firefox in CSS and JS feature support, causing features that work perfectly in Chrome to be broken or missing in Safari — which represents ~19% of global browser usage.

**Solutions:**
1. Always test in Safari on macOS AND on a real iOS device (or BrowserStack) — they can behave differently.
2. Check feature support at [caniuse.com](https://caniuse.com) before using any modern CSS or JS feature.
3. Use [Autoprefixer](https://autoprefixer.github.io) in your build pipeline — it automatically adds `-webkit-` vendor prefixes where needed.
4. Subscribe to [WebKit release notes](https://webkit.org/blog/) to track what Safari has and hasn't implemented.
5. Known Safari-specific workarounds are documented below — check each section for `[Safari fix]` notes.

---

## 100vh Bug on iOS Safari

**Problem:** `height: 100vh` on iOS Safari includes the browser toolbar height, causing content to be hidden behind the toolbar or the page to be taller than the screen. This affects full-screen layouts, hero sections, and modal dialogs — some of the most visible parts of any site.

**Solutions:**
1. Use `height: 100dvh` (dynamic viewport height) — supported in all modern browsers since 2023. Updates when the toolbar shows/hides.
```css
.full-screen {
  height: 100dvh; /* dynamic viewport — correct on iOS */
}
```
2. Fallback for older Safari:
```css
.full-screen {
  height: 100vh; /* fallback */
  height: 100dvh; /* override for modern browsers */
}
```
3. Also use: `100svh` (small viewport — always excludes toolbars) and `100lvh` (large viewport — always includes toolbars) for specific use cases.

---

## click Events Not Firing on iOS (Missing `cursor: pointer`)

**Problem:** An iOS Safari quirk: non-interactive elements (`<div>`, `<span>`) with JavaScript click handlers silently fail on iOS Safari unless they have `cursor: pointer` set in CSS. This causes invisible interaction failures that are almost impossible to diagnose without knowing the quirk.

**Solutions:**
1. Add `cursor: pointer` to any non-button element that has a click handler:
```css
.clickable-div {
  cursor: pointer; /* Required for iOS Safari click events to fire */
}
```
2. Better solution: **use `<button>` elements** for all clickable interactive elements. Buttons work correctly in all browsers, are keyboard-accessible, and don't have this quirk.
3. Never use `<div onClick={...}>` for UI actions — use semantic interactive elements.

---

## `position: sticky` Failing in Safari

**Problem:** `position: sticky` works in Chrome but is silently ignored in Safari when the parent element has `overflow: hidden` or `overflow: auto` set. This breaks sticky navigation bars, table headers, and sidebar elements.

**Solutions:**
1. Remove `overflow: hidden` or `overflow: auto` from any ancestor of a `position: sticky` element.
2. If overflow on the parent is required, find the specific ancestor causing the conflict using DevTools.
3. Apply `overflow: clip` instead of `overflow: hidden` on the parent — `clip` doesn't create a new scroll container and doesn't interfere with `sticky`.
4. Test sticky elements at every breakpoint in Safari — the bug appears at different scroll positions on different screen sizes.

---

## Missing `box-sizing: border-box` Reset

**Problem:** By default, CSS `width` does not include `padding` or `border`. A `width: 100%` element with `padding: 20px` is actually 140px wide (if containing block is 100px). This causes layout overflow and different behaviour across browsers that have different default box models.

**Solutions:**
1. Add this reset to the top of your global CSS — this is not optional, it's a baseline requirement:
```css
*, *::before, *::after {
  box-sizing: border-box;
}
```
2. Tailwind CSS applies this reset automatically. Most CSS frameworks do too.
3. With `border-box`: width includes padding and border — layout math becomes predictable and consistent.

---

## CSS Animations Not Working in All Browsers

**Problem:** `animation-timeline: scroll()` (scroll-driven animations) is not supported in Firefox or Safari as of 2025. `@container` queries not supported in older Safari. Using these without fallbacks breaks layout or silently degrades for a large percentage of users.

**Solutions:**
1. Check [caniuse.com](https://caniuse.com) for every new CSS feature before shipping.
2. For scroll-driven animations: use GSAP ScrollTrigger as a universal fallback — works in all browsers.
3. For `@container` queries: check `if '@container' in document.documentElement.style` for feature detection, or use Autoprefixer-equivalent tools.
4. Use `@supports` for progressive enhancement:
```css
.element {
  /* Base style for all browsers */
  background: blue;
}

@supports (animation-timeline: scroll()) {
  .element {
    /* Enhanced for Chrome only */
    animation-timeline: scroll();
  }
}
```
5. Note: Interop 2025 ended with 97% pass rate across all browsers — browser compatibility is genuinely improving. But always verify before shipping.

---

## Inconsistent CSS Flexbox and Grid Behaviour

**Problem:** `flex-basis` in Safari ignores min-content sizing differently from Chrome. `gap` in flexbox wasn't supported in Safari until version 14.1. Grid `subgrid` still has limited Safari support. These cause layout differences that are pixel-perfect in Chrome but broken in Safari.

**Solutions:**
1. For `gap` in flexbox: use `margin` as a fallback for Safari < 14.1, or check your target audience's Safari version distribution.
2. For `flex-basis` issues: be explicit — use `flex: 0 0 auto` instead of shorthand, and set explicit `min-width: 0` on flex children to prevent flex blowout.
3. For Grid subgrid: use `display: contents` as a fallback in browsers that don't support it.
4. Test grid and flex layouts in Safari every sprint — catch issues before they reach users.
5. Use Firefox for debugging layout — Firefox's Grid Inspector is the best in the industry.

---

## No CSS Reset or Normalize Applied

**Problem:** Different browsers apply different default styles: margins on `<h1>–<h6>`, padding on `<ul>`, line-height on `<body>`, font sizes on `<input>`. Without a reset or normalize, your carefully designed layout looks different across browsers.

**Solutions:**
1. Apply a CSS reset to eliminate browser defaults:
```css
/* Minimal modern reset */
*, *::before, *::after { box-sizing: border-box; }
* { margin: 0; }
body { line-height: 1.5; -webkit-font-smoothing: antialiased; }
img, picture, video, canvas, svg { display: block; max-width: 100%; }
input, button, textarea, select { font: inherit; }
p, h1, h2, h3, h4, h5, h6 { overflow-wrap: break-word; }
```
2. Use [Josh W. Comeau's Modern CSS Reset](https://www.joshwcomeau.com/css/custom-css-reset/) — battle-tested, modern.
3. Use `normalize.css` if you want to preserve useful browser defaults while making them consistent.
4. Tailwind CSS includes Preflight (a CSS reset) automatically.

---

## Testing Only in Chrome (One Engine)

**Problem:** Chrome, Edge, Brave, Opera, Vivaldi — all use the Blink engine. Testing all of them is testing the same rendering engine multiple times. If you only test in Chromium-based browsers, you're missing Safari (WebKit) and Firefox (Gecko) bugs that affect 30%+ of your users.

**Solutions:**
1. Test across all three engine families before every release:
   - **Blink (Chromium):** Chrome or Edge
   - **WebKit (Safari):** Safari on macOS + Safari on iOS
   - **Gecko (Firefox):** Firefox
2. Use **Playwright** for automated cross-browser E2E testing — single test suite runs against all three engines:
```js
// playwright.config.js
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  { name: 'Mobile Safari', use: { ...devices['iPhone 14'] } },
]
```
3. Use **BrowserStack** or **LambdaTest** for testing on real devices and older browser versions.
4. Focus Safari and Firefox testing effort on: layout, animations, CSS features, form elements, video/audio.

---

## Input and Form Element Styling Inconsistencies

**Problem:** `<select>`, `<input type="date">`, `<input type="range">`, `<input type="checkbox">`, and `<textarea>` look completely different across browsers. Safari renders date inputs with no custom styling support. Firefox has different scrollbar styles. Custom-styled native inputs are one of the most time-consuming cross-browser compatibility problems.

**Solutions:**
1. Use `appearance: none` to strip native styling before applying custom CSS:
```css
select { appearance: none; -webkit-appearance: none; }
```
2. For complex inputs (date pickers, select dropdowns, checkboxes): use headless UI components (Radix UI, Headless UI) which render custom elements instead of styling native ones.
3. For date inputs: use a JavaScript date picker (react-datepicker, flatpickr) for consistent cross-browser appearance.
4. Test all form elements in Safari specifically — it's the most divergent from Chrome in form rendering.
5. For file input styling: hide the native input and use a styled `<label>` that triggers the hidden input.

---

## JavaScript API Availability Differences

**Problem:** Using `structuredClone()`, `Array.at()`, `Object.hasOwn()`, `crypto.randomUUID()`, or other modern APIs that aren't available in older Safari or Firefox versions your users may be on.

**Solutions:**
1. Check [MDN Browser Compatibility](https://developer.mozilla.org/en-US/docs/Web) tables for every JS API — they show exact browser versions.
2. Use [Polyfill.io](https://polyfill.io) to automatically serve polyfills based on the requesting browser's user agent.
3. Set `browserslist` in `package.json` to define your supported browser range — tools like Babel, Autoprefixer, and Vite use it to automatically transpile/polyfill:
```json
"browserslist": ["> 1%", "last 2 versions", "not dead"]
```
4. Use `@babel/preset-env` with `useBuiltIns: 'usage'` to only include polyfills for APIs you actually use.
5. Avoid micro-optimisations that use browser-specific APIs without fallbacks — the performance gain rarely justifies the compatibility cost.

---
