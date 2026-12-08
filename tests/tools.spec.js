// The deploy guard (scripts/check-paths.mjs) must fail on a broken link and pass a clean build.
import { test, expect } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/check-paths.mjs", import.meta.url));
const run = (cwd) => spawnSync(process.execPath, [script], { cwd, env: { ...process.env, PATH_PREFIX: "/site/" }, encoding: "utf8" });

test("check-paths fails on a doubled prefix and passes once the link is right", () => {
  const dir = mkdtempSync(join(tmpdir(), "check-paths-"));
  mkdirSync(join(dir, "_site", "assets"), { recursive: true });
  writeFileSync(join(dir, "_site", "assets", "logo.svg"), "<svg/>");
  writeFileSync(join(dir, "_site", "index.html"), '<img src="/site/site/assets/logo.svg">');
  const bad = run(dir);
  expect(bad.status).toBe(1);
  expect(bad.stderr).toContain("no such file");
  writeFileSync(join(dir, "_site", "index.html"), '<img src="/site/assets/logo.svg" srcset="/site/assets/logo.svg 1x">');
  expect(run(dir).status).toBe(0);
  rmSync(dir, { recursive: true, force: true });
});
