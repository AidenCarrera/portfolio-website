import type { StructureResolver } from "sanity/structure";

// Types with a single document, which has the type's name as its id. The Studio
// opens these straight into the editor instead of listing them.
const SINGLETONS = [
  { type: "profile", title: "Landing" },
  { type: "aboutPage", title: "About" },
  { type: "resumePage", title: "Resume" },
];

export const isSingleton = (schemaType: string | undefined) =>
  SINGLETONS.some(({ type }) => type === schemaType);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Portfolio Content")
    .items([
      ...SINGLETONS.map(({ type, title }) =>
        S.listItem()
          .id(type)
          .title(title)
          .schemaType(type)
          .child(S.document().schemaType(type).documentId(type).title(title)),
      ),
      ...S.documentTypeListItems().filter((item) => !isSingleton(item.getId())),
    ]);
