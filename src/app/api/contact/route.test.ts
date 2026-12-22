import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONTACT_LIMITS } from "@/lib/contact";
import { getWebsiteProfile, type WebsiteProfile } from "@/lib/profile";
import { POST } from "./route";

const send = vi.hoisted(() => vi.fn());

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

vi.mock("@/lib/profile", () => ({ getWebsiteProfile: vi.fn() }));

const VALID = {
  name: "Ada",
  email: "ada@example.com",
  message: "Hello there",
};

function mockRecipient(email: string | null) {
  vi.mocked(getWebsiteProfile).mockResolvedValue({ email } as WebsiteProfile);
}

// The limiter's map outlives each test, so every test gets its own client.
let clientId = 0;

function post(body: unknown, forwardedFor = `client-${clientId}`) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": forwardedFor },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  clientId++;
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("RESEND_FROM_EMAIL", "site@example.com");
  mockRecipient("owner@example.com");
  send.mockResolvedValue({ data: { id: "sent" }, error: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
});

describe("delivery", () => {
  it("sends trimmed fields to the owner with replies going to the sender", async () => {
    const res = await post({
      name: "  Ada ",
      email: " Ada@Example.com ",
      message: " Hello there ",
    });

    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        from: "site@example.com",
        to: "owner@example.com",
        replyTo: "ada@example.com",
        subject: "New Message from Ada",
        text: expect.stringContaining("Message:\nHello there"),
      }),
    );
  });

  it("escapes markup in every field of the HTML body", async () => {
    await post({
      name: `<b>"Ada" & 'Co'</b>`,
      email: "<i>@example.com",
      message: "<script>alert(1)</script>\r\nsecond line",
    });

    const { html } = send.mock.calls[0][0];
    expect(html).toContain(
      "&lt;b&gt;&quot;Ada&quot; &amp; &#39;Co&#39;&lt;/b&gt;",
    );
    expect(html).toContain("&lt;i&gt;@example.com");
    expect(html).toContain(
      "&lt;script&gt;alert(1)&lt;/script&gt;<br>second line",
    );
    expect(html).not.toMatch(/<(b|i|script)>/);
  });

  it("keeps line breaks in the name out of the subject header", async () => {
    await post({ ...VALID, name: "Ada\r\nBcc: victim@example.com" });

    expect(send.mock.calls[0][0].subject).toBe(
      "New Message from Ada Bcc: victim@example.com",
    );
  });

  it("reports failure when Resend rejects the message", async () => {
    send.mockResolvedValue({ data: null, error: { message: "rejected" } });

    expect((await post(VALID)).status).toBe(500);
  });

  it.each(["RESEND_API_KEY", "RESEND_FROM_EMAIL"])(
    "is unavailable without %s",
    async (name) => {
      vi.stubEnv(name, " ");

      expect((await post(VALID)).status).toBe(503);
      expect(send).not.toHaveBeenCalled();
    },
  );

  it("is unavailable without a recipient", async () => {
    mockRecipient(null);

    expect((await post(VALID)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends to CONTACT_EMAIL while Sanity is down", async () => {
    vi.stubEnv("CONTACT_EMAIL", "fallback@example.com");
    vi.mocked(getWebsiteProfile).mockRejectedValue(new Error("offline"));

    expect((await post(VALID)).status).toBe(200);
    expect(send.mock.calls[0][0].to).toBe("fallback@example.com");
  });
});

describe("validation", () => {
  it.each([
    ["malformed JSON", "{"],
    ["a null body", null],
    ["a missing field", { name: "Ada", email: "ada@example.com" }],
    ["a non-string field", { ...VALID, message: { text: "hi" } }],
    ["a blank field", { ...VALID, message: "   " }],
    ["an invalid email", { ...VALID, email: "ada@example" }],
    ["an email with a line break", { ...VALID, email: "a@b.co\nx@y.co" }],
    ["a long name", { ...VALID, name: "a".repeat(CONTACT_LIMITS.name + 1) }],
    [
      "a long email",
      { ...VALID, email: `${"a".repeat(CONTACT_LIMITS.email)}@example.com` },
    ],
    [
      "a long message",
      { ...VALID, message: "a".repeat(CONTACT_LIMITS.message + 1) },
    ],
  ])("rejects %s", async (_case, body) => {
    expect((await post(body)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("accepts a message exactly at the limit", async () => {
    const message = "a".repeat(CONTACT_LIMITS.message);

    expect((await post({ ...VALID, message })).status).toBe(200);
  });
});

describe("rate limiting", () => {
  it("blocks a fourth submission until the window passes", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });

    for (let i = 0; i < 3; i++) {
      expect((await post(VALID)).status).toBe(200);
    }
    expect((await post(VALID)).status).toBe(429);
    expect(send).toHaveBeenCalledTimes(3);

    vi.setSystemTime(Date.now() + 60_001);
    expect((await post(VALID)).status).toBe(200);
  });

  it("counts malformed submissions", async () => {
    for (let i = 0; i < 3; i++) {
      expect((await post("{")).status).toBe(400);
    }

    expect((await post(VALID)).status).toBe(429);
  });

  it("tracks clients by the first forwarded address", async () => {
    for (let i = 0; i < 3; i++) {
      await post(VALID, `203.0.113.1, 10.0.0.${i}`);
    }

    expect((await post(VALID, "203.0.113.1, 10.0.0.9")).status).toBe(429);
    expect((await post(VALID, "203.0.113.2, 10.0.0.9")).status).toBe(200);
  });
});
