import { MapPin } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import Bullets from "@/components/resume/Bullets";
import { CHIP } from "@/lib/styles";
import type { ResumeEducation } from "@/sanity/types";

const GPA_SCALE = 4;

/** The GPA as a meter reading: the figure, and a bar for where it sits. */
function GpaMeter({ gpa }: { gpa: string }) {
  const percent = (Number.parseFloat(gpa) / GPA_SCALE) * 100;

  return (
    <div className="w-full rounded-xl border border-brand/20 bg-brand/5 px-5 py-4 sm:w-44">
      <p className="eyebrow text-brand">GPA</p>
      <p className="mt-2 font-mono text-4xl font-semibold tracking-tight text-white">
        {gpa}
      </p>
      {percent > 0 && percent <= 100 && (
        <div
          aria-hidden="true"
          className="mt-3 h-1 overflow-hidden rounded-full bg-white/8"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-brand-dark to-brand shadow-[0_0_10px_var(--color-brand)]"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default function Education({
  education,
}: {
  education: ResumeEducation;
}) {
  return (
    <Reveal className="panel rounded-2xl p-6 sm:p-8">
      <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {education.school}
          </h3>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
            <MapPin size={15} aria-hidden="true" />
            {education.location}
          </p>
          <p className="mt-5 text-lg font-medium text-brand">
            {education.degree}
          </p>
          <p className="mt-1 text-slate-400">{education.graduation}</p>
        </div>
        <GpaMeter gpa={education.gpa} />
      </div>

      <div className="mt-8 grid gap-8 border-t border-line pt-8 md:grid-cols-2">
        <div>
          <h4 className="eyebrow text-muted">Coursework</h4>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {education.coursework.map((course) => (
              <li key={course} className={CHIP}>
                {course}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="eyebrow text-muted">Honors</h4>
          <div className="mt-4 text-sm">
            <Bullets items={education.honors} />
          </div>
        </div>
      </div>
    </Reveal>
  );
}
