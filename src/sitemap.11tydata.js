// The sitemap needs absolute URLs, so it is only built once SITE_URL (the real domain) is set.
export default {
  eleventyComputed: {
    permalink: (data) => (data.site.url ? "/sitemap.xml" : false),
  },
};
