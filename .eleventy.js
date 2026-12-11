module.exports = function(eleventyConfig) {
  // Pass through CSS and images to output directory
  eleventyConfig.addPassthroughCopy({"src/css": "css"});
  eleventyConfig.addPassthroughCopy({"src/images": "images"});
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({ "src/_redirects": "_redirects" });

  // Browser error reporting: bundle src/lib/error-reporting.mjs into _site/js. The Sentry SDK
  // becomes a separate chunk loaded only on the first error. GLITCHTIP_DSN is a Pages build
  // variable (production only); without it the script does nothing.
  eleventyConfig.on("eleventy.after", () => require("esbuild").build({
    entryPoints: ["src/lib/error-reporting.mjs"],
    bundle: true, splitting: true, format: "esm", minify: true,
    outdir: "_site/js",
    define: { GLITCHTIP_DSN: JSON.stringify(process.env.GLITCHTIP_DSN || "") },
    logLevel: "warning",
  }));
  eleventyConfig.addPassthroughCopy({ "src/site.webmanifest": "site.webmanifest" });
  eleventyConfig.addPassthroughCopy({ "src/images/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy({ "src/images/apple-touch-icon.png": "apple-touch-icon.png" });

  // Add date filter for formatting
  eleventyConfig.addFilter("dateFormat", (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  });

  // ISO date format for RSS feeds
  eleventyConfig.addFilter("dateISO", (item) => {
    if (item && item.dateAdded) {
      return item.dateAdded + 'T12:00:00Z';
    }
    return '2025-01-01T12:00:00Z';
  });

  eleventyConfig.addFilter("maxDateAdded", (vs) => vs.reduce((m, v) => (/^\d{4}-\d{2}-\d{2}$/.test(v.dateAdded) && v.dateAdded.length === 10 && v.dateAdded > m ? v.dateAdded : m), ""));
  eleventyConfig.addFilter("isoNow", () => new Date().toISOString().replace(/\.\d{3}Z$/, "Z"));

  // Filter videos by category
  eleventyConfig.addFilter("filterByCategory", (videos, category) => {
    return videos.filter(v => v.category === category);
  });

  // Get featured video
  eleventyConfig.addFilter("getFeatured", (videos) => {
    return videos.find(v => v.featured) || videos[0];
  });

  // Get recent videos (excluding featured)
  eleventyConfig.addFilter("getRecent", (videos, count = 8) => {
    const featured = videos.find(v => v.featured);
    return videos
      .filter(v => !v.featured)
      .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
      .slice(0, count);
  });

  // Get unique categories from videos
  eleventyConfig.addFilter("getCategories", (videos) => {
    const categories = [...new Set(videos.map(v => v.category))];
    return categories.map(slug => ({
      slug,
      name: slug.split('-').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ')
    }));
  });

  // Format category slug to readable name
  eleventyConfig.addFilter("categoryName", (slug) => {
    return slug.split('-').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  });

  // Create collection for category pages
  eleventyConfig.addCollection("categories", function(collectionApi) {
    const videos = require('./src/_data/videos.json');
    const categorySet = new Set(videos.map(v => v.category));
    return [...categorySet].map(slug => ({
      slug,
      name: slug.split('-').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' '),
      videos: videos.filter(v => v.category === slug)
        .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
    }));
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
};
