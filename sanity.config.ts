import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { requireSanityProject } from "@/sanity/env";
import { schemaTypes } from "@/sanity/schemaTypes";
import { isSingleton, structure } from "@/sanity/structure";

export default defineConfig({
  name: "default",
  title: "Portfolio Studio",
  ...requireSanityProject(),
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    // Keeps singletons out of the "new document" menu.
    templates: (templates) =>
      templates.filter(({ schemaType }) => !isSingleton(schemaType)),
  },
});
