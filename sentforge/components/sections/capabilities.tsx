"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Container, Section, Eyebrow } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Section shell                                                      */
/* ------------------------------------------------------------------ */

export function Capabilities() {
  return (
    <Section className="py-24 sm:py-32">
      <Container>
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <Eyebrow>Live, not stock</Eyebrow>
            <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-4xl md:text-[3.25rem]">
              This is the actual{" "}
              <span className="font-serif-italic text-accent">work</span>, not a
              stock photo.
            </h2>
          </Reveal>
          <Reveal className="md:col-span-5 md:self-end">
            <p className="text-pretty text-foreground-muted">
              We ship interfaces, wire up automations, and run authorized
              security scans. Here is a glimpse of each, running live.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          <Reveal as="div">
            <Panel index="01" label="Build" caption="Interfaces engineered to ship fast.">
              <BuildViz />
            </Panel>
          </Reveal>
          <Reveal as="div">
            <Panel index="02" label="Automate" caption="Workflows that run themselves.">
              <AutomateViz />
            </Panel>
          </Reveal>
          <Reveal as="div">
            <Panel index="03" label="Secure" caption="We attack it before anyone else can.">
              <SecureViz />
            </Panel>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

function Panel({
  index,
  label,
  caption,
  children,
}: {
  index: string;
  label: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-border bg-background-elevated">
      <div className="h-56 overflow-hidden border-b border-border bg-surface/40">
        {children}
      </div>
      <div className="flex items-start justify-between gap-3 p-6">
        <div>
          <span className="label text-accent">{index}</span>
          <h3 className="mt-2 font-display text-xl font-medium">{label}</h3>
          <p className="mt-1 text-sm text-foreground-muted">{caption}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  01 — BUILD: code → rendered UI                                     */
/* ------------------------------------------------------------------ */

function BuildViz() {
  const reduce = useReducedMotion();
  return (
    <div className="flex h-full">
      {/* code */}
      <div className="w-1/2 border-r border-border p-4 font-mono text-[10px] leading-relaxed">
        {[
          <>
            <span className="text-accent">export</span>{" "}
            <span className="text-foreground-muted">function</span> Hero() {"{"}
          </>,
          <>&nbsp;&nbsp;return (</>,
          <>
            &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-spark">&lt;section</span>
          </>,
          <>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;className=
            <span className="text-accent">&quot;hero&quot;</span>
          </>,
          <>
            &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-spark">&gt;</span>
          </>,
          <>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Ship it.</>,
          <>
            &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-spark">&lt;/section&gt;</span>
          </>,
          <>&nbsp;&nbsp;);</>,
        ].map((line, i) => (
          <motion.div
            key={i}
            className="whitespace-nowrap text-foreground"
            initial={reduce ? false : { opacity: 0, x: -6 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.12, duration: 0.3 }}
          >
            {line}
          </motion.div>
        ))}
        <motion.span
          className="ml-1 inline-block h-3 w-1.5 bg-accent align-middle"
          animate={reduce ? {} : { opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      </div>
      {/* rendered preview */}
      <div className="flex w-1/2 flex-col gap-2 p-4">
        <motion.div
          className="h-3 w-12 rounded-sm bg-foreground/20"
          initial={reduce ? false : { opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 1, duration: 0.4 }}
        />
        <motion.div
          className="mt-1 h-6 w-full rounded-sm bg-accent/80"
          initial={reduce ? false : { opacity: 0, scaleX: 0.6 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.2, duration: 0.4 }}
          style={{ transformOrigin: "left" }}
        />
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-10 rounded-sm border border-border bg-surface"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 1.4 + i * 0.12, duration: 0.35 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  02 — AUTOMATE: pipeline with a traveling pulse                     */
/* ------------------------------------------------------------------ */

const STAGES = ["Trigger", "Process", "Enrich", "Done"];

function AutomateViz() {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-full flex-col justify-center px-6">
      <svg viewBox="0 0 260 60" className="w-full" fill="none">
        {/* base track */}
        <path
          d="M16 30 H244"
          stroke="var(--border)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* traveling pulse */}
        {!reduce && (
          <path
            d="M16 30 H244"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="34 228"
            className="pipeline-pulse"
          />
        )}
        {/* nodes */}
        {STAGES.map((_, i) => {
          const x = 16 + (i * 228) / 3;
          return (
            <g key={i}>
              <circle cx={x} cy={30} r="7" fill="var(--background-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
              <motion.circle
                cx={x}
                cy={30}
                r="3.2"
                fill="var(--accent)"
                animate={reduce ? {} : { opacity: [0.25, 1, 0.25] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.6 }}
              />
            </g>
          );
        })}
      </svg>
      <div className="mt-4 flex justify-between">
        {STAGES.map((s) => (
          <span key={s} className="font-mono text-[10px] text-foreground-muted">
            {s}
          </span>
        ))}
      </div>
      <style>{`
        .pipeline-pulse {
          stroke-dashoffset: 262;
          animation: pipeline 3.2s linear infinite;
        }
        @keyframes pipeline { to { stroke-dashoffset: 0; } }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  03 — SECURE: a streaming pentest terminal                         */
/* ------------------------------------------------------------------ */

type Line = { text: string; tone?: "muted" | "ok" | "warn" | "accent" };

const SCAN: Line[] = [
  { text: "$ sentforge scan --target app.io", tone: "accent" },
  { text: "▸ enumerating surface…", tone: "muted" },
  { text: "✓ SQL injection      none", tone: "ok" },
  { text: "✓ XSS / DOM          none", tone: "ok" },
  { text: "! security headers   missing CSP", tone: "warn" },
  { text: "→ patched + retested", tone: "accent" },
  { text: "✓ 0 critical · hardened", tone: "ok" },
];

function SecureViz() {
  const reduce = useReducedMotion();
  const [count, setCount] = React.useState(reduce ? SCAN.length : 0);

  React.useEffect(() => {
    if (reduce) return;
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const run = () => {
      setCount(i + 1);
      i++;
      if (i < SCAN.length) {
        timer = setTimeout(run, 520);
      } else {
        // hold the completed scan, then replay
        timer = setTimeout(() => {
          i = 0;
          setCount(0);
          timer = setTimeout(run, 600);
        }, 3200);
      }
    };
    timer = setTimeout(run, 400);
    return () => clearTimeout(timer);
  }, [reduce]);

  const toneClass = {
    muted: "text-foreground-subtle",
    ok: "text-spark",
    warn: "text-accent-soft",
    accent: "text-accent",
  } as const;

  return (
    <div className="flex h-full flex-col bg-[var(--background)] p-4 font-mono text-[11px] leading-relaxed">
      <div className="mb-2 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-foreground/20" />
        <span className="h-2 w-2 rounded-full bg-foreground/20" />
        <span className="h-2 w-2 rounded-full bg-accent/60" />
        <span className="ml-2 text-[10px] text-foreground-subtle">scan.log</span>
      </div>
      {SCAN.slice(0, count).map((line, i) => (
        <motion.div
          key={`${count}-${i}`}
          initial={reduce ? false : { opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={cn("whitespace-pre", toneClass[line.tone ?? "muted"])}
        >
          {line.text}
        </motion.div>
      ))}
      {!reduce && count < SCAN.length && (
        <span className="mt-0.5 inline-block h-3 w-1.5 animate-pulse bg-accent" />
      )}
    </div>
  );
}
