# Website Production Checklist for AI Coding Assistants
> This file tells AI tools (Claude, Cursor, Copilot) what NOT to do and what to always do when building websites.
> Reference the detailed files for specific issues: security.md, scalability.md, parallelism.md, backend.md, frontend.md, ux-ui.md, performance.md, devops.md

---

## CRITICAL RULES — NEVER VIOLATE THESE

### Security
- **NEVER** hardcode secrets, API keys, passwords, or tokens in source code. Use environment variables.
- **NEVER** concatenate user input into SQL strings. Use parameterized queries only.
- **NEVER** trust client-side data for authorization, price, or role decisions. Validate server-side always.
- **NEVER** return stack traces or internal errors to the user. Log them server-side, return generic messages.
- **NEVER** deploy without setting security headers (CSP, X-Frame-Options, HSTS, etc.).
- **NEVER** build custom authentication from scratch. Use an established library.
- **NEVER** store passwords in plaintext or with weak hashing (MD5, SHA1). Use bcrypt or Argon2.
- **NEVER** set `Access-Control-Allow-Origin: *` with credentials enabled.

### Performance
- **NEVER** load the full JavaScript bundle upfront without code splitting.
- **NEVER** serve unoptimized images. Convert to WebP/AVIF and use `width`+`height` attributes.
- **NEVER** place `<script>` tags without `defer` or `async` in `<head>`.
- **NEVER** return entire tables from API endpoints without pagination.

### Backend
- **NEVER** make state-changing endpoints without rate limiting.
- **NEVER** allow unbounded connection pool growth without monitoring.
- **NEVER** call external APIs without a timeout.
- **NEVER** return HTTP 200 for errors.

### DevOps
- **NEVER** commit `.env` files. Add to `.gitignore` immediately.
- **NEVER** run containers as root in production.
- **NEVER** push to production without testing database migrations in staging first.

---

## ALWAYS DO THESE

### Every Project Setup
- [ ] `.gitignore` includes `.env`, `*.pem`, `*.key`, `node_modules`, build outputs
- [ ] Environment variables documented in `.env.example` (no real values)
- [ ] Security headers configured on the server
- [ ] Rate limiting on all API endpoints
- [ ] HTTPS enforced in production
- [ ] Error handling middleware installed (catch-all for unhandled errors)
- [ ] Structured logging set up (JSON format with request ID)

### Every API Endpoint
- [ ] Input validated server-side (schema + type + length)
- [ ] Authentication checked (if protected)
- [ ] Authorization checked (does this user own this resource?)
- [ ] Rate limited
- [ ] Returns correct HTTP status codes
- [ ] Returns paginated results for list endpoints
- [ ] Handles errors gracefully (no crashes, no stack trace exposure)

### Every Frontend Component
- [ ] Loading state designed and implemented
- [ ] Error state designed and implemented
- [ ] Empty state designed and implemented
- [ ] Mobile responsive
- [ ] Keyboard accessible
- [ ] Images have `alt` text, `width`, and `height`
- [ ] Error boundary wrapping major sections (React)

### Every Database Operation
- [ ] Parameterized queries (no string concatenation)
- [ ] Indexes on filtered/sorted columns
- [ ] Connection pooling configured
- [ ] Migrations are backward-compatible
- [ ] Transactions wrap multi-step operations

---

## REFERENCE FILES
- `security.md` — OWASP Top 10, injection, auth, JWT, secrets, headers, rate limiting, CORS, file uploads
- `scalability.md` — Database bottlenecks, caching, load balancing, autoscaling, N+1 queries, search, file storage
- `parallelism.md` — Race conditions, deadlocks, event loop blocking, idempotency, distributed locks
- `backend.md` — Input validation, API versioning, slow queries, error handling, HTTP status codes
- `frontend.md` — Code splitting, images, layout shift, error boundaries, accessibility, memory leaks, hydration, animations
- `ux-ui.md` — Mobile design, navigation, accessibility, form design, feedback, consistency, animations
- `performance.md` — LCP, CLS, INP, CDN, caching, third-party scripts, fonts, HTTP/2
- `devops.md` — Environment parity, rollback strategy, secrets scanning, container security, migrations
- `multi-user-systems.md` — Real-time conflicts, presence, RBAC, session management, data consistency, WebSockets, audit logs
- `seo.md` — Meta tags, Open Graph, structured data, sitemaps, robots.txt, canonical URLs, SSR vs CSR indexing
- `email-deliverability.md` — SPF, DKIM, DMARC, transactional email, spam prevention, bounce/complaint monitoring
- `i18n.md` — Timezone UTC storage, date/number/currency formatting, RTL support, pluralization, text expansion
- `money-payments.md` — Floating point precision, integer storage, Stripe integration, webhook idempotency, fraud prevention
- `testing.md` — Unit/integration/E2E pyramid, Playwright, Vitest, flaky tests, mocking, contract testing
- `disaster-recovery.md` — RTO/RPO, backup testing, point-in-time recovery, DR runbooks, post-mortems
- `browser-compatibility.md` — Safari quirks, 100vh bug, iOS click events, CSS resets, cross-engine testing with Playwright
- `monitoring-sre.md` — SLI/SLO/SLA/error budgets, four golden signals, burn rate alerts, distributed tracing, on-call runbooks
- `legal-compliance.md` — GDPR, CCPA, COPPA, cookie consent, privacy policy, accessibility law, data retention
- `free-animation-resources.md` — Lottie, CSS animations, JS libraries (GSAP, Framer Motion), SVG illustrations, icons, 3D
- `free-ui-ux-resources.md` — Component libraries, UI inspiration, wireframe tools, design systems, fonts, colors, Figma kits

---

## CHECKLIST BEFORE GOING LIVE

### Security Review
- [ ] Run OWASP ZAP or Burp Suite scan
- [ ] Check all endpoints with [securityheaders.com](https://securityheaders.com)
- [ ] Run `npm audit` / `pip-audit` — no high/critical vulnerabilities
- [ ] Scan for secrets: `gitleaks` or `truffleHog`
- [ ] Verify HTTPS and HSTS
- [ ] Test authentication and authorization on all protected routes

### Performance Review
- [ ] Run Google PageSpeed Insights — target 90+ score
- [ ] Run Lighthouse CI — LCP < 2.5s, CLS < 0.1, INP < 200ms
- [ ] Check bundle size — < 150KB compressed initial JS
- [ ] Verify images are WebP/AVIF with proper dimensions
- [ ] Confirm CDN is serving static assets

### Accessibility Review
- [ ] Run axe-core or Lighthouse accessibility audit
- [ ] Test keyboard navigation end-to-end
- [ ] Test with screen reader (VoiceOver / NVDA)
- [ ] Check color contrast ratios

### Operational Readiness
- [ ] Health check endpoints (`/health`, `/ready`) implemented
- [ ] Error monitoring set up (Sentry / Bugsnag)
- [ ] Logging configured and shipping to centralized store
- [ ] Alerts set up: error rate, latency, downtime
- [ ] Rollback plan documented and tested
- [ ] Database migrations tested in staging
