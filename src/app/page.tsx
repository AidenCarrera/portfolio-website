import type { Metadata } from "next";
import JsonLd from "@/components/common/JsonLd";
import Bio from "@/components/home/Bio";
import ClosingCta from "@/components/home/ClosingCta";
import CreatorBand from "@/components/home/CreatorBand";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import Hero from "@/components/home/Hero";
import Skills from "@/components/home/Skills";
import { getWebsiteProfile } from "@/lib/profile";
import { getProjects, selectFeaturedProjects } from "@/lib/projects";
import { getProfilePageStructuredData } from "@/lib/structuredData";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [profile, projects] = await Promise.all([
    getWebsiteProfile(),
    getProjects(),
  ]);

  return (
    <>
      <JsonLd data={getProfilePageStructuredData(profile)} />
      <Hero
        headline={profile.landingText}
        slogan={profile.sloganText}
        availability={profile.availabilityText}
      />
      <Bio
        text={profile.aboutMe}
        name={profile.name}
        portrait={profile.portrait}
      />
      <FeaturedProjects
        intro={profile.featured.intro}
        projects={selectFeaturedProjects(profile.featured, projects)}
      />
      <Skills
        intro={profile.skills.intro}
        categories={profile.skills.categories}
      />
      <CreatorBand intro={profile.musicIntro} />
      <ClosingCta
        availability={profile.availabilityText}
        email={profile.email}
      />
    </>
  );
}
