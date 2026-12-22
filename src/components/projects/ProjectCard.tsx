import Link from "next/link";
import ProjectLinks from "@/components/projects/ProjectLinks";
import ProjectMedia from "@/components/projects/ProjectMedia";
import type { Project } from "@/lib/projects";
import { CHIP, CHIP_COLLAB, CHIP_FEATURED } from "@/lib/styles";
import { formatTagName } from "@/lib/tags";

export default function ProjectCard({ project }: { project: Project }) {
  const { slug, name, description, tags, featured, isCollab } = project;

  return (
    <article className="group relative flex h-full flex-col panel rounded-[1.25rem] p-2 transition-transform duration-500 ease-out-expo hover:-translate-y-1 motion-reduce:hover:translate-y-0">
      <Link
        href={`/projects/${slug}`}
        prefetch
        className="absolute inset-0 z-10 rounded-[inherit]"
        aria-label={`View project details for ${name}`}
      />

      <ProjectMedia
        project={project}
        // One of up to three columns, less the card's padding.
        sizes="(min-width: 1280px) 400px, (min-width: 1024px) calc(33vw - 3rem), (min-width: 768px) calc(50vw - 3rem), calc(100vw - 3rem)"
      />

      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-xl font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-brand">
            {name}
          </h3>
          <ProjectLinks project={project} />
        </div>

        {(featured || isCollab) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {featured && <span className={CHIP_FEATURED}>Featured</span>}
            {isCollab && <span className={CHIP_COLLAB}>Collab</span>}
          </div>
        )}

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-400">
          {description}
        </p>

        {tags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
            {tags.map((tag) => (
              <li key={tag} className={CHIP}>
                {formatTagName(tag)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
