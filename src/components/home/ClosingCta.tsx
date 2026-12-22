import Link from "next/link";
import Badge from "@/components/common/Badge";
import EmailCopyField from "@/components/common/EmailCopyField";
import HoverArrow from "@/components/common/HoverArrow";
import Reveal from "@/components/common/Reveal";
import { BUTTON_PRIMARY, CONTAINER } from "@/lib/styles";

interface ClosingCtaProps {
  availability: string;
  email: string | null;
}

export default function ClosingCta({ availability, email }: ClosingCtaProps) {
  return (
    <section
      aria-labelledby="connect-heading"
      className={`${CONTAINER} pb-20 sm:pb-28`}
    >
      <Reveal className="rounded-4xl border border-line bg-ink-850 px-6 py-14 sm:px-12 sm:py-20 lg:px-16">
        <h2 id="connect-heading" className="text-heading text-white">
          Let&rsquo;s Connect
        </h2>

        <div className="mt-8">
          <Badge oneLine>{availability}</Badge>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          {email && (
            // min-w-0 lets a long address truncate instead of widening the card.
            <div className="w-full min-w-0 sm:max-w-md">
              <EmailCopyField email={email} />
            </div>
          )}
          <Link href="/contact" className={`${BUTTON_PRIMARY} shrink-0`}>
            Get in touch
            <HoverArrow direction="forward" size={17} />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
