import { test, expect, type Page } from "@playwright/test";

async function expectControlsToFit(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  const clipped = await page
    .locator("button:visible:not(.library-item), a.primary:visible")
    .evaluateAll((buttons) =>
      buttons
        .filter(
          (button) =>
            getComputedStyle(button).whiteSpace !== "nowrap" ||
            button.scrollWidth > button.clientWidth + 1,
        )
        .map((button) => button.textContent),
    );
  expect(clipped).toEqual([]);
}

test("keyboard users can complete the trial with enlarged text on a narrow phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#welcome");
  const reveal = page.getByRole("button", { name: "Reveal answer" });
  await expect(reveal).toBeVisible();
  await page.evaluate(() => (document.documentElement.style.fontSize = "30px"));
  await expectControlsToFit(page);
  await reveal.focus();
  await expect(reveal).toHaveCSS("outline-style", "solid");
  await reveal.press("Enter");
  await expect(
    page.getByText("The Pacific Ocean.", { exact: true }),
  ).toBeVisible();
  await expectControlsToFit(page);
  await page.getByRole("button", { name: "I remembered" }).press("Enter");
  await page
    .getByRole("button", { name: "Set up my study plan" })
    .press("Enter");
  await expect(
    page.getByRole("heading", { name: "What are you studying for?" }),
  ).toBeFocused();
  await expectControlsToFit(page);
  await page.goto("/#account");
  await expect(
    page.getByRole("button", {
      name: "Continue on this device without an account",
    }),
  ).toBeVisible();
  await expectControlsToFit(page);
  await page.goto("/#progress");
  await expect(page.locator(".week-chart")).toBeVisible();
  await expectControlsToFit(page);
});

test("both public HTML pages point to the deployed sharing asset", async ({
  page,
}) => {
  for (const route of ["/", "/privacy.html"]) {
    await page.goto(route);
    const origin = "https://oftly.vivantaneja.com";
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      origin + route,
    );
    const asset = "/brand/oftly-preview.png";
    for (const selector of [
      'meta[property="og:image"]',
      'meta[name="twitter:image"]',
    ]) {
      await expect(page.locator(selector)).toHaveAttribute(
        "content",
        origin + asset,
      );
    }
    const size = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, asset);
    expect(size).toEqual([1200, 630]);
  }
});
