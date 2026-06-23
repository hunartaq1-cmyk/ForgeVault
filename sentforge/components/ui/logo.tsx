import { cn } from "@/lib/utils";

/**
 * Sentforge logo mark.
 *
 * Concept: a vault/shield hexagon (the "Sentinel" — we guard & secure) holding
 * a forge-spark bolt that reads as an "S" (the "Forge" — we build & automate).
 * The bolt uses the brand cyan→violet gradient; the shield uses currentColor so
 * it adapts to dark/light themes.
 */

// Constant gradient id. All logo marks are visually identical, so sharing one
// id is safe (SVG resolves url(#id) to the first matching def) and — unlike a
// render counter — produces identical server/client HTML (no hydration drift).
const GRADIENT_ID = "sf-logo-gradient";

export function LogoMark({
  className,
  title = "Sentforge",
}: {
  className?: string;
  title?: string;
}) {
  const gid = GRADIENT_ID;
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label={title}
      className={cn("h-9 w-9", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gid} x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4FD6FF" />
          <stop offset="0.55" stopColor="#7CA8FF" />
          <stop offset="1" stopColor="#9183FF" />
        </linearGradient>
      </defs>

      {/* Vault / shield hexagon */}
      <path
        d="M20 2.5 L34.7 11 V29 L20 37.5 L5.3 29 V11 Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        className="opacity-30"
      />
      {/* Inner edge accent */}
      <path
        d="M20 6.2 L31.4 12.8 V26.2 L20 32.8 L8.6 26.2 V12.8 Z"
        stroke={`url(#${gid})`}
        strokeWidth="1.2"
        strokeLinejoin="round"
        className="opacity-50"
      />
      {/* Forge-spark bolt that reads as an S */}
      <path
        d="M23.5 9.5 L13.5 21 H19 L16.5 30.5 L27 17.5 H21.2 Z"
        fill={`url(#${gid})`}
      />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
  showWordmark = true,
}: {
  className?: string;
  markClassName?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      {showWordmark && (
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">
          Sent<span className="text-foreground-muted">forge</span>
        </span>
      )}
    </span>
  );
}
