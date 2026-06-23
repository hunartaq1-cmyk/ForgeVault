import type { Metadata } from "next";
import { Target, Eye, Handshake, Zap } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal, RevealGroup } from "@/components/ui/reveal";
import { Stats } from "@/components/sections/stats";
import { Cta } from "@/components/sections/cta";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sentforge is a remote-first studio that builds, automates and secures digital products, with the same team accountable end to end.",
  alternates: { canonical: "/about" },
};

const values = [
  {
    icon: Target,
    title: "Outcomes over output",
    body: "We don't bill for activity. We're here to move a number that matters to your business: revenue, hours saved, risk reduced.",
  },
  {
    icon: Eye,
    title: "Radical transparency",
    body: "Live preview links from day one, fixed quotes, and plain-language reporting. You always know exactly where things stand.",
  },
  {
    icon: Handshake,
    title: "You own everything",
    body: "Your code, your accounts, your data. We build in your infrastructure wherever possible. No lock-in, ever.",
  },
  {
    icon: Zap,
    title: "Secure by default",
    body: "Security isn't a phase we tack on at the end. Every build is threat-modelled and hardened before it ships.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Section className="relative overflow-hidden pt-32 sm:pt-40">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-50" />
        <Container className="max-w-3xl">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="About us"
              title={
                <>
                  One team that{" "}
                  <span className="font-serif-italic text-accent">builds and breaks</span> on
                  purpose
                </>
              }
            />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-8 flex flex-col gap-5 text-pretty text-base leading-relaxed text-foreground-muted sm:text-lg">
              <p>
                {site.name} started from a simple frustration: companies were
                stitching together a web agency, an automation freelancer and a
                security vendor who never spoke to each other. The website was
                slow, the automations were brittle, and nobody owned the
                security.
              </p>
              <p>
                So we put all three under one roof. The engineers who build your
                product are the same ones who automate it and attack it. That
                tight loop is why our work is faster to ship, cheaper to
                maintain, and far harder to break.
              </p>
              <p>
                We're remote-first and deliberately small: senior people doing
                the actual work, not a sales team handing you off to juniors.
              </p>
            </div>
          </Reveal>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="What we believe"
              title="The principles we won't compromise on"
            />
          </Reveal>
          <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <Reveal key={v.title} as="div">
                <div className="flex h-full gap-5 rounded-2xl border border-border bg-background-elevated p-7">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                    <v.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{v.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                      {v.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </RevealGroup>
        </Container>
      </Section>

      <div className="pb-8">
        <Stats />
      </div>
      <Cta />
    </>
  );
}
