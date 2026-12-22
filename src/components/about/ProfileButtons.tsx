import HoverArrow from "@/components/common/HoverArrow";
import Reveal from "@/components/common/Reveal";
import { githubLink, linkedInLink } from "@/lib/socialLinks";
import { BUTTON_PRIMARY, BUTTON_SECONDARY } from "@/lib/styles";

/** GitHub and LinkedIn buttons, for whichever of the two is configured. */
export default function ProfileButtons() {
  if (!githubLink && !linkedInLink) {
    return null;
  }

  return (
    <Reveal className="mt-10 flex flex-col gap-3 sm:flex-row">
      {githubLink && (
        <a
          href={githubLink.url}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON_PRIMARY}
        >
          <githubLink.icon size={18} aria-hidden="true" />
          GitHub
        </a>
      )}
      {linkedInLink && (
        <a
          href={linkedInLink.url}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON_SECONDARY}
        >
          <linkedInLink.icon size={18} aria-hidden="true" />
          LinkedIn
          <HoverArrow direction="out" size={15} />
        </a>
      )}
    </Reveal>
  );
}
