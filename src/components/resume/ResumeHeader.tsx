import { Download, Globe2, Link2, Mail } from "lucide-react";
import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa6";
import { SiGithub } from "react-icons/si";
import Reveal from "@/components/common/Reveal";
import { BUTTON_PRIMARY, CONTAINER } from "@/lib/styles";
import type { ResumeContactLink } from "@/sanity/types";

const CONTACT_ICONS: Record<ResumeContactLink["icon"], IconType> = {
  github: SiGithub,
  linkedin: FaLinkedin,
  email: Mail,
  website: Globe2,
  link: Link2,
};

function ContactLink({ link }: { link: ResumeContactLink }) {
  const Icon = CONTACT_ICONS[link.icon];
  const opensNewTab = link.url.startsWith("http");

  return (
    <a
      href={link.url}
      target={opensNewTab ? "_blank" : undefined}
      rel={opensNewTab ? "noopener noreferrer" : undefined}
      className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm text-slate-300 transition-colors hover:border-brand/50 hover:text-brand"
    >
      <Icon size={16} aria-hidden="true" />
      {link.label}
    </a>
  );
}

interface ResumeHeaderProps {
  name: string;
  summary: string;
  contactLinks: ResumeContactLink[];
  downloadUrl: string | null | undefined;
}

export default function ResumeHeader({
  name,
  summary,
  contactLinks,
  downloadUrl,
}: ResumeHeaderProps) {
  return (
    <header className={`${CONTAINER} pt-14 pb-14 sm:pt-20 sm:pb-20`}>
      <Reveal className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
        <div className="lg:col-span-8">
          <h1 className="text-title text-white">{name}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400 sm:text-xl">
            {summary}
          </p>
        </div>

        {(contactLinks.length > 0 || downloadUrl) && (
          <div className="flex flex-col gap-6 lg:col-span-4 lg:items-end">
            {contactLinks.length > 0 && (
              <ul className="flex flex-wrap gap-2 lg:justify-end">
                {contactLinks.map((link) => (
                  <li key={link._key}>
                    <ContactLink link={link} />
                  </li>
                ))}
              </ul>
            )}
            {downloadUrl && (
              <a
                href={downloadUrl}
                download
                className={`${BUTTON_PRIMARY} self-start lg:self-end`}
              >
                <Download
                  size={17}
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-out-expo group-hover:translate-y-0.5"
                />
                Download PDF
              </a>
            )}
          </div>
        )}
      </Reveal>
    </header>
  );
}
