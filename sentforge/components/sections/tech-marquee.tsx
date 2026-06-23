import { Container } from "@/components/ui/section";

const tech = [
  "Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Supabase",
  "Tailwind", "Python", "Docker", "AWS", "Burp Suite", "OWASP ZAP",
  "n8n", "Stripe", "Cloudflare",
];

export function TechMarquee() {
  return (
    <Container>
      <div className="flex flex-col gap-6">
        <span className="label">The tools we build, automate & secure with</span>
        <div className="relative w-full overflow-hidden mask-fade-x">
          <div className="flex w-max animate-marquee items-center gap-8">
            {[...tech, ...tech].map((name, i) => (
              <span
                key={`${name}-${i}`}
                aria-hidden={i >= tech.length}
                className="whitespace-nowrap font-mono text-sm text-foreground-subtle"
              >
                {name}
                <span className="ml-8 text-accent">/</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}
