import * as React from "react"

/* ---------- hash router (works on GitHub Pages without 404 tricks) ---------- */
export function readPath() {
  const h = window.location.hash.replace(/^#/, "")
  return h.startsWith("/") ? h : "/"
}
function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb)
  // Going back to an address with another query (`?pro`) fires no hashchange, only popstate.
  window.addEventListener("popstate", cb)
  return () => {
    window.removeEventListener("hashchange", cb)
    window.removeEventListener("popstate", cb)
  }
}
export function usePath() {
  return React.useSyncExternalStore(subscribe, readPath, () => "/")
}
export function href(path: string) {
  return `#${path}`
}

export function Link({ to, ...props }: Omit<React.ComponentProps<"a">, "href"> & { to: string }) {
  return <a href={href(to)} {...props} />
}

/* ---------- theme ---------- */
type Theme = "light" | "dark"
function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}
const themeListeners = new Set<() => void>()
export function setTheme(t: Theme) {
  document.documentElement.classList.toggle("dark", t === "dark")
  try {
    localStorage.setItem("dens-theme", t)
  } catch {
    /* storage unavailable */
  }
  themeListeners.forEach((l) => l())
}
export function useTheme() {
  return React.useSyncExternalStore(
    (cb) => {
      themeListeners.add(cb)
      return () => themeListeners.delete(cb)
    },
    currentTheme,
    () => "light" as Theme
  )
}

/* ---------- copy ---------- */
export function useCopy(timeout = 1600) {
  const [copied, setCopied] = React.useState(false)
  const copy = React.useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        window.setTimeout(() => setCopied(false), timeout)
      } catch {
        setCopied(false)
      }
    },
    [timeout]
  )
  return { copied, copy }
}

export const REGISTRY_URL = "https://dendense.github.io/dens-ui/r"
export const REPO_URL = "https://github.com/dendense/dens-ui"

/** The released version of the kit, from package.json at build time. */
export const VERSION = __VERSION__

/** How long a docs item keeps its "New" label after the release that added it. */
const NEW_FOR_MONTHS = 1

function semver(v: string) {
  return v.split(".").map((n) => Number(n) || 0)
}

function compareVersions(a: string, b: string) {
  const x = semver(a)
  const y = semver(b)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

/** YYYY-MM-DD plus whole calendar months; Jan 31 plus one month is Feb 28 (or 29). */
function addMonths(day: string, months: number) {
  const [y, m, d] = day.split("-").map(Number)
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10)
}

/**
 * A docs item shows "New" for one month after the release that added it,
 * counted from that release's date in CHANGELOG.md and checked on the day the
 * site is built, so the label drops on the first GitHub Pages build after the
 * month is up. An item whose release has no date yet (not released) is new.
 */
export function isNew(since?: string, today: string = __BUILD_DATE__) {
  if (!since) return false
  const released = __RELEASES__[since]
  if (!released) return compareVersions(since, VERSION) > 0
  return today < addMonths(released, NEW_FOR_MONTHS)
}
