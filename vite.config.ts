import { readFileSync } from "node:fs"
import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

const root = import.meta.dirname
const read = (file: string) => readFileSync(path.resolve(root, file), "utf8")

/** Release dates from the CHANGELOG headings ("## 1.0.0 · 2026-12-20"), for the docs "New" labels. */
const releases = Object.fromEntries(
  [...read("CHANGELOG.md").matchAll(/^## (\d+\.\d+\.\d+) · (\d{4}-\d{2}-\d{2})/gm)].map((m) => [m[1], m[2]]),
)
/** The day of this build (UTC). DENS_BUILD_DATE=YYYY-MM-DD overrides it to preview a later build. */
const buildDate = process.env.DENS_BUILD_DATE ?? new Date().toISOString().slice(0, 10)

// GitHub Pages serves the site from /dens-ui/
export default defineConfig({
  base: process.env.DENS_BASE ?? "/dens-ui/",
  plugins: [react(), tailwindcss()],
  define: {
    __VERSION__: JSON.stringify(JSON.parse(read("package.json")).version),
    __RELEASES__: JSON.stringify(releases),
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  build: {
    chunkSizeWarningLimit: 900,
    // the docs site, plus the dens.fm music landing as its own page
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        music: path.resolve(import.meta.dirname, "music.html"),
      },
    },
  },
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
})
