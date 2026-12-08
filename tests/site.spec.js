import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PAGES, VIEWPORTS, CONTACT, settle } from "./pages.js";

// Console errors include CSP violations, so this also proves nothing loads from outside.
function watchErrors(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

for (const p of PAGES) {
  test.describe(p.name, () => {
    test("document basics: lang, dir, one h1, title, description, no console errors", async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(p.path);
      expect(res.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", p.code);
      await expect(page.locator("html")).toHaveAttribute("dir", p.dir);
      await expect(page.locator("h1")).toHaveCount(1);
      expect((await page.title()).length).toBeGreaterThan(15);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{70,}/);
      // No domain yet: no canonical pointing at a made-up URL.
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      expect(errors, "console errors / CSP violations").toEqual([]);
    });

    test("links: internal links resolve, contact links are the real ones", async ({ page, request }) => {
      await page.goto(p.path);
      const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs.filter((h) => h === "#" || h === "")).toEqual([]);
      for (const h of hrefs.filter((h) => h.startsWith("tel:"))) expect(h).toBe(CONTACT.tel);
      for (const h of hrefs.filter((h) => h.startsWith("mailto:"))) expect(h).toBe(CONTACT.email);
      const external = hrefs.filter((h) => /^https?:/.test(h));
      expect(external.every((h) => h === CONTACT.instagram || h === CONTACT.facebook), external.join(", ")).toBe(true);
      for (const h of [...new Set(hrefs.filter((h) => h.startsWith("/")))]) {
        expect((await request.get(h)).status(), h).toBe(200);
      }
    });

    test("language switch points to the same page in the other language", async ({ page }) => {
      await page.goto(p.path);
      const sw = page.locator(".lang-switch");
      const other = p.code === "ar" ? `/en/${p.slug}` : `/${p.slug}`;
      await expect(sw).toHaveAttribute("href", other);
      await expect(sw).toHaveAttribute("lang", p.code === "ar" ? "en" : "ar");
    });

    for (const vp of VIEWPORTS) {
      test(`no horizontal scroll at ${vp.width}px`, async ({ page }) => {
        await page.setViewportSize(vp);
        await page.goto(p.path);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test("axe: no WCAG 2.2 A/AA violations (all sections revealed, motion settled)", async ({ page }) => {
      await page.goto(p.path);
      await page.evaluate(() => document.fonts.ready);
      await settle(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });

    test("images: every image has alt, loads, and only the hero loads eagerly", async ({ page }) => {
      await page.goto(p.path);
      const imgs = page.locator("main img, footer img");
      for (const img of await imgs.all()) {
        expect(await img.getAttribute("alt"), await img.getAttribute("src")).not.toBeNull();
        if (!(await img.evaluate((el) => el.closest(".hero-logo")))) await expect(img).toHaveAttribute("loading", "lazy");
      }
      await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = "eager")));
      await page.waitForLoadState("networkidle");
      // networkidle can come before decoding ends on a photo-heavy page; a broken image still fails below.
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
      const broken = await page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
      expect(broken).toEqual([]);
    });
  });
}

test("copy: no em dashes and no placeholder text on any page", async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p.path);
    const text = await page.locator("body").innerText();
    expect(text, p.name).not.toContain("—");
    expect(text, p.name).not.toMatch(/lorem|ipsum|placeholder|TODO|example\.com|\+?000/i);
  }
});

test("contact details appear exactly as in the brochure, plus the owner's Facebook page", async ({ page }) => {
  for (const path of ["contact.html", "en/contact.html"]) {
    await page.goto(path);
    const text = (await page.locator("main").innerText()).replace(/ /g, " ");
    expect(text).toContain(CONTACT.phone);
    expect(text).toContain("aljiyadcompany@gmail.com");
    expect(text).toContain("@aljiyad_events");
    await expect(page.locator(`main a[href="${CONTACT.facebook}"]`)).toHaveCount(1);
  }
});

test("phone and email read left-to-right inside Arabic text", async ({ page }) => {
  await page.goto("");
  const dirs = await page.locator('footer a[href^="tel:"], footer a[href^="mailto:"]').evaluateAll((as) => as.map((a) => a.getAttribute("dir")));
  expect(dirs).toEqual(["ltr", "ltr"]);
});

test("Arabic pages use Arabic-Indic numbers in step markers, English uses Western", async ({ page }) => {
  await page.goto("services.html");
  await expect(page.locator(".steps .num").first()).toHaveText("١");
  await page.goto("en/services.html");
  await expect(page.locator(".steps .num").first()).toHaveText("1");
});

test("404 page is served for unknown URLs, bilingual and noindex", async ({ page }) => {
  const res = await page.goto("does-not-exist.html");
  expect(res.status()).toBe(404);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator('[lang="en"]').first()).toBeVisible();
});

test("no sitemap until the real domain is set", async ({ request }) => {
  expect((await request.get("sitemap.xml")).status()).toBe(404);
  expect(await (await request.get("robots.txt")).text()).not.toContain("Sitemap:");
});

test("about page uses the director title the owner confirmed (المديرة العامة)", async ({ page }) => {
  await page.goto("about.html");
  await expect(page.locator("main")).toContainText("كلمة المديرة العامة");
  await expect(page.locator("main")).not.toContainText("المدير المفوض");
  await page.goto("en/about.html");
  await expect(page.locator("main")).toContainText("general manager");
});

test("logo is the sharp vector version everywhere", async ({ page }) => {
  await page.goto("");
  const srcs = await page.locator("header img, h1 img, footer img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src")));
  expect(srcs.length).toBe(3);
  for (const s of srcs) expect(s).toBe("/assets/img/logo-light.svg");
});
