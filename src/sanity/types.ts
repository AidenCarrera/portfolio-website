import type {
  GearItemsQueryResult,
  MusicSnippetsQueryResult,
  ProfileQueryResult,
  ProjectDetailsQueryResult,
  ProjectsQueryResult,
  ResumePageQueryResult,
} from "@/sanity/sanity.types";

// Names for the parts of the generated query results that components take.

type Profile = NonNullable<ProfileQueryResult>;
type Resume = NonNullable<ResumePageQueryResult>;

export type SanityImage = NonNullable<ProjectsQueryResult[number]["heroImage"]>;
export type ProjectDetails = NonNullable<ProjectDetailsQueryResult>;
export type GalleryImage = ProjectDetails["gallery"][number];
export type SkillCategory = Profile["skills"][number];

export type MusicSnippet = MusicSnippetsQueryResult[number];
export type GearItem = GearItemsQueryResult[number];

export type ResumeContactLink = Resume["contactLinks"][number];
export type ResumeEducation = NonNullable<Resume["education"]>;
export type ResumeSkillCategory = Resume["skills"][number];
export type ResumeProject = Resume["projects"][number];
export type ResumeExperience = Resume["experience"][number];
