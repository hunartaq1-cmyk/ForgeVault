# Web Application Scalability — Issues & Solutions
> Sources: Anadea, DigitalOcean, Netguru, Aerospike, Romexsoft, Dappinity, Designing Data-Intensive Applications (Kleppmann), GeeksforGeeks, Endgrate
> Last updated: Session 1 (extended run)

---

## Database Becoming the Bottleneck

**Problem:** As traffic grows, the database becomes the single point of failure. Unoptimized queries, missing indexes, no connection pooling, and no caching mean every request hammers the DB. A query that takes 8 seconds can bring your entire app to its knees.

**Solutions:**
1. Add indexes on every column used in `WHERE`, `JOIN`, `ORDER BY`, and `GROUP BY` clauses. Use `EXPLAIN`/`EXPLAIN ANALYZE` to find missing indexes.
2. Implement connection pooling (PgBouncer for PostgreSQL, HikariCP for Java) — raw connections are expensive.
3. Monitor connection pool utilization — alert at 80%, act at 90%.
4. Read replicas: route read queries to replicas, writes to the primary.
5. Cache frequently-read, rarely-changed data in Redis or Memcached.
6. Use database sharding or horizontal partitioning when a single node cannot handle write volume.
7. Consider moving to a distributed database (CockroachDB, Cassandra, DynamoDB) for globally distributed workloads.

---

## No Caching Layer

**Problem:** Every user request hits the database or recomputes expensive operations. Without caching, duplicate reads overwhelm the DB and slow response times. A product page that thousands of users view simultaneously should not generate thousands of DB queries.

**Solutions:**
1. Cache database query results in Redis with a TTL appropriate to data freshness requirements.
2. Use HTTP caching headers (`Cache-Control`, `ETag`, `Last-Modified`) for static and semi-static responses.
3. Implement a CDN (Cloudflare, AWS CloudFront, Fastly) to cache static assets at edge nodes globally.
4. Cache computed results (totals, aggregations, recommendation lists) separately from raw data.
5. Use cache-aside pattern: check cache first, fetch from DB on miss, populate cache, return result.
6. Design a cache invalidation strategy before implementing caching — stale data is a correctness issue.
7. Never cache authenticated user-specific data in a shared cache without cache key scoping.

---

## Monolithic Architecture That Cannot Scale Horizontally

**Problem:** All application logic is in one deployable unit. Scaling requires scaling everything even when only one feature is under load. A single bug can take down the entire service. Deployments are risky and infrequent.

**Solutions:**
1. Decompose into microservices or modular monolith — each service owns its own data and scales independently.
2. Use event-driven architecture (message queues: Kafka, RabbitMQ, SQS) to decouple services.
3. Before decomposing: apply the strangler fig pattern — extract services gradually from a running monolith.
4. Use domain-driven design (DDD) to identify bounded contexts as service boundaries.
5. Containerize with Docker so each service can be independently deployed and scaled.
6. Use Kubernetes or ECS for container orchestration and autoscaling.

---

## No Load Balancing

**Problem:** All traffic hits a single server. When that server is overloaded or crashes, the site goes down. No distribution of traffic means one slow request can block others.

**Solutions:**
1. Use a load balancer (AWS ALB, Nginx, HAProxy, Cloudflare) to distribute traffic across multiple instances.
2. Implement health checks — the load balancer must automatically remove unhealthy instances.
3. Use round-robin, least-connections, or IP-hash load balancing strategies depending on your session model.
4. For stateful sessions: use sticky sessions or, better, move session state to Redis so any instance can serve any user.
5. Deploy across multiple availability zones for resilience against zone-level outages.

---

## No Autoscaling

**Problem:** Fixed server capacity cannot handle traffic spikes (product launches, viral events, marketing campaigns). Manual scaling is too slow — by the time you spin up more servers, the spike has passed and users have left.

**Solutions:**
1. Use cloud autoscaling groups (AWS Auto Scaling, GCP Managed Instance Groups, Azure VMSS) with CPU/memory/request-rate triggers.
2. Set scale-out thresholds conservatively (e.g., scale out at 60% CPU, not 90%) to allow warm-up time.
3. Use Kubernetes Horizontal Pod Autoscaler (HPA) for containerized workloads.
4. Pre-scale before known events (flash sales, live streams) — don't rely solely on reactive autoscaling.
5. Test your autoscaling with load tests (k6, Artillery, Locust) before going live.

---

## Synchronous Processing of Long-Running Tasks

**Problem:** Expensive operations (email sending, image processing, PDF generation, payment processing, report generation) run synchronously in the request-response cycle. This blocks the thread, exhausts the connection pool, and times out users.

**Solutions:**
1. Move all long-running tasks to a background job queue (BullMQ, Celery, Sidekiq, AWS SQS + Lambda).
2. Return `202 Accepted` immediately and provide a job ID. Let the client poll or use WebSockets/webhooks for completion.
3. Set timeouts on all external calls — never let a hanging third-party service freeze your thread.
4. Use worker processes separate from the web server process.
5. Monitor job queue depth and worker processing time. Alert on queue growth.

---

## N+1 Query Problem

**Problem:** Loading a list of 100 items and then making a separate DB query for each item = 101 queries instead of 1. This is one of the most common performance killers in ORM-heavy applications (Django, ActiveRecord, Sequelize, Prisma). Invisible in development, catastrophic under load.

**Solutions:**
1. Use eager loading / joins to fetch related data in one query (`include`, `prefetch_related`, `JOIN`).
2. Enable query logging in development and count queries per request — any number above ~10 for a page is suspicious.
3. Use tools like `django-debug-toolbar`, `bullet` gem (Rails), or Prisma's query logging to detect N+1 automatically.
4. For APIs: use DataLoader pattern (Facebook's dataloader) to batch and deduplicate queries.
5. Add integration tests that assert maximum query count for critical endpoints.

---

## Missing Database Pagination

**Problem:** API endpoints return entire tables or collections in a single response. `GET /api/products` returns 500,000 rows. This crashes the server, runs out of memory, and kills DB performance.

**Solutions:**
1. Always paginate: implement cursor-based pagination (more scalable) or offset pagination.
2. Cursor-based: `WHERE id > :last_seen_id ORDER BY id LIMIT 20` — works at any scale.
3. Offset-based: `LIMIT 20 OFFSET 200` — simple but degrades at high offsets.
4. Return pagination metadata in responses: `{ data: [...], next_cursor: "...", has_more: true }`.
5. Set maximum page size limits server-side — never allow unbounded queries.

---

## Vertical Scaling Dependency (No Horizontal Scaling Strategy)

**Problem:** Application stores local state (sessions, file uploads, in-memory caches) that makes it impossible to run more than one instance. Scaling means buying a bigger single server, which has hard limits and is expensive.

**Solutions:**
1. Store sessions externally: Redis, database-backed sessions, or JWT (stateless).
2. Store uploaded files in object storage (S3, GCS, Azure Blob) not on local disk.
3. Store in-memory caches in Redis, not in process memory.
4. Ensure all instances are identical and interchangeable — any request can go to any instance.
5. Design services to be stateless: 12-factor app methodology.

---

## No Circuit Breaker for External Dependencies

**Problem:** If a third-party API (payment gateway, email service, analytics) is slow or down, your service blocks waiting for it, exhausting threads and connection pools. One failing dependency cascades into total service failure.

**Solutions:**
1. Implement circuit breakers (Resilience4j, Polly, `opossum` for Node.js) — automatically stop calling a failing service after a threshold of failures.
2. Set aggressive timeouts on all outbound HTTP calls (typically 2-5 seconds max).
3. Design graceful degradation: if the recommendation engine is down, show popular items instead.
4. Use bulkheads to isolate thread pools for each external dependency.
5. Queue non-critical external calls (analytics, logging) rather than making them synchronous.

---

## Search Functionality Doesn't Scale

**Problem:** Full-text search implemented as `WHERE name LIKE '%query%'` in SQL. This cannot use indexes (leading wildcard), performs sequential table scans on every keystroke, and collapses under load. At 1 million records, search takes 3+ seconds and brings the DB to its knees.

**Solutions:**
1. Use a dedicated search engine: Elasticsearch, OpenSearch, Meilisearch (easiest to self-host), Algolia (managed).
2. For PostgreSQL: use `tsvector` + `tsquery` full-text search with GIN indexes — 100x faster than `LIKE` for text search.
3. Implement search indexing asynchronously: write to DB, then index to the search engine in a background job.
4. Cache frequent search results in Redis with a short TTL (30-60 seconds).
5. Add pagination and relevance scoring to search results — never return unbounded search results.
6. For instant search (search-as-you-type): debounce on the frontend (300ms delay) to avoid a request per keystroke.

---

## File Storage on Local Disk in Production

**Problem:** Uploaded files stored on the server's local disk. With multiple server instances (horizontal scaling), files uploaded to instance A are not accessible on instances B or C. Files are lost when the server restarts or is replaced. Disk fills up, crashing the entire app.

**Solutions:**
1. Use object storage for all user-generated files: AWS S3, Google Cloud Storage, Cloudflare R2, MinIO (self-hosted).
2. Upload directly from the browser to S3 using presigned URLs — your server never handles the file bytes.
3. Serve files through a CDN in front of S3 for fast delivery and to avoid egress costs.
4. Set lifecycle policies on S3 to move old/unused files to cheaper storage tiers automatically.
5. Never store files in your database (as BLOBs) except for very small files (< 1KB) — it kills DB performance.

---

## Missing Observability (No Metrics, Logs, Traces)

**Problem:** You don't know your app is struggling until users complain or it crashes. Without metrics, logs, and distributed traces, you cannot find bottlenecks, debug production issues, or plan capacity.

**Solutions:**
1. Implement structured logging (JSON logs) with request ID, user ID, duration, and status on every request.
2. Collect metrics: request rate, error rate, latency percentiles (p50, p95, p99). Use Prometheus + Grafana or Datadog.
3. Add distributed tracing (OpenTelemetry, Jaeger, Zipkin) to trace requests across microservices.
4. Set SLOs (Service Level Objectives) and alert when you're at risk of breaching them.
5. Create dashboards for: DB query times, queue depth, cache hit rate, error rate, API latency.
6. Log slow queries automatically (PostgreSQL `log_min_duration_statement`, MySQL `slow_query_log`).

---
