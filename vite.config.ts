import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["tabasamu-icon.svg"],
      manifest: {
        name: "Tabasamu Dental Care",
        short_name: "Tabasamu",
        description: "Huduma na elimu ya afya ya kinywa Tanzania",
        theme_color: "#087f79",
        background_color: "#f5fbfa",
        display: "standalone",
        start_url: "/",
        icons: [{ src: "/tabasamu-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
      },
      workbox: { navigateFallback: "/index.html", globPatterns: ["**/*.{js,css,html,svg,png,webp}"] }
    })
  ],
  server: { host: true }
});