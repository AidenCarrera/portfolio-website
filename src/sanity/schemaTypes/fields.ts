import { defineField } from "sanity";

/** Required on every image, so none can reach the site unlabelled. */
export const altField = defineField({
  name: "alt",
  title: "Alternative text",
  type: "string",
  description: "Describes the image for screen readers and search engines.",
  validation: (rule) => rule.required(),
});

export const captionField = defineField({
  name: "caption",
  title: "Caption",
  type: "string",
  description: "Shown beneath the image.",
});
