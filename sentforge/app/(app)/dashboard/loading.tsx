export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-surface" />
      <div className="mt-2 h-5 w-72 animate-pulse rounded-lg bg-surface" />
      <div className="mt-10 grid gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-2xl border border-border bg-background-elevated"
          />
        ))}
      </div>
    </div>
  );
}
