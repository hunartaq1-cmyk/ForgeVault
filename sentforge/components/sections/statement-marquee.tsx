import { Asterisk } from "lucide-react";

const words = ["BUILD", "AUTOMATE", "SECURE"];

/** Oversized scrolling statement band — the brand's three verbs at display
 *  scale. Pure-CSS marquee, GPU transform only. */
export function StatementMarquee() {
  return (
    <section
      aria-hidden
      className="relative overflow-hidden border-y border-border bg-background-elevated py-8 sm:py-12"
    >
      <div className="flex w-max animate-marquee-fast items-center gap-10 sm:gap-16">
        {Array.from({ length: 4 }).map((_, rep) => (
          <div key={rep} className="flex items-center gap-10 sm:gap-16">
            {words.map((w) => (
              <span key={w} className="flex items-center gap-10 sm:gap-16">
                <span className="display text-[clamp(2.5rem,7vw,6rem)] text-foreground">
                  {w}
                </span>
                <Asterisk className="h-7 w-7 shrink-0 text-accent sm:h-10 sm:w-10" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
