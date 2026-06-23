# DevOps & CI/CD — Issues & Solutions
> Sources: BrowserStack, SquareOps, TestMu AI, aqua-cloud, Octopus Deploy, BacancyTechnology, deployflow.co, Medium (mrstaurtlittle)
> Last updated: Session 1 (5 PM run)

---

## Environment Inconsistency (Works on My Machine)

**Problem:** Code works in development but fails in production because of different OS, Node.js version, Python version, environment variables, or system dependencies. Debugging production-only failures is slow, expensive, and demoralizing.

**Solutions:**
1. Use Docker to containerize the application — identical environment from developer laptop to production.
2. Use Docker Compose for local development that mirrors the production stack (app + DB + Redis + queue).
3. Pin all dependency versions in lockfiles (`package-lock.json`, `yarn.lock`, `poetry.lock`, `Gemfile.lock`).
4. Use `.nvmrc` or `.node-version` files to standardize Node.js versions across team.
5. Use Infrastructure as Code (Terraform, Pulumi, AWS CDK) so infrastructure is reproducible and version-controlled.
6. Test in a staging environment that mirrors production exactly — same Docker image, same secrets manager, same infrastructure.

---

## No Rollback Strategy for Failed Deployments

**Problem:** A bad deployment ships to production. The only option is to fix forward under pressure or do a risky manual rollback of unknown scope. Every minute of downtime costs money and trust.

**Solutions:**
1. Implement blue-green deployments: run old (blue) and new (green) versions in parallel. Switch traffic to green, keep blue running for instant rollback.
2. Use canary releases: route 5% of traffic to the new version, monitor error rate, gradually increase to 100%, or rollback if errors spike.
3. Feature flags (LaunchDarkly, Unleash, Flagsmith): deploy code but disable features for all users, enable gradually. Rollback is turning off a flag, not re-deploying.
4. Store previous Docker image tags and have a runbook to redeploy previous version in under 5 minutes.
5. Database migrations must be backward-compatible: the old version must run with the new schema (add columns, don't drop or rename without deprecation cycles).

---

## Flaky Tests That Developers Ignore

**Problem:** Tests pass 95% of the time and fail 5% randomly. Developers start re-running the CI pipeline hoping it passes this time. Over time, the team ignores CI failures. The safety net disappears. A real bug ships because the flaky test masked it.

**Solutions:**
1. Track test flakiness explicitly — record which tests fail intermittently and quarantine them immediately.
2. Fix the root cause: flaky tests are usually caused by async timing issues, test ordering dependencies, or shared state between tests.
3. Use retry logic sparingly: `--retries 2` in Jest/Pytest buys time to fix the real cause, not a permanent solution.
4. Run tests in parallel in isolated environments — shared databases cause flakiness from test interaction.
5. Use deterministic test data: seed test databases before each test, clean up after.
6. Make failing CI pipeline a blocker for merge — never merge with a red pipeline, not even temporarily.

---

## No Secret Scanning in CI Pipeline

**Problem:** A developer accidentally commits an API key, database password, or JWT secret to the repository. Automated bots scan GitHub public commits within seconds and harvest the secrets. Even "private" repos have been breached. One exposed secret can mean full data compromise.

**Solutions:**
1. Install `gitleaks` or `truffleHog` as a pre-commit hook: blocks commits containing secrets before they hit the repo.
2. Enable GitHub Secret Scanning (free for public repos, available for private with Advanced Security).
3. Enable GitHub Push Protection: blocks pushes containing detected secrets.
4. Add secret scanning to your CI pipeline as a mandatory step — fail on detection.
5. Rotate any secret that was ever committed immediately — assume it was compromised.
6. Use `.gitignore` patterns for `.env`, `*.pem`, `*.key`, `credentials.json` files.

---

## Long Build Times Slowing Developer Velocity

**Problem:** CI builds take 30+ minutes. Developers wait, lose context, and batch changes to avoid repeated waiting. Slow feedback loops reduce code quality and developer satisfaction. A 30-minute pipeline run for a 3-line change is a sign of CI that has never been optimized.

**Solutions:**
1. Cache dependencies: Docker layer caching, `actions/cache` for `node_modules`, `pip` packages, Maven artifacts.
2. Parallelize: run tests, linting, type checking, and security scanning in parallel jobs, not sequentially.
3. Run only affected tests: use `nx affected`, Jest's `--changedSince`, or monorepo tooling to test only what changed.
4. Split test suites across multiple runners using test sharding.
5. Use incremental builds: TypeScript `--incremental`, Turborepo's caching, Nx computational cache.
6. Profile your pipeline: identify the slowest step and fix that first. Repeat.
7. Target < 10 minutes for the full CI pipeline — beyond that, developer flow is severely impacted.

---

## No Dependency Version Pinning

**Problem:** `package.json` uses `^1.2.3` (caret) which installs any compatible version. A transitive dependency releases a breaking change or a malicious version (supply chain attack). Your build that worked yesterday breaks today with no code changes.

**Solutions:**
1. Use `npm ci` instead of `npm install` in CI — it uses lockfile exactly, fails if lockfile is out of date.
2. Use `--save-exact` when adding dependencies to lock the version in `package.json`.
3. Commit lockfiles to version control — never `.gitignore` them.
4. Use Dependabot or Renovate to get automated dependency update PRs — review before merging.
5. For Docker images: pin base image by SHA256 digest, not just tag (`FROM node:20@sha256:...`).
6. Audit dependencies regularly: `npm audit`, `pip-audit`, `trivy` for container images.

---

## No Separate Environments (Dev / Staging / Production)

**Problem:** Developers test directly in production, or staging uses different configuration from production. Bugs are found by real users instead of in testing. Configuration differences between staging and production mean staging tests give false confidence.

**Solutions:**
1. Maintain at minimum three environments: local development, staging (mirrors production), production.
2. Staging must use the same Docker images, same infrastructure configuration, and equivalent data (anonymized production data or realistic synthetic data).
3. Never test database migrations directly in production — test in staging first.
4. Use different secrets per environment — staging should never use production API keys or databases.
5. Gate production deployments behind a staging approval step in your CI/CD pipeline.
6. Use preview deployments (Vercel, Netlify, Railway) for every PR — reviewers can test before merging.

---

## No Deployment Observability (Flying Blind After Deploying)

**Problem:** A deployment ships and no one actively monitors whether it's healthy. Error rates spike but no alerts fire. A performance regression ships but nobody notices until the weekly metrics review. Users are experiencing degraded service for hours or days before it's caught.

**Solutions:**
1. Monitor key metrics immediately after every deployment: error rate, latency p95/p99, request rate.
2. Set up automated alerts: error rate > 1%, p95 latency > 2x baseline, 5xx rate > threshold — these should page someone.
3. Use deployment markers in your monitoring tool (Datadog, Grafana) so spikes correlate with deploys.
4. Implement synthetic monitoring: run automated user journeys (login, checkout, API call) every minute and alert on failure.
5. Watch logs live during a deployment — `kubectl logs -f`, `heroku logs --tail`, or your log aggregation tool.
6. Define a deployment checklist: who deploys, when, what to monitor, when to rollback.

---

## Missing Container Security Scanning

**Problem:** Docker images contain vulnerabilities in their base OS packages, language runtimes, or installed libraries. These vulnerabilities ship to production undetected. A `node:18` image from 6 months ago may have dozens of known CVEs.

**Solutions:**
1. Scan images in CI with `trivy`, `Grype`, or AWS ECR image scanning before pushing to registry.
2. Fail the build on high or critical severity CVEs.
3. Use minimal base images: `node:20-alpine` instead of `node:20` — Alpine has far fewer packages and vulnerabilities.
4. Regularly rebuild base images to pull in OS security patches — don't let images go stale.
5. Use distroless images (Google's distroless) for production — they contain only the runtime and your app, no shell, no package manager.
6. Run containers as non-root users: `USER node` in Dockerfile — never run as root in production.

---

## No Automated Database Migration Safety Checks

**Problem:** A migration adds a NOT NULL column without a default value to a 50-million-row table. In PostgreSQL, this locks the entire table for the duration of the migration. In production, this causes minutes of complete downtime. Nobody tested this in staging with production-scale data.

**Solutions:**
1. Test all migrations in staging with a production-scale dataset before applying to production.
2. Use safe migration patterns:
   - Adding a column: add as nullable first, backfill in batches, then add NOT NULL constraint.
   - Removing a column: mark as deprecated in code, stop writing to it, remove it in a later migration.
   - Renaming: add new column, dual-write, migrate reads, remove old column.
3. Use migration linting tools: `squawk` (PostgreSQL), `django-migration-linter`.
4. Run migrations in a transaction with automatic rollback on failure (Flyway, Liquibase, Alembic).
5. Apply `LOCK_TIMEOUT` and `STATEMENT_TIMEOUT` so migrations fail fast rather than locking indefinitely.
6. Use `pg_repack` or `pt-online-schema-change` for large table alterations that must not lock.

---

## Infrastructure Not Version-Controlled

**Problem:** Cloud infrastructure (servers, databases, networking, DNS, load balancers) is configured manually through the cloud console. Nobody knows what changed, when, or why. Recreating the environment after a disaster requires detective work. Configuration drift between environments is invisible.

**Solutions:**
1. Use Infrastructure as Code (IaC): Terraform, Pulumi, AWS CDK, or Bicep for Azure.
2. Commit all infrastructure code to version control alongside application code.
3. Apply IaC changes through CI/CD — no manual console changes in production.
4. Use Terraform Cloud or Atlantis to enforce plan-before-apply and require review of infrastructure PRs.
5. Tag all cloud resources with: environment, team, service, and cost center for governance.
6. Implement drift detection: alert when actual infrastructure diverges from the declared state.

---
