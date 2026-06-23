"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, PartyPopper } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Label, Input, Textarea, Select, FieldError, Honeypot } from "./field";
import { ServiceIcon, accentClasses } from "@/components/ui/service-icon";
import { services } from "@/content/site";
import {
  serviceRequestSchema,
  type ServiceRequestInput,
  BUDGET_RANGES,
  BUDGET_LABELS,
  TIMELINES,
  TIMELINE_LABELS,
} from "@/lib/validations/service-request";
import { cn } from "@/lib/utils";

const steps = ["Service", "Budget & timing", "Project details"] as const;

export function ServiceRequestForm({
  initialService,
}: {
  initialService?: ServiceRequestInput["service"];
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ServiceRequestInput>({
    resolver: zodResolver(serviceRequestSchema),
    mode: "onTouched",
    defaultValues: {
      service: initialService,
      budget: undefined,
      timeline: undefined,
      company: "",
      projectName: "",
      details: "",
      website: "",
    },
  });

  const selectedService = watch("service");

  async function next() {
    const fields: (keyof ServiceRequestInput)[][] = [
      ["service"],
      ["budget", "timeline"],
    ];
    const valid = await trigger(fields[step], { shouldFocus: true });
    if (!valid) return;
    setDirection(1);
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 0));
  }

  async function onSubmit(values: ServiceRequestInput) {
    try {
      const res = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        toast.error("Your session expired. Please sign in again.");
        router.push("/login?next=/request");
        return;
      }
      if (!res.ok) {
        toast.error(data?.message ?? "Something went wrong. Please try again.");
        return;
      }
      setSubmitted(true);
      toast.success("Request submitted!");
    } catch {
      toast.error("Network error. Please check your connection and retry.");
    }
  }

  if (submitted) {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-background-elevated p-10 text-center"
      >
        <div className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/20">
          <PartyPopper className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-semibold">Request received</h2>
        <p className="max-w-md text-foreground-muted">
          Thanks. We've got your request and a real engineer will review it,
          usually within one business day. You can track its status any time from
          your dashboard.
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/dashboard">
            Go to dashboard
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <Button variant="outline" onClick={() => { setSubmitted(false); setStep(0); }}>
            Submit another
          </Button>
        </div>
      </motion.div>
    );
  }

  const variants = {
    enter: (dir: number) =>
      reduce ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? 32 : -32 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      reduce ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? -32 : 32 },
  };

  return (
    <div className="rounded-2xl border border-border bg-background-elevated p-6 sm:p-8">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  i < step && "bg-primary text-primary-foreground",
                  i === step && "bg-primary/15 text-primary ring-1 ring-primary/40",
                  i > step && "bg-surface text-foreground-subtle",
                )}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-sm font-medium sm:inline",
                  i === step ? "text-foreground" : "text-foreground-subtle",
                )}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-surface">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            transition={{ duration: reduce ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Step 1 — service */}
            {step === 0 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-base font-semibold">
                  Which service do you need?
                </legend>
                <Controller
                  control={control}
                  name="service"
                  render={({ field }) => (
                    <div className="grid gap-3 sm:grid-cols-3">
                      {services.map((s) => {
                        const accent = accentClasses[s.accent];
                        const active = field.value === s.slug;
                        return (
                          <button
                            type="button"
                            key={s.slug}
                            onClick={() => field.onChange(s.slug)}
                            aria-pressed={active}
                            className={cn(
                              "flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-all",
                              active
                                ? "border-primary/60 bg-primary/5 ring-1 ring-primary/30"
                                : "border-border bg-surface/40 hover:border-border-strong",
                            )}
                          >
                            <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-lg ring-1", accent.bg, accent.ring)}>
                              <ServiceIcon name={s.icon} className={cn("h-5 w-5", accent.text)} />
                            </span>
                            <span className="font-medium">{s.name}</span>
                            <span className="text-xs text-foreground-muted">{s.short}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
                <FieldError message={errors.service?.message} />
              </fieldset>
            )}

            {/* Step 2 — budget & timeline */}
            {step === 1 && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="budget" required>
                    Budget range
                  </Label>
                  <Select id="budget" aria-invalid={!!errors.budget} defaultValue="" {...register("budget")}>
                    <option value="" disabled>
                      Select a budget…
                    </option>
                    {BUDGET_RANGES.map((b) => (
                      <option key={b} value={b}>
                        {BUDGET_LABELS[b]}
                      </option>
                    ))}
                  </Select>
                  <FieldError message={errors.budget?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="timeline" required>
                    Ideal timeline
                  </Label>
                  <Select id="timeline" aria-invalid={!!errors.timeline} defaultValue="" {...register("timeline")}>
                    <option value="" disabled>
                      Select a timeline…
                    </option>
                    {TIMELINES.map((t) => (
                      <option key={t} value={t}>
                        {TIMELINE_LABELS[t]}
                      </option>
                    ))}
                  </Select>
                  <FieldError message={errors.timeline?.message} />
                </div>
              </div>
            )}

            {/* Step 3 — details */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="projectName" required>
                    Project name
                  </Label>
                  <Input
                    id="projectName"
                    aria-invalid={!!errors.projectName}
                    placeholder="e.g. Marketing site redesign"
                    {...register("projectName")}
                  />
                  <FieldError message={errors.projectName?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="company">Company (optional)</Label>
                  <Input
                    id="company"
                    aria-invalid={!!errors.company}
                    placeholder="Your company"
                    {...register("company")}
                  />
                  <FieldError message={errors.company?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="details" required>
                    Tell us about the project
                  </Label>
                  <Textarea
                    id="details"
                    aria-invalid={!!errors.details}
                    placeholder="What are you trying to achieve? What does success look like? Any links, deadlines or constraints help."
                    {...register("details")}
                  />
                  <FieldError message={errors.details?.message} />
                </div>
                <Honeypot>
                  <label htmlFor="website">Leave this empty</label>
                  <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
                </Honeypot>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={back}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          ) : (
            <span />
          )}

          {step < steps.length - 1 ? (
            <Button type="button" onClick={next} disabled={step === 0 && !selectedService}>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Submitting…
                </>
              ) : (
                <>
                  Submit request
                  <CheckCircle2 className="h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
