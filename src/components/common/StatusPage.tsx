import type { ReactNode } from "react";
import { CONTAINER } from "@/lib/styles";

interface StatusPageProps {
  title: ReactNode;
  message: string;
  /** Ways out: links or buttons. */
  children: ReactNode;
}

/** Full-page notice shown in place of a page that is missing or broken. */
export default function StatusPage({
  title,
  message,
  children,
}: StatusPageProps) {
  return (
    <div className="flex flex-1 items-center">
      <div className={`${CONTAINER} py-24 text-center sm:py-32`}>
        <h1 className="text-title text-white">{title}</h1>

        {/* A scope with no input: the trace lies flat while the beam keeps
            sweeping across it. */}
        <div
          aria-hidden="true"
          className="relative mx-auto mt-12 h-16 max-w-xl overflow-hidden"
        >
          <div className="absolute inset-x-0 top-1/2 h-px bg-linear-to-r from-transparent via-brand/40 to-transparent" />
          <div className="absolute inset-0 animate-playhead">
            <div className="absolute top-1/2 left-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand shadow-[0_0_16px_4px_rgb(0_255_204/0.6)]" />
          </div>
        </div>

        <p className="mx-auto mt-10 max-w-xl text-lg leading-relaxed text-slate-400">
          {message}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          {children}
        </div>
      </div>
    </div>
  );
}
