/**
 * Single source of truth for site-wide content & metadata.
 * Swap the contact details / social links for the real ones when ready.
 */

export const site = {
  name: "Sentforge",
  legalName: "Sentforge Labs",
  domain: "sentforge.com",
  url: "https://sentforge.com",
  // Sentinel (we guard & break it) + Forge (we build & automate it)
  tagline: "We build it. We automate it. We break it before they do.",
  description:
    "Sentforge designs high-performance websites, automates the busywork out of your business, and stress-tests it all with offensive-security pentesting, under one roof.",
  // Placeholder contact details — replace with the real ones.
  email: "hello@sentforge.com",
  phone: "+1 (000) 000-0000",
  location: "Remote-first · Worldwide",
  social: {
    github: "https://github.com/sentforge",
    linkedin: "https://www.linkedin.com/company/sentforge",
    x: "https://x.com/sentforge",
  },
} as const;

export const nav = [
  { label: "Services", href: "/services" },
  { label: "Process", href: "/process" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export type ServiceSlug =
  | "web-development"
  | "business-automation"
  | "penetration-testing";

export interface Service {
  slug: ServiceSlug;
  icon: "code" | "workflow" | "shield";
  name: string;
  short: string;
  tagline: string;
  description: string;
  outcomes: string[];
  deliverables: string[];
  stack: string[];
  accent: "primary" | "secondary" | "ember";
}

export const services: Service[] = [
  {
    slug: "web-development",
    icon: "code",
    name: "Web Development",
    short: "Sites & apps that load fast and convert.",
    tagline: "Engineered front to back.",
    description:
      "We build marketing sites, web apps and internal tools with a server-rendered, performance-first foundation. No page-builder bloat, no template you've seen a hundred times. Just clean, accessible, fast software your users actually enjoy.",
    outcomes: [
      "Sub-second loads and 90+ Lighthouse scores as a baseline",
      "Designs that look bespoke, not assembled from a kit",
      "Accessible to WCAG AA, and search-engine ready on day one",
    ],
    deliverables: [
      "Custom UI/UX design system",
      "Server-rendered Next.js / React build",
      "CMS or headless content wiring",
      "Analytics, SEO & Core Web Vitals tuning",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Postgres"],
    accent: "primary",
  },
  {
    slug: "business-automation",
    icon: "workflow",
    name: "Business Automation",
    short: "Kill the copy-paste. Reclaim the hours.",
    tagline: "Your back office, on autopilot.",
    description:
      "If a person is moving data between two tabs, that's a workflow we can automate. We map your repetitive processes, wire your tools together, and add a layer of automation (and AI where it earns its place) so your team spends time on work that matters.",
    outcomes: [
      "Manual, error-prone tasks eliminated end to end",
      "Tools that finally talk to each other",
      "Dashboards that show what's actually happening",
    ],
    deliverables: [
      "Process audit & automation roadmap",
      "Integrations across your existing tools",
      "Custom workflow & job pipelines",
      "AI-assisted document & data handling",
    ],
    stack: ["APIs", "Webhooks", "Queues", "n8n / custom", "LLMs"],
    accent: "secondary",
  },
  {
    slug: "penetration-testing",
    icon: "shield",
    name: "Penetration Testing",
    short: "We attack it so attackers can't.",
    tagline: "Offensive security, on your side.",
    description:
      "Authorized, scoped, methodical security testing of your web apps, APIs and cloud setup. We think like an attacker, map the OWASP Top 10 against your real surface, and hand you a prioritized report your engineers can act on, not a 200-page PDF that gathers dust.",
    outcomes: [
      "Real vulnerabilities found before criminals do",
      "A clear, prioritized remediation plan",
      "Evidence for clients, auditors and compliance",
    ],
    deliverables: [
      "Scoped engagement & rules of engagement",
      "Manual + automated testing (OWASP Top 10)",
      "Prioritized findings with proof-of-concept",
      "Retest after fixes to confirm closure",
    ],
    stack: ["Burp Suite", "OWASP ZAP", "Nmap", "Custom tooling"],
    accent: "ember",
  },
];

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Discover",
    description:
      "We start with a working session to understand your goals, users and constraints. You leave with a clear scope, timeline and fixed quote. No surprises later.",
  },
  {
    number: "02",
    title: "Design & Architect",
    description:
      "We design the experience and the system behind it together: interface, data model, integrations and security boundaries, all reviewed with you before a line of production code is written.",
  },
  {
    number: "03",
    title: "Build",
    description:
      "Short iterations with something to look at every week. You get a live preview link from day one and a direct line to the people actually building it.",
  },
  {
    number: "04",
    title: "Harden & Ship",
    description:
      "Before launch we pentest our own work, tune performance and accessibility, and ship behind monitoring. Then we stay on to make sure it keeps running.",
  },
];

export interface Stat {
  value: string;
  label: string;
}

export const stats: Stat[] = [
  { value: "3-in-1", label: "Build, automate & secure under one roof" },
  { value: "<1s", label: "Target page load on every build" },
  { value: "OWASP", label: "Top 10 covered in every engagement" },
  { value: "100%", label: "Code you own, no lock-in" },
];

export interface Faq {
  question: string;
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: "Do I have to log in just to browse the site?",
    answer:
      "No. Everything you're reading is open. You only create an account when you want to request a service, so we can track your request, talk to you about it, and keep your project details private to you.",
  },
  {
    question: "Can you do just one of the three services?",
    answer:
      "Absolutely. Plenty of clients come to us for only a website, only automation, or only a pentest. The advantage of having all three in one team is that they reinforce each other, but you're never obligated to buy the bundle.",
  },
  {
    question: "Is your penetration testing legal and safe?",
    answer:
      "Yes. We only test systems you own or are authorized to test, under a signed scope and rules of engagement. Everything is documented, time-boxed and non-destructive by default.",
  },
  {
    question: "How do you price projects?",
    answer:
      "Most work is fixed-scope, fixed-price after the discovery session, so you know the number before we start. Ongoing automation and retainers are billed monthly. Pentests are scoped per engagement.",
  },
  {
    question: "Who actually owns the code and accounts?",
    answer:
      "You do, completely. We build in your repositories and your cloud accounts wherever possible. No proprietary platform you can't leave, no hostage situations.",
  },
];

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
}

export const testimonials: Testimonial[] = [
  {
    quote:
      "They rebuilt our site and it went from embarrassing to the best-looking thing in our industry. Then they found two security holes our last agency left wide open.",
    author: "Operations Lead",
    role: "B2B SaaS · placeholder testimonial",
  },
  {
    quote:
      "The automation work paid for itself in the first month. A task that took two people a full day now runs by itself overnight.",
    author: "Founder",
    role: "E-commerce · placeholder testimonial",
  },
  {
    quote:
      "Finally a security report written for humans. Clear, prioritized, and they retested for free once we fixed things.",
    author: "CTO",
    role: "Fintech · placeholder testimonial",
  },
];
