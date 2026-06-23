import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/forms/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Sentforge account to request and track services.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="rounded-2xl border border-border bg-background-elevated/80 p-7 backdrop-blur">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="mt-1.5 text-sm text-foreground-muted">
          Sign in to request and track your services.
        </p>
      </div>
      <Suspense fallback={<div className="h-72" />}>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
