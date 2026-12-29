// @ts-check
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import { defineConfig } from "astro/config";
import remarkCollapse from "remark-collapse";
import remarkToc from "remark-toc";
import { SITE } from "./src/site.config";
import { rehypeTables } from "./src/utils/rehypeTables.mjs";
import { remarkLazyLoadImages } from "./src/utils/remarkLazyLoadImages.mjs";

export default defineConfig({
  site: SITE.website,
  // Cloudflare Pages serves directory indexes at the URL with the final slash.
  trailingSlash: "always",
  // Keep HTML spacing between inline elements rather than Astro 7’s JSX default.
  compressHTML: true,
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkToc,
        // @ts-ignore - TypeScript has issues with remark plugin tuple syntax
        [remarkCollapse, { test: "Table of contents" }],
        remarkLazyLoadImages,
      ],
      rehypePlugins: [rehypeTables],
    }),
    shikiConfig: {
      themes: { light: "min-light", dark: "night-owl" },
      wrap: true,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (url) => !["/open-mail/", "/search/"].includes(new URL(url).pathname),
    }),
    react(),
    AstroPWAIntegration({
      registerType: "autoUpdate",
      // The precache glob below already includes the icons and avatar.
      includeManifestIcons: false,
      manifest: {
        name: "Joe Wong",
        short_name: "WS",
        description: SITE.desc,
        theme_color: "#111a19",
        background_color: "#111a19",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "favicon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "favicon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "favicon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      generateSW: {
        navigateFallback: undefined,
        globPatterns: ["**/*.{css,js,html,svg,png,jpg,jpeg,gif,webp,woff,woff2,ttf,eot,ico}"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        suppressWarnings: true,
        navigateFallbackAllowlist: [/^\//],
      },
      experimental: {
        directoryAndTrailingSlashHandler: true,
      },
    }),
  ],
  vite: {
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
});
