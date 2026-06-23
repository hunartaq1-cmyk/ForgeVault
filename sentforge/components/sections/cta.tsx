import { ArrowUpRight } from "lucide-react";
import { Container, Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";
import { site } from "@/content/site";

export function Cta() {
  return (
    <Section className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-md border border-border bg-background-elevated">
            {/* ember floor glow (directional, not a centred blob) */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(70%_100%_at_50%_140%,color-mix(in_oklab,var(--accent)_18%,transparent),transparent)]" />
            <div className="bg-columns absolute inset-0 opacity-30" />

            <div className="relative grid gap-10 p-8 sm:p-14 md:grid-cols-12 md:items-end">
              <div className="md:col-span-8">
                <span className="label text-accent">Let&apos;s build</span>
                <h2 className="mt-5 text-balance text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl md:text-6xl">
                  Got something to build,
                  <br />
                  automate, or{" "}
                  <span className="font-serif-italic text-accent">break?</span>
                </h2>
                <p className="mt-6 max-w-md text-pretty text-foreground-muted">
                  Tell us what you&apos;re working on. You&apos;ll hear back from a
                  real engineer, usually within one business day, with a clear
                  next step. No spam, no pressure.
                </p>
              </div>

              <div className="flex flex-col gap-4 md:col-span-4 md:items-end">
                <Magnetic>
                  <ButtonLink href="/request" size="lg">
                    Start a project
                    <ArrowUpRight className="h-4 w-4" />
                  </ButtonLink>
                </Magnetic>
                <ButtonLink href="/contact" size="lg" variant="outline">
                  Just ask a question
                </ButtonLink>
                <a
                  href={`mailto:${site.email}`}
                  className="link-underline mt-1 text-xs text-foreground-subtle"
                >
                  {site.email}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
