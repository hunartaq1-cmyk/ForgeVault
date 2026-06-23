"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Input, Textarea, FieldError, Honeypot } from "./field";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";

export function ContactForm() {
  const [done, setDone] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  async function onSubmit(values: ContactInput) {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data?.message ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
      reset();
      toast.success("Message sent. We'll be in touch soon.");
    } catch {
      toast.error("Network error. Please check your connection and retry.");
    }
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-background-elevated p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-primary" />
        <h3 className="text-xl font-semibold">Message sent</h3>
        <p className="max-w-sm text-sm text-foreground-muted">
          Thanks for reaching out. A real person will get back to you, usually
          within one business day.
        </p>
        <Button variant="outline" onClick={() => setDone(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5 rounded-2xl border border-border bg-background-elevated p-7"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name" required>
          Name
        </Label>
        <Input
          id="name"
          autoComplete="name"
          aria-invalid={!!errors.name}
          placeholder="Jane Doe"
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email" required>
          Email
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          placeholder="jane@company.com"
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="message" required>
          How can we help?
        </Label>
        <Textarea
          id="message"
          aria-invalid={!!errors.message}
          placeholder="Tell us a little about what you're working on…"
          {...register("message")}
        />
        <FieldError message={errors.message?.message} />
      </div>

      <Honeypot>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </Honeypot>

      <Button type="submit" disabled={isSubmitting} className="mt-1 w-full">
        {isSubmitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Sending…
          </>
        ) : (
          <>
            Send message
            <Send className="h-4 w-4" />
          </>
        )}
      </Button>
      <p className="text-center text-xs text-foreground-subtle">
        We'll only use your details to reply. No spam, no lists.
      </p>
    </form>
  );
}
