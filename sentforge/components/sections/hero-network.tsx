"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface Pulse {
  a: number;
  b: number;
  t: number;
  speed: number;
  hops: number;
}

/**
 * Interactive "forge network" — a constellation of nodes that drift, connect to
 * nearby nodes, and light up toward the cursor with ember links. Rendered on a
 * 2D canvas (crisp, cheap, DPR-aware). On-brand for a firm that builds, connects
 * and secures systems. Pauses when off-screen / hidden; static for reduced
 * motion. A contrast scrim (in the hero) keeps the headline fully legible.
 */
export function HeroNetwork({ dark }: { dark: boolean }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let particles: P[] = [];
    let pulses: Pulse[] = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const C = dark
      ? { node: "rgba(244,240,232,0.50)", line: "162,156,144", cursor: "255,94,51", glow: "255,125,87" }
      : { node: "rgba(40,34,26,0.45)", line: "40,34,26", cursor: "217,67,26", glow: "194,65,12" };

    const MAX = 132;
    const CURSOR = 184;

    function init() {
      const count = Math.max(34, Math.min(96, Math.floor((w * h) / 15000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.5 + 0.6,
      }));
      pulses = [];
    }

    // nearest-ish connected neighbour of node i (within link range), else random
    function neighbour(i: number) {
      const a = particles[i];
      let best = -1;
      let bestD = MAX * MAX;
      for (let j = 0; j < particles.length; j++) {
        if (j === i) continue;
        const dx = a.x - particles[j].x;
        const dy = a.y - particles[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD && Math.random() < 0.5) {
          bestD = d2;
          best = j;
        }
      }
      return best === -1 ? Math.floor(Math.random() * particles.length) : best;
    }

    function spawnPulse() {
      if (particles.length < 2) return;
      const a = Math.floor(Math.random() * particles.length);
      pulses.push({ a, b: neighbour(a), t: 0, speed: 0.006 + Math.random() * 0.012, hops: 0 });
    }

    function resize() {
      const rect = parent!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);

      // move
      if (!reduce) {
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = w + 20;
          else if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          else if (p.y > h + 20) p.y = -20;
        }
      }

      // node-to-node links
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < MAX * MAX) {
            const d = Math.sqrt(d2);
            const al = (1 - d / MAX) * (dark ? 0.16 : 0.13);
            ctx!.strokeStyle = `rgba(${C.line},${al})`;
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }

      // cursor links + gentle attraction
      if (mouse.active) {
        for (const p of particles) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < CURSOR * CURSOR) {
            const d = Math.sqrt(d2) || 1;
            const al = (1 - d / CURSOR) * 0.5;
            ctx!.strokeStyle = `rgba(${C.cursor},${al})`;
            ctx!.lineWidth = 1.1;
            ctx!.beginPath();
            ctx!.moveTo(p.x, p.y);
            ctx!.lineTo(mouse.x, mouse.y);
            ctx!.stroke();
            if (!reduce) {
              p.vx += (-dx / d) * 0.0016;
              p.vy += (-dy / d) * 0.0016;
            }
          }
        }
      }

      // ember data-pulses travelling along the links
      if (!reduce && pulses.length < 5 && Math.random() < 0.05) spawnPulse();
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pu = pulses[k];
        const a = particles[pu.a];
        const b = particles[pu.b];
        if (!a || !b) {
          pulses.splice(k, 1);
          continue;
        }
        if (!reduce) pu.t += pu.speed;
        const x = a.x + (b.x - a.x) * pu.t;
        const y = a.y + (b.y - a.y) * pu.t;
        const g = ctx!.createRadialGradient(x, y, 0, x, y, 7);
        g.addColorStop(0, `rgba(${C.glow},0.95)`);
        g.addColorStop(0.4, `rgba(${C.cursor},0.6)`);
        g.addColorStop(1, `rgba(${C.cursor},0)`);
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(x, y, 7, 0, Math.PI * 2);
        ctx!.fill();
        if (pu.t >= 1) {
          pu.hops += 1;
          if (pu.hops > 4) {
            pulses.splice(k, 1);
          } else {
            pu.a = pu.b;
            pu.b = neighbour(pu.b);
            pu.t = 0;
          }
        }
      }

      // nodes (+ glow near cursor)
      for (const p of particles) {
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          if (dx * dx + dy * dy < CURSOR * CURSOR) {
            const g = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9);
            g.addColorStop(0, `rgba(${C.glow},0.85)`);
            g.addColorStop(1, `rgba(${C.glow},0)`);
            ctx!.fillStyle = g;
            ctx!.beginPath();
            ctx!.arc(p.x, p.y, 9, 0, Math.PI * 2);
            ctx!.fill();
          }
        }
        ctx!.fillStyle = C.node;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      // clamp velocity so attraction can't run away
      if (!reduce) {
        for (const p of particles) {
          p.vx = Math.max(-0.45, Math.min(0.45, p.vx));
          p.vy = Math.max(-0.45, Math.min(0.45, p.vy));
        }
        raf = requestAnimationFrame(draw);
      }
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = mouse.x >= 0 && mouse.x <= w && mouse.y >= 0 && mouse.y <= h;
    }
    function onLeave() {
      mouse.active = false;
    }
    function onVisibility() {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(draw);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) draw();
    else raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [dark, reduce]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}
