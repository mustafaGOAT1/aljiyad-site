// Regression tests for antislop audit 001 (anti-slop/audit-001-2026-12-07.md).
import { test, expect } from "@playwright/test";
import { PAGES, settle } from "./pages.js";

// Visible links and buttons that stand alone (not inside a sentence) and are smaller than 44 x 44 px.
async function smallTargets(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("a[href], button")]
      .filter((el) => el.offsetParent && !el.closest("p, .skip-link") && !el.classList.contains("skip-link"))
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { text: el.textContent.trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) };
      })
      .filter(({ w, h }) => w < 44 || h < 44),
  );
}

test.describe("1 (R-03): tap targets are at least 44 x 44 px", () => {
  for (const p of PAGES) {
    test(`${p.name} at 375 px with the menu open`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(p.path);
      await page.locator(".menu-toggle").click();
      await settle(page);
      expect(await smallTargets(page)).toEqual([]);
    });
  }
  test("desktop header and footer at 1440 px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("contact.html");
    await settle(page);
    expect(await smallTargets(page)).toEqual([]);
  });
});

// WCAG relative luminance and contrast ratio.
const lum = ([r, g, b]) => {
  const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

test("2 (R-25): small gold text stays >= 4.5:1 over the lightest line of the navy pattern", async ({ page }) => {
  await page.goto("work.html");
  await settle(page);
  const { lightest, colours } = await page.evaluate(async () => {
    const img = new Image();
    img.src = "/assets/img/pattern-navy.webp";
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let best = [0, 0, 0], bestSum = -1;
    for (let i = 0; i < d.length; i += 4) {
      const s = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      if (s > bestSum) { bestSum = s; best = [d[i], d[i + 1], d[i + 2]]; }
    }
    const rgb = (el) => getComputedStyle(el).color.match(/\d+/g).slice(0, 3).map(Number);
    return {
      lightest: best,
      colours: {
        footerLabel: rgb(document.querySelector(".contact-list dt")),
        currentNav: rgb(document.querySelector('.nav-list a[aria-current="page"]')),
        panelLabel: rgb(document.querySelector(".panel .kicker-light")),
      },
    };
  });
  for (const [name, c] of Object.entries(colours)) {
    expect(contrast(c, lightest), `${name} rgb(${c}) on rgb(${lightest})`).toBeGreaterThanOrEqual(4.5);
  }
});

test("3 (R-39): nav links show a non-colour hover cue; 4: controls show the pointer cursor", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  const link = page.locator('.nav-list a:not([aria-current])').first();
  await link.hover();
  await page.waitForTimeout(300);
  expect(await link.evaluate((el) => getComputedStyle(el, "::after").transform)).toMatch(/^matrix\(1, 0, 0, 1/);
  for (const sel of ['.nav-list a', '.btn', '.lang-switch', 'footer a']) {
    expect(await page.locator(sel).first().evaluate((el) => getComputedStyle(el).cursor), sel).toBe("pointer");
  }
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.locator(".menu-toggle").evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
});

test("6 + 8 (R-14, R-05): no wall of identical cards", async ({ page }) => {
  await page.goto("");
  await expect(page.locator(".why > li").first()).toHaveClass(/why-lead/);
  await expect(page.locator(".why .card, .numbered-grid")).toHaveCount(0);
  await page.goto("services.html");
  await expect(page.locator(".card-grid")).toHaveCount(1); // only the six event types stay as cards
  await expect(page.locator(".steps .card")).toHaveCount(0);
  await expect(page.locator("ul.ruled")).toHaveCount(1);
  await page.goto("about.html");
  await expect(page.locator("ul.ruled.ruled-3 > li")).toHaveCount(6);
});

test("7 (R-09): inner page titles carry no redundant eyebrow label", async ({ page }) => {
  for (const p of PAGES.filter((x) => x.slug)) {
    await page.goto(p.path);
    await expect(page.locator(".page-head .kicker"), p.name).toHaveCount(0);
  }
});

test("9 (R-15): home hero offers a quotation and a direct call", async ({ page }) => {
  await page.goto("");
  const btns = page.locator(".hero .actions a");
  await expect(btns.nth(0)).toHaveAttribute("href", "/contact.html");
  await expect(btns.nth(0)).toHaveText("اطلب عرض سعر");
  await expect(btns.nth(1)).toHaveAttribute("href", "tel:+9647806011160");
  await page.goto("en/");
  await expect(page.locator(".hero .actions a").first()).toHaveText("Request a quotation");
});
