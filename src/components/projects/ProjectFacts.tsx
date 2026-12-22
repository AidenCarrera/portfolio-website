import type { Project } from "@/lib/projects";
import type { ProjectDetails } from "@/sanity/types";

interface ProjectFactsProps {
  project: Project;
  details: ProjectDetails | null;
}

/**
 * The facts about a repository, ruled like a spec sheet: one-pixel gaps let the
 * hairline-colored background through. One row on wide screens however many
 * there are, and an odd last one fills its row when there are two columns.
 */
export default function ProjectFacts({ project, details }: ProjectFactsProps) {
  const created = new Date(project.createdAt).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const facts = [
    { term: "Repository", detail: project.repository },
    { term: "Created", detail: created },
    { term: "Role", detail: details?.role },
    { term: "Timeframe", detail: details?.timeframe },
  ].filter(({ detail }) => detail);

  return (
    <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {facts.map(({ term, detail }) => (
        <div
          key={term}
          className="min-w-0 bg-ink-900 px-5 py-5 sm:odd:last:col-span-2 lg:odd:last:col-span-1"
        >
          <dt className="eyebrow text-muted">{term}</dt>
          <dd className="mt-2 truncate text-slate-200">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
