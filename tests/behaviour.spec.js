import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { jsonld, digits, noMarks } from "../eleventy.config.js";
import { settle } from "./pages.js";

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("opens, closes with Escape and returns focus to the toggle", async ({ page }) => {
    await page.goto("");
    const toggle = page.locator(".menu-toggle");
    const nav = page.locator("#site-nav");
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();
    await nav.getByRole("link").first().focus();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("works without JavaScript: full menu shown, toggle hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto("");
    await expect(page.locator("#site-nav")).toBeVisible();
    await expect(page.locator(".menu-toggle")).toBeHidden();
    await ctx.close();
  });
});

test("current page is marked in the menu", async ({ page }) => {
  await page.goto("services.html");
  await expect(page.locator('#site-nav a[aria-current="page"]')).toHaveAttribute("href", "/services.html");
  await page.goto("en/");
  await expect(page.locator('#site-nav a[aria-current="page"]')).toHaveAttribute("href", "/en/");
});

test("skip link moves focus to the main content", async ({ page }) => {
  await page.goto("");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("home hero: logo is the h1, loads first, and names the company", async ({ page }) => {
  await page.goto("");
  const logo = page.locator("h1 img");
  await expect(logo).toHaveAttribute("fetchpriority", "high");
  await expect(logo).toHaveAttribute("alt", "شركة الجياد لتنظيم المؤتمرات والمناسبات");
  await page.goto("en/");
  await expect(page.locator("h1 img")).toHaveAttribute("alt", "Al-Jiyad Company for Organizing Conferences & Events");
});

test("Organization JSON-LD parses and carries the real contact details", async ({ page }) => {
  await page.goto("");
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(data["@type"]).toBe("Organization");
  expect(data.email).toBe("aljiyadcompany@gmail.com");
  expect(data.telephone).toBe("+9647806011160");
  expect(data.sameAs).toEqual(["https://www.instagram.com/aljiyad_events/", "https://www.facebook.com/profile.php?id=61593617699672"]);
});

test("jsonld() cannot be broken out of with </script>", () => {
  const out = jsonld({ name: "</script><script>alert(1)</script>" });
  expect(out).not.toMatch(/[<>]/);
  expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
});

test("digits() converts to Arabic-Indic only for Arabic", () => {
  expect(digits(2026, "ar")).toBe("٢٠٢٦");
  expect(digits(2026, "en")).toBe("2026");
});

test("noMarks() drops Arabic diacritics (they float high on the huge tagline) and keeps the letters", () => {
  expect(noMarks("تنظيمٌ يليقُ بالمقام")).toBe("تنظيم يليق بالمقام");
  expect(noMarks("شبكةُ تشرّفنا")).toBe("شبكة تشرفنا");
  expect(noMarks("Events that suit the occasion")).toBe("Events that suit the occasion");
});

test("logo glint sweeps back and forth, and is done within 5 seconds (WCAG 2.2.2)", async ({ page }) => {
  await page.goto("");
  const a = await page.locator(".sheen").evaluate((el) => {
    const s = getComputedStyle(el, "::before");
    return { name: s.animationName, total: parseFloat(s.animationDuration) + parseFloat(s.animationDelay), count: s.animationIterationCount };
  });
  expect(a.name).toBe("sheen");
  expect(a.count).toBe("1");
  expect(a.total).toBeLessThanOrEqual(5);
  const frames = await page.locator(".sheen").evaluate((el) => el.getAnimations({ subtree: true })[0].effect.getKeyframes().length);
  expect(frames).toBeGreaterThanOrEqual(4); // more than one pass
});

test("Arabic content has no PDF presentation forms or Persian look-alike letters", () => {
  const ar = readFileSync(new URL("../src/_data/i18n/ar.json", import.meta.url), "utf8");
  expect(ar).not.toMatch(/[ﭐ-﷿ﹰ-﻿یھک]/);
});

// Pressed-state transform of the first hero button, read while the mouse is held down on it.
async function pressedTransform(page) {
  const btn = page.locator(".hero .btn").first();
  await btn.hover();
  await page.mouse.down();
  await page.waitForTimeout(250);
  const t = await btn.evaluate((el) => getComputedStyle(el).transform);
  await page.mouse.move(2, 2); // release away from the button so the press does not become a click
  await page.mouse.up();
  return t;
}

test("buttons squeeze on press (feedback) and underline on hover (not colour alone)", async ({ page }) => {
  await page.goto("");
  await settle(page);
  expect(await pressedTransform(page)).toMatch(/^matrix\(0\.97/);
  const btn = page.locator(".hero .btn").first();
  await btn.hover();
  expect(await btn.evaluate((el) => getComputedStyle(el).textDecorationLine)).toContain("underline");
});

test("reduced motion: no squeeze, no hero entrance, no travel on revealed sections", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("");
  expect(await pressedTransform(page)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  expect(await page.locator(".hero-logo").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  const hidden = page.locator('[data-state="hidden"]').first();
  await expect(hidden).toHaveCount(1);
  expect(await hidden.evaluate((el) => {
    const target = el.dataset.reveal === "stagger" ? el.firstElementChild : el;
    return getComputedStyle(target).transform;
  })).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  await ctx.close();
});

test("home hero plays its entrance once, without blocking the buttons", async ({ page }) => {
  await page.goto("");
  expect(await page.locator(".hero-logo").evaluate((el) => getComputedStyle(el).animationName)).toBe("rise");
  await page.locator(".hero .btn").first().click({ trial: true, timeout: 1500 });
});

test.describe("scroll reveal", () => {
  test("below-the-fold sections start hidden, arrive when scrolled to, and none stay hidden", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("services.html");
    const pending = page.locator('[data-state="hidden"]');
    expect(await pending.count()).toBeGreaterThan(2);
    // Nothing visible at load is ever hidden.
    const hiddenAboveFold = await page.evaluate(() => [...document.querySelectorAll('[data-state="hidden"]')].filter((el) => el.getBoundingClientRect().top < innerHeight).length);
    expect(hiddenAboveFold).toBe(0);
    for (let y = 0; y < 12; y++) {
      await page.mouse.wheel(0, 700);
      await page.waitForTimeout(120);
    }
    await expect(pending).toHaveCount(0);
  });

  test("stagger gaps shrink, so a group moves as one wave", async ({ page }) => {
    await page.goto("services.html");
    const delays = await page.locator(".steps > li").evaluateAll((lis) => lis.map((li) => parseInt(li.style.getPropertyValue("--d"))));
    const gaps = delays.slice(1).map((d, i) => d - delays[i]);
    expect(gaps.length).toBe(5);
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeLessThanOrEqual(gaps[i - 1]);
    expect(delays.at(-1)).toBeLessThanOrEqual(320);
  });

  test("keyboard focus reveals a pending section at once", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("");
    await expect(page.locator('.cta-row[data-state="hidden"]')).toHaveCount(1);
    await page.locator(".cta-row a").first().focus();
    await expect(page.locator('.cta-row[data-state="hidden"]')).toHaveCount(0);
  });

  test("without JavaScript nothing is hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("services.html");
    await expect(page.locator("[data-state]")).toHaveCount(0);
    await ctx.close();
  });
});

test("home event mosaic: one tall photo beside two wide ones, linking to the work page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  await settle(page);
  const boxes = await page.locator(".mosaic .mat").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  expect(boxes).toHaveLength(3);
  expect(Math.abs(boxes[0].top - boxes[1].top)).toBeLessThan(2);
  expect(Math.abs(boxes[0].bottom - boxes[2].bottom)).toBeLessThan(2); // the first photo spans both rows
  await expect(page.locator(".mosaic ~ .center-note a")).toHaveAttribute("href", /work\.html$/);
});

test("type band is one slim decorative row that slides toward the reading side as you scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [path, sign] of [["", 1], ["en/", -1]]) {
    await page.goto(path);
    await expect(page.locator(".band")).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".band-row")).toHaveCount(1);
    expect(await page.locator(".band-row").evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeLessThanOrEqual(28);
    const x = () => page.locator(".band-row").evaluate((el) => el.getBoundingClientRect().left);
    await page.evaluate(() => scrollTo(0, 300));
    const start = await x();
    await page.evaluate(() => scrollTo(0, 900));
    await expect.poll(async () => Math.sign((await x()) - start)).toBe(sign); // RTL moves right, LTR moves left
  }
});
