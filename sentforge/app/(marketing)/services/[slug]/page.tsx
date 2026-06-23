import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ArrowLeft } from "lucide-react";
import { Container, Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { ServiceIcon, accentClasses } from "@/components/ui/service-icon";
import { Cta } from "@/components/sections/cta";
import { services } from "@/content/site";
import { absoluteUrl, cn } from "@/lib/utils";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return {
    title: `${service.name}: ${service.tagline}`,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${service.name} · Sentforge`,
      description: service.description,
      url: absoluteUrl(`/services/${service.slug}`),
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const accent = accentClasses[service.accent];

  return (
    <>
      <Section className="relative overflow-hidden pt-32 sm:pt-40">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-50" />
        <Container>
          <Reveal>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm text-foreground-muted transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              All services
            </Link>
          </Reveal>

          <div className="mt-8 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
            <Reveal>
              <div
                className={cn(
                  "inline-flex h-14 w-14 items-center justify-center rounded-2xl ring-1",
                  accent.bg,
                  accent.ring,
                )}
              >
                <ServiceIcon
                  name={service.icon}
                  className={cn("h-7 w-7", accent.text)}
                />
              </div>
              <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.05] sm:text-5xl">
                {service.name}
              </h1>
              <p className={cn("mt-3 text-lg font-medium", accent.text)}>
                {service.tagline}
              </p>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-foreground-muted sm:text-lg">
                {service.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/request">
                  Request this service
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline">
                  Ask a question
                </ButtonLink>
              </div>
            </Reveal>

            <Reveal direction="left">
              <div className="rounded-2xl border border-border bg-background-elevated p-7">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground-subtle">
                  What you get
                </h2>
                <ul className="mt-5 flex flex-col gap-3">
                  {service.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-3 text-sm">
                      <Check className={cn("mt-0.5 h-4 w-4 shrink-0", accent.text)} />
                      <span className="text-foreground">{d}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 border-t border-border pt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-subtle">
                    Typical stack
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {service.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-border bg-surface/50 px-3 py-1 font-mono text-xs text-foreground-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <Reveal>
            <h2 className="text-2xl font-semibold">Outcomes you can expect</h2>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {service.outcomes.map((o, i) => (
              <Reveal key={o} as="div" delay={i * 0.05}>
                <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-background-elevated p-7">
                  <span className={cn("font-mono text-sm font-semibold", accent.text)}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-pretty text-foreground">{o}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Cta />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            serviceType: service.name,
            description: service.description,
            provider: { "@type": "Organization", name: "Sentforge" },
            areaServed: "Worldwide",
          }),
        }}
      />
    </>
  );
}
