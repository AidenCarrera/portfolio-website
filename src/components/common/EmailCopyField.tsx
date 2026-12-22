"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

const COPIED_MESSAGE = "Email address copied to clipboard";
const COPIED_MESSAGE_MS = 2000;

export default function EmailCopyField({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  // The cleanup also runs when navigation hides the page, which keeps its
  // state and would otherwise come back still saying "copied".
  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
    return () => {
      clearTimeout(timer);
      setCopied(false);
    };
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // No clipboard (insecure origin, denied permission): the address is
      // still a mailto link and selectable, so there is nothing to confirm.
    }
  };

  return (
    <div className="flex h-14 w-full items-center gap-3 rounded-full border border-line-strong bg-ink-900/70 pr-1.5 pl-5 text-[0.9375rem] backdrop-blur-sm transition-colors focus-within:border-brand/50 hover:border-brand/40 sm:text-lg">
      <Mail className="shrink-0 text-brand" size={18} aria-hidden="true" />
      <a
        href={`mailto:${email}`}
        className="min-w-0 truncate rounded-sm text-slate-200 transition-colors hover:text-white"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copyEmail}
        aria-label={copied ? COPIED_MESSAGE : "Copy email address to clipboard"}
        className={`ml-auto flex size-10 shrink-0 items-center justify-center rounded-full transition-colors ${
          copied
            ? "bg-brand/15 text-brand"
            : "text-slate-400 hover:bg-white/6 hover:text-white"
        }`}
      >
        {copied ? (
          <Check size={17} aria-hidden="true" />
        ) : (
          <Copy size={17} aria-hidden="true" />
        )}
      </button>
      <span role="status" className="sr-only">
        {copied && COPIED_MESSAGE}
      </span>
    </div>
  );
}
