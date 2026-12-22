import { PortableText } from "next-sanity";
import Reveal from "@/components/common/Reveal";
import { CHIP } from "@/lib/styles";
import { formatTagName } from "@/lib/tags";
import type { ProjectDetails } from "@/sanity/types";

function Highlights({ items }: { items: string[] }) {
  return (
    <section aria-labelledby="highlights-heading">
      <h2 id="highlights-heading" className="eyebrow text-muted">
        Highlights
      </h2>
      <ol className="mt-5 space-y-4">
        {items.map((item, index) => (
          <li
            // Free text that can repeat, in a list that never reorders.
            key={index}
            className="flex gap-4 border-t border-line pt-4 leading-relaxed text-slate-300"
          >
            <span className="mt-1 eyebrow text-brand">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Topics({ tags }: { tags: string[] }) {
  return (
    <div>
      <h2 className="eyebrow text-muted">GitHub topics</h2>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li key={tag} className={CHIP}>
            {formatTagName(tag)}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface ProjectWriteUpProps {
  details: ProjectDetails | null;
  tags: string[];
}

/**
 * The write-up in a wide column, with highlights and topics beside it. Without
 * a write-up the highlights take its place, and topics alone span the page.
 */
export default function ProjectWriteUp({ details, tags }: ProjectWriteUpProps) {
  const content = details?.detailContent ?? [];
  const highlights = details?.highlights.length ? (
    <Highlights items={details.highlights} />
  ) : null;
  const topics = tags.length > 0 ? <Topics tags={tags} /> : null;

  const main =
    content.length > 0 ? (
      <div className="prose">
        <PortableText value={content} />
      </div>
    ) : (
      highlights
    );
  const besideMain = content.length > 0 ? highlights : null;

  if (!main && !topics) {
    return null;
  }

  return (
    <div className="mt-16 grid gap-14 sm:mt-20 lg:grid-cols-12 lg:gap-16">
      {main && <Reveal className="lg:col-span-7">{main}</Reveal>}
      {(besideMain || topics) && (
        <aside className={main ? "lg:col-span-5" : "lg:col-span-12"}>
          <div className="space-y-12 lg:sticky lg:top-24">
            {besideMain}
            {topics}
          </div>
        </aside>
      )}
    </div>
  );
}
