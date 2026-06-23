"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { Magnetic } from "@/components/ui/magnetic";
import { ScrambleText } from "@/components/ui/scramble-text";
import { HeroDashboard } from "./hero-dashboard";
import { HeroNetwork } from "./hero-network";
import { services } from "@/content/site";

const rise = {
  hidden: { opacity: 0, y: 22 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const dark = resolvedTheme !== "light";

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32">
      {/* Interactive network backdrop + readability scrim */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        {mounted && <HeroNetwork dark={dark} />}
        {/* scrim: keeps the left-hand headline fully legible, lets the network
            breathe on the right behind the dashboard */}
        <div className="absolute inset-0 bg-[linear-gradient(105deg,var(--background)_0%,color-mix(in_oklab,var(--background)_55%,transparent)_42%,transparent_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,var(--background),transparent)]" />
        {/* mobile: stacked text needs a stronger top scrim */}
        <div className="absolute inset-x-0 top-0 h-2/3 bg-[linear-gradient(to_bottom,var(--background),color-mix(in_oklab,var(--background)_50%,transparent)_50%,transparent)] lg:hidden" />
        <div className="absolute right-0 top-0 h-96 w-1/2 bg-[radial-gradient(55%_55%_at_80%_5%,color-mix(in_oklab,var(--accent)_12%,transparent),transparent)]" />
      </div>

      <Container className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* Left — copy (clean background = readable) */}
          <div>
            <motion.div custom={0} variants={rise} initial="hidden" animate="show" className="flex items-center gap-3">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent animate-ping-soft" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              <span className="label">
                <ScrambleText text="BUILD · AUTOMATE · SECURE" />
              </span>
            </motion.div>

            <h1 className="display mt-6 text-[clamp(2.6rem,6.4vw,5.4rem)]">
              <motion.span custom={1} variants={rise} initial="hidden" animate="show" className="block">
                We forge software.
              </motion.span>
              <motion.span custom={2} variants={rise} initial="hidden" animate="show" className="block">
                Then we{" "}
                <span className="font-serif-italic text-accent">try to break&nbsp;it.</span>
              </motion.span>
            </h1>

            <motion.p
              custom={3}
              variants={rise}
              initial="hidden"
              animate="show"
              className="mt-7 max-w-md text-pretty text-base leading-relaxed text-foreground-muted lg:text-lg"
            >
              One team that designs fast websites, automates the busywork out of
              your operations, and pentests the whole thing, so attackers find
              nothing left to find.
            </motion.p>

            <motion.div
              custom={4}
              variants={rise}
              initial="hidden"
              animate="show"
              className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            >
              <Magnetic>
                <ButtonLink href="/request" size="lg">
                  Start a project
                  <ArrowUpRight className="h-4 w-4" />
                </ButtonLink>
              </Magnetic>
              <Link href="/services" className="link-underline pb-1 text-sm font-medium text-foreground">
                See what we do
              </Link>
            </motion.div>

            {/* Numbered services index */}
            <motion.ul
              custom={5}
              variants={rise}
              initial="hidden"
              animate="show"
              className="mt-12 grid grid-cols-1 border-t border-border sm:grid-cols-3"
            >
              {services.map((s, i) => (
                <li
                  key={s.slug}
                  className="group border-b border-border py-4 sm:border-b-0 sm:border-l sm:py-0 sm:pl-4 sm:pt-4 [&:first-child]:sm:border-l-0 [&:first-child]:sm:pl-0"
                >
                  <Link href={`/services/${s.slug}`} className="flex items-start justify-between gap-2">
                    <span>
                      <span className="label block text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="mt-1 block font-display text-sm font-medium text-foreground">
                        {s.name}
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-foreground-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Right — animated dashboard */}
          <div className="lg:pl-4">
            <HeroDashboard />
          </div>
        </div>
      </Container>
    </section>
  );
}
