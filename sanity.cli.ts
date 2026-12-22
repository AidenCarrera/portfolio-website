import { defineCliConfig } from "sanity/cli";
import { requireSanityProject } from "./src/sanity/env";

const appId = process.env.SANITY_STUDIO_APP_ID?.trim();

export default defineCliConfig({
  api: requireSanityProject(),
  ...(appId ? { deployment: { appId } } : {}),
  typegen: {
    path: "./src/sanity/content.ts",
    schema: "./.sanity/schema.json",
    generates: "./src/sanity/sanity.types.ts",
    // Would need @sanity/client as a direct dependency.
    overloadClientMethods: false,
  },
});
