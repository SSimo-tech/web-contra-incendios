import type { NextConfig } from "next";

// Los comandos de publicar indican el destino ("pages" o "netlify") y generan una web estática.
const destino = process.env.DESTINO;

const nextConfig: NextConfig = {
  // La exportación estática todavía no admite estas dos opciones.
  cacheComponents: !destino,
  partialPrefetching: !destino,
  ...(destino && {
    output: "export",
    // GitHub Pages sirve la web en una subcarpeta; Netlify, en la raíz.
    basePath: destino === "pages" ? "/web-contra-incendios" : "",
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
