# Web Application Security — Issues & Solutions
> Source: OWASP Top 10 2025, Checkmarx, OX Security, Georgia Tech Research, Invicti, Beagle Security, Auth0, Frontegg, OWASP Cheat Sheet Series
> Last updated: Session 1 (extended run)

---

## Broken Access Control

**Problem:** Users can access resources or perform actions they shouldn't be permitted to. This includes bypassing authorization checks, exploiting direct object references (e.g., changing `/user/123/profile` to `/user/124/profile`), and SSRF (Server-Side Request Forgery) where the server is tricked into making requests to internal systems.

**Solutions:**
1. Deny access by default — every route must explicitly grant permission, not assume it.
2. Implement role-based access control (RBAC) or attribute-based access control (ABAC) at the server, never just the frontend.
3. Use indirect object references (UUIDs or tokens) instead of sequential IDs in URLs.
4. Block SSRF by allowlisting outbound destinations and blocking requests to private IP ranges (10.x, 192.168.x, 127.x).
5. Log all access control failures and alert on repeated failures from the same user/IP.

---

## Security Misconfiguration

**Problem:** Default configurations, verbose error messages, open cloud storage buckets, unnecessary HTTP methods enabled, missing security headers, or debug features left on in production. This is the most widespread vulnerability in production websites.

**Solutions:**
1. Disable all unnecessary features, ports, services, and accounts by default.
2. Set HTTP security headers: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`.
3. Return generic error messages to users; log detailed errors server-side only.
4. Use automated configuration scanning tools (e.g., Mozilla Observatory, Security Headers) in CI/CD.
5. Apply infrastructure-as-code (IaC) so all environments are identically configured.
6. Disable directory listing on web servers.

---

## Software Supply Chain Failures

**Problem:** Third-party libraries, npm packages, Docker base images, or external APIs contain vulnerabilities or are compromised. A single malicious or vulnerable dependency can compromise the entire system. AI-generated code silently introduces unvalidated dependencies.

**Solutions:**
1. Lock dependency versions with a lockfile (`package-lock.json`, `yarn.lock`, `poetry.lock`) — never use `*` or `latest`.
2. Run `npm audit`, `pip-audit`, or Snyk on every CI build. Fail the build on high-severity findings.
3. Use a Software Bill of Materials (SBOM) to track every component in production.
4. Enable GitHub Dependabot or Renovate for automated dependency updates.
5. Prefer packages with active maintenance, high download counts, and recent security audits.
6. Pin Docker base image hashes, not just tags (`image@sha256:...`).

---

## Cryptographic Failures

**Problem:** Sensitive data transmitted or stored without proper encryption. Using outdated algorithms (MD5, SHA1, DES), hardcoding encryption keys, using predictable random number generators, or misconfiguring TLS. AI tools frequently suggest MD5 or SHA1 by default.

**Solutions:**
1. Use TLS 1.2+ everywhere. Enforce HTTPS with `Strict-Transport-Security` header (HSTS).
2. Hash passwords with bcrypt, Argon2, or scrypt — never MD5, SHA1, or unsalted SHA256.
3. Use AES-256-GCM for symmetric encryption; RSA-2048+ or ECC for asymmetric.
4. Never hardcode secrets or keys in source code. Use environment variables or a secrets manager (AWS Secrets Manager, HashiCorp Vault).
5. Use cryptographically secure random number generators (`crypto.randomBytes` in Node.js, `secrets` module in Python).
6. Rotate encryption keys regularly and have a key rotation strategy.

---

## Injection Attacks (SQL, NoSQL, Command, LDAP, XSS)

**Problem:** User-supplied input is executed as a command or query. SQL injection, NoSQL injection, OS command injection, and Cross-Site Scripting (XSS) all fall into this category. AI-generated code defaults to string concatenation for queries, making this extremely common in vibe-coded apps.

**Solutions:**
1. **SQL Injection:** Use parameterized queries / prepared statements exclusively. Never concatenate user input into SQL strings.
2. **NoSQL Injection:** Validate and sanitize inputs before passing to MongoDB, Firestore, etc. Use schema validation libraries.
3. **XSS:** Escape all output in HTML context. Use a Content Security Policy (CSP). Use framework-native templating (React JSX, Angular templates) which auto-escape by default.
4. **Command Injection:** Avoid `exec()` / `system()` with user input. Use safe APIs that don't invoke a shell.
5. Validate input on the **server side** — client-side validation is a UX feature, not a security control.
6. Use a Web Application Firewall (WAF) as a secondary defense layer.

---

## Insecure Design (Architectural Flaws)

**Problem:** Security is not considered in early design phases. Missing threat modelling, no trust boundaries defined, business logic flaws (e.g., discount stacking, price manipulation, role escalation) that can't be patched away — they require redesign.

**Solutions:**
1. Conduct threat modelling (STRIDE framework) during the design phase, before writing code.
2. Define data flow diagrams and trust boundaries explicitly.
3. Document misuse cases alongside use cases.
4. Enforce server-side business logic validation — never trust client-side price, role, or permission data.
5. Apply the principle of least privilege at every layer: DB users, API keys, IAM roles.
6. Perform security design reviews before any feature ships.

---

## Authentication & Session Management Failures

**Problem:** Weak authentication mechanisms, no MFA, insecure session tokens, sessions not invalidated after logout, credential stuffing not prevented, or custom-built auth with logic flaws. Zero of 15 AI-generated apps tested implemented CSRF protection in recent studies.

**Solutions:**
1. Use established auth libraries (Passport.js, Auth.js, Supabase Auth, Clerk) — never build auth from scratch.
2. Enforce multi-factor authentication (MFA/TOTP) for privileged operations.
3. Invalidate sessions server-side on logout — don't just delete the cookie client-side.
4. Store session tokens in `HttpOnly`, `Secure`, `SameSite=Strict` cookies.
5. Implement account lockout or exponential backoff after repeated failed logins.
6. Add CSRF tokens to all state-changing requests (POST, PUT, DELETE, PATCH).
7. Set session expiry and absolute timeout periods.

---

## Secrets Exposure in AI-Generated Code

**Problem:** AI tools frequently embed API keys, database passwords, JWT secrets, and tokens directly in code or config files. Studies found 400+ exposed secrets in 5,600 vibe-coded apps. Secrets pushed to public GitHub repos are harvested within seconds by automated scanners.

**Solutions:**
1. Never commit secrets to source control. Add `.env` to `.gitignore` immediately.
2. Use `git-secrets`, `truffleHog`, or `gitleaks` as a pre-commit hook to block accidental commits.
3. Rotate any secret that was ever accidentally exposed — assume it is compromised.
4. Use environment variables for all secrets in production. Use a secrets manager for production grade: AWS Secrets Manager, HashiCorp Vault, Doppler.
5. Scan all AI-generated code for secrets before committing.
6. Use GitHub secret scanning (free for public repos) and enable push protection.

---

## Missing Security Headers

**Problem:** No `Content-Security-Policy`, no `X-Frame-Options`, no `X-Content-Type-Options`. Zero of 15 AI-generated applications in a 2025/2026 study set any security headers. This leaves users exposed to XSS, clickjacking, and MIME sniffing attacks.

**Solutions:**
1. `Content-Security-Policy: default-src 'self'` — prevents XSS by restricting script sources.
2. `X-Frame-Options: DENY` — prevents clickjacking.
3. `X-Content-Type-Options: nosniff` — prevents MIME type sniffing.
4. `Strict-Transport-Security: max-age=31536000; includeSubDomains` — forces HTTPS.
5. `Referrer-Policy: no-referrer-when-downgrade` — prevents leaking sensitive URLs.
6. `Permissions-Policy` — restrict access to camera, microphone, geolocation.
7. Use [securityheaders.com](https://securityheaders.com) to audit your site.

---

## Insecure Direct Object References (IDOR)

**Problem:** Endpoints accept user-supplied IDs (numeric or otherwise) and return data without verifying the requesting user owns that resource. Example: `GET /api/invoices/1042` returns another user's invoice if the logged-in user simply changes the ID.

**Solutions:**
1. Always verify resource ownership server-side: `WHERE id = ? AND user_id = ?`.
2. Use UUIDs instead of sequential integers — not a security fix alone, but reduces guessability.
3. Implement automated IDOR testing in your security test suite.
4. Log all resource access with user identity for auditing.

---

## Mishandling of Exceptional Conditions (Error Handling)

**Problem:** Unhandled exceptions crash the server, return stack traces to users (leaking internal paths, DB schema, framework versions), or cause the app to "fail open" — granting access when an error occurs instead of denying it.

**Solutions:**
1. Always catch exceptions at API boundaries and return safe, generic error messages.
2. Log full stack traces server-side only — never expose to clients.
3. Fail closed by default: if authorization check throws an exception, deny access.
4. Use a global error handler middleware in Express/FastAPI/Django to catch unhandled errors.
5. Monitor and alert on error rate spikes — they often signal an active attack.
6. Test error paths explicitly: what happens when the DB is down? When auth service times out?

---

## Rate Limiting Not Implemented

**Problem:** No limit on how many requests a client can make. Enables brute-force login attacks, credential stuffing, API scraping, and DDoS. A single misbehaving client can take down the entire API.

**Solutions:**
1. Apply rate limits at the API gateway level (per IP, per user, per endpoint).
2. Return `429 Too Many Requests` with a `Retry-After` header.
3. Use sliding window or token bucket algorithms for fair rate limiting.
4. Implement stricter limits on authentication endpoints (login, password reset).
5. Use services like Cloudflare, AWS WAF, or nginx `limit_req_zone` for rate limiting.
6. Implement CAPTCHA on endpoints that are prime brute-force targets.

---

## CORS Misconfiguration

**Problem:** `Access-Control-Allow-Origin: *` set globally, or `Origin` header reflected back without validation. This allows any website to make credentialed requests to your API, bypassing same-origin protections.

**Solutions:**
1. Allowlist only specific trusted origins — never use `*` with `Access-Control-Allow-Credentials: true`.
2. Validate the `Origin` header against a hardcoded allowlist, not a regex.
3. Only allow the HTTP methods your API actually uses (`GET`, `POST`, not `*`).
4. Set `Access-Control-Allow-Headers` to only what is required.
5. Pre-flight OPTIONS requests should return quickly with correct headers.

---

## JWT Token Vulnerabilities

**Problem:** JWTs used incorrectly: `alg: none` accepted (no signature verification), weak secrets allowing brute force, tokens never invalidated on logout, sensitive data stored in payload (base64 decoded by anyone), or tokens with no expiry. A stolen JWT with 30-day expiry gives an attacker a month of access.

**Solutions:**
1. Always verify the JWT signature server-side — never accept `alg: none`.
2. Use asymmetric algorithms (RS256, ES256) for tokens shared between services — symmetric (HS256) only when you control all parties.
3. Keep JWT secrets long (256 bits minimum) and store in a secrets manager, not `.env` files.
4. Set short expiry for access tokens (15 minutes). Use refresh tokens for long-lived sessions.
5. Store access tokens in memory (not localStorage) to prevent XSS theft. Store refresh tokens in `HttpOnly` cookies.
6. Maintain a server-side token denylist for critical revocation events (logout, password change, account suspension). Accept the statefulness trade-off for security-critical systems.
7. Never store sensitive data (PII, permissions) in the JWT payload without encrypting it — JWTs are signed, not encrypted.

---

## Insecure File Upload Handling

**Problem:** Users can upload files with no type validation, no size limits, and no malware scanning. An attacker uploads a PHP shell disguised as an image, or a 10GB file that crashes the server, or an SVG containing embedded JavaScript (XSS via file upload).

**Solutions:**
1. Validate file type server-side using magic bytes (file content), not just the `Content-Type` header or file extension — both are client-supplied and trivially spoofed.
2. Enforce strict file size limits per upload and per user quota.
3. Store uploaded files outside the web root — they should never be directly executable by the web server.
4. Rename uploaded files to a UUID — never use the original filename.
5. Serve user-uploaded files through a separate domain (e.g., `assets.yourapp.com`) with no cookies and `Content-Disposition: attachment` to prevent inline execution.
6. Scan uploaded files with an antivirus/malware scanner before storing.
7. For images: re-encode them server-side (strip metadata, re-compress) to neutralize embedded payloads.

---
