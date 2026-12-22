import { JOB_TITLE, type WebsiteProfile } from "@/lib/profile";
import { SITE_URL } from "@/lib/siteUrl";
import { socialLinks } from "@/lib/socialLinks";

const person = { "@id": `${SITE_URL}/#person` };
const website = { "@id": `${SITE_URL}/#website` };

export function getGlobalStructuredData(profile: WebsiteProfile) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        ...person,
        name: profile.name,
        email: profile.email ?? undefined,
        url: SITE_URL,
        image: `${SITE_URL}/developer-logo.svg`,
        jobTitle: JOB_TITLE,
        description: profile.aboutMe,
        sameAs: socialLinks.map((link) => link.url),
      },
      {
        "@type": "WebSite",
        ...website,
        url: SITE_URL,
        name: `${profile.name} Portfolio`,
        description: profile.sloganText,
        inLanguage: "en-US",
        creator: person,
      },
    ],
  };
}

export function getProfilePageStructuredData(profile: WebsiteProfile) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/#profile-page`,
    url: SITE_URL,
    name: `${profile.name} Portfolio`,
    description: profile.sloganText,
    inLanguage: "en-US",
    isPartOf: website,
    mainEntity: person,
  };
}

export function getAboutPageStructuredData(name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE_URL}/about#about-page`,
    url: `${SITE_URL}/about`,
    name: `About | ${name}`,
    description,
    inLanguage: "en-US",
    isPartOf: website,
    mainEntity: person,
  };
}
