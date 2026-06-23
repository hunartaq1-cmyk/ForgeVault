import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { serviceRequestSchema } from "@/lib/validations/service-request";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // 1) Require an authenticated user — verified server-side (security.md).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "unauthenticated", message: "Please sign in to submit a request." },
      { status: 401 },
    );
  }

  // 2) Rate limit per user (and IP as a fallback key).
  const key = `service-request:${user.id ?? getClientIp(req)}`;
  const { success, resetAt } = rateLimit(key, { limit: 8, windowMs: 60 * 60_000 });
  if (!success) {
    return NextResponse.json(
      { error: "rate_limited", message: "You've submitted several requests recently. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil((resetAt - Date.now()) / 1000).toString(),
        },
      },
    );
  }

  // 3) Parse + validate.
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsed = serviceRequestSchema.safeParse(body);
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

  const data = parsed.data;

  // 4) Honeypot.
  if (data.website) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  // 5) Insert. RLS guarantees a user can only insert rows for themselves;
  //    we still set user_id explicitly (defence in depth).
  const { data: inserted, error } = await supabase
    .from("service_requests")
    .insert({
      user_id: user.id,
      service: data.service,
      budget: data.budget,
      timeline: data.timeline,
      company: data.company || null,
      project_name: data.projectName,
      details: data.details,
      status: "new",
    })
    .select("id")
    .single();

  if (error) {
    // Log full error server-side, return a generic message to the client.
    console.error("[service-requests] insert failed", error.message);
    return NextResponse.json(
      { error: "server_error", message: "We couldn't save your request. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, id: inserted.id }, { status: 201 });
}
