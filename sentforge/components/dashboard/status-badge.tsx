import { STATUS_LABELS } from "@/lib/validations/service-request";
import type { RequestStatus } from "@/types/db";
import { cn } from "@/lib/utils";

const styles: Record<RequestStatus, string> = {
  new: "bg-primary/10 text-primary ring-primary/20",
  reviewing: "bg-secondary/10 text-secondary ring-secondary/20",
  scoping: "bg-secondary/10 text-secondary ring-secondary/20",
  in_progress: "bg-ember/10 text-ember ring-ember/20",
  completed:
    "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20 dark:text-emerald-400",
  declined: "bg-foreground-subtle/10 text-foreground-subtle ring-border",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1",
        styles[status] ?? styles.new,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
