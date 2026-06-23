import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Section, Eyebrow } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { services } from "@/content/site";

export function ServicesOverview() {
  return (
    <Section id="services" className="py-24 sm:py-32">
      <Container>
        {/* Asymmetric header: label left, statement right */}
        <div className="grid gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <Eyebrow>What we do</Eyebrow>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-foreground-muted">
              Most companies juggle three vendors who never talk. We put the
              people who <span className="font-serif-italic text-foreground">build</span> your
              system, the ones who{" "}
              <span className="font-serif-italic text-foreground">automate</span> it, and the
              ones who <span className="font-serif-italic text-foreground">attack</span> it on
              the same team.
            </p>
          </Reveal>

          <div className="md:col-span-8">
            <Reveal>
              <h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-4xl md:text-[3.25rem]">
                Three disciplines.
                <br />
                One accountable team.
              </h2>
            </Reveal>
          </div>
        </div>

        {/* Editorial service rows */}
        <div className="mt-16 border-t border-border">
          {services.map((service, i) => (
            <Reveal key={service.slug} as="div">
              <Link
                href={`/services/${service.slug}`}
                className="group relative grid grid-cols-12 items-center gap-4 border-b border-border py-8 transition-colors sm:py-10"
              >
                {/* hover wash */}
                <span className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-surface/60 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />

                <span className="label relative col-span-2 text-accent sm:col-span-1">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <h3 className="relative col-span-10 font-display text-2xl font-medium tracking-tight transition-transform duration-500 group-hover:translate-x-2 sm:col-span-4 sm:text-4xl">
                  {service.name}
                </h3>

                <p className="relative col-span-12 col-start-3 text-sm leading-relaxed text-foreground-muted sm:col-span-5 sm:col-start-auto sm:text-[0.95rem]">
                  {service.description}
                </p>

                <span className="relative col-span-1 hidden items-center justify-end sm:flex sm:col-span-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground-subtle transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
