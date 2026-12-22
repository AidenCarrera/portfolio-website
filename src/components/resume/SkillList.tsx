import Reveal from "@/components/common/Reveal";
import type { ResumeSkillCategory } from "@/sanity/types";

interface SkillListProps {
  categories: ResumeSkillCategory[];
}

export default function SkillList({ categories }: SkillListProps) {
  return (
    <dl className="divide-y divide-line">
      {categories.map((category) => (
        <Reveal
          key={category._key}
          className="grid gap-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-8"
        >
          <dt className="font-medium text-brand">{category.name}</dt>
          <dd className="leading-relaxed text-slate-300">
            {category.items.join(", ")}
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
