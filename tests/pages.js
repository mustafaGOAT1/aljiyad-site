export const SLUGS = ["", "about.html", "services.html", "trips.html", "work.html", "contact.html"];
export const LOCALES = [
  { code: "ar", dir: "rtl", prefix: "" },
  { code: "en", dir: "ltr", prefix: "en/" },
];
export const PAGES = LOCALES.flatMap((loc) =>
  SLUGS.map((slug) => ({ ...loc, slug, path: loc.prefix + slug, name: `${loc.code}/${slug || "index"}` })),
);
export const CONTACT = {
  tel: "tel:+9647806011160",
  phone: "0780 601 1160",
  email: "mailto:aljiyadcompany@gmail.com",
  instagram: "https://www.instagram.com/aljiyad_events/",
  facebook: "https://www.facebook.com/profile.php?id=61593617699672",
};
// Show every scroll-revealed section and wait until all entrance motion has finished.
export async function settle(page) {
  await page.evaluate(async () => {
    document.querySelectorAll('[data-state="hidden"]').forEach((el) => (el.dataset.state = "shown"));
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = "eager"));
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    await new Promise(requestAnimationFrame);
    await Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline).map((a) => a.finished.catch(() => {})));
  });
}

export const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
