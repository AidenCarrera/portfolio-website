import type { ReactNode } from "react";
import Reveal from "@/components/common/Reveal";

interface ResumeSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export default function ResumeSection({
  id,
  title,
  children,
}: ResumeSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-12">
      <Reveal>
        <h2
          id={`${id}-heading`}
          className="border-b border-line pb-5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl"
        >
          {title}
        </h2>
      </Reveal>
      <div className="mt-8">{children}</div>
    </section>
  );
}
