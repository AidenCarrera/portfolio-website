import { SiGithub } from "react-icons/si";
import ArrowLink from "@/components/common/ArrowLink";
import Reveal from "@/components/common/Reveal";
import Bullets from "@/components/resume/Bullets";
import { CHIP } from "@/lib/styles";
import type { ResumeProject } from "@/sanity/types";

interface SelectedProjectsProps {
  projects: ResumeProject[];
}

export default function SelectedProjects({ projects }: SelectedProjectsProps) {
  return (
    <>
      <div className="grid gap-4">
        {projects.map((project) => (
          <Reveal key={project._key}>
            <article className="panel rounded-2xl p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                  {project.name}
                </h3>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-slate-300 transition-colors hover:border-brand/50 hover:text-brand"
                  aria-label={`GitHub: ${project.name}`}
                >
                  <SiGithub size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">GitHub</span>
                </a>
              </div>
              <div className="mt-4">
                <Bullets items={project.highlights} />
              </div>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {project.technologies.map((technology) => (
                  <li key={technology} className={CHIP}>
                    {technology}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
      <ArrowLink href="/projects" className="mt-8">
        View All Projects
      </ArrowLink>
    </>
  );
}
