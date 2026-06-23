"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&/<>*+=$".split("");

/**
 * "Decrypt" text effect — letters resolve out of random glyphs. Thematic for a
 * security/pentest brand (it reads like cracking a cipher) and far more
 * distinctive than the usual fade-in. Respects reduced motion.
 */
export function ScrambleText({
  text,
  className,
  start = true,
  speed = 28,
  revealStep = 1.6,
}: {
  text: string;
  className?: string;
  start?: boolean;
  /** ms per scramble frame */
  speed?: number;
  /** how many frames each character scrambles before locking */
  revealStep?: number;
}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = React.useState(reduce ? text : "");
  const frame = React.useRef(0);
  const raf = React.useRef<number | null>(null);
  const last = React.useRef(0);

  React.useEffect(() => {
    if (reduce || !start) {
      setDisplay(text);
      return;
    }
    frame.current = 0;
    function tick(now: number) {
      if (now - last.current >= speed) {
        last.current = now;
        const revealed = frame.current / revealStep;
        let out = "";
        let done = true;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === " ") {
            out += " ";
            continue;
          }
          if (i < revealed) {
            out += ch;
          } else {
            done = false;
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(out);
        frame.current += 1;
        if (done) {
          setDisplay(text);
          return;
        }
      }
      raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [text, start, reduce, speed, revealStep]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{display || " "}</span>
    </span>
  );
}
