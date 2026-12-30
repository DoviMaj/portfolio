module.exports = {
  // The pictures are already WebP files in the size they are shown.
  images: { unoptimized: true },
  // Keeps every page out of search results.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};
