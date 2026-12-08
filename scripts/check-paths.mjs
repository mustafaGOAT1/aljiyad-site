// Deploy guard: every local link in the built site must start with PATH_PREFIX and point to a file that exists
// (catches a prefix added twice, e.g. the url filter on top of the HTML base plugin).
// Catches a wrong PATH_PREFIX (e.g. Git Bash on Windows rewriting "/aljiyad-site/" into "C:/Program Files/Git/...").
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const prefix = process.env.PATH_PREFIX ?? "/";
if (!/^\/([\w.-]+\/)*$/.test(prefix)) {
  console.error(`PATH_PREFIX must look like "/" or "/name/", got "${prefix}"`);
  process.exit(1);
}

const files = readdirSync("_site", { recursive: true }).filter((f) => f.endsWith(".html"));
const bad = [];
for (const f of files) {
  const html = readFileSync(join("_site", f), "utf8");
  for (const [, attr, value] of html.matchAll(/\b(href|src|srcset)="([^"]*)"/g)) {
    for (const url of attr === "srcset" ? value.split(",").map((s) => s.trim().split(/\s+/)[0]) : [value]) {
      if (/^(https?:|mailto:|tel:|data:|#)/.test(url) || url === "") continue;
      if (!url.startsWith(prefix)) { bad.push(`${f}: ${attr}="${url}" (missing ${prefix})`); continue; }
      let target = decodeURIComponent(url.slice(prefix.length).split(/[?#]/)[0]);
      if (target === "" || target.endsWith("/")) target += "index.html";
      if (!existsSync(join("_site", target))) bad.push(`${f}: ${attr}="${url}" (no such file)`);
    }
  }
}
if (bad.length) {
  console.error(`${bad.length} link(s) do not start with ${prefix}:\n${bad.slice(0, 20).join("\n")}`);
  process.exit(1);
}
console.log(`${files.length} pages: every local link starts with ${prefix} and points to a real file`);
