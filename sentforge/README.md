# Sentforge

> We build it. We automate it. We break it before they do.

Marketing site + client portal for **Sentforge** — a studio offering **web
development**, **business automation**, and **penetration testing**. Public
pages are fully crawlable (SSR/SSG); requesting a service requires an account.

Built with **Next.js 16 (App Router) · TypeScript · Tailwind v4 · Supabase ·
Three.js · Framer Motion · GSAP**.

---

## Features

- 🎨 **Premium dark + clean light themes** with a one-click toggle (default dark).
- 🌌 **3D WebGL hero** (react-three-fiber) — lazy-loaded, reduced-motion aware,
  never blocks first paint.
- ⚡ **SEO-first**: static/SSR pages, per-page metadata, Open Graph + dynamic OG
  image, JSON-LD (Organization, Service, FAQPage), `sitemap.xml`, `robots.txt`.
- 🔐 **Security baked in** (see the project's `Security and Scalalbilty files`):
  CSP + HSTS + X-Frame-Options et al., server-side validation (Zod), rate
  limiting, Supabase Auth (no custom auth), Row-Level Security, honeypots.
- ♿ **Accessible**: semantic HTML, keyboard nav, focus rings, WCAG AA contrast,
  `prefers-reduced-motion`, loading/empty/error states everywhere.
- 🧩 **Auth + portal**: email/password & Google sign-in, a dashboard to track
  requests, and a multi-step "Request a service" flow.

## Project structure

```
app/
  (marketing)/        # public, indexable pages (home, services, about, …)
    services/[slug]/  # per-service detail pages (SSG)
  (auth)/             # login, signup, OAuth callback
  (app)/              # authenticated area (dashboard, request) — noindex
  api/                # route handlers (health, contact, service-requests)
  sitemap.ts / robots.ts / opengraph-image.tsx / icon.svg
components/           # ui/, sections/, layout/, three/, forms/, dashboard/
content/site.ts       # all site copy & service data (edit me!)
lib/                  # supabase clients, validations (zod), utils, rate-limit
proxy.ts              # Next 16 middleware (Supabase session + auth redirects)
supabase/schema.sql   # database schema + Row-Level Security policies
```

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

The app runs with placeholder env out of the box (marketing site works; auth is
disabled until you connect Supabase).

## Connecting Supabase (enables auth + the request flow)

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query** → paste `supabase/schema.sql` → run. This creates
   the `service_requests` table and its Row-Level Security policies.
3. **Project Settings → API** → copy the values into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL="https://<your-ref>.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="<your-anon-key>"
   ```
4. (Optional) **Authentication → Providers → Google** to enable Google sign-in.
   Add `http://localhost:3000/auth/callback` and your production callback URL to
   the allowed redirect URLs.
5. Restart `npm run dev`.

## Editing content

Almost all copy lives in **`content/site.ts`** — company name, tagline, contact
email/phone, social links, the three services, process steps, stats, FAQs and
testimonials. Replace the placeholder contact details and testimonials with the
real ones before launch.

## Deploying to Vercel

1. Push this folder to a Git repo and import it at [vercel.com/new](https://vercel.com/new).
2. Add the same env vars (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in **Project → Settings → Environment Variables**.
3. Add your domain (e.g. `sentforge.com`) in **Settings → Domains**.
4. Update Supabase's allowed redirect URLs to your production `…/auth/callback`.

## Pre-launch checklist

- [ ] Buy `sentforge.com` and point it at Vercel.
- [ ] Replace placeholder contact details & testimonials in `content/site.ts`.
- [ ] Connect Supabase + run `schema.sql`.
- [ ] Have `privacy` / `terms` reviewed for your jurisdiction.
- [ ] Run Lighthouse + [securityheaders.com](https://securityheaders.com).
- [ ] For multi-instance hosting, swap `lib/rate-limit.ts` for Upstash/Vercel KV.

## Scripts

| Command         | Description                       |
| --------------- | --------------------------------- |
| `npm run dev`   | Start the dev server (Turbopack). |
| `npm run build` | Production build.                 |
| `npm run start` | Run the production build.         |
| `npm run lint`  | Lint with ESLint.                 |
