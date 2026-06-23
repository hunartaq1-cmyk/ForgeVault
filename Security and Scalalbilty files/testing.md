# Testing Strategy — Issues & Solutions
> Sources: Bunnyshell, Medium (Telegraph Engineering), Talent500, Kent C. Dodds, BrowserStack, Ranorex, Talon.One, Rudresh Tech Blog, IBM, Microsoft Learn, GeeksforGeeks
> Last updated: Session 2

---

## No Testing at All (The Most Common Problem)

**Problem:** The entire codebase has zero tests. Every deployment is a prayer. Bugs found by users instead of tests. Refactoring is terrifying because there's no safety net. AI-generated (vibe-coded) apps almost universally ship with no tests.

**Solutions:**
1. Start with the testing pyramid principle: 70% unit tests, 20% integration tests, 10% E2E tests.
2. Don't try to retrofit 100% coverage instantly — add tests for every bug you fix ("if it broke, test it"), every new feature, and every critical path.
3. The highest-ROI tests to write first: authentication flow, payment flow, data creation/deletion, and your most-used API endpoints.
4. Make testing a non-negotiable part of your definition of done — no PR merges without tests for the changed code.
5. Use testing frameworks with low friction: **Vitest** (fastest, Vite-native), **Jest** (most widely supported), **Playwright** (E2E, multi-browser).

---

## Testing Implementation Details Instead of Behaviour

**Problem:** Tests that break every time you refactor — even when nothing is actually broken. Tests that check internal state, implementation details, or private function calls. These give false confidence: they pass when behaviour is wrong and fail when code is correct.

**Solutions:**
1. Test **what the code does**, not **how it does it**. Test the public interface, not internal state.
2. Don't test: private methods, internal variable names, specific DOM structure (fragile), exact class names.
3. Do test: rendered output the user sees, API responses, user interactions and their results, error states.
4. Use `@testing-library/react` which forces you to query elements the way users interact: by role, label, and text — not CSS selectors or class names.
5. Rule of thumb: if a test breaks when you rename a variable, it's testing the wrong thing.

---

## E2E Tests That Are Slow, Flaky, and Ignored

**Problem:** 200 E2E tests take 45 minutes to run. Half of them fail intermittently. Developers re-run until they pass. The CI pipeline is constantly red. The team starts ignoring failures. Real bugs slip through because the signal-to-noise ratio collapses.

**Solutions:**
1. **Flaky tests are bugs** — treat them with the same urgency as production bugs. Quarantine immediately, fix the root cause.
2. Common flakiness causes: timing issues (use `waitFor`/`expect.poll`, not `setTimeout`), test order dependencies (tests must be isolated), shared test database state (reset between tests).
3. Run E2E tests in parallel across multiple machines — Playwright supports sharding natively.
4. Keep E2E tests focused on **critical user journeys only**: sign up, login, core feature use, checkout. Don't E2E-test everything.
5. Use Playwright's `--retries 2` as a temporary measure while fixing flakiness, not as a permanent solution.
6. Target: E2E suite runs in under 10 minutes. Beyond that, engineers stop waiting for it.

---

## Not Testing the Right Layer for Each Concern

**Problem:** Writing slow, fragile E2E tests for things that should be unit tests. Or writing unit tests for integration concerns that only fail in a real environment. Mismatched test layers waste time and miss real bugs.

**Solutions:**
1. **Unit tests** — test: pure functions, business logic, data transformations, validation rules, utility functions. Fast (milliseconds), no network, no database.
2. **Integration tests** — test: database queries work correctly, API endpoints return correct responses, service A correctly calls service B. Uses a real test database. Medium speed.
3. **E2E tests** — test: complete user journeys in a real browser. Login → navigate → complete action → verify result. Slow, run on CI, run before deployment.
4. Kent C. Dodds' rule: write tests at the level that gives you the most confidence per unit of time. For most web apps, integration tests (API + DB) have the best ROI.
5. If you're debating whether to write a unit or E2E test, write the integration test.

---

## Not Testing Error and Edge Cases

**Problem:** Tests only cover the happy path — valid inputs, successful responses, authenticated users. The cases that cause production incidents (empty inputs, null values, expired tokens, network failures, concurrent requests) go untested.

**Solutions:**
1. For every feature, ask: what happens with empty data? Invalid data? Expired auth? Slow network? Concurrent requests?
2. Test boundary values: empty string, `null`, `undefined`, 0, negative numbers, very large numbers, max-length strings.
3. Test error states: what does the UI show when the API returns a 500? When the network is offline? When the user has no permissions?
4. Test authentication edge cases: expired token, revoked token, no token, wrong role.
5. Use property-based testing (`fast-check`) to automatically generate edge case inputs and find bugs you didn't think to test for.

---

## Not Mocking External Dependencies in Tests

**Problem:** Tests make real calls to Stripe, SendGrid, Twilio, or third-party APIs. Those services have rate limits, cost money per call, go down unexpectedly, and make tests slow and non-deterministic. Your payment tests charge real cards in test mode — but the setup is fragile.

**Solutions:**
1. Mock all external services in unit and integration tests using `jest.mock()`, `msw` (Mock Service Worker), or `nock`.
2. Use **MSW (Mock Service Worker)** for API mocking at the network level — works in both tests and browser dev environments:
```js
import { http, HttpResponse } from 'msw';
const handlers = [
  http.post('/api/checkout', () => HttpResponse.json({ success: true }))
];
```
3. Keep one set of E2E tests that runs against real (staging) services to catch integration issues, but don't run them on every commit.
4. Test doubles (mocks/stubs/fakes) should be realistic — a mock that always succeeds won't catch how your code handles the service failing.
5. Never use production API keys in tests. Always use test/sandbox modes.

---

## Missing Test Database Setup/Teardown

**Problem:** Tests share a dirty database. Test A creates records that affect Test B's results. Tests run in a different order and produce different results. The CI database is never cleaned up. Eventually tests become completely unreliable.

**Solutions:**
1. Each test should be **hermetic** — set up its own data, clean up after itself.
2. Use database transactions for test isolation: wrap each test in a transaction that rolls back on completion — leaves no trace.
3. Use factory functions / fixtures to create test data — never hardcode IDs or rely on data from previous tests.
4. For Playwright E2E: use the API (not the UI) to set up test state — it's 10× faster than clicking through the UI to reach the state you want to test.
5. Use separate test databases per parallel test worker to enable parallelism without contention.

---

## No Tests for Accessibility

**Problem:** Accessibility regressions ship silently. A new component breaks keyboard navigation or screen reader support, but there are no automated checks to catch it. Manual accessibility audits happen rarely, if ever.

**Solutions:**
1. Use `jest-axe` to run automated accessibility audits in unit/integration tests:
```js
import { axe, toHaveNoViolations } from 'jest-axe';
expect.extend(toHaveNoViolations);
it('has no axe violations', async () => {
  const { container } = render(<MyComponent />);
  expect(await axe(container)).toHaveNoViolations();
});
```
2. Add Playwright accessibility tests that check ARIA roles, keyboard navigation, and focus management.
3. Add `axe-core` to your Playwright E2E suite to audit full pages.
4. Block merges if new accessibility violations are introduced.
5. Automated tools catch ~30–40% of accessibility issues — still need periodic manual + screen reader testing.

---

## No Contract Testing for API Consumers

**Problem:** Frontend and backend evolve independently. Backend changes an API response shape (renames a field, changes a type) without realising the frontend depends on it. The mismatch only surfaces in integration or production. This is especially damaging in microservices.

**Solutions:**
1. Use **Pact** (consumer-driven contract testing) to formally define what each consumer expects from each provider.
2. Consumers write tests that define the contract (shape of request/response). Providers verify they still honour all contracts before merging.
3. At minimum: auto-generate TypeScript types from your API schema (OpenAPI/Swagger → `openapi-typescript`) and enforce type checking — TypeScript errors in the frontend flag backend changes.
4. Publish your API schema as an OpenAPI spec and validate it hasn't broken in CI with `openapi-diff`.

---

## Testing in Production (No Staging Environment)

**Problem:** Developers test against the production database. Migrations are run first in production. New features are turned on for all users simultaneously. One bad test wipes production data.

**Solutions:**
1. Always have a staging environment that mirrors production (same infrastructure, same Docker images, anonymised production data).
2. Test all database migrations in staging against a production-scale dataset before running in production.
3. Use feature flags (LaunchDarkly, Unleash) to enable new features for internal users first, then gradually roll out.
4. For load testing: never run load tests against production. Use a staging environment with production-scale infrastructure.
5. Use preview deployments (Vercel, Netlify, Railway) — every PR gets its own isolated environment to test against.

---
