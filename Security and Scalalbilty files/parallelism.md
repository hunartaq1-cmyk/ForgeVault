# Parallelism & Concurrency — Issues & Solutions
> Sources: Aerospike, Medium (devonremote), Avenue Code, developers-heaven.net, Designing Data-Intensive Applications (Kleppmann), arxiv.org rate limiting paper
> Last updated: Session 1 (5 PM run)

---

## Race Conditions in Web Applications

**Problem:** Two or more concurrent requests modify shared data simultaneously without coordination, producing inconsistent results. Classic example: two requests both read a bank balance of $100, both deduct $80, both write back $20 — but the real balance should be -$60. Modern web servers handle many requests in parallel, making this a constant risk.

**Solutions:**
1. Use database transactions with appropriate isolation levels (`SERIALIZABLE` for strict correctness, `READ COMMITTED` for most cases).
2. Use optimistic locking: add a `version` column, check-and-increment on every update. Reject if version has changed.
3. Use pessimistic locking (`SELECT ... FOR UPDATE`) for critical sections like inventory or balance updates.
4. Use atomic database operations (`UPDATE balance = balance - 80 WHERE balance >= 80`) instead of read-modify-write cycles.
5. Use distributed locks (Redis `SET NX PX` / Redlock algorithm) for cross-service critical sections.
6. Test under concurrent load with tools like `k6` or `wrk` with shared resources to surface race conditions.

---

## Deadlocks

**Problem:** Two concurrent transactions each hold a lock the other needs, so both wait forever. Neither can proceed. The database detects this after a timeout, kills one transaction, and returns an error — but your app crashes or returns a 500 if not handled.

**Solutions:**
1. Always acquire locks in a consistent global order across all transactions — if transaction A locks table Users then Orders, transaction B must do the same, never Orders then Users.
2. Keep transactions short — acquire locks as late as possible, release as early as possible.
3. Set a lock timeout so deadlocked transactions fail fast rather than hanging indefinitely.
4. Detect deadlock errors (`23000` / `40P01` in PostgreSQL) and retry the transaction with exponential backoff.
5. Monitor for deadlock frequency in DB logs — repeated deadlocks signal a design problem.
6. Prefer row-level locks over table-level locks to reduce contention.

---

## Thread Exhaustion / Event Loop Blocking

**Problem:** In single-threaded event loop environments (Node.js), a synchronous CPU-intensive operation (image processing, JSON parsing of huge payloads, complex regex, crypto operations) blocks the event loop entirely — no other request can be processed until it completes.

**Solutions:**
1. Offload CPU-intensive work to worker threads (`worker_threads` in Node.js, `multiprocessing` in Python).
2. Use `setImmediate` or `process.nextTick` to yield back to the event loop between processing chunks.
3. Move heavy computation to a dedicated worker service or serverless function.
4. Never use `JSON.parse` on multi-MB payloads synchronously — stream and parse incrementally.
5. Profile your event loop with `clinic.js` or `0x` to identify blocking operations.
6. Use `libuv` thread pool for file I/O — but be aware the default thread pool size is 4.

---

## Missing Idempotency on State-Changing Operations

**Problem:** Network failures cause clients to retry requests. If a payment endpoint is not idempotent, a retry creates a double charge. If an order endpoint is not idempotent, a retry creates a duplicate order. This is one of the most common and costly bugs in distributed systems.

**Solutions:**
1. Require clients to send an `Idempotency-Key` header for all state-changing operations (payments, order creation, etc.).
2. Store idempotency keys server-side (in DB or Redis) with the result. On retry, return the cached result without re-processing.
3. Use database `INSERT ... ON CONFLICT DO NOTHING` with a unique idempotency key column.
4. Set TTL on idempotency keys (e.g., 24 hours) to prevent unlimited storage growth.
5. Stripe's idempotency key implementation is the reference standard — study it.

---

## Thundering Herd Problem

**Problem:** A cached item expires. Simultaneously, hundreds of requests all experience a cache miss and all try to fetch from the database at the same time. The sudden spike crushes the DB, which was the cache's entire purpose to prevent.

**Solutions:**
1. Cache stampede prevention: use probabilistic early expiration (PER) — randomly refresh cache before it expires.
2. Mutex/lock on cache miss: only one request fetches from the DB; others wait for the first to repopulate the cache.
3. Use stale-while-revalidate: serve stale data while one background process refreshes the cache.
4. Use cache warming: pre-populate caches before expiry rather than waiting for a miss.
5. Add jitter to cache TTLs — if all keys expire at the same second, spread them with `TTL + random(0, 60)`.

---

## Shared Mutable State Across Processes

**Problem:** Multiple server instances share mutable in-process state (counters, rate limiters, session data stored in memory). This state is local to each instance — it's inconsistent across instances and lost on restart.

**Solutions:**
1. Externalize all shared state: use Redis, a database, or a distributed cache.
2. Per-instance data (local rate limiting, in-memory caches) is fine for non-critical optimizations, but never rely on it for correctness.
3. Design services to be stateless: treat every instance as disposable.
4. For distributed rate limiting: use Redis with Lua scripts for atomic increment-and-check.
5. For distributed locks: use Redlock (multi-instance Redis consensus) for strong guarantees.

---

## Lack of Backpressure in Async Pipelines

**Problem:** A producer generates work (messages, events, requests) faster than consumers can process it. Without backpressure, the queue grows unboundedly, memory is exhausted, latency spikes, and eventually the system crashes.

**Solutions:**
1. Implement bounded queues — reject or drop new work when the queue is full rather than growing infinitely.
2. Use backpressure-aware streaming libraries (Node.js streams in flowing vs. paused mode, Reactive Extensions `onBackpressureBuffer`).
3. Monitor queue depth as a primary SLO metric. Alert when depth exceeds thresholds.
4. Scale consumers when queue depth grows — autoscale worker count based on queue size.
5. Apply flow control: producers slow down when consumers signal they're overwhelmed.
6. Use Kafka's consumer group lag metrics to detect backpressure issues early.

---

## Non-Atomic Multi-Step Operations

**Problem:** An operation that should be "all or nothing" is implemented as multiple separate steps without a transaction. If the process crashes between steps, the system is left in a corrupt intermediate state (e.g., payment deducted but order not created, email sent but DB not updated).

**Solutions:**
1. Wrap multi-step operations in a database transaction — all steps commit or all roll back.
2. For operations spanning multiple services (microservices), use the Saga pattern: each step publishes a compensating event on failure to undo previous steps.
3. Use the Outbox pattern: write business event and state change in the same DB transaction, then publish the event asynchronously. Guarantees exactly-once semantics.
4. Design operations to be resumable: record progress so a crash allows retry from the last successful step.
5. Implement idempotent compensating actions for rollback scenarios.

---

## WebSocket Scalability Issues

**Problem:** WebSocket connections are long-lived and stateful, pinned to a specific server instance. This breaks horizontal scaling — if a user's WebSocket is connected to server A, a message targeted at that user on server B cannot reach them.

**Solutions:**
1. Use a pub/sub message broker (Redis Pub/Sub, Kafka, NATS) to relay messages between server instances.
2. Use Socket.IO with the Redis adapter for automatic cross-instance message delivery.
3. Implement sticky sessions at the load balancer for WebSocket connections — but design to survive instance restarts.
4. Consider managed WebSocket services (AWS API Gateway WebSockets, Ably, Pusher) which handle scaling transparently.
5. Monitor WebSocket connection count per instance and set limits to prevent memory exhaustion.

---

## Distributed Rate Limiting Inconsistency

**Problem:** Rate limiting implemented in process memory only limits requests to one server instance. With 10 server instances, a user can send 10x the intended rate limit. This defeats the purpose of rate limiting for abuse prevention.

**Solutions:**
1. Implement rate limiting using a centralized Redis counter with atomic `INCR` + TTL operations.
2. Use the token bucket or sliding window algorithm implemented in Redis with Lua scripts for atomicity.
3. Apply rate limiting at the API gateway level (Kong, AWS API Gateway, Nginx) which operates before requests reach app servers.
4. Return `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` headers so clients can self-regulate.
5. Differentiate rate limits by: IP address, user ID, API key, and endpoint sensitivity.

---
