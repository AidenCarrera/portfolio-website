import type { CSSProperties } from "react";
import Link from "next/link";
import Badge from "@/components/common/Badge";
import HoverArrow from "@/components/common/HoverArrow";
import SocialIcons from "@/components/common/SocialIcons";
import HeroSpectrum from "@/components/home/HeroSpectrum";
import ScrollCue from "@/components/home/ScrollCue";
import { TAIL_HEIGHT } from "@/components/home/spectrum";
import { socialLinks } from "@/lib/socialLinks";
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CONTAINER } from "@/lib/styles";

interface HeroProps {
  /** One line of the headline per line of text; the last one is white. */
  headline: string;
  slogan: string;
  availability: string;
}

const delay = (seconds: number): CSSProperties => ({
  animationDelay: `${seconds}s`,
});

export default function Hero({ headline, slogan, availability }: HeroProps) {
  const lines = headline.split("\n").filter((line) => line.trim());
  const afterHeadline = 0.2 + lines.length * 0.09;

  // The badge holds one line, so on a phone it gives up its last word.
  const words = availability.split(" ");
  const lastWord = words.length > 1 ? words.pop() : undefined;

  return (
    <section
      className="relative -mt-nav overflow-hidden"
      style={{ paddingBottom: TAIL_HEIGHT }}
    >
      <div className="relative flex min-h-dvh flex-col">
        <HeroSpectrum />

        {/* Darkens the spectrum behind the text. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_26%_40%,rgb(6_10_17/0.92),rgb(6_10_17/0.4)_55%,transparent_100%)]"
        />

        <div
          className={`${CONTAINER} relative flex flex-1 flex-col justify-center pt-[calc(var(--spacing-nav)+2.5rem)] pb-40 sm:pb-48`}
        >
          <div className="animate-fade-up" style={delay(0.05)}>
            <Badge>
              <span className="whitespace-nowrap">
                {words.join(" ")}
                {lastWord && (
                  <span className="hidden sm:inline"> {lastWord}</span>
                )}
              </span>
            </Badge>
          </div>

          <h1 className="mt-7 text-display text-white sm:mt-9">
            {lines.map((line, index) => (
              <span
                key={index}
                className="mb-[-0.1em] block overflow-hidden pb-[0.1em]"
              >
                <span
                  className={`block animate-rise ${
                    index < lines.length - 1
                      ? "bg-linear-to-br from-[#8affea] via-brand to-brand-dark bg-clip-text text-transparent"
                      : ""
                  }`}
                  style={delay(0.15 + index * 0.09)}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p
            className="mt-7 max-w-2xl animate-fade-up text-lg leading-relaxed text-slate-300 sm:mt-9 sm:text-xl md:text-[1.375rem] md:leading-relaxed"
            style={delay(afterHeadline)}
          >
            {slogan}
          </p>

          <div
            className="mt-9 flex animate-fade-up flex-col gap-6 sm:mt-11 sm:flex-row sm:items-center sm:gap-8"
            style={delay(afterHeadline + 0.1)}
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/projects" className={BUTTON_PRIMARY}>
                View Projects
                <HoverArrow direction="forward" size={17} />
              </Link>
              <Link href="/resume" className={BUTTON_SECONDARY}>
                View Resume
              </Link>
            </div>

            {socialLinks.length > 0 && (
              <div className="sm:border-l sm:border-line sm:pl-8">
                <SocialIcons />
              </div>
            )}
          </div>
        </div>

        <ScrollCue targetId="overview" style={delay(afterHeadline + 0.5)} />
      </div>
    </section>
  );
}
