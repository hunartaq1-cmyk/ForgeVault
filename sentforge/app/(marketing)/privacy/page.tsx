import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/section";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Sentforge collects, uses and protects your personal data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <Section className="pt-32 sm:pt-40">
      <Container className="max-w-3xl">
        <article className="prose-custom">
          <h1 className="text-4xl font-semibold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-sm text-foreground-subtle">
            Last updated: {new Date().getFullYear()}
          </p>

          <Note />

          <Block title="Who we are">
            {site.legalName} (“{site.name}”, “we”, “us”) operates {site.domain}.
            We can be reached at {site.email}.
          </Block>

          <Block title="What we collect">
            <ul>
              <li>
                <strong>Account data</strong>: your email address (and name, if
                provided) when you create an account.
              </li>
              <li>
                <strong>Request data</strong>: the project details you submit
                when requesting a service.
              </li>
              <li>
                <strong>Contact data</strong>: anything you send us through our
                contact form.
              </li>
              <li>
                <strong>Technical data</strong>: basic, privacy-respecting
                information needed to operate and secure the site (e.g. IP
                address for rate-limiting and abuse prevention).
              </li>
            </ul>
          </Block>

          <Block title="How we use it">
            We use your data only to provide and improve our services: to respond
            to enquiries, deliver work you've requested, secure our systems, and
            meet legal obligations. We do not sell your personal data.
          </Block>

          <Block title="Where it's stored">
            Account and request data is stored with our infrastructure provider
            (Supabase) and protected by row-level security so you can only access
            your own records.
          </Block>

          <Block title="Your rights">
            Depending on where you live, you may have the right to access,
            correct, export or delete your personal data, and to object to
            certain processing. To exercise any of these, email us at {site.email}.
          </Block>

          <Block title="Data retention">
            We keep your data only as long as needed to provide our services and
            meet legal requirements, then delete or anonymise it.
          </Block>

          <Block title="Changes">
            We may update this policy from time to time. Material changes will be
            reflected here with a new “last updated” date.
          </Block>
        </article>
      </Container>
    </Section>
  );
}

function Note() {
  return (
    <p className="my-6 rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-sm text-foreground-muted">
      This is a starter privacy policy template. Before going live, have it
      reviewed against your actual data practices and the laws that apply to you
      (e.g. GDPR, CCPA).
    </p>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-foreground-muted [&_a]:text-primary [&_li]:ml-1 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
