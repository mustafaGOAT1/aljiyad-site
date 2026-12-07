// Single source of truth for contact details and site-wide values.
// Contact details are from the company brochure and letterhead (confirmed in both).
export default {
  // Public address of the site. Unknown until a domain is chosen: while empty, canonical/OG/sitemap
  // tags are left out rather than pointing at a made-up URL. Set SITE_URL when publishing.
  url: (process.env.SITE_URL ?? "").replace(/\/$/, ""),

  phoneDisplay: "0780\u00A0601\u00A01160", // non-breaking spaces: the number never wraps
  phoneHref: "tel:+9647806011160",
  email: "aljiyadcompany@gmail.com",
  instagram: "aljiyad_events",
  instagramUrl: "https://www.instagram.com/aljiyad_events/",
  // Owner-supplied share link resolved to the page's permanent address (share links can expire).
  facebookUrl: "https://www.facebook.com/profile.php?id=61593617699672",

  year: new Date().getUTCFullYear(),
};
