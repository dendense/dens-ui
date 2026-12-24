import * as React from "react"
import { flushSync } from "react-dom"
import { readPath } from "../lib"

/*
 * Pro Mode for the docs home page. Switching it rolls a dithered wave in from the top-left corner; behind the wave the
 * page is already the Pro version. With the View Transitions API the new page is revealed by a circle clip that grows
 * with the wave, so old and new meet under the densest part of the crest. Without it the page switches at once under
 * the wave, and with reduced motion it switches without the wave.
 *
 * `?pro` in the address (https://dendense.github.io/dens-ui/?pro) opens the home page with Pro Mode already on, without
 * the wave, so other sites can link to it.
 *
 * The wave is drawn here for the site only: an ordered (Bayer 4x4) dither of a travelling band, written from scratch.
 * It is not the Dens-UI Pro DitherField and shares no code with it.
 */

let on = false
let busy = false
const listeners = new Set<() => void>()

function apply(next: boolean) {
  on = next
  if (next) document.documentElement.dataset.proMode = "on"
  else delete document.documentElement.dataset.proMode
  listeners.forEach((l) => l())
}

export function useProMode() {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => on,
    () => false
  )
}

const linked = () => new URLSearchParams(window.location.search).has("pro")

/** Take `?pro` out of the address, so a reload or a copied link matches the page. */
function unlink() {
  if (!linked()) return
  const url = new URL(window.location.href)
  url.searchParams.delete("pro")
  window.history.replaceState(window.history.state, "", url)
}

/** Turn Pro Mode on without the wave when the address asks for it. */
export function openLinkedProMode() {
  if (!on && linked()) apply(true)
}

// Before the first render, so the free page never flashes.
if (readPath() === "/") openLinkedProMode()

/** Leave Pro Mode without the wave, for example when the home page unmounts. */
export function resetProMode() {
  if (on) apply(false)
  if (readPath() !== "/") unlink()
}

const CELL = 6 // CSS pixels per dither cell
const DURATION = 1500 // ms for the whole wave to cross the screen
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2)
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function rgbOf(cssVar: string): [number, number, number] {
  const probe = document.createElement("span")
  probe.style.color = `var(${cssVar})`
  probe.style.display = "none"
  document.body.append(probe)
  const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "140", "141"]
  probe.remove()
  return [Number(m[0]), Number(m[1]), Number(m[2])]
}

/** Geometry shared by the canvas and the clip, in cell units. */
function waveGeometry() {
  const w = Math.ceil(window.innerWidth / CELL)
  const h = Math.ceil(window.innerHeight / CELL)
  const diag = Math.hypot(w, h)
  const band = diag * 0.5 // depth of the dithered band behind the crest
  const amp = diag * 0.03 // how far the crest wobbles
  const lag = band * 0.15 + amp // the reveal edge trails the crest by this much
  const front = (p: number) => ease(p) * (diag + band)
  return { w, h, band, amp, lag, front }
}

function makeCanvas() {
  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  canvas.className = "pro-wave"
  return canvas
}

/** Draws the wave on the canvas until it has left the screen, then removes the canvas. */
function runWave(canvas: HTMLCanvasElement, rgb: [number, number, number], done: () => void) {
  const { w, h, band, amp, front } = waveGeometry()
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    canvas.remove()
    done()
    return
  }
  const img = ctx.createImageData(w, h)
  const px = img.data
  const dist = new Float32Array(w * h)
  const angle = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      dist[y * w + x] = Math.hypot(x, y)
      angle[y * w + x] = Math.atan2(y, x)
    }
  }
  for (let i = 0; i < w * h; i++) {
    px[i * 4] = rgb[0]
    px[i * 4 + 1] = rgb[1]
    px[i * 4 + 2] = rgb[2]
  }
  const start = performance.now()
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / DURATION)
    const t = (now - start) / 1000
    const f = front(p)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        const a = angle[i]
        const d = dist[i] + amp * (0.7 * Math.sin(a * 7 + t * 6) + 0.3 * Math.sin(a * 15 - t * 9))
        const u = (f - d) / band
        let density = 0
        if (u > 0) {
          density = u < 0.06 ? u / 0.06 : 1 - smooth(0.06, 1, u)
          density *= 0.82 + 0.18 * Math.sin(d * 0.45 - t * 12)
        }
        px[i * 4 + 3] = density > BAYER[(y & 3) * 4 + (x & 3)] ? 255 : 0
      }
    }
    ctx.putImageData(img, 0, 0)
    if (p < 1) requestAnimationFrame(frame)
    else {
      canvas.remove()
      done()
    }
  }
  requestAnimationFrame(frame)
}

/** Switch Pro Mode, with the wave unless the visitor asked for reduced motion. */
export function setProMode(next: boolean) {
  if (next === on || busy) return
  if (!next) unlink()
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply(next)
    return
  }
  busy = true
  // Mars Green rolls Pro in; ink rolls it back out. Read before the switch, since Pro Mode changes --brand.
  const rgb = rgbOf(next ? "--brand" : "--foreground")
  const canvas = makeCanvas()
  const finish = () => {
    busy = false
  }

  const root = document.documentElement
  if (typeof document.startViewTransition !== "function") {
    document.body.append(canvas)
    apply(next)
    runWave(canvas, rgb, finish)
    return
  }

  root.classList.add("pro-wave-vt")
  const transition = document.startViewTransition(() => {
    flushSync(() => apply(next))
    document.body.append(canvas)
  })
  transition.ready
    .then(() => {
      const { front, lag } = waveGeometry()
      const steps = 48
      const clipPath = Array.from({ length: steps + 1 }, (_, k) => {
        const r = Math.max(0, front(k / steps) - lag) * CELL
        return `circle(${r.toFixed(1)}px at 0 0)`
      })
      root.animate({ clipPath }, { duration: DURATION, easing: "linear", fill: "forwards", pseudoElement: "::view-transition-new(root)" })
      runWave(canvas, rgb, finish)
    })
    .catch(() => {
      // The transition was skipped (for example the tab was hidden); the switch itself already happened.
      canvas.remove()
      finish()
    })
  transition.finished.finally(() => root.classList.remove("pro-wave-vt"))
}
