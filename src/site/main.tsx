import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./site.css"
import { App } from "./App"

// A deploy replaces the hashed chunk files, so a tab opened before it fails to load lazy code (the three.js banner
// cat, the music scene) and React renders nothing. Reload once to pick up the new build. The timestamp stops a
// reload loop when a chunk is missing for some other reason.
window.addEventListener("vite:preloadError", (event) => {
  const key = "dens-ui:chunk-reload"
  const last = Number(sessionStorage.getItem(key) ?? 0)
  if (Date.now() - last < 10_000) return
  sessionStorage.setItem(key, String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
