import { Container, Section, Eyebrow } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { processSteps } from "@/content/site";

export function Process() {
  return (
    <Section id="process" className="py-24 sm:py-32">
      <Container>
        <div className="grid gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-5">
            <Eyebrow>How we work</Eyebrow>
            <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-4xl md:text-[3.25rem]">
              A process built on
              <br />
              <span className="font-serif-italic text-accent">no surprises.</span>
            </h2>
          </Reveal>
          <Reveal className="md:col-span-6 md:col-start-7 md:self-end">
            <p className="max-w-md text-pretty text-foreground-muted">
              Fixed scope, fixed price, weekly previews and a direct line to the
              people building your project. Four steps, from first call to long
              after launch.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step) => (
            <Reveal key={step.number} as="div">
              <div className="group flex h-full flex-col bg-background-elevated p-7 transition-colors hover:bg-surface">
                <span className="label text-accent">{step.number}</span>
                <h3 className="mt-6 font-display text-xl font-medium">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
