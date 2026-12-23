import type { NextConfig } from "next";

// "npm run publicar" activa este modo: genera una web estática para GitHub Pages.
const paraPages = process.env.GITHUB_PAGES === "1";

const nextConfig: NextConfig = {
  // La exportación estática todavía no admite estas dos opciones.
  cacheComponents: !paraPages,
  partialPrefetching: !paraPages,
  ...(paraPages && {
    output: "export",
    basePath: "/web-contra-incendios",
    images: { unoptimized: true },
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
