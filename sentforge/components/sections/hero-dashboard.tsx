"use client";

import * as React from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { ShieldCheck, Workflow, Gauge, Check, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* count-up that fires once when the panel scrolls into view */
function useCountUp(to: number, start: boolean, duration = 1.3) {
  const reduce = useReducedMotion();
  const [val, setVal] = React.useState(reduce ? to : 0);
  React.useEffect(() => {
    if (reduce || !start) {
      setVal(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(to * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setVal(to);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, start, reduce, duration]);
  return val;
}

const feed = [
  { icon: Check, tone: "spark", text: "Deploy passed", meta: "web · 0.8s LCP" },
  { icon: Workflow, tone: "accent", text: "Invoice sync ran", meta: "automation · 12 runs" },
  { icon: ShieldCheck, tone: "spark", text: "Scan complete", meta: "app.io · 0 criticals" },
];

export function HeroDashboard() {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  // subtle mouse tilt (desktop)
  const rx = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  function onMove(e: React.MouseEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 8);
    rx.set(-py * 8);
  }
  function reset() {
    rx.set(0);
    ry.set(0);
  }

  const score = useCountUp(98, inView);
  const autos = useCountUp(24, inView);
  const load = useCountUp(0.8, inView);

  return (
    <div ref={ref} className="[perspective:1400px]" onMouseMove={onMove} onMouseLeave={reset}>
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
        animate={inView ? { opacity: 1, y: 0, scale: 1 } : undefined}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-xl border border-border bg-background-elevated shadow-[0_30px_80px_-40px_rgba(0,0,0,0.6)]"
      >
        {/* glow accent contained inside the panel */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/15 blur-3xl" />

        {/* window bar */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/60" />
            <span className="ml-3 font-mono text-[11px] text-foreground-subtle">
              sentforge · console
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-foreground-muted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-spark animate-ping-soft" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-spark" />
            </span>
            LIVE
          </span>
        </div>

        <div className="grid gap-3 p-4">
          {/* KPI strip */}
          <div className="grid grid-cols-3 gap-3">
            <Kpi icon={ShieldCheck} label="Security score" value={Math.round(score).toString()} sub="hardened" tone="spark" inView={inView} delay={0.15} />
            <Kpi icon={Workflow} label="Automations" value={Math.round(autos).toString()} sub="running" tone="accent" inView={inView} delay={0.25} />
            <Kpi icon={Gauge} label="Avg load" value={`${load.toFixed(1)}s`} sub="LCP" tone="spark" inView={inView} delay={0.35} />
          </div>

          {/* chart */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="rounded-lg border border-border bg-surface/40 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] text-foreground-muted">
                Performance · 7d
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-spark">
                <ArrowUpRight className="h-3 w-3" />
                +18%
              </span>
            </div>
            <svg viewBox="0 0 300 90" className="w-full" fill="none" preserveAspectRatio="none">
              <defs>
                <linearGradient id="hd-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--accent)" stopOpacity="0.28" />
                  <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[24, 48, 72].map((y) => (
                <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="var(--border)" strokeWidth="1" />
              ))}
              <motion.path
                d="M4,72 L40,64 L76,68 L112,50 L148,54 L184,38 L220,30 L256,22 L292,12 L292,88 L4,88 Z"
                fill="url(#hd-area)"
                initial={reduce ? false : { opacity: 0 }}
                animate={inView ? { opacity: 1 } : undefined}
                transition={{ delay: 1.1, duration: 0.6 }}
              />
              <motion.path
                d="M4,72 L40,64 L76,68 L112,50 L148,54 L184,38 L220,30 L256,22 L292,12"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={inView ? { pathLength: 1 } : undefined}
                transition={{ delay: 0.45, duration: 1, ease: "easeInOut" }}
              />
              <motion.circle
                cx="292"
                cy="12"
                r="3.5"
                fill="var(--accent)"
                initial={reduce ? false : { scale: 0 }}
                animate={inView ? { scale: 1 } : undefined}
                transition={{ delay: 1.4, type: "spring" }}
              />
            </svg>
          </motion.div>

          {/* live activity feed */}
          <div className="grid gap-2">
            {feed.map((row, i) => (
              <motion.div
                key={row.text}
                initial={reduce ? false : { opacity: 0, x: 14 }}
                animate={inView ? { opacity: 1, x: 0 } : undefined}
                transition={{ delay: 0.7 + i * 0.18, duration: 0.4 }}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface/40 px-3 py-2.5"
              >
                <span
                  className={cn(
                    "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                    row.tone === "spark" ? "bg-spark/10 text-spark" : "bg-accent/10 text-accent",
                  )}
                >
                  <row.icon className="h-3.5 w-3.5" />
                </span>
                <span className="flex-1 text-[13px] font-medium text-foreground">
                  {row.text}
                </span>
                <span className="font-mono text-[11px] text-foreground-subtle">
                  {row.meta}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  tone,
  inView,
  delay,
}: {
  icon: typeof ShieldCheck;
  label: string;
  value: string;
  sub: string;
  tone: "spark" | "accent";
  inView: boolean;
  delay: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ delay, duration: 0.45 }}
      className="rounded-lg border border-border bg-surface/40 p-3"
    >
      <Icon className={cn("h-4 w-4", tone === "spark" ? "text-spark" : "text-accent")} />
      <div className="mt-3 font-display text-2xl font-semibold tabular-nums tracking-tight">
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-foreground-subtle">{label}</div>
      <div className={cn("mt-1 font-mono text-[10px]", tone === "spark" ? "text-spark" : "text-accent")}>
        {sub}
      </div>
    </motion.div>
  );
}
