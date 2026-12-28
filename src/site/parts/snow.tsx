import * as React from "react"
import { SnowflakeIcon } from "lucide-react"

import { useTheme } from "../lib"
import type { SnowScene } from "./snow-scene"

const KEY = "dens-ui-snow"
const reducedMotion = "(prefers-reduced-motion: reduce)"

function useReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(reducedMotion)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(reducedMotion).matches,
    () => true
  )
}

/** Whether it snows on the home page. The choice is remembered; reduced motion means no snow and no button. */
export function useSnow() {
  const reduced = useReducedMotion()
  const [on, setOn] = React.useState(() => {
    try {
      return localStorage.getItem(KEY) !== "off"
    } catch {
      return true
    }
  })
  const toggle = () => {
    setOn(!on)
    try {
      localStorage.setItem(KEY, on ? "off" : "on")
    } catch {
      // Storage is blocked: the choice lasts until the page is left.
    }
  }
  return { available: !reduced, on: on && !reduced, toggle }
}

/** Christmas red and green: a red button in a green rim while it snows, a green flake in a red rim when it does not. */
export function SnowButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Snow"
      title={on ? "Stop the snow" : "Let it snow"}
      onClick={onToggle}
      className="grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-[#c1272d] bg-card text-[#14713d] shadow-panel transition-colors outline-none hover:bg-[#c1272d]/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-pressed:border-[#14713d] aria-pressed:bg-[#c1272d] aria-pressed:text-white aria-pressed:hover:bg-[#a81f25] dark:border-[#d9383e] dark:text-[#4fc17f] dark:aria-pressed:border-[#2f9e5f] dark:aria-pressed:text-white"
    >
      <SnowflakeIcon aria-hidden className="size-[18px]" />
    </button>
  )
}

/**
 * Snow behind its positioned parent. three.js loads after the page has settled, drawing stops off screen and in hidden
 * tabs, and flakes fade behind every `data-snow-quiet` element inside the parent. Without WebGL nothing is drawn.
 */
export function Snow() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const sceneRef = React.useRef<SnowScene | null>(null)
  const theme = useTheme()
  const themeRef = React.useRef(theme)

  React.useEffect(() => {
    themeRef.current = theme
    sceneRef.current?.setTone(theme)
  }, [theme])

  React.useEffect(() => {
    const canvas = canvasRef.current!
    const parent = canvas.parentElement!
    let stop = () => {}
    let gone = false

    const start = async () => {
      const { createSnow } = await import("./snow-scene")
      if (gone) return
      let scene: SnowScene
      try {
        scene = createSnow(canvas, themeRef.current)
      } catch {
        return
      }
      sceneRef.current = scene

      const measure = () => {
        const box = canvas.getBoundingClientRect()
        if (!box.width || !box.height) return
        scene.resize(box.width, box.height)
        scene.setQuiet(
          [...parent.querySelectorAll("[data-snow-quiet]")].map((el) => {
            const r = el.getBoundingClientRect()
            return { x: r.left - box.left, y: r.top - box.top, width: r.width, height: r.height }
          })
        )
      }
      const sizes = new ResizeObserver(measure)
      const watch = () => {
        sizes.disconnect()
        sizes.observe(canvas)
        parent.querySelectorAll("[data-snow-quiet]").forEach((el) => sizes.observe(el))
      }
      watch()
      // Pro Mode swaps the text of the hero.
      const swaps = new MutationObserver(watch)
      swaps.observe(parent, { childList: true, subtree: true })

      let visible = true
      const update = () => scene.setRunning(visible && !document.hidden)
      const view = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        update()
      })
      view.observe(canvas)
      document.addEventListener("visibilitychange", update)

      stop = () => {
        sizes.disconnect()
        swaps.disconnect()
        view.disconnect()
        document.removeEventListener("visibilitychange", update)
        scene.dispose()
        sceneRef.current = null
      }
    }

    const idle = typeof window.requestIdleCallback === "function"
    const id = idle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 300)
    return () => {
      gone = true
      if (idle) window.cancelIdleCallback(id)
      else window.clearTimeout(id)
      stop()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full" />
}
