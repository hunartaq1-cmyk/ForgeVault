import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Inbox, FileText } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { createClient } from "@/lib/supabase/server";
import { getOptionalUser } from "@/lib/auth";
import {
  SERVICE_LABELS,
  BUDGET_LABELS,
  TIMELINE_LABELS,
} from "@/lib/validations/service-request";
import { formatDate } from "@/lib/utils";
import type { ServiceRequestRow } from "@/types/db";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

async function getRequests(): Promise<ServiceRequestRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("service_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[dashboard] failed to load requests", error.message);
      return [];
    }
    return (data as ServiceRequestRow[]) ?? [];
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const user = await getOptionalUser();
  const requests = await getRequests();
  const firstName = user?.email?.split("@")[0] ?? "there";

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome, {firstName}
          </h1>
          <p className="mt-1.5 text-foreground-muted">
            Track your service requests and start new ones here.
          </p>
        </div>
        <ButtonLink href="/request">
          <Plus className="h-4 w-4" />
          New request
        </ButtonLink>
      </div>

      <div className="mt-10">
        {requests.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="grid gap-4">
            {requests.map((r) => (
              <li key={r.id}>
                <div className="rounded-2xl border border-border bg-background-elevated p-6 transition-colors hover:border-border-strong">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-lg font-semibold">{r.project_name}</h2>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="mt-1 text-sm text-foreground-muted">
                        {SERVICE_LABELS[r.service]}
                        {r.company ? ` · ${r.company}` : ""}
                      </p>
                    </div>
                    <span className="text-xs text-foreground-subtle">
                      {formatDate(r.created_at)}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm text-foreground-muted">
                    {r.details}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4 text-xs">
                    <Meta label="Budget" value={BUDGET_LABELS[r.budget]} />
                    <Meta label="Timeline" value={TIMELINE_LABELS[r.timeline]} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/60 px-3 py-1 text-foreground-muted">
      <span className="text-foreground-subtle">{label}:</span>
      {value}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-background-elevated/50 px-6 py-16 text-center">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface ring-1 ring-border">
        <Inbox className="h-6 w-6 text-foreground-muted" />
      </div>
      <h2 className="text-lg font-semibold">No requests yet</h2>
      <p className="max-w-sm text-sm text-foreground-muted">
        When you request a service, it'll show up here so you can track its
        progress from first review to delivery.
      </p>
      <ButtonLink href="/request" className="mt-2">
        <FileText className="h-4 w-4" />
        Make your first request
      </ButtonLink>
      <Link
        href="/services"
        className="text-sm text-foreground-muted underline-offset-4 hover:text-foreground hover:underline"
      >
        or browse what we offer
      </Link>
    </div>
  );
}
