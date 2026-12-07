import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { jsonld, digits } from "../eleventy.config.js";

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

test("Arabic content has no PDF presentation forms or Persian look-alike letters", () => {
  const ar = readFileSync(new URL("../src/_data/i18n/ar.json", import.meta.url), "utf8");
  expect(ar).not.toMatch(/[ﭐ-﷿ﹰ-﻿یھک]/);
});

test("reduced motion: no transitions on buttons", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("");
  const duration = await page.locator(".btn").first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(duration).toMatch(/^0s/);
  await ctx.close();
});
