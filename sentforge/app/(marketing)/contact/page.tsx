import type { Metadata } from "next";
import { Mail, MapPin, Clock, ArrowRight } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { ContactForm } from "@/components/forms/contact-form";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Sentforge. Ask a question, or request a quote for web development, business automation or penetration testing.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Section className="relative overflow-hidden pt-32 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-50" />
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="Contact"
              title={
                <>
                  Let's talk about{" "}
                  <span className="font-serif-italic text-accent">your project</span>
                </>
              }
              description="Have a question, or ready to scope something out? Drop us a line. A real engineer reads every message."
            />

            <div className="mt-10 flex flex-col gap-5">
              <ContactDetail icon={Mail} label="Email">
                <a
                  href={`mailto:${site.email}`}
                  className="text-foreground transition-colors hover:text-primary"
                >
                  {site.email}
                </a>
              </ContactDetail>
              <ContactDetail icon={MapPin} label="Where we are">
                {site.location}
              </ContactDetail>
              <ContactDetail icon={Clock} label="Response time">
                Usually within one business day
              </ContactDetail>
            </div>

            <div className="mt-10 rounded-2xl border border-border bg-surface/40 p-6">
              <p className="text-sm text-foreground-muted">
                Ready to start? Skip the back-and-forth and tell us about your
                project directly.
              </p>
              <ButtonLink href="/request" variant="secondary" size="sm" className="mt-4">
                Request a service
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal direction="left">
            <ContactForm />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

function ContactDetail({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <span className="block text-xs uppercase tracking-wider text-foreground-subtle">
          {label}
        </span>
        <span className="mt-0.5 block text-sm text-foreground-muted">
          {children}
        </span>
      </div>
    </div>
  );
}
