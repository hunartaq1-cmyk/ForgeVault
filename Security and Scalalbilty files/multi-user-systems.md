# Multi-User & Real-Time Systems — Issues & Solutions
> Sources: DEV Community, Seedium, OWASP Cheat Sheet, Auth0, Frontegg, MDN, WebSocket.org, RxDB, GeeksforGeeks, Aerospike, OSO HQ
> Last updated: Session 1 (extended run)

---

## Simultaneous Edit Conflicts (No Conflict Resolution Strategy)

**Problem:** Two users open the same document, form, or record simultaneously. Both make edits. The last one to save wins and silently overwrites the other's work. Data loss occurs with no warning. Common in CMS, collaborative tools, admin dashboards, and any shared-data system.

**Solutions:**
1. **Optimistic Locking:** Add a `version` or `updated_at` field. On save, check if version matches what the client loaded. Reject with `409 Conflict` if it changed.
2. **Operational Transformation (OT):** Transform incoming operations based on concurrent operations to merge both changes. Used by Google Docs. Complex but enables true simultaneous editing.
3. **CRDTs (Conflict-Free Replicated Data Types):** Data structures that mathematically guarantee mergeability without conflicts. Used by Figma, Notion. Best for highly concurrent scenarios.
4. **Presence locking:** Show who is currently editing ("John is editing this record") and warn or block others from making simultaneous edits.
5. **Last-write-wins with audit log:** For lower-stakes data, accept last write but log every change with user ID, timestamp, and previous value for rollback.

---

## No Presence Awareness (Who Is Online, What Are They Doing)

**Problem:** Multiple users interact with shared data but have no visibility into each other's activity. User A deletes a record while User B is editing it. User A submits a form that User B just submitted. No cursors, no "currently editing" indicators, no online status.

**Solutions:**
1. Implement presence channels via WebSocket or a pub/sub system — broadcast when users join/leave/focus on a resource.
2. Show live user cursors and selections (like Google Docs) for collaborative editing environments.
3. Display "5 users viewing this page" or "Sarah is editing this record" indicators in admin panels.
4. Use services like PartyKit, Liveblocks, or Ably Spaces which handle presence out of the box.
5. Set presence heartbeats — if a user's connection drops without explicit leave, expire their presence after a timeout (e.g., 30 seconds without heartbeat = offline).

---

## Real-Time Notification Delivery Failures

**Problem:** Notifications sent via WebSocket only reach users currently connected. Users offline or on slow connections miss events. WebSocket connections are silently blocked by corporate proxies and firewalls in enterprise environments. SSE streams buffer and batch in production behind certain CDNs.

**Solutions:**
1. Use a **hybrid notification architecture:**
   - WebSocket / SSE for instant in-app delivery when the user is active.
   - Web Push API (FCM / APNs) for offline and background delivery when the app is closed.
   - Email/SMS as a fallback for critical notifications.
2. Prefer SSE over WebSockets for unidirectional server→client notifications — SSE uses plain HTTP, works through all proxies, and auto-reconnects natively.
3. Use WebSockets only when bidirectional communication is required.
4. For SSE in production: set `Cache-Control: no-cache`, `X-Accel-Buffering: no` (Nginx), and `Content-Type: text/event-stream` to prevent proxy buffering.
5. Store notifications in a database — on reconnect, deliver all missed notifications since last seen timestamp.
6. Track delivery receipts: mark notifications as "delivered" only when the client ACKs. Retry unacknowledged notifications.

---

## Session Management Failures in Multi-User Systems

**Problem:** Sessions not invalidated when a user's role changes, account is suspended, or password is reset. A fired employee retains access because their token is still valid for 30 days. Concurrent sessions from multiple devices are not managed. Session fixation attacks go undetected.

**Solutions:**
1. Invalidate all sessions immediately on password change, role change, and account suspension. With JWTs, maintain a server-side denylist or use short expiry + refresh tokens.
2. Show users their active sessions with device info, IP, and last activity. Let them terminate individual sessions.
3. Implement concurrent session limits: either allow only N sessions per user or notify the user when a new device signs in.
4. Regenerate session IDs after authentication to prevent session fixation attacks.
5. Set absolute session expiry (e.g., 8 hours) regardless of activity, in addition to idle timeout (e.g., 30 minutes).
6. Log all session events: login, logout, session expiry, forced termination — with IP, user agent, timestamp.

---

## Role-Based Access Control (RBAC) Misconfiguration

**Problem:** Permissions are hardcoded per endpoint. Adding a new role requires changing code in dozens of places. A misconfigured rule grants a viewer-level user write access. Roles are checked on the frontend (hiding buttons) but not enforced on the backend. Privilege escalation is trivially easy.

**Solutions:**
1. **Never enforce permissions only on the frontend.** Frontend permission checks are UX — backend checks are security. Both must exist.
2. Use a centralized policy engine: Casbin, OPA (Open Policy Agent), Permify, or Auth0's RBAC. Single source of truth for all permission rules.
3. Start from **least privilege**: every role starts with no permissions and gains only what it needs.
4. Use role hierarchies: `admin > manager > editor > viewer` so permissions cascade downward.
5. Test every permission rule as a unit test — specify which roles CAN and which roles CANNOT perform each action.
6. Audit permission checks: log every `DENY` decision with user, role, resource, and action for security review.
7. Review role assignments regularly — prevent privilege creep where users accumulate permissions over time.

---

## Eventual Consistency Causing Stale Data to Users

**Problem:** In distributed systems with read replicas or eventual consistency (DynamoDB, Cassandra, some MongoDB configurations), a user writes data and immediately reads it back — but gets the old value because the replica hasn't caught up. Users see deleted items reappear. Shopping carts lose items. Likes/counts are incorrect.

**Solutions:**
1. Use **read-your-own-writes consistency** for the user who just made a change: route their subsequent reads to the primary until replication propagates (typically route by user session to same replica, or use `read: primary` for that user's requests temporarily).
2. Use optimistic UI: update the client immediately on write, don't wait for server confirmation. Roll back on failure.
3. Implement **version vectors / vector clocks** to detect and resolve conflicting versions of data.
4. For critical operations (payments, inventory, account balances), use strong consistency — never eventual consistency.
5. Design for idempotency: if an eventually-consistent system delivers a message twice, processing it twice should not cause double effects.
6. Use chaos engineering (Netflix's Chaos Monkey approach) to test system behavior under network partitions and replica lag.

---

## No Data Partitioning for Multi-Tenant Systems

**Problem:** All customers' data lives in the same database tables with no tenant isolation. A query bug returns one customer's data to another. A large tenant's heavy queries slow down all other tenants (noisy neighbor problem). A single breach exposes all tenants' data.

**Solutions:**
1. **Row-level multi-tenancy:** Add `tenant_id` to every table and filter by it on every query. Simple but requires discipline — one missed WHERE clause exposes all tenants' data.
2. **Schema-level multi-tenancy:** Each tenant has their own database schema. Better isolation, same DB instance.
3. **Database-level multi-tenancy:** Each tenant has their own database. Maximum isolation, highest cost, best for enterprise/compliance requirements.
4. Apply Row-Level Security (RLS) in PostgreSQL — the database enforces tenant isolation, not application code.
5. Implement resource quotas per tenant to prevent noisy neighbor problems: query rate limits, storage limits, compute limits.
6. Test multi-tenancy with automated cross-tenant data access tests — ensure Tenant A can never see Tenant B's data.

---

## WebSocket Connection Management at Scale

**Problem:** Each WebSocket connection holds a TCP socket open on the server. 100,000 concurrent users = 100,000 open sockets, exhausting file descriptors and memory. WebSocket connections are pinned to specific server instances, breaking horizontal scaling. Connections drop silently under load.

**Solutions:**
1. Use a WebSocket gateway/broker that handles connection management separately: Socket.io with Redis adapter, Ably, Pusher, AWS API Gateway WebSockets.
2. Implement **fan-out via pub/sub**: server instances publish to Redis channels; the gateway delivers to subscribed clients. Decouples business logic from connection management.
3. Set `ulimit -n` (file descriptor limit) appropriately on production servers — default 1024 is far too low for WS-heavy apps.
4. Implement heartbeat ping/pong: detect and close zombie connections — connections that are open but the client has gone away.
5. Monitor: active connection count, connection rate, message throughput, memory per connection.
6. Use `uWebSockets.js` (Node.js) or Gorilla WebSocket (Go) for high-performance WebSocket servers — they handle 10x more connections than naive implementations.

---

## Missing Optimistic UI for Multi-User Actions

**Problem:** A user clicks "Like", "Follow", "Add to cart", or "Submit" and waits 500ms staring at a spinner for the server to respond. In multi-user systems, perceived latency is amplified because users expect instant reactions. Slow feedback kills engagement metrics.

**Solutions:**
1. Apply optimistic updates: update the UI immediately on user action before the server responds. Roll back if the request fails.
2. Show provisional state (e.g., like count +1) immediately, confirm or revert based on server response.
3. Queue mutations locally and sync to server in the background — especially important for mobile and flaky connections.
4. Use React Query or TanStack Query's `onMutate` / `onError` / `onSettled` hooks for built-in optimistic update management.
5. Communicate failure clearly: if the server rejects the action, undo the optimistic update and show a clear error message.

---

## Audit Logging Not Implemented

**Problem:** In multi-user systems, you need to know who did what and when. Without audit logs, you cannot investigate incidents, prove compliance (GDPR, HIPAA, SOC2), resolve disputes, or detect malicious insiders. Deleted records disappear forever with no trace.

**Solutions:**
1. Log every state-changing action: who, what, when, from where (IP), on which resource, and what the previous value was.
2. Store audit logs in an append-only, tamper-evident store — not in the same database as your primary data.
3. Implement soft deletes: mark records as `deleted_at` rather than actually removing them. Preserve history.
4. Use event sourcing for systems where complete history is critical — every change is an immutable event; current state is derived from event replay.
5. Expose audit logs to users where appropriate: "Your account was accessed from a new device on June 15."
6. Retain audit logs for a compliance-appropriate period: GDPR-related actions for the duration of data retention + 1 year is common.

---

## No Graceful Degradation When Dependencies Fail

**Problem:** Your app depends on 10 microservices. If one is down (search service, recommendation engine, analytics), the entire page returns a 500. Users see a broken site instead of a partially functional one. One slow service causes all requests to queue and eventually time out.

**Solutions:**
1. Design every feature with a fallback: if recommendations are down, show popular items. If search is down, show a "Search temporarily unavailable" message — not a blank page.
2. Use circuit breakers to stop cascading failures: if a service fails 5 times in 10 seconds, open the circuit and return the fallback immediately for 30 seconds without even trying.
3. Set aggressive timeouts: never let one service's slowness block the entire page load.
4. Implement bulkheads: isolated thread/connection pools per dependency so one slow service doesn't exhaust resources for all others.
5. Prioritize: identify which features are critical (can't show page without them) vs. nice-to-have (can degrade gracefully). Only make critical features blocking.

---
