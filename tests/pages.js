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
export const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
