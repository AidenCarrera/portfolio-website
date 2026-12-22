"use client";

import {
  startTransition,
  useActionState,
  useEffectEvent,
  useLayoutEffect,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { CONTACT_LIMITS } from "@/lib/contact";
import { BUTTON_PRIMARY } from "@/lib/styles";

type Fields = Record<"name" | "email" | "message", string>;

interface FormState {
  status: "idle" | "sent" | "failed";
  /** A message that failed to send. React empties the form after every send,
   *  failed ones included, so the fields are refilled from here. */
  unsent?: Fields;
}

/** Sends the form, or with null, clears the status of the last send. */
async function sendMessage(
  previous: FormState,
  formData: FormData | null,
): Promise<FormState> {
  if (!formData) {
    return { ...previous, status: "idle" };
  }

  const fields = Object.fromEntries(formData) as Fields;
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    if (response.ok) {
      return { status: "sent" };
    }
  } catch (error) {
    console.error("Unable to reach the contact API:", error);
  }
  return { status: "failed", unsent: fields };
}

const LABEL = "eyebrow block text-slate-400";
// Inputs are always :focus-visible when focused, so they get their own ring:
// a brand border plus a soft halo, in place of the site-wide outline.
const FIELD =
  "mt-2.5 w-full rounded-xl border border-line-strong bg-ink-900/70 text-white placeholder-slate-600 transition-[border-color,background-color,box-shadow] duration-200 hover:border-slate-500/40 focus:border-brand/70 focus:bg-ink-900 focus:shadow-[0_0_0_4px_rgb(0_255_204/0.12)] focus:outline-none";

export default function ContactForm() {
  const [{ status, unsent }, formAction, isPending] = useActionState(
    sendMessage,
    { status: "idle" },
  );
  const [messageLength, setMessageLength] = useState(0);
  const nearLimit = messageLength > CONTACT_LIMITS.message * 0.9;

  // Navigating away hides this page rather than unmounting it, so a finished
  // send is cleared on the way out. An unsent draft is kept.
  const clearStatus = useEffectEvent(() => {
    if (status !== "idle") {
      startTransition(() => formAction(null));
    }
  });
  useLayoutEffect(() => () => clearStatus(), []);

  return (
    <div className="panel rounded-3xl p-6 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-white">
        Contact Form
      </h2>
      <p className="mt-2 text-slate-400">Messages land straight in my inbox.</p>

      <form
        action={formAction}
        // React's reset fires no input event, so the counter follows it here.
        onReset={() => setMessageLength(unsent?.message.length ?? 0)}
        className="mt-8 space-y-5"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={LABEL}>
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              autoComplete="name"
              maxLength={CONTACT_LIMITS.name}
              defaultValue={unsent?.name}
              className={`${FIELD} h-12 px-4`}
              placeholder="Your name"
            />
          </div>

          <div>
            <label htmlFor="email" className={LABEL}>
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              autoComplete="email"
              maxLength={CONTACT_LIMITS.email}
              defaultValue={unsent?.email}
              className={`${FIELD} h-12 px-4`}
              placeholder="your.email@example.com"
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="message" className={LABEL}>
              Message
            </label>
            <span
              id="message-count"
              className={`font-mono text-[0.6875rem] tabular-nums transition-colors ${
                nearLimit ? "text-amber-300" : "text-muted"
              }`}
            >
              {messageLength} / {CONTACT_LIMITS.message}
            </span>
          </div>
          <textarea
            id="message"
            name="message"
            required
            maxLength={CONTACT_LIMITS.message}
            rows={6}
            aria-describedby="message-count"
            defaultValue={unsent?.message}
            onChange={(event) => setMessageLength(event.target.value.length)}
            className={`${FIELD} resize-none px-4 py-3`}
            placeholder="Tell me about your project or idea..."
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className={`${BUTTON_PRIMARY} w-full`}
        >
          {isPending ? (
            <>
              <Loader2 size={18} aria-hidden="true" className="animate-spin" />
              Sending...
            </>
          ) : (
            <>
              Send Message
              <Send
                size={17}
                aria-hidden="true"
                className="transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </>
          )}
        </button>

        {/* One live region for both outcomes, so either is announced. */}
        <div role="status">
          {status === "sent" && (
            <p className="flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/8 p-4 text-sm text-emerald-300">
              <CheckCircle2
                size={18}
                aria-hidden="true"
                className="mt-px shrink-0"
              />
              Thanks for reaching out! I&apos;ll get back to you soon.
            </p>
          )}
          {status === "failed" && (
            <p className="flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-400/8 p-4 text-sm text-rose-300">
              <AlertCircle
                size={18}
                aria-hidden="true"
                className="mt-px shrink-0"
              />
              Oops! Something went wrong. Please try again or email me directly.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
