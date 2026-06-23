import type { Metadata } from "next";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { ServicesOverview } from "@/components/sections/services-overview";
import { Process } from "@/components/sections/process";
import { Cta } from "@/components/sections/cta";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Services · Web Development, Automation & Penetration Testing",
  description:
    "Three disciplines under one roof: custom web development, business process automation, and authorized penetration testing. Explore how Sentforge can help.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-32 sm:pt-40">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Our services"
              title={
                <>
                  Build, automate and secure,{" "}
                  <span className="font-serif-italic text-accent">without the handoffs</span>
                </>
              }
              description="Pick one or combine all three. Because the same team builds and secures your systems, nothing falls through the cracks between vendors."
            />
          </Reveal>
        </Container>
      </Section>
      <ServicesOverview />
      <Process />
      <Cta />
    </>
  );
}
