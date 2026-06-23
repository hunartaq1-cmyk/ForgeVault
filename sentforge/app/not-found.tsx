import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-50" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-[110px]" />

      <Link href="/" aria-label="Sentforge home" className="mb-10">
        <Logo />
      </Link>

      <p className="font-mono text-sm font-semibold text-primary">404</p>
      <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
        This page got forged out of existence
      </h1>
      <p className="mt-4 max-w-md text-foreground-muted">
        The page you're looking for doesn't exist or may have moved. Let's get
        you back on track.
      </p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">
          <Home className="h-4 w-4" />
          Back to home
        </ButtonLink>
        <ButtonLink href="/services" variant="outline">
          <ArrowLeft className="h-4 w-4" />
          Browse services
        </ButtonLink>
      </div>
    </div>
  );
}
