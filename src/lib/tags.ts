// Names whose display form is not just the word with a capital letter.
const TAG_NAMES: Record<string, string> = {
  ai: "AI",
  api: "API",
  aspnet: "ASP.NET",
  chromadb: "ChromaDB",
  cli: "CLI",
  cmake: "CMake",
  cpp: "C++",
  csharp: "C#",
  css: "CSS",
  db: "DB",
  dsp: "DSP",
  elevenlabs: "ElevenLabs",
  fastapi: "FastAPI",
  fft: "FFT",
  github: "GitHub",
  howlerjs: "Howler.js",
  html: "HTML",
  http: "HTTP",
  javascript: "JavaScript",
  json: "JSON",
  juce: "JUCE",
  jwt: "JWT",
  mariadb: "MariaDB",
  mongodb: "MongoDB",
  nextjs: "Next.js",
  nodejs: "Node.js",
  nosql: "NoSQL",
  opengl: "OpenGL",
  postgres: "PostgreSQL",
  rest: "REST",
  sdk: "SDK",
  socketio: "Socket.IO",
  sql: "SQL",
  tailwindcss: "Tailwind",
  tonejs: "Tone.js",
  typescript: "TypeScript",
  ui: "UI",
  ux: "UX",
  vst: "VST",
  vst3: "VST3",
};

/** Collapses the spellings of a tag, so "Web-Audio" and "web audio" match. */
export function normalizeTag(tag: string): string {
  return tag.toLowerCase().replaceAll("-", " ");
}

export function formatTagName(tag: string): string {
  return tag
    .replaceAll("-", " ")
    .split(" ")
    .map(
      (word) =>
        TAG_NAMES[word.toLowerCase()] ??
        word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}
