// Rebuild the link card with the app's own fonts, marks and recall curve.
// Run from the project root with node scripts/render-preview.mjs.
import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const asset = async (path, type) =>
  `data:${type};base64,${await readFile("public/" + path, "base64")}`;
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL ?? "chrome",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(`<!doctype html>
    <style>
      ${await readFile("public/theme.css", "utf8")}
      @font-face {
        font-family: "Bricolage Grotesque";
        src: url("${await asset("fonts/bricolage-grotesque.woff2", "font/woff2")}");
        font-weight: 200 800;
      }
      body { margin: 0; padding: 68px 84px; background: var(--story-ground); color: var(--story-ink) }
      header { display: flex; align-items: center; gap: 16px }
      h1 { margin: 56px 0 52px; font: 550 92px/1.04 "Bricolage Grotesque"; letter-spacing: -.035em }
      svg { display: block; width: 100%; fill: none; stroke-linecap: round }
      circle { fill: var(--marigold) }
    </style>
    <header>
      <img height="68" src="${await asset("brand/oftly-icon-paper.svg", "image/svg+xml")}">
      <img height="78" src="${await asset("brand/oftly-wordmark-paper.svg", "image/svg+xml")}">
    </header>
    <h1>One card.<br>A longer-lasting memory.</h1>
    <svg viewBox="0 0 1000 140">
      <path d="M225 95C348 137 520 132 992 132" stroke="currentColor" opacity=".55" stroke-width="3" stroke-dasharray="6 12"/>
      <path d="M8 10C65 18 105 85 225 95V10C340 13 445 60 578 62V10C724 10 850 34 992 34" stroke="var(--marigold)" stroke-width="5"/>
      <circle cx="8" cy="10" r="7"/><circle cx="225" cy="10" r="8"/><circle cx="578" cy="10" r="10"/>
    </svg>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/brand/oftly-preview.png" });
} finally {
  await browser.close();
}
