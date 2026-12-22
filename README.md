# Portfolio Website

[![CI](https://github.com/AidenCarrera/portfolio-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AidenCarrera/portfolio-website/actions/workflows/ci.yml)

My personal portfolio for software and music. It has my projects, my resume, the music I've released, music clips, and the gear I use to make it.

## Features

- Projects pulled from GitHub, with topic filters and a page for each one
- A cassette deck that plays snippets of upcoming music
- Spotify embeds for released tracks
- My instruments, hardware, software, and plugins
- About and resume pages
- A contact form that emails me

## Stack

- Next.js 16, React 19 (with React Compiler), and TypeScript 7
- Tailwind CSS 4 and Motion
- Sanity for content
- Resend for contact form emails
- Vitest and Playwright for tests
- Oxlint and Prettier for linting and formatting
- Vercel for hosting, analytics, and Speed Insights

`styled-components` is only in `package.json` because Sanity needs it. The site doesn't use it.

## Running it locally

You'll need Git, Node.js 26, and pnpm. If you want your own copy, fork the repo first, then:

```bash
git clone https://github.com/YOUR_USERNAME/portfolio-website.git
cd portfolio-website
pnpm install
cp .env.example .env.local
pnpm dev
```

Then open [localhost:3000](http://localhost:3000). To see it on your phone, set `DEV_ORIGIN` to your computer's local IP and open the Network address that `pnpm dev` prints, like `http://192.168.0.10:3000`. Both devices need to be on the same network.

It runs fine with an empty `.env.local`, just with the default text and no projects or music. Fill in the keys for whichever services you want to use.

None of my accounts or IDs are in the repo, so a fork won't connect to my stuff. The default name and text in `src/lib` (`profile.ts`, `about.ts`, and `resume.ts`) are mine though, so change those.

## Scripts

| Command                | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `pnpm dev`             | Starts the dev server                                           |
| `pnpm build`           | Builds the site for production                                  |
| `pnpm start`           | Runs the production build                                       |
| `pnpm check`           | Runs the formatting, lint, type, and unit test checks in one go |
| `pnpm format`          | Formats everything with Prettier                                |
| `pnpm format:check`    | Checks formatting without changing files                        |
| `pnpm lint`            | Runs Oxlint                                                     |
| `pnpm typecheck`       | Generates the Next.js route types and runs TypeScript           |
| `pnpm test`            | Runs the unit tests                                             |
| `pnpm sanity:dev`      | Runs Sanity Studio at `localhost:3333`                          |
| `pnpm sanity:build`    | Builds the Studio                                               |
| `pnpm sanity:deploy`   | Deploys the Studio to `*.sanity.studio`                         |
| `pnpm sanity:validate` | Checks the Sanity schema for mistakes                           |
| `pnpm sanity:typegen`  | Updates the TypeScript types for the Sanity queries             |

## Tests

The unit tests sit next to the code they cover in `src`. They check the contact API, project filtering and sorting, and the GitHub, Spotify, and Sanity code, including what happens when one of those is down.

The Playwright tests in `e2e` open the main pages of the production build and look for console errors. They also try the mobile menu and the contact form (including a failed send), without sending any real emails.

```bash
pnpm test

# Only needed the first time
pnpm exec playwright install chromium

pnpm build
pnpm exec playwright test
```

## CI

GitHub Actions runs on every pull request and every push to `main`. It runs `pnpm check`, validates the Sanity schema, makes sure its generated types are up to date, builds the site, and runs the Playwright tests on that build. It doesn't need any secrets because the site can build with its default content.

Dependabot opens dependency update PRs once a week.

## Environment variables

These go in `.env.local`, which should never be committed. They're only read on the server.

| Variable                   | What it's for                                       |
| -------------------------- | --------------------------------------------------- |
| `SITE_URL`                 | The site's real URL, used for links and metadata    |
| `DEV_ORIGIN`               | Your computer's local IP, to open dev on your phone |
| `SANITY_STUDIO_PROJECT_ID` | Sanity project ID                                   |
| `SANITY_STUDIO_DATASET`    | Sanity dataset name                                 |
| `SANITY_STUDIO_APP_ID`     | Studio app ID, only for `pnpm sanity:deploy`        |
| `SANITY_DISABLED`          | Set to `true` to see the site without Sanity        |
| `GITHUB_PAT`               | GitHub token for loading repos (secret)             |
| `GITHUB_USERNAME`          | Whose repos to show                                 |
| `SPOTIFY_CLIENT_ID`        | Spotify app ID                                      |
| `SPOTIFY_CLIENT_SECRET`    | Spotify app secret                                  |
| `SPOTIFY_ARTIST_ID`        | Whose releases to show                              |
| `RESEND_API_KEY`           | Resend key for the contact form (secret)            |
| `RESEND_FROM_EMAIL`        | Address the emails come from, verified in Resend    |
| `CONTACT_EMAIL`            | Where messages go if there's no email set in Sanity |
| `LINKEDIN_URL`             | Optional LinkedIn link                              |
| `INSTAGRAM_URL`            | Optional Instagram link                             |
| `YOUTUBE_URL`              | Optional YouTube link                               |

If `SITE_URL` is empty, the site uses the Vercel production domain, or localhost if there isn't one.

The contact form needs both Resend variables and somewhere to send the email. It's limited to three messages per minute from the same IP.

## Content

Project names, descriptions, topics, and dates come from GitHub. Sanity adds the extra stuff, like screenshots and write-ups, and can override the name, description, or tags.

In the Studio there's:

- **Landing**: homepage text, skills, pinned projects, and my name and email
- **About**: the About page and its photos
- **Resume**: everything on the resume page, plus the PDF
- **Projects**: extra content for a repo, matched by `owner/repository`. Display order 1 to 3 marks a project as Featured, and you can hide a repo here too
- **Music**: the snippets for the cassette deck
- **Gear Item**: instruments, hardware, software, and plugins

The Studio runs separately from the site and needs a Sanity project ID and dataset. The first `pnpm sanity:deploy` gives you an app ID to save as `SANITY_STUDIO_APP_ID` for next time. If you open the Studio from a new domain, add it to the CORS settings in Sanity.

The schemas and queries are all in `src/sanity`. After changing one, run `pnpm sanity:typegen` to update the types.

## Caching

The site uses Next.js Cache Components, so pages don't call GitHub, Spotify, or Sanity on every visit. Each one has its own refresh time:

| Source  | Refreshes after |
| ------- | --------------- |
| GitHub  | 5 minutes       |
| Sanity  | 1 hour          |
| Spotify | 1 hour          |

After that, the next visit still gets the saved version while a new one loads in the background. So if you publish something in Sanity and don't see it right away, that's why. In dev, a hard refresh (Ctrl+Shift+R) skips the cache.

If one of them is down, visitors keep getting the last version that worked, and the site keeps retrying until it's back. A build fails instead, so a deploy can't replace the site with an empty one. Leaving a service's variables blank is fine though: the site uses its default text or skips that section.

## Deploying

My site runs on Vercel. To put up your own, import your fork there and copy in the variables you filled out in `.env.local`. Leave out `DEV_ORIGIN`, `SANITY_DISABLED`, and `SANITY_STUDIO_APP_ID`, since those are only for working on it locally. If you set `SITE_URL`, make sure it's your real domain and not localhost.
