// Second motion layer: page-change transitions, hero opening, scroll-linked depth, drawn gold rules.
import { test, expect, chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { PAGES, settle } from "./pages.js";
import { noMarks } from "../eleventy.config.js";

const css = readFileSync(new URL("../src/assets/css/site.css", import.meta.url), "utf8");
const i18n = (code) => JSON.parse(readFileSync(new URL(`../src/_data/i18n/${code}.json`, import.meta.url), "utf8"));

test("every page has exactly one logo and one current-page marker to carry across page changes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const p of PAGES) {
    await page.goto(p.path);
    const names = await page.evaluate(() =>
      [...document.querySelectorAll("*")].map((el) => getComputedStyle(el).viewTransitionName).filter((n) => n && n !== "none" && n !== "root"),
    );
    expect(names.sort(), p.name).toEqual(["brand", "nav-mark"]);
  }
});

test("page-change motion is switched on only for people who have not asked for reduced motion", () => {
  const vt = css.indexOf("@view-transition");
  expect(vt).toBeGreaterThan(-1);
  expect(css.lastIndexOf("@media (prefers-reduced-motion: no-preference)", vt)).toBeGreaterThan(css.lastIndexOf("}\n}", vt));
});

// Cross-page view transitions need Chromium 126+. The system Chrome used for the rest of the suite is older,
// so this test drives Microsoft Edge when it is installed and is skipped otherwise.
test("moving between pages runs a view transition, except under reduced motion", async ({ baseURL }) => {
  test.slow(); // launches a second browser and up to four fresh contexts: slow on shared CI machines
  let edge;
  try { edge = await chromium.launch({ channel: "msedge" }); } catch { test.skip(true, "Microsoft Edge is not installed"); }
  const navigate = async (reducedMotion) => {
    const ctx = await edge.newContext({ reducedMotion, viewport: { width: 1440, height: 900 }, baseURL });
    const page = await ctx.newPage();
    await page.addInitScript(() => addEventListener("pagereveal", (e) => (window.__vt = !!e.viewTransition)));
    await page.goto("");
    await page.waitForTimeout(400);
    await page.locator('.nav-list a[href="/services.html"]').click();
    await page.waitForURL(/services\.html$/);
    await expect.poll(() => page.evaluate(() => window.__vt)).not.toBeUndefined();
    const ran = await page.evaluate(() => window.__vt);
    await ctx.close();
    return ran;
  };
  try {
    // The browser may skip a transition on a cold first navigation; one of three must run.
    const runs = [];
    for (let i = 0; i < 3 && !runs.includes(true); i++) runs.push(await navigate("no-preference"));
    expect(runs).toContain(true);
    expect(await navigate("reduce")).toBe(false);
  } finally {
    await edge.close();
  }
});

test("skyline is drawn by a gold pen as the page scrolls: ground first, then the gate, then outward", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  const sky = page.locator(".hero .skyline");
  await expect(sky).toHaveAttribute("aria-label", i18n("ar").img.skyline);
  await expect(sky.locator(".sk-pen")).toHaveAttribute("aria-hidden", "true");
  const drawn = (part) => sky.locator(`.sk-pen-${part}`).evaluate((el) => {
    const p = el.matches("path") ? el : el.querySelector("path");
    return 1 - parseFloat(getComputedStyle(p).strokeDashoffset);
  });
  const art = () => sky.evaluate((el) => +getComputedStyle(el, "::before").opacity);
  const at = async (vh) => { await page.evaluate((vh) => scrollTo(0, innerHeight * vh / 100), vh); await page.waitForTimeout(150); };
  await at(0);
  expect(await drawn("ground")).toBeLessThan(0.05); // nothing drawn before scrolling
  expect(await art()).toBeLessThan(0.05);
  await at(10);
  expect(await drawn("ground")).toBeGreaterThan(await drawn("gate"));
  expect(await drawn("gate")).toBeGreaterThan(await drawn("palms-a"));
  await at(60);
  expect(await drawn("palms-a")).toBeCloseTo(1, 2); // every line drawn, and the real art in place
  expect(await art()).toBeCloseTo(1, 2);
  await page.goto("trips.html");
  await expect(page.locator(".page-head .skyline .sk-pen")).toHaveCount(1);
});

test("tagline reads the same after being split into words", async ({ page }) => {
  await page.goto("");
  await expect(page.locator(".hero .tagline")).toHaveText(noMarks(i18n("ar").meta.tagline));
  expect(await page.locator(".hero .tagline .w").count()).toBeGreaterThan(1);
  await page.goto("en/");
  await expect(page.locator(".hero .tagline")).toHaveText(i18n("en").meta.tagline);
});

test("hero copy and buttons are fully visible at the top, and drift away only once scrolled past", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  await settle(page);
  const opacity = () => page.locator(".hero-inner").evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await opacity()).toBe(1);
  expect(await page.locator(".hero .actions").evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await page.evaluate(() => scrollTo(0, innerHeight * 0.3));
  await page.waitForTimeout(100);
  expect(await opacity()).toBe(1); // still being read: untouched
  await page.evaluate(() => scrollTo(0, innerHeight * 0.95));
  await page.waitForTimeout(100);
  expect(await opacity()).toBeLessThan(0.5);
});

test("reduced motion: no scroll-linked motion, no page-change names, no frame opening", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("");
  const scrollLinked = await page.evaluate(() => document.getAnimations().filter((a) => a.timeline !== document.timeline).length);
  expect(scrollLinked).toBe(0);
  expect(await page.locator(".brand").evaluate((el) => getComputedStyle(el).viewTransitionName)).toBe("none");
  expect(await page.locator(".hero").evaluate((el) => getComputedStyle(el, "::before").animationName)).toBe("none");
  await expect(page.locator(".hero .sk-pen")).toBeHidden(); // no pen: the finished skyline shows at once
  expect(await page.locator(".hero .skyline").evaluate((el) => +getComputedStyle(el, "::before").opacity)).toBe(1);
  expect(await page.locator(".sheen").evaluate((el) => getComputedStyle(el, "::before").animationName)).toBe("none");
  await ctx.close();
});

test("gold card rules draw in when their group arrives, and are whole afterwards", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  const rule = () => page.locator(".clients li").first().evaluate((el) => getComputedStyle(el, "::before").transform);
  await expect(page.locator('.clients[data-state="hidden"]')).toHaveCount(1);
  expect(await rule()).toMatch(/^matrix\(0, 0, 0, 1/);
  await settle(page);
  expect(await rule()).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
});

test("photos settle inside their frame: the zoom never spills over the mat", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("work.html");
  const frames = page.locator(".mat .ph");
  expect(await frames.count()).toBeGreaterThan(0);
  expect(await frames.first().evaluate((el) => getComputedStyle(el).overflow)).toBe("hidden");
});
