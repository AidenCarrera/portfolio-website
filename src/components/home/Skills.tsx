import {
  AudioLines,
  Code2,
  Cpu,
  Database,
  Layers,
  Palette,
  Terminal,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import ArrowLink from "@/components/common/ArrowLink";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { CHIP, CONTAINER } from "@/lib/styles";
import { getTechIcon } from "@/lib/techIcons";
import type { SkillCategory } from "@/sanity/types";

interface SkillsProps {
  intro: string;
  categories: SkillCategory[];
}

// Keyed to the icon list on the Landing document's Skills tab.
const ICONS: Record<SkillCategory["icon"], LucideIcon> = {
  code: Code2,
  layers: Layers,
  audio: AudioLines,
  terminal: Terminal,
  database: Database,
  chip: Cpu,
  palette: Palette,
  tools: Wrench,
};

export default function Skills({ intro, categories }: SkillsProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="skills-heading"
      className={`${CONTAINER} py-20 sm:py-28`}
    >
      <Reveal>
        <SectionHeading
          title="Skills"
          id="skills-heading"
          action={<ArrowLink href="/resume">Full resume</ArrowLink>}
        >
          {intro}
        </SectionHeading>
      </Reveal>

      <ul className="mt-14 grid gap-4 md:grid-cols-2">
        {categories.map((category, index) => {
          const CategoryIcon = ICONS[category.icon];

          return (
            // An odd last card spans both columns, so the grid has no hole.
            <li key={category._key} className="md:odd:last:col-span-2">
              <Reveal
                delay={(index % 2) * 0.08}
                className="h-full panel rounded-2xl p-6 sm:p-7"
              >
                <div className="flex items-center gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/7 text-brand shadow-[0_0_20px_-8px_rgb(0_255_204/0.4)]">
                    <CategoryIcon size={20} aria-hidden="true" />
                  </span>
                  <h3 className="min-w-0 text-xl font-semibold tracking-tight text-white">
                    {category.name}
                  </h3>
                </div>

                <ul className="mt-6 flex flex-wrap gap-1.5">
                  {category.items.map((item) => {
                    // Skills without a logo of their own, such as "SQL" or
                    // "Mixing", borrow the category's icon.
                    const ItemIcon = getTechIcon(item) ?? CategoryIcon;

                    return (
                      // shrink-0 keeps a multi-word label on one line.
                      <li
                        key={item}
                        className={`${CHIP} shrink-0 transition-colors duration-300 hover:text-brand`}
                      >
                        <ItemIcon
                          aria-hidden
                          className="size-3.5 shrink-0 text-brand"
                        />
                        {item}
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
