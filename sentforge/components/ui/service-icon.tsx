import { Code2, Workflow, ShieldCheck, type LucideProps } from "lucide-react";
import type { Service } from "@/content/site";

const map = {
  code: Code2,
  workflow: Workflow,
  shield: ShieldCheck,
} as const;

export function ServiceIcon({
  name,
  ...props
}: { name: Service["icon"] } & LucideProps) {
  const Icon = map[name];
  return <Icon {...props} />;
}

export const accentClasses: Record<
  Service["accent"],
  { text: string; bg: string; ring: string; glow: string }
> = {
  primary: {
    text: "text-primary",
    bg: "bg-primary/10",
    ring: "ring-primary/20",
    glow: "group-hover:shadow-[0_0_40px_-12px_var(--glow)]",
  },
  secondary: {
    text: "text-secondary",
    bg: "bg-secondary/10",
    ring: "ring-secondary/20",
    glow: "group-hover:shadow-[0_0_40px_-12px_rgba(145,131,255,0.45)]",
  },
  ember: {
    text: "text-ember",
    bg: "bg-ember/10",
    ring: "ring-ember/20",
    glow: "group-hover:shadow-[0_0_40px_-12px_rgba(255,122,69,0.45)]",
  },
};
