# Email Deliverability — Issues & Solutions
> Sources: Mailgun, SalesHive, EmailOnAcid, GetSliq, SMTPMaster, Tiberius Digital, Proofpoint, Clook
> Last updated: Session 2

---

## No SPF Record — Emails Rejected or Marked Spam

**Problem:** SPF (Sender Policy Framework) tells receiving mail servers which IP addresses are allowed to send email from your domain. Without it, emails appear unauthenticated. Gmail and Microsoft/Outlook are increasingly rejecting or junking unauthenticated mail. In 2025, not having SPF is a near-guaranteed path to the spam folder.

**Solutions:**
1. Add an SPF TXT record to your domain's DNS:
```
v=spf1 include:sendgrid.net include:mailgun.org ~all
```
2. Replace `include:` values with your actual sending provider's SPF include string (check their documentation).
3. Use `~all` (soft fail) initially; move to `-all` (hard fail) once you're confident all sending sources are listed.
4. You can only have **one SPF record** per domain — merge all sending sources into one record. Multiple SPF records cause SPF to fail.
5. Test your SPF record at [MXToolbox SPF Checker](https://mxtoolbox.com/spf.aspx).
6. Every subdomain that sends email (e.g., `notifications.yoursite.com`) needs its own SPF record.

---

## No DKIM Signing — Emails Look Tampered With

**Problem:** DKIM (DomainKeys Identified Mail) adds a cryptographic signature to every email. Receiving servers verify the signature against a public key in your DNS. Without DKIM, there's no proof the email wasn't modified in transit, and many mail servers will mark it as suspicious.

**Solutions:**
1. Your email sending provider (SendGrid, Mailgun, AWS SES, Postmark) generates a DKIM key pair for you.
2. Add the DKIM public key as a DNS TXT record (your provider gives you the exact record to add).
3. Example DKIM DNS record name: `mail._domainkey.yoursite.com`
4. Use 2048-bit DKIM keys — 1024-bit is now considered weak.
5. If you send from multiple providers, each gets its own DKIM selector (e.g., `sendgrid._domainkey`, `mailgun._domainkey`).
6. Test DKIM with [MXToolbox DKIM Lookup](https://mxtoolbox.com/dkim.aspx) and [Mail Tester](https://www.mail-tester.com).

---

## No DMARC Policy — No Control Over Spoofing

**Problem:** DMARC (Domain-based Message Authentication, Reporting & Conformance) tells receiving servers what to do when an email fails SPF or DKIM checks. Without DMARC, anyone can spoof your domain in "From:" headers and send phishing emails that look like they came from you. This also tanks your domain's sender reputation.

**Solutions:**
1. Start with a monitoring-only DMARC policy — collect data before enforcing:
```
v=DMARC1; p=none; rua=mailto:dmarc@yoursite.com; rua=mailto:dmarc@yoursite.com
```
2. Review DMARC aggregate reports for 2–4 weeks — identify all legitimate sending sources.
3. Graduate to `p=quarantine` (sends failures to spam), then `p=reject` (block failures outright):
```
v=DMARC1; p=reject; rua=mailto:dmarc@yoursite.com; pct=100
```
4. **Never jump straight to `p=reject`** without reviewing reports first — you will block legitimate emails.
5. Use a DMARC reporting service to parse reports: Postmark DMARC, Valimail, Dmarcian (all have free tiers).
6. Fully authenticated domains (SPF + DKIM + DMARC) are **2.7× more likely to reach the inbox** than unauthenticated senders.

---

## Sending Transactional Email from Your Own Server (Not a Dedicated Provider)

**Problem:** Self-hosted SMTP servers (Postfix, Exim on a VPS) have no sending reputation. Major mail providers (Gmail, Outlook, Yahoo) use IP reputation as a primary spam signal. A new IP has no reputation — your emails go straight to spam. Building reputation takes months and one complaint spike resets it.

**Solutions:**
1. Use a dedicated transactional email provider: **Postmark** (best deliverability), **SendGrid**, **Mailgun**, **AWS SES** (cheapest), **Resend** (developer-friendly).
2. Never use your marketing email tool (Mailchimp, Klaviyo) for transactional emails — different reputation pools.
3. Separate transactional (password reset, receipts, notifications) from marketing (newsletters, promotions) — use different sending domains/subdomains.
4. Use a subdomain for email: `mail.yoursite.com` or `notifications.yoursite.com` — protects your root domain's reputation.

---

## No Email Warm-Up (Sending High Volume from a New Domain/IP)

**Problem:** A new domain or IP instantly sends thousands of emails. Mail providers flag the sudden volume spike as spam-like behaviour. Your domain gets blocklisted. Recovery takes weeks.

**Solutions:**
1. Warm up gradually: start with 50–100 emails/day, double every few days over 4–6 weeks.
2. Send to your most engaged users first (those who open/click regularly) to build positive signals.
3. Dedicated transactional email providers (Postmark, Mailgun) have pre-warmed shared IP pools — use their shared IPs until your volume justifies a dedicated IP (typically > 100k emails/month).
4. Monitor deliverability during warm-up with [Google Postmaster Tools](https://postmaster.google.com) and [Microsoft SNDS](https://sendersupport.olc.protection.outlook.com/snds/).

---

## Emails Going to Spam Despite Authentication

**Problem:** SPF, DKIM, and DMARC are correctly configured but emails still land in spam. Authentication proves who you are — it doesn't guarantee inbox placement. Content, engagement rates, list hygiene, and sending patterns all affect reputation.

**Solutions:**
1. **List hygiene:** Remove bounced addresses immediately. Remove unengaged subscribers (no opens/clicks in 6 months). Never buy email lists.
2. **Avoid spam trigger words** in subject lines: "FREE", "Act now", "Guaranteed", "No credit card required", excessive caps or exclamation marks.
3. **Maintain text-to-image ratio:** Don't send image-only emails. Aim for 60% text, 40% images.
4. **Include a plain-text version** alongside every HTML email.
5. **Honour unsubscribes instantly** — legally required under CAN-SPAM and GDPR. Delayed unsubscribes spike complaint rates.
6. **Monitor complaint rates:** Gmail's complaint rate threshold is 0.3% (block) and 0.1% (start junking). Check Google Postmaster Tools daily.
7. **Include a physical mailing address** in every marketing email (CAN-SPAM requirement in the US).

---

## Password Reset / Verification Emails Not Arriving

**Problem:** The most critical transactional email — password reset — silently fails. Users think their account is broken and churn. This is almost always caused by missing authentication, a blocked IP, or overly aggressive content filtering on a user's mail provider.

**Solutions:**
1. Audit your reset email flow with [Mail Tester](https://www.mail-tester.com) — send a test and get a deliverability score out of 10.
2. Subject line: keep it plain and expected — "Reset your password" not "URGENT: Security Alert for Your Account".
3. Send from a recognisable From address: `no-reply@yoursite.com` — avoid generic `noreply@` as some filters flag it.
4. Set `Reply-To` to a real monitored inbox — improves trustworthiness signals.
5. Test your password reset flow in Gmail, Outlook, and Apple Mail — the three big inbox providers behave differently.
6. Set up delivery monitoring: use a service like [Postmark's delivery dashboard](https://postmarkapp.com) to see in real-time whether emails were accepted, bounced, or complained about.
7. Log every email attempt with provider response — if the provider rejects it, log the error code and reason.

---

## No BIMI (Brand Indicators for Message Identification)

**Problem:** Your emails display a generic envelope icon next to sender name instead of your brand logo. In supported clients (Gmail, Apple Mail, Yahoo), verified senders can show their logo — dramatically increasing brand recognition and trust.

**Solutions:**
1. Prerequisites: DMARC with `p=quarantine` or `p=reject`, plus a Verified Mark Certificate (VMC) from DigiCert or Entrust.
2. Add a BIMI DNS TXT record pointing to your brand logo in SVG format:
```
v=BIMI1; l=https://yoursite.com/logo.svg; a=https://yoursite.com/vmc.pem
```
3. SVG must be in a specific format — use the [BIMI SVG validator](https://bimigroup.org/bimi-generator/).
4. Check BIMI adoption at [BIMI Group](https://bimigroup.org) — currently supported by Gmail, Yahoo, Apple Mail.

---

## No Monitoring of Email Deliverability in Production

**Problem:** You have no visibility into whether emails are being delivered. Bounce rates climb, complaint rates creep up, and you only find out when users complain or your domain gets blacklisted. By then, reputation damage takes weeks to months to repair.

**Solutions:**
1. Set up [Google Postmaster Tools](https://postmaster.google.com) — free, shows spam rate, IP/domain reputation, authentication results for Gmail delivery.
2. Check blacklists regularly with [MXToolbox Blacklist Check](https://mxtoolbox.com/blacklists.aspx).
3. Use your email provider's dashboard to monitor: bounce rate (hard bounces > 2% is a problem), complaint rate (> 0.1% triggers junking at Gmail), delivery rate, open rate.
4. Set up bounce and complaint webhooks from your email provider — process them immediately to remove bad addresses and unsubscribe complainers.
5. Alert when: hard bounce rate > 2%, complaint rate > 0.1%, delivery rate drops below 95%.

---
