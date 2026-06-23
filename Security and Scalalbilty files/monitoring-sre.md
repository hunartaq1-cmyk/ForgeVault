# Monitoring, Alerting & SRE — Issues & Solutions
> Sources: Google SRE Book, Nobl9, New Relic, Uptrace, Splunk, DEV Community (jagkush, clouddevang), Medium (Amisha Sinha), Netdata
> Last updated: Session 2

---

## No Monitoring at All — Flying Blind

**Problem:** The first time you hear about a production incident is when a user emails you. You have no visibility into error rates, response times, or system health. By the time you notice, hundreds of users have already been affected and the problem may have started hours ago.

**Solutions:**
1. Install error tracking on day one: **Sentry** (free tier), **Bugsnag**, or **Rollbar** for both frontend JS errors and backend exceptions.
2. Instrument key metrics from the start: request rate, error rate, response time p95, database query time.
3. Use **Datadog**, **New Relic**, **Grafana + Prometheus**, or **Elastic APM** for full-stack observability.
4. Add structured logging (JSON format) to every request: `{ "timestamp": "...", "request_id": "...", "user_id": "...", "endpoint": "...", "duration_ms": 142, "status": 200 }`.
5. Ship logs to a centralised log aggregation service: Datadog Logs, Loggly, Papertrail, AWS CloudWatch, Elastic Stack.
6. The time to set up monitoring is **before** you need it — after an incident, you're adding monitoring to understand what just happened, not to prevent the next one.

---

## Alerting on Causes, Not Symptoms

**Problem:** You have 200 alerts: CPU > 80%, memory > 70%, disk > 60%, DB connections > 50, queue depth > 100. They all fire constantly. Engineers learn to ignore them (alert fatigue). A real user-facing problem happens and nobody notices because it's buried in noise.

**Solutions:**
1. **Alert on symptoms** (what users experience) not causes (what your systems are doing):
   - ✅ Alert: Error rate > 1% for 5 minutes
   - ✅ Alert: p95 response time > 2s for 5 minutes
   - ✅ Alert: Checkout success rate drops > 5%
   - ❌ Don't alert: CPU > 80% (CPU can be high without user impact)
2. Every alert should be: **actionable** (you know exactly what to do when it fires), **urgent** (worthy of waking someone up), and **unique** (not duplicated by another alert).
3. Reduce noise mercilessly — an alert team ignores is worse than no alert.
4. Use multi-window alerting: alert only if the condition persists for 5 minutes, not on a single spike.

---

## Understanding SLIs, SLOs, SLAs, and Error Budgets

**Problem:** Teams don't have a shared definition of "reliable." One engineer thinks 99% uptime is fine, another thinks 99.9% is the minimum. Without formal targets, reliability is always "good enough" until it isn't.

**Solutions:**

### The Four Concepts:

**SLI (Service Level Indicator):** A metric that measures service quality as users experience it.
- Examples: "% of requests returning 2xx", "p95 API latency", "% of successful checkout completions"

**SLO (Service Level Objective):** Your internal reliability target for an SLI.
- Examples: "99.5% of requests return 2xx, measured over a rolling 28 days"
- "p95 API latency < 500ms, measured over a rolling 7 days"

**SLA (Service Level Agreement):** A contractual commitment to customers. Always set your SLO tighter than your SLA — the SLO is your early warning before you breach the SLA.

**Error Budget:** The amount of unreliability your SLO allows. If your SLO is 99.5% availability:
- 0.5% of time can be "bad" = 3.65 hours/month of allowed downtime
- This is your error budget — spend it on risky deployments and new features
- When the error budget is exhausted: freeze deployments until the budget resets

**SLO Examples by service tier:**

| Service | SLO | Monthly downtime |
|---------|-----|-----------------|
| Marketing site | 99% | 7.3 hours |
| User-facing app | 99.5% | 3.6 hours |
| Payment API | 99.9% | 43 minutes |
| Core auth service | 99.95% | 22 minutes |

---

## The Four Golden Signals Not Being Measured

**Problem:** You're measuring system-level metrics (CPU, RAM, disk) but not the four signals that directly indicate service health from a user perspective. This is like checking the engine temperature but not watching where you're driving.

**Solutions:**
Instrument all four golden signals (from Google's SRE Book):

1. **Latency** — How long requests take. Track both success and error latency separately (slow errors can hide fast successes). Use percentiles: p50, p95, p99. Mean/average hides outliers.
```
Prometheus metric: http_request_duration_seconds histogram
```

2. **Traffic** — How much demand is hitting your system. Requests/second, active users, jobs/minute. Know your baseline so spikes and drops are obvious.
```
Prometheus metric: http_requests_total counter
```

3. **Errors** — What percentage of requests are failing. Track by status code (5xx), by endpoint, by error type. A rising error rate is almost always the first signal of a problem.
```
Prometheus metric: http_requests_total with status label
```

4. **Saturation** — How full your system is. CPU utilisation, memory pressure, DB connection pool utilisation, disk usage, queue depth. Saturation predicts problems before they cause errors.
```
Prometheus metric: node_cpu_seconds_total, db_pool_size vs db_pool_used
```

---

## No Burn Rate Alerts (Error Budget Going Fast)

**Problem:** You have an SLO of 99.5% monthly availability. Your error rate has been 2% for the last hour. You're burning through a month's error budget in days — but your alerts only fire at the end of the month when the budget is already exhausted.

**Solutions:**
1. Implement burn rate alerts: alert when you're consuming error budget faster than sustainable.
2. **Fast burn alert:** If you're consuming 5% of your monthly budget in 1 hour, fire a P1 alert immediately.
   - 5% of monthly budget in 1 hour = 5x hourly burn rate = ~36x the sustainable rate
3. **Slow burn alert:** If you're consuming 10% of your monthly budget in 6 hours, fire a P2 alert.
4. Two-window alerting (Google's recommendation): require the burn rate condition to be true over both a short (1-hour) and long (6-hour) window to avoid false positives from brief spikes.
5. Tools: Prometheus `ALERTS` rules + Alertmanager, Datadog SLO monitors, New Relic SLO tracking.

---

## No Distributed Tracing

**Problem:** A request is slow. It touches your API server, hits a database, calls an external service, queues a job. Where is the time going? Without distributed tracing, you add `console.log` timestamps and guess. In a microservices architecture, this is completely unworkable.

**Solutions:**
1. Implement **OpenTelemetry** — the open-source standard for distributed tracing that works with any backend:
```js
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
const sdk = new NodeSDK({ traceExporter: ..., instrumentations: [getNodeAutoInstrumentations()] });
sdk.start();
```
2. Send traces to a backend: **Jaeger** (self-hosted, free), **Zipkin** (self-hosted), **Datadog APM**, **Honeycomb** (developer-friendly).
3. Every request gets a `trace_id` that flows through all services. Each operation is a "span" with start time, duration, and metadata.
4. Use traces to: find where latency lives (which service, which DB query), understand request flow across services, correlate errors with root cause.
5. Auto-instrumentation libraries instrument HTTP calls, DB queries, and message queue operations automatically — minimal code changes needed.

---

## On-Call Without a Runbook

**Problem:** An alert fires at 3am. The on-call engineer has never seen this failure before. There's no documentation. They spend 2 hours diagnosing a problem that has a known 5-minute fix. Downtime extends from 5 minutes to 2+ hours.

**Solutions:**
1. Every alert must have a corresponding runbook linked directly in the alert notification.
2. Runbook format per alert:
   - **What fired:** Alert name and what condition triggered it
   - **Why it matters:** User impact
   - **Diagnosis steps:** How to investigate (what to look at, commands to run)
   - **Resolution steps:** How to fix the known causes
   - **Escalation path:** Who to call if standard fixes don't work
3. Store runbooks in a place accessible even when your main systems are down (Notion, Confluence, GitHub, printed binder).
4. Update runbooks **during** or **immediately after** each incident — the steps you actually used are more accurate than the steps you planned.
5. On-call rotation: never have one person on-call indefinitely. Rotating schedules with a secondary backup prevent burnout and spread knowledge.

---

## Health Checks Missing (Load Balancer Sends Traffic to Dead Instances)

**Problem:** An instance starts throwing 500s due to a DB connection failure. The load balancer has no health check, so it keeps sending traffic to the broken instance. Half your users get errors. The instance eventually recovers but nobody knows there was a problem.

**Solutions:**
1. Implement two endpoints per service:
   - `/health` **(liveness):** Returns `200` if the process is alive. Returns `503` if it should be restarted. No dependencies checked — just "am I running?"
   - `/ready` **(readiness):** Returns `200` only when ready to receive traffic — checks DB connectivity, cache connectivity, necessary config loaded.
2. Configure your load balancer to use the readiness probe — route traffic only to instances that pass.
3. Configure Kubernetes to restart pods that fail the liveness probe.
4. Keep health check endpoints lightweight: no DB queries, no external calls for liveness. Quick DB ping for readiness.
5. Alert if a significant percentage of instances fail health checks — that's a deployment or infrastructure problem.

---

## No Post-Deployment Monitoring (Blind After Releasing)

**Problem:** You deploy a new version and declare success. Within 30 minutes, a subtle bug causes a 0.5% increase in checkout failures. Nobody notices for 6 hours because no one is watching the metrics post-deploy.

**Solutions:**
1. Watch the four golden signals for **at least 30 minutes** after every production deployment.
2. Add **deployment markers** to your monitoring dashboards (Datadog, Grafana) — a vertical line showing when each deploy happened. Spikes that correlate with deploys are instantly obvious.
3. Configure automatic rollback: if error rate exceeds threshold within 15 minutes of a deploy, automatically revert. (Argo Rollouts, Spinnaker, Flagger for Kubernetes).
4. Use **canary deployments**: route 5% of traffic to the new version, monitor for 15–30 minutes, then promote to 100% — or rollback if metrics degrade.
5. Post-deployment smoke test: automated test suite that runs against production immediately after every deploy, testing critical paths.

---

## Logs Without Correlation IDs

**Problem:** An error occurs. You have the error log. You have the database log. You have the cache log. You have the external API log. You cannot connect them to the same request. Debugging takes hours of timestamp matching instead of seconds of trace ID lookup.

**Solutions:**
1. Generate a unique `request_id` (UUID) at the API gateway or entry point for every incoming request.
2. Pass this ID through every layer: API → service → DB query → background job → external API call.
3. Include `request_id` in every log line:
```js
logger.info({ request_id: req.id, user_id: req.user?.id, action: 'checkout_started' });
```
4. Return `X-Request-ID` header in API responses — users can provide it in support tickets.
5. With a correlation ID, finding all logs for a single failing request is one query: `request_id = "abc-123"`.

---
