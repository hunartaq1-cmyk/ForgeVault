# Legal & Compliance — Issues & Solutions
> Sources: Marcel Digital, Acquia, AccountableHQ, Termly, Transcend, Osano, SecurePrivacy, DataEnriche, Reform.app
> Last updated: Session 2

---

## No GDPR Compliance (EU Users)

**Problem:** Your app collects personal data from EU/EEA users without a lawful basis, without telling users what you collect, without honouring deletion requests, and without a way to export their data. GDPR fines can reach **€20 million or 4% of global annual revenue** — whichever is higher. Enforcement is accelerating rapidly.

**Solutions:**
1. **Lawful basis:** Every piece of personal data you collect needs a legal basis: consent, contract, legitimate interest, legal obligation. Document this per data type.
2. **Privacy notice:** Clearly explain: what data you collect, why, how long you keep it, who you share it with, and how users can exercise their rights. Must be in plain language, not legalese.
3. **Data Subject Rights** you must honour:
   - Right to access: provide all data you hold on a user on request (within 30 days)
   - Right to erasure ("right to be forgotten"): delete all their data on request
   - Right to data portability: export their data in a machine-readable format (JSON/CSV)
   - Right to rectification: correct inaccurate data on request
4. Implement soft delete + data anonymisation for erasure requests — hard deletion may not be possible if data is in backups.
5. **Data Processing Agreements (DPAs):** Sign DPAs with every third-party processor (Stripe, SendGrid, Google Analytics, Intercom) — required under GDPR.
6. Do not transfer personal data to countries without adequate data protection (including the US) without Standard Contractual Clauses (SCCs) or binding corporate rules.

---

## No Cookie Consent Banner (or a Dark-Pattern One)

**Problem:** Placing analytics, advertising, or tracking cookies before obtaining user consent. Having a banner with "Accept All" clearly visible and "Reject All" buried three clicks deep. Pre-ticked checkboxes for consent. Continuing to track users after they reject cookies. All of these violate GDPR.

**Solutions:**
1. **Obtain consent before placing non-essential cookies.** Essential cookies (auth, security, shopping cart) do not require consent.
2. Cookie categories requiring consent: analytics, advertising/marketing, social media pixels, personalisation, A/B testing.
3. Compliant banner must have:
   - Equal prominence for Accept All and Reject All buttons
   - No pre-ticked boxes
   - Granular category controls
   - Easy withdrawal of consent (same friction as giving it)
4. Use a Consent Management Platform (CMP): **Cookiebot** (paid), **OneTrust** (enterprise), **Osano** (developer-friendly), **Klaro** (open-source, free).
5. Block tracking scripts until consent is given — use the CMP SDK to conditionally load scripts.
6. Store consent records: timestamp, user identifier, banner version, categories accepted, geographic region. Required for proof of compliance.
7. CCPA (California): Opt-out model — users don't need to consent first, but must be able to opt out via a "Do Not Sell or Share My Personal Information" link.

---

## No Privacy Policy or Terms of Service

**Problem:** A website with user accounts and data collection has no privacy policy. This is illegal in virtually every jurisdiction that has data protection laws (EU, US states, Canada, Australia, India, Brazil). It's also a signal of untrustworthiness that increases bounce rates.

**Solutions:**
1. **Privacy Policy** must include: what data you collect, how you use it, who you share it with, retention periods, user rights, and contact information. Link it in the footer, signup forms, and cookie banner.
2. **Terms of Service** (Terms of Use) must cover: acceptable use, prohibited activities, intellectual property, limitation of liability, governing law, dispute resolution.
3. Use a lawyer for anything complex. For early-stage products, privacy policy generators are a reasonable starting point: Termly, Iubenda, GetTerms.io.
4. Update these documents when your data practices change — outdated policies are a compliance risk.
5. Get explicit acknowledgment at signup: "I agree to the [Terms of Service] and [Privacy Policy]" with a mandatory checkbox. Store the timestamp and version accepted.

---

## CCPA Non-Compliance (California Users)

**Problem:** Your site has California users but no "Do Not Sell or Share My Personal Information" link, no privacy rights infrastructure, and no process for handling consumer requests within California's required 45-day window.

**Solutions:**
1. **Applies to:** Businesses that: have gross revenue > $25M/year, OR buy/sell/share personal data of 100,000+ Californians/year, OR derive 50%+ of revenue from selling personal data.
2. **Required:** "Do Not Sell or Share My Personal Information" link in site footer, linking to an opt-out form.
3. **User rights under CCPA/CPRA:**
   - Right to know what personal info is collected
   - Right to delete personal info
   - Right to opt out of sale/sharing
   - Right to correct inaccurate info
   - Right to limit use of sensitive personal info
4. Respond to verified consumer requests within 45 days (extendable to 90 with notice).
5. Maintain records of consumer requests for 24 months.
6. Do not discriminate against users who opt out.

---

## No COPPA Compliance (Sites Accessible to Children)

**Problem:** If your site is directed at children under 13 (in the US) or under 16 (in the EU), you must obtain verifiable parental consent before collecting any personal information. The FTC actively enforces COPPA with fines up to $50,120 per violation.

**Solutions:**
1. If your site could be used by children under 13, you must implement age verification or gate features behind parental consent.
2. Do not collect personal data from users who identify as under 13.
3. Age gate for sensitive platforms: require date of birth at signup, block users under 13 (COPPA) or 16 (GDPR).
4. The "we don't target children" defence is weak if your content is inherently child-appealing (cartoons, games, educational content).
5. Consult a lawyer if your product has any children's use case — COPPA compliance is complex and enforcement is real.

---

## Accessibility Legal Risk (ADA, WCAG)

**Problem:** In the United States, the Americans with Disabilities Act (ADA) has been interpreted by courts to apply to websites. There have been over 10,000 ADA web accessibility lawsuits filed annually. The EU's European Accessibility Act (EAA) requires web accessibility compliance by 2025. Non-compliant sites face lawsuits, fines, and reputational damage.

**Solutions:**
1. Target **WCAG 2.1 Level AA** compliance — this is the legal standard referenced by ADA, EAA, Section 508, and most other accessibility laws.
2. The four WCAG principles: **Perceivable** (content can be perceived by all senses), **Operable** (UI can be operated), **Understandable** (content is clear), **Robust** (works with assistive technologies).
3. Run automated audits with axe-core, Lighthouse accessibility, or WAVE — they catch ~30–40% of violations.
4. Always test with: keyboard-only navigation, and at least one screen reader (NVDA + Firefox on Windows, VoiceOver on macOS/iOS).
5. See `ux-ui.md` for specific accessibility implementation details.
6. Add accessibility to your definition of done for every feature.

---

## Storing Personal Data Longer Than Necessary

**Problem:** User data is kept forever because "we might need it someday." This violates GDPR's data minimisation and storage limitation principles. Old data is a liability — a breach of data you shouldn't have kept is still a breach.

**Solutions:**
1. Define retention policies per data type:
   - Active user data: retained while account is active + reasonable grace period
   - Deleted user data: anonymise within 30 days of deletion request
   - Audit logs: typically 1–3 years depending on jurisdiction
   - Financial/transactional data: 7 years (tax compliance in most countries)
   - Server logs: 90 days is typical; longer only if needed for security investigation
2. Implement automated data deletion jobs that run on schedule.
3. Anonymise rather than delete where full deletion isn't possible (e.g., financial records that must be kept but don't need to be linked to a specific person).
4. Document your retention policies in your Privacy Policy.

---

## No Audit Trail for Compliance-Sensitive Actions

**Problem:** A GDPR authority asks you to prove that User X consented to data collection on Date Y and that you deleted their data when they requested it on Date Z. You have no records. This is an immediate compliance failure — you cannot prove compliance without records.

**Solutions:**
1. Log all consent events: timestamp, user identifier, consent type, banner version, IP region.
2. Log all data subject requests: who requested, what type, when received, when fulfilled, what action was taken.
3. Log all data exports and deletions.
4. Store these logs separately from main application logs, with longer retention, and tamper-evident storage.
5. These logs are your legal evidence — treat them as such.

---
