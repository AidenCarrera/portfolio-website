import { Resend } from "resend";
import { CONTACT_LIMITS } from "@/lib/contact";
import { getWebsiteProfile } from "@/lib/profile";

const RATE_WINDOW_MS = 60_000;
const MAX_SENDS_PER_WINDOW = 3;

// Counts live in memory, so each server instance keeps its own and forgets
// them when it restarts.
const recentSends = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  // Sweeping on every call keeps the map to the IPs of the last minute.
  for (const [trackedIp, { resetAt }] of recentSends) {
    if (now > resetAt) {
      recentSends.delete(trackedIp);
    }
  }

  const entry = recentSends.get(ip) ?? {
    count: 0,
    resetAt: now + RATE_WINDOW_MS,
  };
  entry.count++;
  recentSends.set(ip, entry);
  return entry.count > MAX_SENDS_PER_WINDOW;
}

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

/** The trimmed fields, or null unless every one is filled in and valid. */
function parseMessage(body: unknown) {
  const { name, email, message } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string"
  ) {
    return null;
  }

  const fields = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    message: message.trim(),
  };
  const isValid =
    fields.name &&
    fields.name.length <= CONTACT_LIMITS.name &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) &&
    fields.email.length <= CONTACT_LIMITS.email &&
    fields.message &&
    fields.message.length <= CONTACT_LIMITS.message;
  return isValid ? fields : null;
}

/** The address set in Sanity, or CONTACT_EMAIL if there is none or Sanity is
 *  down: an outage there should not cost a message. */
async function getRecipient(): Promise<string | null> {
  try {
    return (await getWebsiteProfile()).email;
  } catch {
    return process.env.CONTACT_EMAIL?.trim() || null;
  }
}

function fail(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    return fail(503, "Contact form delivery is not configured.");
  }

  // Checked before the body, so malformed requests count towards the limit too.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (isRateLimited(ip ?? "unknown")) {
    return fail(429, "Too many submissions. Please wait before trying again.");
  }

  const fields = parseMessage(await request.json().catch(() => null));
  if (!fields) {
    return fail(400, "Name, email, or message is missing or invalid.");
  }

  const to = await getRecipient();
  if (!to) {
    return fail(503, "Contact form recipient is not configured.");
  }

  const { name, email, message } = fields;
  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    replyTo: email,
    subject: `New Message from ${name.replace(/[\r\n]+/g, " ")}`,
    text: `New Portfolio Submission\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    html: `
      <div style="font-family: sans-serif; color: #333; max-width: 600px;">
        <h2 style="color: #000;">New Portfolio Submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Message:</strong></p>
        <div style="background: #f4f4f4; padding: 15px; border-radius: 5px;">
          ${escapeHtml(message).replace(/\r?\n/g, "<br>")}
        </div>
      </div>
    `,
  });
  if (error) {
    console.error("Resend rejected a contact message:", error);
    return fail(500, "Failed to send email.");
  }

  return Response.json({ success: true });
}
