import { expect, test } from "@playwright/test";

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

test("contact form shows validation errors without sending", async ({
  page,
}) => {
  let submissions = 0;
  // Aborted as well as counted, so a regression here cannot send an email.
  await page.route("**/api/contact", (route) => {
    submissions++;
    return route.abort();
  });
  await page.goto("/contact", { waitUntil: "networkidle" });

  const name = page.getByRole("textbox", { name: "Name" });
  const email = page.getByRole("textbox", { name: "Email" });
  const message = page.getByRole("textbox", { name: "Message" });
  const submit = page.getByRole("button", { name: "Send Message" });
  const validationMessage = (element: HTMLInputElement) =>
    element.validationMessage;

  // The browser reports an error by focusing the first invalid field and
  // showing its validation message there.
  await submit.click();
  await expect(name).toBeFocused();
  expect(await name.evaluate(validationMessage)).not.toBe("");

  await name.fill("Ada");
  await email.fill("not-an-email");
  await message.fill("Hello");
  await submit.click();
  await expect(email).toBeFocused();
  expect(await email.evaluate(validationMessage)).toContain("@");

  expect(submissions).toBe(0);
});

test("a sent message's confirmation is gone on return, but a draft is kept", async ({
  page,
}) => {
  // Fulfilled here, so nothing is sent.
  await page.route("**/api/contact", (route) => route.fulfill({ json: {} }));
  await page.goto("/contact", { waitUntil: "networkidle" });

  const message = page.getByRole("textbox", { name: "Message" });
  const confirmation = page.getByText("Thanks for reaching out!");
  const leaveAndReturn = async () => {
    await page.getByRole("link", { name: "Privacy" }).click();
    await expect(page).toHaveURL("/privacy");
    await page.goBack();
    await expect(message).toBeVisible();
  };

  await page.getByRole("textbox", { name: "Name" }).fill("Ada");
  await page.getByRole("textbox", { name: "Email" }).fill("ada@example.com");
  await message.fill("Hello");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(confirmation).toBeVisible();

  await leaveAndReturn();
  await expect(confirmation).toBeHidden();

  await message.fill("A draft");
  await leaveAndReturn();
  await expect(message).toHaveValue("A draft");
});
