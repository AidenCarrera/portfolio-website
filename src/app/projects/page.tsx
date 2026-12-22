import type { Metadata } from "next";
import { SiGithub } from "react-icons/si";
import HoverArrow from "@/components/common/HoverArrow";
import PageHeader from "@/components/common/PageHeader";
import ProjectBrowser from "@/components/projects/ProjectBrowser";
import { getProjects } from "@/lib/projects";
import { githubLink } from "@/lib/socialLinks";
import { BUTTON_SECONDARY, CONTAINER } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Browse my GitHub repositories for software engineering, audio programming, and web development projects.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  // Without featured projects, display order is only alphabetical.
  const defaultSort = projects.some((project) => project.featured)
    ? "featured"
    : "newest";

  return (
    <div className="pb-24 sm:pb-32">
      <PageHeader title="Projects">
        My open-source GitHub repos: interactive web apps, full-stack
        applications, audio tools, and games - including collaborative team
        projects.
      </PageHeader>

      <div className={CONTAINER}>
        <ProjectBrowser projects={projects} defaultSort={defaultSort} />

        {githubLink && (
          <div className="mt-20 flex justify-center">
            <a
              href={githubLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className={BUTTON_SECONDARY}
            >
              <SiGithub size={18} aria-hidden="true" />
              View more on GitHub
              <HoverArrow direction="out" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
