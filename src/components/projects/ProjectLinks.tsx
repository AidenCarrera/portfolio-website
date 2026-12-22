import { ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { Project } from "@/lib/projects";
import { ICON_BUTTON } from "@/lib/styles";

/**
 * Repository and live-site buttons for a card. The card's overlay link covers
 * it at z-10, so these sit above that.
 */
export default function ProjectLinks({ project }: { project: Project }) {
  const { name, repositoryUrl, liveUrl } = project;

  return (
    <div className="relative z-20 flex shrink-0 gap-2">
      <a
        href={repositoryUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={ICON_BUTTON}
        title="View GitHub repository"
        aria-label={`View GitHub repository for ${name}`}
      >
        <SiGithub size={16} aria-hidden="true" />
      </a>
      {liveUrl && (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={ICON_BUTTON}
          title="View live site"
          aria-label={`View live site for ${name}`}
        >
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
