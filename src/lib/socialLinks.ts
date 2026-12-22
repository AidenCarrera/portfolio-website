import { FaLinkedin } from "react-icons/fa6";
import { SiGithub, SiInstagram, SiSpotify, SiYoutube } from "react-icons/si";
import type { IconType } from "react-icons";

interface SocialLink {
  label: string;
  /** Empty when its environment variable is unset, which drops the link. */
  url: string;
  icon: IconType;
  color: string;
  /** The same color for when an enclosing `group` is hovered, spelled out so
   *  Tailwind generates it. */
  groupColor: string;
}

const githubUsername = process.env.GITHUB_USERNAME?.trim();
const spotifyArtistId = process.env.SPOTIFY_ARTIST_ID?.trim();

const allLinks: SocialLink[] = [
  {
    label: "GitHub",
    url: githubUsername ? `https://github.com/${githubUsername}` : "",
    icon: SiGithub,
    color: "hover:text-purple-400",
    groupColor: "group-hover:text-purple-400",
  },
  {
    label: "LinkedIn",
    url: process.env.LINKEDIN_URL?.trim() ?? "",
    icon: FaLinkedin,
    color: "hover:text-blue-400",
    groupColor: "group-hover:text-blue-400",
  },
  {
    label: "Spotify",
    url: spotifyArtistId
      ? `https://open.spotify.com/artist/${spotifyArtistId}`
      : "",
    icon: SiSpotify,
    color: "hover:text-green-400",
    groupColor: "group-hover:text-green-400",
  },
  {
    label: "Instagram",
    url: process.env.INSTAGRAM_URL?.trim() ?? "",
    icon: SiInstagram,
    color: "hover:text-pink-400",
    groupColor: "group-hover:text-pink-400",
  },
  {
    label: "YouTube",
    url: process.env.YOUTUBE_URL?.trim() ?? "",
    icon: SiYoutube,
    color: "hover:text-red-400",
    groupColor: "group-hover:text-red-400",
  },
];

export const socialLinks = allLinks.filter((link) => link.url);
export const githubLink = socialLinks.find((link) => link.label === "GitHub");
export const linkedInLink = socialLinks.find(
  (link) => link.label === "LinkedIn",
);
