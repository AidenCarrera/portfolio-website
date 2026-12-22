import Reveal from "@/components/common/Reveal";
import Bullets from "@/components/resume/Bullets";
import type { ResumeExperience } from "@/sanity/types";

interface ExperienceProps {
  positions: ResumeExperience[];
}

/** One card, with the positions ruled apart inside it. */
export default function Experience({ positions }: ExperienceProps) {
  return (
    <Reveal>
      <ol className="divide-y divide-line panel rounded-2xl px-6 sm:px-7">
        {positions.map((position) => (
          <li key={position._key} className="py-6 sm:py-7">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <h3 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                {position.role}
              </h3>
              <p className="shrink-0 eyebrow text-muted">{position.dates}</p>
            </div>
            <p className="mt-1 font-medium text-brand">
              {position.organization}
              {position.location && (
                <span className="font-normal text-muted">
                  {" "}
                  · {position.location}
                </span>
              )}
            </p>
            <div className="mt-4">
              <Bullets items={position.highlights} />
            </div>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
