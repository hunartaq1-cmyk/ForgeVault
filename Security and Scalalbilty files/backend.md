# Backend Development — Issues & Solutions
> Sources: Brainhub, Milan Jovanovic, DEV Community, Medium (production engineering), Aalpha.net, Squarespace Dev, index.dev, Monocubed
> Last updated: Session 1 (5 PM run)

---

## No Input Validation on the Server Side

**Problem:** Developers validate input only on the frontend (JavaScript form validation). The backend trusts everything it receives. Attackers bypass the frontend and send raw API requests with malformed, malicious, or oversized data — causing DB errors, security holes, or crashes.

**Solutions:**
1. Validate all input server-side, always — treat every incoming request as potentially malicious.
2. Use schema validation libraries: `zod` or `joi` (Node.js), `pydantic` (Python), `FluentValidation` (.NET), `Yup`.
3. Validate data type, length, format, range, and allowed values for every field.
4. Reject requests with unexpected fields (whitelist, don't blacklist).
5. Return clear `400 Bad Request` with specific field-level error messages so legitimate clients can fix their requests.
6. Set maximum payload size limits to prevent memory exhaustion from huge request bodies.

---

## No API Versioning Strategy

**Problem:** Breaking changes are deployed to a live API without versioning. Existing clients (mobile apps, third-party integrations, partner systems) break immediately. Rolling back is painful; coordinating all consumers is impossible.

**Solutions:**
1. Version your API from day one: `/api/v1/users`, `/api/v2/users`.
2. Support at least N-1 version in parallel to give clients migration time.
3. Use URL versioning (`/v1/`) for simplicity, or `Accept` header versioning for RESTful purists.
4. Communicate deprecation timelines explicitly — set `Sunset` headers on deprecated endpoints.
5. Never make breaking changes to a live version: adding fields is safe, removing or renaming is breaking.
6. Use API changelogs and versioned documentation to communicate changes.

---

## Slow Database Queries Not Monitored

**Problem:** A query that takes 8 seconds runs on a critical endpoint. No one knows because there is no query monitoring. The issue surfaces only when users complain or the service crashes under load.

**Solutions:**
1. Enable slow query logging: PostgreSQL `log_min_duration_statement = 1000`, MySQL `slow_query_log`.
2. Use query performance tools: `EXPLAIN ANALYZE` (PostgreSQL), MySQL Workbench query profiler.
3. Add application-level query timing and log queries exceeding thresholds.
4. Use APM tools (Datadog, New Relic, Elastic APM) that automatically detect slow DB queries.
5. Set query timeouts at the application level — never let a query run unboundedly.
6. Monitor for queries doing sequential table scans on large tables — add indexes.

---

## No Proper Error Handling and Logging

**Problem:** Errors are swallowed silently or returned raw to the client. Stack traces, internal paths, DB schema, and framework versions leak to end users. Production issues are impossible to debug without proper logs.

**Solutions:**
1. Use a global error handler middleware to catch all unhandled errors.
2. Log every error with: timestamp, request ID, user ID (if authenticated), endpoint, stack trace, and request metadata.
3. Use structured logging (JSON format) so logs are searchable: `winston`, `pino` (Node.js), `structlog` (Python).
4. Ship logs to a centralized log aggregation service: Datadog, Loggly, Papertrail, AWS CloudWatch, ELK stack.
5. Return generic `500 Internal Server Error` to clients — never expose stack traces.
6. Alert on error rate increases — a spike often signals a deployment issue or an active attack.

---

## Missing Pagination on List Endpoints

**Problem:** `GET /api/orders` returns every order in the database in a single response. With large datasets, this crashes the server, exhausts memory, and sends megabytes to the client.

**Solutions:**
1. Implement cursor-based pagination for large or frequently-updated datasets: `?after=cursor&limit=20`.
2. Implement offset pagination for simple use cases: `?page=2&per_page=20`.
3. Always enforce a maximum page size (e.g., `limit` max 100) — never allow unlimited queries.
4. Return pagination metadata: `{ data: [...], total: 1500, next_cursor: "abc123", has_more: true }`.
5. Index the cursor column for performance (e.g., `id` or `created_at`).

---

## No Connection Pool Management

**Problem:** Each request opens a new database connection. Database connections are expensive — they consume server memory, file descriptors, and take time to establish. Under load, connection limits are hit and the DB rejects all new connections, bringing the app down.

**Solutions:**
1. Use a connection pool: PgBouncer (PostgreSQL), `mysql2` pool (Node.js), SQLAlchemy pool (Python), HikariCP (Java).
2. Set pool size based on: `number_of_cores * 2 + effective_spindle_count` (HikariCP formula).
3. Monitor pool utilization — alert at 80% saturation.
4. Set connection timeout, idle timeout, and max lifetime to recycle stale connections.
5. Test with pool exhaustion: what happens when all connections are in use? Ensure graceful queuing and timeout.

---

## Inconsistent API Naming and Response Structures

**Problem:** Endpoint names are inconsistent (`/getUser`, `/user-list`, `/users`), response shapes vary between endpoints (`data` vs `result` vs `items` as the array key), and field names mix `camelCase` and `snake_case`. This causes constant confusion, broken integrations, and bad developer experience.

**Solutions:**
1. Define and document a consistent API naming convention before writing any endpoints.
2. Use RESTful resource naming: plural nouns, lowercase, hyphenated (`/api/v1/user-profiles`, `/api/v1/orders`).
3. Standardize response envelopes: `{ data: {...}, error: null, meta: {...} }`.
4. Enforce consistent field naming (camelCase for JSON APIs, snake_case for Python backends).
5. Generate API documentation (OpenAPI/Swagger) and validate against it in CI.
6. Use contract testing (Pact) to prevent breaking API changes from reaching consumers.

---

## Secrets and Config Hardcoded in Code

**Problem:** Database passwords, API keys, JWT secrets, and third-party service credentials are hardcoded in source code or committed to version control. They leak via public repos, logs, or source maps.

**Solutions:**
1. Use environment variables for all configuration — never hardcode in source files.
2. Use `.env` files locally (never committed) and a secrets manager in production.
3. Production secrets managers: AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager, Doppler, Azure Key Vault.
4. Scan for secrets in CI with `gitleaks`, `truffleHog`, or GitHub Advanced Security.
5. Rotate all secrets immediately if any are accidentally exposed.
6. Separate config from code — 12-factor app methodology.

---

## No Health Check or Status Endpoints

**Problem:** Load balancers and orchestration platforms (Kubernetes) need to know if a service is alive and ready to receive traffic. Without health endpoints, unhealthy instances continue receiving requests, and recovering instances get traffic before they're ready.

**Solutions:**
1. Implement `/health` (liveness probe) — returns `200 OK` if the process is running, `503` if it should be restarted.
2. Implement `/ready` (readiness probe) — returns `200 OK` only when the service is ready to serve traffic (DB connected, cache warmed, etc.).
3. Include dependency checks in the readiness probe: DB connectivity, Redis connectivity, external service availability.
4. Keep health check endpoints lightweight — no business logic, no DB queries for liveness.
5. Expose metrics endpoint (`/metrics` in Prometheus format) for monitoring systems.

---

## No Timeout on External HTTP Calls

**Problem:** Your backend calls a third-party API (payment, email, analytics) with no timeout. That service hangs. Your request thread is blocked indefinitely, the connection pool fills up with stuck connections, and new requests cannot be processed. The entire service grinds to a halt.

**Solutions:**
1. Set explicit connect timeout and read timeout on every outbound HTTP call (typically 2-5 seconds).
2. Use `axios` timeout option, Python `requests` timeout param, or `http.Client.Timeout` in Go.
3. Implement retry with exponential backoff + jitter for transient failures.
4. Wrap calls in circuit breakers to stop hammering a failing service.
5. Log every external call duration and alert on SLA breaches.
6. Use background jobs for non-time-critical external calls — don't make them synchronous.

---

## Microservice Without Proper Inter-Service Communication Error Handling

**Problem:** Microservice A calls Microservice B synchronously. B is down. A throws an unhandled exception and returns a 500. Users see a broken page. The failure cascades because A didn't gracefully handle B's unavailability.

**Solutions:**
1. Implement circuit breakers between services — stop calling a failing service automatically.
2. Design for graceful degradation: return partial results or a fallback response when a dependency is down.
3. Prefer asynchronous communication (message queues) over synchronous REST for non-real-time operations.
4. Implement the Saga pattern for distributed transactions across services.
5. Set explicit SLAs per service and treat SLA breaches as pager alerts.
6. Deploy a service mesh (Istio, Linkerd) to handle retries, timeouts, and circuit breaking transparently.

---

## Missing Idiomatic HTTP Status Codes

**Problem:** Returning `200 OK` with `{ success: false, error: "Not found" }` in the body. Or returning `200 OK` for validation errors. Clients (mobile apps, frontend, third-party integrations) cannot differentiate between success and failure without parsing the body, breaking standard HTTP tooling, caching, and monitoring.

**Solutions:**
1. Use standard HTTP status codes correctly:
   - `200` — Success
   - `201` — Resource created
   - `400` — Bad request (validation error)
   - `401` — Unauthenticated
   - `403` — Unauthorized (authenticated but not permitted)
   - `404` — Resource not found
   - `409` — Conflict (duplicate)
   - `422` — Unprocessable entity
   - `429` — Rate limit exceeded
   - `500` — Internal server error
2. Never return `200` for errors — it breaks monitoring, alerting, and client logic.
3. Return structured error responses: `{ error: "validation_failed", message: "Email is required", field: "email" }`.

---
