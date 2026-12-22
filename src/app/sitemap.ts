import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/projects";
import { SITE_URL } from "@/lib/siteUrl";

const PAGES = [
  "/",
  "/about",
  "/resume",
  "/projects",
  "/music",
  "/contact",
  "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = [...PAGES, ...projects.map(({ slug }) => `/projects/${slug}`)];

  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
