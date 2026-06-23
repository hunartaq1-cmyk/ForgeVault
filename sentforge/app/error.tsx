"use client";

import * as React from "react";
import { RotateCw, Home } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // In production, send this to your error tracker (Sentry, etc.).
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center px-5 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-50" />

      <div className="mb-10">
        <Logo />
      </div>

      <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        Something went wrong
      </h1>
      <p className="mt-4 max-w-md text-foreground-muted">
        An unexpected error occurred. Our team has been notified. You can try
        again, or head back home.
      </p>
      {error.digest && (
        <p className="mt-3 font-mono text-xs text-foreground-subtle">
          Reference: {error.digest}
        </p>
      )}

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset}>
          <RotateCw className="h-4 w-4" />
          Try again
        </Button>
        <ButtonLink href="/" variant="outline">
          <Home className="h-4 w-4" />
          Back to home
        </ButtonLink>
      </div>
    </div>
  );
}
