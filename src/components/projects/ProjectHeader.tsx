import Link from "next/link";
import { SiGithub } from "react-icons/si";
import HoverArrow from "@/components/common/HoverArrow";
import Reveal from "@/components/common/Reveal";
import type { Project } from "@/lib/projects";
import {
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  CHIP_COLLAB,
  CHIP_FEATURED,
  CHIP_STATUS,
  CONTAINER,
} from "@/lib/styles";
import type { ProjectDetails } from "@/sanity/types";

type Status = ProjectDetails["status"];

// Active work gets a lit LED; finished and archived work a dim one.
const STATUS_LED: Record<NonNullable<Status>, string> = {
  Active: "bg-brand shadow-[0_0_8px_var(--color-brand)]",
  Complete: "bg-slate-400",
  Archived: "bg-slate-600",
};

interface ProjectHeaderProps {
  project: Project;
  status?: Status;
}

export default function ProjectHeader({ project, status }: ProjectHeaderProps) {
  const { slug, name, description, featured, isCollab } = project;

  return (
    <header className={`${CONTAINER} pt-10 pb-12 sm:pt-14 sm:pb-16`}>
      <Reveal>
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 eyebrow text-muted">
            <li>
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 rounded-sm transition-colors hover:text-brand"
              >
                <HoverArrow direction="back" size={13} />
                Projects
              </Link>
            </li>
            <li aria-hidden="true" className="text-slate-700">
              /
            </li>
            <li aria-current="page" className="truncate text-slate-400">
              {slug}
            </li>
          </ol>
        </nav>

        {(featured || isCollab || status) && (
          <div className="mt-10 flex flex-wrap items-center gap-2">
            {featured && <span className={CHIP_FEATURED}>Featured</span>}
            {isCollab && <span className={CHIP_COLLAB}>Collaborative</span>}
            {status && (
              <span className={CHIP_STATUS}>
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${STATUS_LED[status]}`}
                />
                {status}
              </span>
            )}
          </div>
        )}

        <h1 className="mt-6 text-title wrap-break-word text-white">{name}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-400 sm:text-xl">
          {description}
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a
            href={project.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={BUTTON_PRIMARY}
          >
            <SiGithub size={17} aria-hidden="true" />
            View repository
          </a>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={BUTTON_SECONDARY}
            >
              View live project
              <HoverArrow direction="out" />
            </a>
          )}
        </div>
      </Reveal>
    </header>
  );
}
