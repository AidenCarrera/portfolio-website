import { expect, test, type Page } from "@playwright/test";

// Home, About, and Resume take their heading from Sanity when it is configured,
// so for those any heading will do.
const PAGES = [
  { path: "/", heading: /\S/ },
  { path: "/about", heading: /\S/ },
  { path: "/projects", heading: "Projects" },
  { path: "/resume", heading: /\S/ },
  { path: "/music", heading: "Music" },
  { path: "/contact", heading: "Get In Touch" },
];

for (const { path, heading } of PAGES) {
  test(`${path} loads with its heading and no console errors`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(message.text());
      }
    });
    page.on("pageerror", (error) => errors.push(error.message));
    // Vercel serves its analytics scripts only on a deployment.
    await page.route("**/_vercel/**", (route) =>
      route.fulfill({ contentType: "text/javascript", body: "" }),
    );

    // Idle rather than loaded, so errors from hydration are caught too.
    const response = await page.goto(path, { waitUntil: "networkidle" });

    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: heading }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("an unknown project is a 404", async ({ page }) => {
  // A new address each run, since the first visit is the one that could fail.
  const response = await page.goto(`/projects/unknown-${Date.now()}`);

  expect(response?.status()).toBe(404);
  await expect(page.getByText("Page not found")).toBeVisible();
});

test("mobile menu opens and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // The menu button does nothing until the page has hydrated.
  await page.goto("/", { waitUntil: "networkidle" });

  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(menu).toBeVisible();

  await menu.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL("/projects");
  await expect(
    page.getByRole("heading", { level: 1, name: "Projects" }),
  ).toBeVisible();
  await expect(menu).toBeHidden();
});

test("a link clicked just below the top of a page opens the next at its top", async ({
  page,
}) => {
  await page.goto("/contact", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 40));
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Projects" })
    .click();

  await expect(page).toHaveURL("/projects");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test.describe("contact form", () => {
  const field = (page: Page, name: string) =>
    page.getByRole("textbox", { name });
  const submit = (page: Page) =>
    page.getByRole("button", { name: "Send Message" }).click();

  async function sendMessage(page: Page) {
    await field(page, "Name").fill("Ada");
    await field(page, "Email").fill("ada@example.com");
    await field(page, "Message").fill("Hello");
    await submit(page);
  }

  async function leaveAndReturn(page: Page) {
    await page.getByRole("link", { name: "Privacy" }).click();
    await expect(page).toHaveURL("/privacy");
    await page.goBack();
    await expect(field(page, "Message")).toBeVisible();
  }

  test.beforeEach(async ({ page }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });
  });

  test("shows validation errors without sending", async ({ page }) => {
    let submissions = 0;
    // Aborted as well as counted, so a regression here cannot send an email.
    await page.route("**/api/contact", (route) => {
      submissions++;
      return route.abort();
    });
    const validationMessage = (element: HTMLInputElement) =>
      element.validationMessage;

    // The browser reports an error by focusing the first invalid field and
    // showing its validation message there.
    await submit(page);
    await expect(field(page, "Name")).toBeFocused();
    expect(await field(page, "Name").evaluate(validationMessage)).not.toBe("");

    await field(page, "Name").fill("Ada");
    await field(page, "Email").fill("not-an-email");
    await field(page, "Message").fill("Hello");
    await submit(page);
    await expect(field(page, "Email")).toBeFocused();
    expect(await field(page, "Email").evaluate(validationMessage)).toContain(
      "@",
    );

    expect(submissions).toBe(0);
  });

  test("drops its confirmation on return, but keeps a draft", async ({
    page,
  }) => {
    // Fulfilled here, so nothing is sent.
    await page.route("**/api/contact", (route) => route.fulfill({ json: {} }));
    const confirmation = page.getByText("Thanks for reaching out!");

    await sendMessage(page);
    await expect(confirmation).toBeVisible();
    await expect(field(page, "Message")).toHaveValue("");

    await leaveAndReturn(page);
    await expect(confirmation).toBeHidden();

    await field(page, "Message").fill("A draft");
    await leaveAndReturn(page);
    await expect(field(page, "Message")).toHaveValue("A draft");
  });

  test("keeps a message that failed to send", async ({ page }) => {
    await page.route("**/api/contact", (route) =>
      route.fulfill({ status: 500 }),
    );
    const failure = page.getByText("Something went wrong");

    await sendMessage(page);
    await expect(failure).toBeVisible();
    await expect(field(page, "Name")).toHaveValue("Ada");
    await expect(field(page, "Message")).toHaveValue("Hello");
    await expect(page.getByText("5 / 1000")).toBeVisible();

    await leaveAndReturn(page);
    await expect(failure).toBeHidden();
    await expect(field(page, "Message")).toHaveValue("Hello");
  });
});
