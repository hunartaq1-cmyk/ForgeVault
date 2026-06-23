import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/forms/auth-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Sentforge account to request web development, automation or penetration testing.",
  robots: { index: false, follow: false },
};

export default function SignupPage() {
  return (
    <div className="rounded-2xl border border-border bg-background-elevated/80 p-7 backdrop-blur">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="mt-1.5 text-sm text-foreground-muted">
          It takes a minute, then you can request a service.
        </p>
      </div>
      <Suspense fallback={<div className="h-72" />}>
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
