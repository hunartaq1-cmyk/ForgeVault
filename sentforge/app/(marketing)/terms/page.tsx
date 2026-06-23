import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/section";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of the Sentforge website and services.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <Section className="pt-32 sm:pt-40">
      <Container className="max-w-3xl">
        <article>
          <h1 className="text-4xl font-semibold tracking-tight">Terms of Service</h1>
          <p className="mt-2 text-sm text-foreground-subtle">
            Last updated: {new Date().getFullYear()}
          </p>

          <p className="my-6 rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-foreground-muted">
            This is a starter template. Have it reviewed by a qualified
            professional before relying on it.
          </p>

          <Block title="1. Agreement">
            By accessing {site.domain} or using our services, you agree to these
            terms. If you don't agree, please don't use the site.
          </Block>
          <Block title="2. Our services">
            {site.name} provides web development, business automation and
            penetration testing services. Specific scope, deliverables, pricing
            and timelines are agreed separately in a written proposal or contract
            for each engagement.
          </Block>
          <Block title="3. Penetration testing authorisation">
            We perform security testing only on systems you own or are explicitly
            authorised to test, under a signed scope and rules of engagement.
            Requesting a pentest constitutes your representation that you have the
            authority to authorise it.
          </Block>
          <Block title="4. Accounts">
            You're responsible for keeping your account credentials secure and for
            activity under your account. Notify us promptly of any unauthorised
            use.
          </Block>
          <Block title="5. Acceptable use">
            You agree not to misuse the site, including attempting to breach its
            security, disrupt it, or access data that isn't yours.
          </Block>
          <Block title="6. Intellectual property">
            Unless agreed otherwise in an engagement contract, you own the
            deliverables we produce for you upon full payment. The site's own
            branding and content remain ours.
          </Block>
          <Block title="7. Liability">
            Our services are provided “as is.” To the maximum extent permitted by
            law, our liability is limited as set out in the applicable engagement
            contract.
          </Block>
          <Block title="8. Contact">
            Questions about these terms? Email {site.email}.
          </Block>
        </article>
      </Container>
    </Section>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-3 leading-relaxed text-foreground-muted">{children}</p>
    </section>
  );
}
