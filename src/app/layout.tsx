import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Footer from "@/components/common/Footer";
import JsonLd from "@/components/common/JsonLd";
import MotionProvider from "@/components/common/MotionProvider";
import Navigation from "@/components/common/Navigation";
import SocialIcons from "@/components/common/SocialIcons";
import { getWebsiteProfile, SEO_KEYWORDS } from "@/lib/profile";
import { SITE_URL } from "@/lib/siteUrl";
import { getGlobalStructuredData } from "@/lib/structuredData";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = { themeColor: "#060a11" };

export async function generateMetadata(): Promise<Metadata> {
  const { name, sloganText } = await getWebsiteProfile();
  const title = `${name} Portfolio`;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${title}` },
    description: sloganText,
    keywords: [name, title, ...SEO_KEYWORDS],
    authors: [{ name }],
    creator: name,
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: title,
      title,
      description: sloganText,
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const profile = await getWebsiteProfile();

  return (
    // Browser extensions stamp attributes onto html and body before
    // hydration; suppressing here does not affect any child.
    // The font variables belong on html: the theme reads them on :root.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col antialiased"
      >
        <JsonLd data={getGlobalStructuredData(profile)} />
        <a
          href="#main-content"
          className="sr-only rounded-full bg-brand px-5 py-2.5 font-semibold text-ink-950 shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Navigation name={profile.name} socials={<SocialIcons />} />
          <main
            id="main-content"
            className="flex grow flex-col pt-nav outline-none"
            tabIndex={-1}
          >
            {children}
          </main>
          <Footer name={profile.name} />
        </MotionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
