import type { Metadata } from "next";
import { ServiceRequestForm } from "@/components/forms/service-request-form";
import { SERVICE_TYPES } from "@/lib/validations/service-request";
import type { ServiceType } from "@/types/db";

export const metadata: Metadata = {
  title: "Request a service",
  robots: { index: false, follow: false },
};

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const initialService = SERVICE_TYPES.includes(service as ServiceType)
    ? (service as ServiceType)
    : undefined;

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          Request a service
        </h1>
        <p className="mt-1.5 text-foreground-muted">
          A few quick questions and a real engineer will take it from here.
          Takes about two minutes.
        </p>
      </div>
      <ServiceRequestForm initialService={initialService} />
    </div>
  );
}
