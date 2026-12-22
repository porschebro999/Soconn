import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Pictures and films stay in the visitor's browser for a day, then refresh in the background: by default every one
     of them is asked for again on every page. public/_headers says the same for Cloudflare, which serves them itself.
     Not in development, where a replaced picture has to show at once. */
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{
      source: "/:file*(webp|jpg|png|mp4)",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
    }];
  },
};

export default nextConfig;
