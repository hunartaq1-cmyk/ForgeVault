# Money, Payments & Financial Precision — Issues & Solutions
> Sources: DEV Community (Benjamin Renoux), LogRocket, Robin Wieruch, Honeybadger, frontstuff.io, Medium (Muhibullah), Milad Fahmy, currency.js, dinero.js docs
> Last updated: Session 2

---

## Floating-Point Arithmetic for Money Calculations

**Problem:** `0.1 + 0.2 = 0.30000000000000004` in JavaScript. This is not a bug — it's how IEEE 754 floating-point works. Storing prices as `float` or `double` means every addition, multiplication, or rounding operation can produce invisible errors that compound over millions of transactions. A 0.0000000001 cent error per transaction becomes thousands of dollars at scale.

**Solutions:**
1. **Store all monetary values as integers in the smallest currency unit** — cents for USD, pence for GBP, paise for INR. `$19.99 → 1999`, `€5.50 → 550`.
2. Convert to display format only at the presentation layer:
```js
// Store/compute as integer cents
const priceInCents = 1999; // $19.99

// Display only
const formatted = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
}).format(priceInCents / 100); // → "$19.99"
```
3. Use `dinero.js` for monetary value handling — immutable, typesafe, no floating-point errors:
```js
import { dinero, add, toDecimal } from 'dinero.js';
import { USD } from '@dinero.js/currencies';

const price = dinero({ amount: 1999, currency: USD }); // $19.99
const tax = dinero({ amount: 200, currency: USD });    // $2.00
const total = add(price, tax);                          // $21.99
```
4. Use `currency.js` as a lighter alternative for simple cases.
5. In PostgreSQL: use `NUMERIC(19,4)` or `BIGINT` (storing cents), never `FLOAT` or `DOUBLE PRECISION`.
6. Never do financial calculations in JavaScript for server-authoritative values — do them in the backend with exact arithmetic.

---

## Building Custom Payment Processing Instead of Using Stripe/Braintree

**Problem:** Building a custom payment processing system is not "just connecting to a bank API." It involves PCI DSS compliance (requires annual audits, penetration tests, strict controls), handling card tokenization securely, managing 3DS2 authentication flows, chargeback handling, and fraud detection. Regulatory fines for non-compliance can reach millions.

**Solutions:**
1. **Never store raw card numbers** — this requires PCI DSS Level 1 compliance, which costs hundreds of thousands per year. Use a payment processor that tokenizes cards.
2. Use established providers: **Stripe** (best developer experience, global), **Braintree** (PayPal ecosystem), **Paddle** (B2B SaaS, handles VAT), **Razorpay** (India), **PayFast** (South Africa).
3. Use the provider's frontend SDK (Stripe Elements, Braintree Drop-in UI) — card data never touches your servers, so you never enter PCI scope.
4. For subscriptions: use Stripe Billing or Paddle — they handle proration, dunning (failed payment retries), invoices, and tax compliance.
5. For marketplaces: use Stripe Connect — it handles splitting payments, payouts to sellers, and KYC compliance.

---

## Not Handling Webhooks Idempotently

**Problem:** Stripe and other payment providers deliver webhooks with "at-least-once" semantics — the same event may be delivered multiple times (network retry after a timeout). If your webhook handler charges the user or creates an order on every delivery, you get double charges and duplicate orders.

**Solutions:**
1. Make every webhook handler idempotent: check if you've already processed this event ID before acting.
2. Store processed webhook event IDs in a database table with a unique constraint on the event ID.
3. Return `200 OK` quickly from the webhook endpoint — do heavy processing asynchronously in a background job.
4. Validate webhook signatures before processing: Stripe sends a `Stripe-Signature` header — verify it with your webhook secret.
```js
const event = stripe.webhooks.constructEvent(
  req.rawBody, // must be raw bytes, not parsed JSON
  req.headers['stripe-signature'],
  process.env.STRIPE_WEBHOOK_SECRET
);
```
5. Use Stripe CLI (`stripe listen --forward-to localhost:3000/webhook`) for local webhook testing.
6. Test failure scenarios: what happens if your DB is down when the webhook arrives? Implement retry logic.

---

## Rounding Money Incorrectly

**Problem:** `Math.round(2.5)` = 3 in JavaScript. Applying tax or discounts and rounding each line item separately, then summing, produces a different total than summing first and rounding once. The direction of rounding can systematically favour either the business or the customer — both are problems.

**Solutions:**
1. Define a rounding strategy and apply it consistently: use **banker's rounding** (round half to even) for financial calculations to minimize systematic bias.
2. Round only at the final display step — not at intermediate calculation steps.
3. When splitting a total that doesn't divide evenly (e.g., splitting $1.00 among 3 users = 33.333...¢): distribute the remainder to one party explicitly (typically the first or last item). Don't let fractions vanish or duplicate.
4. When calculating tax: `price_with_tax = price_in_cents + Math.round(price_in_cents * tax_rate)` — round the tax separately, not the combined total.
5. Log every financial calculation with all inputs and outputs for auditability.

---

## Displaying Prices Before Tax to Users Who Expect Tax-Included Prices

**Problem:** EU and UK consumers expect to see VAT-inclusive prices by law. Showing $99 when the total is $119 (after 20% VAT) creates surprise at checkout — the #1 cause of cart abandonment — and is legally non-compliant in many jurisdictions.

**Solutions:**
1. Detect user's country/jurisdiction (from IP geolocation, shipping address, or billing address).
2. In the EU and UK: always display tax-inclusive prices. In the US: display tax-exclusive with tax added at checkout (standard practice).
3. For B2B (business customers with VAT numbers): display prices excluding VAT and validate VAT IDs.
4. Use Stripe Tax or Paddle's tax handling — they automatically calculate correct tax rates for every country and handle compliance.
5. Always show a clear tax breakdown on the order confirmation page and invoice.

---

## No Fraud Detection or Risk Assessment

**Problem:** Your payment endpoint accepts any card without friction. Fraudsters use stolen card numbers to make test purchases. High chargeback rates (> 1% of transactions) result in Stripe or your payment processor placing restrictions on or terminating your merchant account.

**Solutions:**
1. Enable **Stripe Radar** (built into Stripe) — it uses machine learning to block fraudulent charges automatically at no extra cost.
2. Require address verification (AVS) and CVV for card-not-present transactions.
3. Implement **3DS2 (3D Secure 2)** for high-risk transactions — shifts fraud liability to the card issuer.
4. Rate-limit card attempts per IP and per email — fraudsters often test many cards in rapid succession.
5. Monitor chargeback rates in your payment dashboard — investigate spikes immediately.
6. For marketplace/platform products: implement KYC (Know Your Customer) for sellers using Stripe Connect's Identity verification.

---

## Incorrect Currency Handling for Multi-Currency

**Problem:** Converting prices between currencies using a hardcoded exchange rate that goes stale within hours. Showing the same price in USD and EUR without proper conversion. Losing track of which currency an amount is denominated in.

**Solutions:**
1. Always track the currency alongside the amount — never store a bare number without its currency code.
2. Use live exchange rates from a reliable API: Fixer.io, Open Exchange Rates, ECB (European Central Bank free API).
3. Charge in the currency your processor settles in, and display in the user's preferred currency — don't actually convert at checkout unless you offer multi-currency processing.
4. Store the original charged amount and currency in your database — never store the converted display amount.
5. `dinero.js` enforces currency awareness — it will throw if you try to add amounts in different currencies without explicit conversion.

---

## No Receipts or Invoices for Compliance

**Problem:** Users receive no receipt after payment. B2B customers need proper VAT invoices to reclaim tax. In many jurisdictions, providing a receipt is legally required. Chargebacks are harder to fight without transaction records.

**Solutions:**
1. Send a receipt email immediately on successful payment — include: amount, currency, date, item description, transaction ID, and your business address.
2. For B2B sales: generate a proper VAT invoice with your VAT number, customer's VAT number (if applicable), invoice number, and line items with VAT breakdown.
3. Use Stripe's built-in receipts/invoices, or generate PDFs with `pdf-lib` or `puppeteer`.
4. Store copies of all invoices indefinitely or as required by local law (typically 7–10 years).
5. Provide a self-serve invoice download portal — reduces support tickets significantly.

---
