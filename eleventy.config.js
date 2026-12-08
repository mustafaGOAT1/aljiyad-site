import { EleventyHtmlBasePlugin } from "@11ty/eleventy";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const FONTS = "node_modules/@fontsource";
// Two families only (slow mobile connections): Amiri 700 for headings, IBM Plex Sans Arabic for body.
// Amiri Arabic is a committed subset in src/assets/fonts (42 KB instead of 100 KB; see README).
const FONT_FILES = {
  [`${FONTS}/amiri/files/amiri-latin-700-normal.woff2`]: "assets/fonts/amiri-latin-700.woff2",
  [`${FONTS}/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2`]: "assets/fonts/plex-arabic-400.woff2",
  [`${FONTS}/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2`]: "assets/fonts/plex-arabic-600.woff2",
  [`${FONTS}/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-400-normal.woff2`]: "assets/fonts/plex-latin-400.woff2",
  [`${FONTS}/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-600-normal.woff2`]: "assets/fonts/plex-latin-600.woff2",
};

// Content hash for ?v= so a new CSS/JS file is fetched as soon as it changes.
export const assetHash = (path) =>
  createHash("sha256").update(readFileSync(new URL(`./src/assets/${path}`, import.meta.url))).digest("hex").slice(0, 10);

// JSON for <script type="application/ld+json">, escaped so no string can close the tag.
export const jsonld = (value) =>
  JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

// Arabic diacritics off, for display type: at very large sizes Amiri sets them high above the letters.
export const noMarks = (value) => String(value).replace(/[\u064B-\u065F\u0670]/g, "");

// Arabic-Indic digits for Arabic pages (as in the brochure); Western digits in English.
export const digits = (value, lang) =>
  lang === "ar" ? String(value).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(value);

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy(FONT_FILES);

  eleventyConfig.addFilter("assetHash", assetHash);
  eleventyConfig.addFilter("jsonld", jsonld);
  eleventyConfig.addFilter("digits", digits);
  eleventyConfig.addFilter("noMarks", noMarks);
  // Keeps a short label on one line (used for the call button text).
  eleventyConfig.addFilter("nbsp", (value) => String(value).replace(/ /g, "\u00A0"));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    pathPrefix: process.env.PATH_PREFIX ?? "/",
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
