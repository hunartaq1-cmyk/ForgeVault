import type { Metadata } from "next";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Process } from "@/components/sections/process";
import { Faq } from "@/components/sections/faq";
import { Cta } from "@/components/sections/cta";

export const metadata: Metadata = {
  title: "Process",
  description:
    "How a Sentforge engagement runs: discovery, design, build and harden, with fixed scope, weekly previews and no surprises.",
  alternates: { canonical: "/process" },
};

export default function ProcessPage() {
  return (
    <>
      <Section className="relative overflow-hidden pt-32 sm:pt-40">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-50" />
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Our process"
              title={
                <>
                  Calm, predictable,{" "}
                  <span className="font-serif-italic text-accent">no black boxes</span>
                </>
              }
              description="You should never have to wonder what's happening with your project. Here's exactly how we work, from first call to long after launch."
            />
          </Reveal>
        </Container>
      </Section>
      <Process />
      <Faq />
      <Cta />
    </>
  );
}
