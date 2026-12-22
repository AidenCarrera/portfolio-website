import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, GraduationCap, MapPin } from "lucide-react";
import PhotoGallery from "@/components/about/PhotoGallery";
import ProfileButtons from "@/components/about/ProfileButtons";
import HoverArrow from "@/components/common/HoverArrow";
import JsonLd from "@/components/common/JsonLd";
import Portrait from "@/components/common/Portrait";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { getAboutPage } from "@/lib/about";
import { getWebsiteProfile } from "@/lib/profile";
import { getAboutPageStructuredData } from "@/lib/structuredData";
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CONTAINER } from "@/lib/styles";

export async function generateMetadata(): Promise<Metadata> {
  const { description } = await getAboutPage();

  return {
    title: "About",
    description,
    alternates: { canonical: "/about" },
  };
}

export default async function About() {
  const [about, { name }] = await Promise.all([
    getAboutPage(),
    getWebsiteProfile(),
  ]);
  const [lead, ...besidePortrait] = about.paragraphs.slice(0, 3);
  const belowPortrait = about.paragraphs.slice(3);
  const facts = [
    { Icon: MapPin, term: "Location", detail: about.location },
    { Icon: GraduationCap, term: "Education", detail: about.education },
    { Icon: Briefcase, term: "Availability", detail: about.availability },
  ].filter(({ detail }) => detail);

  return (
    <div className="pb-24 sm:pb-32">
      <JsonLd data={getAboutPageStructuredData(name, about.description)} />

      <div className={`${CONTAINER} pt-14 pb-16 sm:pt-20 sm:pb-24`}>
        <Reveal>
          <h1 className="text-title text-white">{about.heading}</h1>
        </Reveal>

        {/* On wide screens the portrait stretches to the height of the first
            three paragraphs, and the rest run full width beneath it. Stacked,
            the order reads heading, portrait, story. */}
        <div className="mt-10 grid gap-10 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_28rem]">
          <Reveal
            delay={0.1}
            className="mx-auto w-full max-w-88 sm:max-w-104 lg:order-last lg:max-w-none"
          >
            <Portrait
              portrait={about.portrait}
              name={name}
              className="aspect-5/7 w-full lg:aspect-auto lg:h-full lg:min-h-96"
              // Wider than the column: the photo covers a frame taller than
              // itself, so its sides are drawn past the edges.
              sizes="(min-width: 1280px) 36rem, (min-width: 1024px) 45rem, (min-width: 640px) 30rem, 25rem"
              preload
            />
          </Reveal>

          <Reveal>
            <p className="text-xl leading-relaxed text-slate-200 sm:text-2xl sm:leading-relaxed">
              {lead}
            </p>
            {besidePortrait.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-6 text-lg leading-relaxed text-slate-400"
              >
                {paragraph}
              </p>
            ))}
          </Reveal>
        </div>

        {belowPortrait.length > 0 && (
          <Reveal className="mt-8 space-y-6 text-lg leading-relaxed text-slate-400">
            {belowPortrait.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>
        )}
        <ProfileButtons />
      </div>

      <div className={CONTAINER}>
        {facts.length > 0 && (
          <Reveal>
            {/* Ruled above and below rather than boxed, so a value that wraps
                does not leave its neighbors' cells looking empty. */}
            <dl className="grid gap-7 border-y border-line py-8 sm:py-10 md:auto-cols-fr md:grid-flow-col md:gap-12">
              {facts.map(({ Icon, term, detail }) => (
                <div key={term} className="min-w-0">
                  <dt className="flex items-center gap-2 eyebrow text-muted">
                    <Icon size={14} aria-hidden="true" className="text-brand" />
                    {term}
                  </dt>
                  <dd className="mt-3 text-lg leading-snug text-white">
                    {detail}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}

        {about.gallery.length > 0 && (
          <section aria-labelledby="gallery-heading" className="mt-24 sm:mt-32">
            <Reveal>
              <SectionHeading title={about.galleryHeading} id="gallery-heading">
                {about.galleryIntro}
              </SectionHeading>
            </Reveal>
            <div className="mt-12">
              <PhotoGallery photos={about.gallery} />
            </div>
          </section>
        )}

        <Reveal className="mt-24 sm:mt-32">
          <section
            aria-labelledby="explore-heading"
            className="flex flex-col gap-10 rounded-4xl border border-line bg-ink-850 px-6 py-14 sm:px-12 sm:py-16 md:flex-row md:items-end md:justify-between lg:px-16"
          >
            <div className="max-w-xl">
              <h2 id="explore-heading" className="text-heading text-white">
                Keep exploring
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-400">
                See what I&rsquo;ve been building, or reach out about a role or
                a project.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/projects" className={BUTTON_PRIMARY}>
                View Projects
                <HoverArrow direction="forward" size={17} />
              </Link>
              <Link href="/contact" className={BUTTON_SECONDARY}>
                Get in touch
              </Link>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
