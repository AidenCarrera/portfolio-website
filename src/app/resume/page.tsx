import type { Metadata } from "next";
import Link from "next/link";
import Education from "@/components/resume/Education";
import Experience from "@/components/resume/Experience";
import ResumeHeader from "@/components/resume/ResumeHeader";
import ResumeNav from "@/components/resume/ResumeNav";
import ResumeSection from "@/components/resume/ResumeSection";
import SelectedProjects from "@/components/resume/SelectedProjects";
import SkillList from "@/components/resume/SkillList";
import { getResumePage } from "@/lib/resume";
import { BUTTON_SECONDARY, CONTAINER } from "@/lib/styles";

export async function generateMetadata(): Promise<Metadata> {
  const { name, description } = await getResumePage();

  return {
    title: { absolute: `Resume | ${name}` },
    description,
    alternates: { canonical: "/resume" },
  };
}

export default async function ResumePage() {
  const resume = await getResumePage();
  const { education, skills, projects, experience } = resume;

  // Each section is null while Sanity has nothing for it, which drops it.
  const sections = [
    {
      id: "education",
      title: "Education",
      content: education && <Education education={education} />,
    },
    {
      id: "skills",
      title: "Skills",
      content: skills.length > 0 && <SkillList categories={skills} />,
    },
    {
      id: "projects",
      title: "Selected Projects",
      content: projects.length > 0 && <SelectedProjects projects={projects} />,
    },
    {
      id: "experience",
      title: "Experience & Leadership",
      content: experience.length > 0 && <Experience positions={experience} />,
    },
  ].filter(({ content }) => content);

  return (
    <div className="pb-24 sm:pb-32">
      <ResumeHeader
        name={resume.name}
        summary={resume.summary}
        contactLinks={resume.contactLinks}
        downloadUrl={resume.downloadUrl}
      />

      <div className={CONTAINER}>
        {sections.length === 0 ? (
          <div className="panel rounded-2xl p-8 text-center sm:p-12">
            <p className="mx-auto max-w-2xl leading-relaxed text-slate-300">
              The full resume is temporarily unavailable. My work is still
              browsable on the projects page.
            </p>
            <Link href="/projects" className={`${BUTTON_SECONDARY} mt-6`}>
              View All Projects
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 border-t border-line pt-12 lg:grid-cols-12 lg:gap-16 lg:pt-16">
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-28">
                <ResumeNav
                  sections={sections.map(({ id, title }) => ({ id, title }))}
                />
              </div>
            </aside>

            <div className="space-y-20 sm:space-y-24 lg:col-span-9">
              {sections.map(({ id, title, content }) => (
                <ResumeSection key={id} id={id} title={title}>
                  {content}
                </ResumeSection>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
