/** A CMS text field, or the fallback when it is missing or blank. */
export function cmsText(
  value: string | null | undefined,
  fallback: string,
): string {
  return value?.trim() || fallback;
}

/** Splits text into paragraphs at its blank lines. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
