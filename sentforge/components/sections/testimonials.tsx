import { Container, Section, Eyebrow } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { testimonials } from "@/content/site";

export function Testimonials() {
  return (
    <Section className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <Eyebrow>In their words</Eyebrow>
        </Reveal>

        <div className="mt-12 grid gap-px border border-border bg-border md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.author} as="div">
              <figure className="flex h-full flex-col justify-between gap-8 bg-background-elevated p-8">
                <blockquote className="text-pretty text-lg leading-snug tracking-tight text-foreground">
                  <span className="font-serif-italic text-accent">“</span>
                  {t.quote}
                  <span className="font-serif-italic text-accent">”</span>
                </blockquote>
                <figcaption>
                  <span className="label text-foreground-subtle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-3 block text-sm font-medium text-foreground">
                    {t.author}
                  </span>
                  <span className="block text-xs text-foreground-subtle">
                    {t.role}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
