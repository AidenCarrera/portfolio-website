import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CmsImage from "@/components/common/CmsImage";
import HoverArrow from "@/components/common/HoverArrow";
import ImageLightbox from "@/components/common/ImageLightbox";
import Reveal from "@/components/common/Reveal";
import NextProject from "@/components/projects/NextProject";
import ProjectFacts from "@/components/projects/ProjectFacts";
import ProjectGallery from "@/components/projects/ProjectGallery";
import ProjectHeader from "@/components/projects/ProjectHeader";
import ProjectWriteUp from "@/components/projects/ProjectWriteUp";
import { getNextProject, getProjectBySlug, getProjects } from "@/lib/projects";
import { CONTAINER } from "@/lib/styles";
import { getSanityProjectDetails } from "@/sanity/content";

// All of this page depends on its URL, so it has no shell that links could share
// and show while it loads. Links to projects set `prefetch` to load it whole.
export const instant = false;
// Has a URL that was not prerendered wait for its finished page. Otherwise it
// starts streaming with a 200, even when the project turns out not to exist.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const projects = await getProjects();

  // Cache Components fails the build on an empty list. Without credentials
  // there are no projects, so prerender one slug that resolves to notFound().
  if (projects.length === 0) {
    return [{ slug: "__placeholder__" }];
  }

  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.name,
    description: project.description,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const [details, nextProject] = await Promise.all([
    getSanityProjectDetails(project.repository),
    getNextProject(project.slug),
  ]);
  const { heroImage } = project;

  return (
    <article className="pb-24 sm:pb-32">
      <ProjectHeader project={project} status={details?.status} />

      <div className={CONTAINER}>
        <Reveal>
          <ProjectFacts project={project} details={details} />
        </Reveal>

        {heroImage && (
          <Reveal className="mt-12 sm:mt-16">
            <figure className="rounded-3xl border border-line bg-ink-800/80 p-2 shadow-[0_50px_100px_-50px_rgb(0_0_0/0.9)]">
              <ImageLightbox
                image={heroImage}
                label={`View a larger image of ${project.name}`}
                className="block w-full overflow-hidden rounded-2xl focus-visible:-outline-offset-2"
              >
                <CmsImage
                  image={heroImage}
                  // The page container at its widest, less its padding.
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  className="h-auto w-full object-cover"
                  preload
                />
              </ImageLightbox>
              {heroImage.caption && (
                <figcaption className="px-4 pt-3 pb-2 text-sm text-slate-400">
                  {heroImage.caption}
                </figcaption>
              )}
            </figure>
          </Reveal>
        )}

        <ProjectWriteUp details={details} tags={project.tags} />
        <ProjectGallery images={details?.gallery ?? []} />

        <nav
          aria-label="Project navigation"
          className="mt-20 border-t border-line pt-10 sm:mt-28"
        >
          {nextProject && <NextProject project={nextProject} />}
          <Link
            href="/projects"
            className="group mt-8 inline-flex items-center gap-2 rounded-sm eyebrow text-slate-400 transition-colors hover:text-brand"
          >
            <HoverArrow direction="back" size={13} />
            All projects
          </Link>
        </nav>
      </div>
    </article>
  );
}
