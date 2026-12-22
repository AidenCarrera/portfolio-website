import CmsImage from "@/components/common/CmsImage";
import CoverArt from "@/components/projects/CoverArt";
import type { Project } from "@/lib/projects";

interface ProjectMediaProps {
  project: Project;
  sizes: string;
  className?: string;
}

/**
 * A project's hero screenshot, or generated cover art when it has none, so
 * every card keeps the same shape. Zooms slightly when an enclosing `group` is
 * hovered.
 */
export default function ProjectMedia({
  project,
  sizes,
  className = "rounded-xl",
}: ProjectMediaProps) {
  return (
    <div
      className={`relative aspect-16/10 w-full overflow-hidden bg-ink-850 ${className}`}
    >
      {project.heroImage ? (
        <CmsImage
          image={project.heroImage}
          fill
          frameRatio={16 / 10}
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <CoverArt seed={project.slug} label={project.name} />
      )}
      {/* Hairline inner edge, so bright screenshots do not bleed out. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
      />
    </div>
  );
}
