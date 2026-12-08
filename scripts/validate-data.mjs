// Content checks before every build:
// - Arabic and English files have exactly the same keys and list lengths (and so do the client lists);
// - no empty strings and no em dashes;
// - the Arabic text uses standard letters, not the PDF "presentation forms" or Persian look-alikes
//   that appear when text is copied out of the brochure PDF (they break search and copy-paste).
import { readFileSync } from "node:fs";
import clients from "../src/_data/clients.js";

const read = (p) => JSON.parse(readFileSync(new URL(`../src/_data/${p}`, import.meta.url), "utf8"));
const errors = [];

function shape(v) {
  if (Array.isArray(v)) return v.map(shape);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])]));
  return typeof v;
}
function walkStrings(v, path, fn) {
  if (typeof v === "string") return fn(v, path);
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walkStrings(x, `${path}.${k}`, fn);
}

export const BAD_ARABIC = /[ﭐ-﷿ﹰ-﻿یھک]/;

const ar = read("i18n/ar.json");
const en = read("i18n/en.json");
if (JSON.stringify(shape(ar)) !== JSON.stringify(shape(en))) errors.push("i18n/ar.json and i18n/en.json do not have the same keys and list lengths");
if (clients.ar.length !== clients.en.length) errors.push("clients.js: the ar and en lists differ in length");
for (const [name, dict] of [["ar", ar], ["en", en]]) {
  walkStrings(dict, name, (s, path) => {
    if (s.includes("—")) errors.push(`${path}: contains an em dash`);
    if (!s.trim()) errors.push(`${path}: empty string`);
    const bad = s.match(BAD_ARABIC);
    if (bad) errors.push(`${path}: non-standard Arabic character U+${bad[0].codePointAt(0).toString(16).toUpperCase()} (copied from the PDF?)`);
  });
}

if (errors.length) { console.error(errors.map((e) => `  x ${e}`).join("\n")); process.exit(1); }
console.log("Data OK");
