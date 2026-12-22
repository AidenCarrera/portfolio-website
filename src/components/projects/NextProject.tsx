import Link from "next/link";
import HoverArrow from "@/components/common/HoverArrow";
import ProjectMedia from "@/components/projects/ProjectMedia";
import type { Project } from "@/lib/projects";

export default function NextProject({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      prefetch
      className="group grid overflow-hidden panel rounded-3xl p-2 md:grid-cols-[1fr_minmax(0,26rem)]"
    >
      <div className="flex flex-col p-5 sm:p-8">
        <span className="eyebrow text-muted">Next project</span>
        <span className="mt-8 text-3xl font-semibold tracking-[-0.03em] wrap-break-word text-white transition-colors duration-300 group-hover:text-brand sm:text-4xl md:mt-auto">
          {project.name}
        </span>
        <span className="mt-3 line-clamp-2 max-w-xl text-slate-400">
          {project.description}
        </span>
        <span className="mt-6 inline-flex items-center gap-2 font-medium text-brand">
          View project
          <HoverArrow direction="forward" />
        </span>
      </div>
      <ProjectMedia
        project={project}
        sizes="(min-width: 768px) 26rem, 100vw"
        className="order-first rounded-2xl md:order-last"
      />
    </Link>
  );
}
