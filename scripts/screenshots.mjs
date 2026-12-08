// Full-page screenshots of every page (AR + EN) at phone and desktop width, for visual review.
// Needs a build and a running server:  npm run build && npm run serve  (then, in another terminal)
//   node scripts/screenshots.mjs [outDir] [baseUrl]
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { settle } from "../tests/pages.js";

const out = process.argv[2] ?? "screenshots";
const base = process.argv[3] ?? "http://127.0.0.1:8080/";
const pages = process.env.PAGES ? process.env.PAGES.split(",") : ["", "about.html", "services.html", "trips.html", "work.html", "contact.html"];
const widths = (process.env.WIDTHS ?? "375,1440").split(",").map(Number);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
for (const lang of ["", "en/"]) {
  for (const p of pages) {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(base + lang + p, { waitUntil: "networkidle" });
      // Full-page shots never scroll, so load lazy images up front.
      await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = "eager")));
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      await settle(page); // full-page shots never scroll: reveal everything and let motion finish
      const name = `${lang ? "en" : "ar"}-${(p || "index").replace(".html", "")}-${width}.png`;
      await page.screenshot({ path: `${out}/${name}`, fullPage: true });
      await page.close();
      console.log(name);
    }
  }
}
await browser.close();
