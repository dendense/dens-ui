import * as React from "react"
import { StarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { REPO_URL } from "../lib"
import { GitHubIcon } from "./brand"

/**
 * The repo's star count, kept live.
 *
 * One request on load, then one every two minutes while the tab is visible,
 * and one more when the tab comes back into view. Visitors share GitHub's
 * limit of 60 unauthenticated requests an hour per IP, and even a 304 uses
 * one, so requests are at least 30 s apart (at most about 30 an hour), and a
 * 403 or 429 pauses them until the reset time GitHub sends.
 * The last count is kept in localStorage so a return visit shows it at once.
 * On any error the last known count stays; with none, only the icon shows.
 */
const API = REPO_URL.replace("https://github.com/", "https://api.github.com/repos/")
const STORE_KEY = "dens-ui:stars"
const EVERY = 120_000
const GAP = 30_000

let stars: number | null = read()
const listeners = new Set<() => void>()
let timer: number | undefined
let last = 0
let pausedUntil = 0

function read() {
  try {
    const v = Number(localStorage.getItem(STORE_KEY))
    return Number.isFinite(v) && v > 0 ? v : null
  } catch {
    return null
  }
}

async function refresh() {
  const now = Date.now()
  if (now - last < GAP || now < pausedUntil) return
  last = now
  try {
    const res = await fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    if (res.status === 403 || res.status === 429) {
      const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000
      pausedUntil = reset > now ? reset : now + 15 * 60_000
      return
    }
    if (!res.ok) return
    const n = (await res.json())?.stargazers_count
    if (typeof n !== "number" || n === stars) return
    stars = n
    try {
      localStorage.setItem(STORE_KEY, String(n))
    } catch {
      /* private mode: keep it in memory only */
    }
    listeners.forEach((l) => l())
  } catch {
    /* offline or blocked: keep the last count */
  }
}

function onVisibility() {
  if (document.visibilityState === "visible") refresh()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    refresh()
    timer = window.setInterval(() => document.visibilityState === "visible" && refresh(), EVERY)
    document.addEventListener("visibilitychange", onVisibility)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }
}

export function useGitHubStars() {
  return React.useSyncExternalStore(subscribe, () => stars, () => null)
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })
const full = new Intl.NumberFormat("en")

export function GitHubLink() {
  const count = useGitHubStars()
  const label = count == null ? "Dens-UI on GitHub" : `Dens-UI on GitHub, ${full.format(count)} stars`
  return (
    <Button
      variant="ghost"
      size={count == null ? "icon" : "sm"}
      className={count == null ? undefined : "h-10 gap-1.5 rounded-full px-3 has-[>svg]:px-3"}
      asChild
    >
      <a href={REPO_URL} aria-label={label} title={label} target="_blank" rel="noreferrer">
        <GitHubIcon />
        {count != null && (
          <span className="flex items-center gap-1 text-[13px] font-medium tabular-nums text-muted-foreground">
            <StarIcon aria-hidden className="size-3.5 fill-current" />
            {compact.format(count)}
          </span>
        )}
      </a>
    </Button>
  )
}
