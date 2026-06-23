import { Container } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { stats } from "@/content/site";

export function Stats() {
  return (
    <Container>
      <Reveal>
        <div className="grid grid-cols-2 border-t border-border lg:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="flex flex-col gap-3 border-b border-border px-2 py-8 sm:border-l [&:nth-child(odd)]:sm:border-l-0 lg:[&:nth-child(odd)]:sm:border-l lg:[&:first-child]:border-l-0 sm:px-6"
            >
              <span className="label text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {stat.value}
              </span>
              <span className="text-sm leading-snug text-foreground-muted">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </Reveal>
    </Container>
  );
}
