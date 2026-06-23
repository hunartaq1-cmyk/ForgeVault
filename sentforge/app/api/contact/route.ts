import { NextResponse, type NextRequest } from "next/server";
import { contactSchema } from "@/lib/validations/contact";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // 1) Rate limit (stricter on this public, unauthenticated endpoint).
  const ip = getClientIp(req);
  const { success, resetAt } = rateLimit(`contact:${ip}`, {
    limit: 5,
    windowMs: 10 * 60_000,
  });
  if (!success) {
    return NextResponse.json(
      { error: "rate_limited", message: "Too many messages. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil((resetAt - Date.now()) / 1000).toString(),
        },
      },
    );
  }

  // 2) Parse body safely.
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Invalid request body." },
      { status: 400 },
    );
  }

  // 3) Validate server-side (never trust the client).
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_failed",
        message: "Please check the form and try again.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const { name, email, message, website } = parsed.data;

  // 4) Honeypot — silently accept & drop bot submissions.
  if (website) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  // 5) Handle the message. Email/CRM wiring goes here; for now we log it
  //    server-side so it's never lost. (Swap for Resend/Postmark + DB.)
  console.info("[contact] new message", {
    name,
    email,
    length: message.length,
    at: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
