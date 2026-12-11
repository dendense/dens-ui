import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/*
 * Image carousel with three art-directed motions. No animation library: one
 * spring drives a fractional position, and each variant turns a slide's
 * distance from that position into transform, opacity and filter.
 *
 *  spiral      photos ride a helix round a vertical axis; at the sides of the
 *              turn they blur and pick up a two-colour rim
 *  cinema-arc  wide screens on a curved wall in a dark room, with a floor
 *              reflection; moving screens blur with their speed
 *  glass-exit  cards step along a diagonal and smear into a glass flare with a
 *              colour split as they leave the frame and come back in
 *
 * Drag or swipe, the arrow keys, Home and End, and a horizontal wheel or
 * trackpad swipe all move it. Autoplay pauses on hover, on focus, offscreen
 * and in hidden tabs. Under prefers-reduced-motion the slides crossfade in
 * place instead.
 */

export type CarouselImage = { src: string; alt: string; caption?: string }
export type ImageCarouselVariant = "spiral" | "cinema-arc" | "glass-exit"

type Geometry = {
  /** slide width and height in px */
  sw: number
  sh: number
  /** helix radius (spiral) */
  r: number
  /** vertical rise per slide (spiral) or step along the diagonal (glass-exit) */
  step: number
  /** slope of the helix, so neighbouring photos join into one ribbon (spiral) */
  pitch: number
  /** how many slides either side of the current one may show */
  reach: number
  /** pixels of drag that move one slide */
  drag: number
  perspective: number
  /** scale of the single still slide under reduced motion */
  still: number
}

type Pose = { transform: string; opacity: number; filter: string; z: number }

const SPIRAL_TURN = 50 // degrees between neighbours round the helix
const GLASS_ANGLE = 34 // slope of the glass-exit conveyor, in degrees
const GLASS_TILT = [-5, 4, -2, 6, -4, 3]
const RAD = Math.PI / 180

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const mod = (v: number, n: number) => ((v % n) + n) % n
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
/** signed distance from the position to a slide, the short way round */
const wrap = (d: number, n: number) => mod(d + n / 2, n) - n / 2

/** the colour split: two offset copies of the slide's shape, Mars Green and magenta */
function glassFilter(amount: number, blur: number, dx: number, dy: number, lift = 0) {
  if (amount < 0.02) return "none"
  const x = (dx * amount).toFixed(1)
  const y = (dy * amount).toFixed(1)
  return [
    `blur(${(blur * amount).toFixed(2)}px)`,
    `saturate(${(1 + amount * 0.8).toFixed(2)})`,
    lift ? `brightness(${(1 + amount * lift).toFixed(2)})` : "",
    `drop-shadow(${x}px ${y}px 0 var(--ic-split-a))`,
    `drop-shadow(${-x}px ${-y}px 0 var(--ic-split-b))`,
  ].join(" ")
}

function measure(variant: ImageCarouselVariant, w: number, h: number, n: number): Geometry {
  if (variant === "spiral") {
    const base = Math.min(w, h * 1.15)
    const r = base * 0.44
    const sw = 2 * r * Math.sin(((SPIRAL_TURN - 3) / 2) * RAD)
    const sh = sw * 0.62
    const step = sh * 0.5
    const pitch = Math.atan(step / (r * SPIRAL_TURN * RAD)) / RAD
    return { sw, sh, r, step, pitch, reach: Math.min(n / 2, h / 2 / step + 0.6), drag: sw * 0.85, perspective: base * 2.2, still: Math.min((w * 0.72) / sw, (h * 0.66) / sh) }
  }
  if (variant === "cinema-arc") {
    const sw = Math.min(w * (w < 560 ? 0.7 : 0.56), h * 0.5 * (16 / 9))
    return { sw, sh: sw * (9 / 16), r: 0, step: 0, pitch: 0, reach: Math.min(n / 2, 3), drag: sw * 0.7, perspective: sw * 1.7, still: 1 }
  }
  const base = Math.min(w, h * 1.2)
  const sw = base * (w < 560 ? 0.48 : 0.3)
  return { sw, sh: sw * 1.25, r: 0, step: sw * 1.02, pitch: 0, reach: Math.min(n / 2, 3.2), drag: sw * 0.9, perspective: 0, still: 1 }
}

function pose(variant: ImageCarouselVariant, d: number, i: number, g: Geometry, speed: number): Pose {
  const ad = Math.abs(d)
  const s = Math.sign(d) || 1
  const fade = clamp((g.reach - ad) / 0.75, 0, 1)

  if (variant === "spiral") {
    const a = d * SPIRAL_TURN
    const sin = Math.sin(a * RAD)
    const cos = Math.cos(a * RAD)
    const edge = smooth(0.5, 0.97, Math.abs(sin)) * (cos > -0.3 ? 1 : 0.35)
    const back = 0.4 + 0.6 * smooth(-0.35, 0.2, cos)
    return {
      transform: `translate3d(-50%,-50%,0) translateY(${(d * g.step).toFixed(2)}px) rotateY(${a.toFixed(2)}deg) translateZ(${g.r.toFixed(1)}px) skewY(${g.pitch.toFixed(2)}deg)`,
      opacity: back * fade,
      filter: glassFilter(edge, 3, Math.sign(sin) * 7, 0),
      z: 0,
    }
  }

  if (variant === "cinema-arc") {
    const near = Math.min(ad, 1)
    const far = Math.max(ad - 1, 0)
    const x = s * (near * 0.93 + far * 0.8) * g.sw
    const z = -(near * 0.32 + far * 0.24) * g.sw
    const turn = s * (near * 24 + far * 6)
    const blur = Math.min(Math.abs(speed) * 0.8, 4)
    const dim = 1 - Math.min(ad, 1.5) * 0.32
    return {
      transform: `translate3d(-50%,-50%,0) translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`,
      opacity: fade,
      filter: blur > 0.15 || dim < 0.995 ? `blur(${blur.toFixed(2)}px) brightness(${dim.toFixed(3)})` : "none",
      z: 50 - Math.round(ad * 10),
    }
  }

  const ux = Math.cos(GLASS_ANGLE * RAD)
  const uy = Math.sin(GLASS_ANGLE * RAD)
  const glass = clamp((ad - 0.7) / 1.3, 0, 1.4)
  const tilt = GLASS_TILT[i % GLASS_TILT.length] * (1 - Math.min(ad, 1) * 0.4)
  return {
    transform:
      `translate3d(-50%,-50%,0) translate(${(d * g.step * ux).toFixed(1)}px,${(d * g.step * uy).toFixed(1)}px)` +
      ` rotate(${GLASS_ANGLE}deg) scaleX(${(1 + glass * 0.5).toFixed(3)}) rotate(${-GLASS_ANGLE}deg)` +
      ` rotate(${tilt.toFixed(2)}deg) scale(${(1 + ad * 0.14).toFixed(3)})`,
    opacity: fade,
    filter: glassFilter(glass, 5, s * ux * 10, s * uy * 10, 0.12),
    z: 50 - Math.round(ad * 10),
  }
}

/* spring stiffness per variant: lower is more languid */
const STIFFNESS: Record<ImageCarouselVariant, number> = { spiral: 90, "cinema-arc": 150, "glass-exit": 120 }

const stageLook: Record<ImageCarouselVariant, string> = {
  spiral: "aspect-[4/5] bg-surface ring-1 ring-border/60 sm:aspect-[5/4]",
  "cinema-arc": "aspect-[4/3] bg-[#0c0b0b] ring-1 ring-white/5 sm:aspect-[16/9]",
  "glass-exit": "aspect-[4/5] bg-muted ring-1 ring-border/60 sm:aspect-[16/10]",
}

const slideAnchor: Record<ImageCarouselVariant, string> = {
  spiral: "top-1/2",
  "cinema-arc": "top-[44%]",
  "glass-exit": "top-1/2",
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)"
function useReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCED_QUERY)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false
  )
}

const pad = (v: number) => String(v).padStart(2, "0")

function ImageCarousel({
  images,
  variant = "spiral",
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  autoplay = false,
  loop = true,
  wheel = "horizontal",
  controls = true,
  label = "Image carousel",
  stageClassName,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "children"> & {
  images: CarouselImage[]
  variant?: ImageCarouselVariant
  /** controlled index; pair with onIndexChange */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** true for every 4.5 s, or the interval in ms */
  autoplay?: boolean | number
  /** wrap from the last image to the first */
  loop?: boolean
  /** "horizontal" follows sideways wheel and trackpad swipes only, so the page still scrolls */
  wheel?: "horizontal" | "both" | "off"
  /** the caption, counter and buttons under the stage */
  controls?: boolean
  /** accessible name of the carousel */
  label?: string
  /** classes for the stage, e.g. a different aspect ratio */
  stageClassName?: string
}) {
  const n = images.length
  const reduced = useReducedMotion()
  const canLoop = loop && n > 2
  /* the spiral repeats short sets so the ribbon keeps two full turns; copies are visual only */
  const slots = variant === "spiral" && canLoop ? n * Math.ceil(14 / n) : n
  const [innerIndex, setInnerIndex] = React.useState(() => clamp(defaultIndex, 0, Math.max(n - 1, 0)))
  const index = n ? mod(indexProp ?? innerIndex, n) : 0

  const stageRef = React.useRef<HTMLDivElement>(null)
  const worldRef = React.useRef<HTMLDivElement>(null)
  const slideRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const engine = React.useRef({
    pos: index,
    vel: 0,
    speed: 0,
    target: index,
    raf: 0,
    last: 0,
    dragging: false,
    g: null as Geometry | null,
  })
  const indexRef = React.useRef(index)
  indexRef.current = index
  const live = React.useRef({ n, slots, canLoop, reduced, variant, onIndexChange, controlled: indexProp !== undefined })
  live.current = { n, slots, canLoop, reduced, variant, onIndexChange, controlled: indexProp !== undefined }

  /* ---------- drawing ---------- */
  const draw = React.useCallback(() => {
    const e = engine.current
    const { n, slots, canLoop, reduced, variant } = live.current
    if (!e.g) return
    slideRefs.current.forEach((el, j) => {
      if (!el || j >= slots) return
      let p: Pose
      if (reduced) {
        p = pose(variant, 0, j % n, e.g!, 0)
        if (variant === "spiral") p.transform = `translate3d(-50%,-50%,0) scale(${e.g!.still.toFixed(3)})`
        p.opacity = j === indexRef.current ? 1 : 0
        p.filter = "none"
      } else {
        const d = canLoop ? wrap(j - e.pos, slots) : j - e.pos
        p = pose(variant, d, j % n, e.g!, e.speed)
      }
      el.style.transform = p.transform
      el.style.opacity = p.opacity.toFixed(3)
      el.style.filter = p.filter
      el.style.zIndex = String(p.z)
      el.style.visibility = p.opacity < 0.002 ? "hidden" : "visible"
    })
  }, [])

  const tick = React.useCallback(
    (now: number) => {
      const e = engine.current
      const dt = e.last ? Math.min((now - e.last) / 1000, 1 / 30) : 1 / 60
      e.last = now
      const before = e.pos
      if (!e.dragging) {
        const k = STIFFNESS[live.current.variant]
        e.vel += (k * (e.target - e.pos) - 2 * Math.sqrt(k) * e.vel) * dt
        e.pos += e.vel * dt
      }
      e.speed += ((e.pos - before) / dt - e.speed) * 0.35
      const settled = !e.dragging && Math.abs(e.target - e.pos) < 0.0005 && Math.abs(e.vel) < 0.002
      if (settled) {
        e.pos = e.target
        e.vel = 0
        e.speed = 0
      }
      draw()
      e.raf = settled ? 0 : requestAnimationFrame(tick)
      if (settled) e.last = 0
    },
    [draw]
  )

  const kick = React.useCallback(() => {
    const e = engine.current
    if (live.current.reduced) {
      e.pos = e.target
      e.vel = 0
      draw()
      return
    }
    if (!e.raf) e.raf = requestAnimationFrame(tick)
  }, [draw, tick])

  /* ---------- index ---------- */
  const commit = React.useCallback(
    (target: number) => {
      const { n, canLoop, controlled, onIndexChange } = live.current
      if (!n) return
      const e = engine.current
      e.target = canLoop ? Math.round(target) : clamp(Math.round(target), 0, n - 1)
      const next = mod(e.target, n)
      if (next !== indexRef.current) {
        if (!controlled) setInnerIndex(next)
        onIndexChange?.(next)
      }
      kick()
    },
    [kick]
  )

  const goTo = React.useCallback(
    (i: number) => {
      const { n, canLoop } = live.current
      const base = Math.round(engine.current.target)
      commit(canLoop ? base + wrap(i - mod(base, n), n) : i)
    },
    [commit]
  )
  /** bring a slot forward, by the short way round (spiral copies included) */
  const goToSlot = React.useCallback(
    (j: number) => {
      const { slots, canLoop } = live.current
      const base = Math.round(engine.current.target)
      commit(canLoop ? base + wrap(j - mod(base, slots), slots) : j)
    },
    [commit]
  )
  const step = React.useCallback((by: number) => commit(Math.round(engine.current.target) + by), [commit])

  /* a controlled index that moved from outside */
  React.useEffect(() => {
    const e = engine.current
    if (!n || mod(Math.round(e.target), n) === index) return
    const base = Math.round(e.target)
    e.target = canLoop ? base + wrap(index - mod(base, n), n) : index
    kick()
  }, [index, n, canLoop, kick])

  /* ---------- size ---------- */
  React.useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const apply = () => {
      const { width, height } = stage.getBoundingClientRect()
      if (!width || !height) return
      const g = measure(variant, width, height, slots)
      engine.current.g = g
      stage.style.setProperty("--ic-w", `${g.sw}px`)
      stage.style.setProperty("--ic-h", `${g.sh}px`)
      stage.style.perspective = g.perspective ? `${g.perspective}px` : ""
      if (worldRef.current) worldRef.current.style.transform = variant === "spiral" && !reduced ? `translateZ(${-g.r}px) rotateX(-4deg)` : ""
      draw()
    }
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [variant, slots, reduced, draw])

  React.useEffect(() => () => cancelAnimationFrame(engine.current.raf), [])

  /* ---------- reduced motion: crossfade ---------- */
  const shown = React.useRef(index)
  React.useLayoutEffect(() => {
    const from = shown.current
    shown.current = index
    draw()
    if (!reduced || from === index) return
    const timing = { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    slideRefs.current[index]?.animate([{ opacity: 0 }, { opacity: 1 }], timing)
    const out = slideRefs.current[from]
    if (out) {
      out.style.visibility = "visible"
      out.animate([{ opacity: 1 }, { opacity: 0 }], timing).onfinish = () => {
        if (shown.current !== from) out.style.visibility = "hidden"
      }
    }
  }, [index, reduced, draw])

  /* ---------- drag, swipe and click ---------- */
  const drag = React.useRef<{ id: number; x: number; pos: number; moved: boolean; samples: [number, number][] } | null>(null)

  const onPointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (ev.button !== 0 || !n || (ev.target as HTMLElement).closest("button")) return
    const e = engine.current
    drag.current = { id: ev.pointerId, x: ev.clientX, pos: e.pos, moved: false, samples: [[ev.timeStamp, e.pos]] }
    e.dragging = !reduced
    e.vel = 0
  }

  const onPointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const e = engine.current
    if (!d || d.id !== ev.pointerId || !e.g) return
    const dx = ev.clientX - d.x
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      ev.currentTarget.setPointerCapture(ev.pointerId)
    }
    if (!d.moved || reduced) return
    let pos = d.pos - dx / e.g.drag
    if (!canLoop) {
      const over = pos < 0 ? pos : pos > n - 1 ? pos - (n - 1) : 0
      pos -= over * 0.65
    }
    e.pos = pos
    d.samples.push([ev.timeStamp, pos])
    if (d.samples.length > 6) d.samples.shift()
    kick()
  }

  const onPointerUp = (ev: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== ev.pointerId) return
    drag.current = null
    const e = engine.current
    e.dragging = false
    if (!d.moved) {
      const slide = (ev.target as HTMLElement).closest<HTMLElement>("[data-slide]")
      const j = slide ? Number(slide.dataset.slide) : -1
      if (j >= 0 && j !== mod(Math.round(e.target), slots)) goToSlot(j)
      return
    }
    if (reduced) {
      const dx = ev.clientX - d.x
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
      return
    }
    const [t0, p0] = d.samples[0]
    const [t1, p1] = d.samples[d.samples.length - 1]
    const v = t1 > t0 ? ((p1 - p0) / (t1 - t0)) * 1000 : 0
    e.vel = clamp(v, -12, 12)
    const projected = e.pos + e.vel * 0.12
    commit(clamp(Math.round(projected), Math.round(e.pos) - 2, Math.round(e.pos) + 2))
  }

  /* ---------- wheel ---------- */
  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage || wheel === "off") return
    let snap = 0
    const onWheel = (ev: WheelEvent) => {
      const sideways = Math.abs(ev.deltaX) > Math.abs(ev.deltaY)
      if (!sideways && wheel !== "both") return
      const e = engine.current
      const { n, canLoop, reduced } = live.current
      if (!n || !e.g) return
      ev.preventDefault()
      const delta = (sideways ? ev.deltaX : ev.deltaY) * (ev.deltaMode === 1 ? 16 : 1)
      if (reduced) {
        if (!snap && Math.abs(delta) > 4) step(delta > 0 ? 1 : -1)
        clearTimeout(snap)
        snap = window.setTimeout(() => (snap = 0), 260)
        return
      }
      e.target = e.target + delta / (e.g.drag * 1.2)
      if (!canLoop) e.target = clamp(e.target, 0, n - 1)
      kick()
      clearTimeout(snap)
      snap = window.setTimeout(() => {
        snap = 0
        commit(engine.current.target)
      }, 140)
    }
    stage.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      stage.removeEventListener("wheel", onWheel)
      clearTimeout(snap)
    }
  }, [wheel, kick, commit, step])

  /* ---------- keys ---------- */
  const onKeyDown = (ev: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      Home: () => goTo(0),
      End: () => goTo(n - 1),
    }
    const run = keys[ev.key]
    if (!run || ev.target !== ev.currentTarget) return
    ev.preventDefault()
    run()
  }

  /* ---------- autoplay ---------- */
  const interval = typeof autoplay === "number" ? autoplay : 4500
  const [userPaused, setUserPaused] = React.useState(false)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [onScreen, setOnScreen] = React.useState(true)
  const rootRef = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    const root = rootRef.current
    if (!autoplay || !root) return
    let inView = true
    const update = () => setOnScreen(inView && document.visibilityState === "visible")
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    io.observe(root)
    document.addEventListener("visibilitychange", update)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [autoplay])

  const playing = !!autoplay && n > 1 && !userPaused && !hovered && !focused && onScreen
  React.useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => step(1), interval)
    return () => window.clearInterval(id)
  }, [playing, interval, index, step])

  /* ---------- announcements ---------- */
  const [announcement, setAnnouncement] = React.useState("")
  const announced = React.useRef(index)
  React.useEffect(() => {
    if (announced.current === index || !n) return
    announced.current = index
    const img = images[index]
    setAnnouncement(`Image ${index + 1} of ${n}: ${img.caption ?? img.alt}`)
  }, [index, n, images])

  const current = images[index]
  const atStart = !canLoop && index === 0
  const atEnd = !canLoop && index === n - 1

  return (
    <section
      ref={rootRef}
      data-slot="image-carousel"
      data-variant={variant}
      aria-roledescription="carousel"
      aria-label={label}
      className={cn(
        "w-full [--ic-split-a:color-mix(in_oklab,var(--brand)_60%,transparent)] [--ic-split-b:color-mix(in_oklab,var(--chart-5)_55%,transparent)]",
        className
      )}
      onPointerEnter={(ev) => ev.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(ev) => setFocused(!(ev.target as HTMLElement).closest("[data-autoplay-toggle]"))}
      onBlur={(ev) => {
        if (!ev.currentTarget.contains(ev.relatedTarget as Node)) setFocused(false)
      }}
      {...props}
    >
      <div
        ref={stageRef}
        tabIndex={n ? 0 : -1}
        role="group"
        aria-label={`${label}. Use the left and right arrow keys to move between images.`}
        className={cn(
          "relative isolate w-full touch-pan-y overflow-hidden rounded-[28px] outline-none select-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          n > 1 && "cursor-grab active:cursor-grabbing",
          stageLook[variant],
          stageClassName
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {variant === "cinema-arc" && <CinemaRoom />}

        <div ref={worldRef} className={cn("absolute inset-0", variant !== "glass-exit" && "[transform-style:preserve-3d]")}>
          {Array.from({ length: slots }, (_, i) => images[i % n]).map((img, i) => (
            <div
              key={i}
              ref={(el) => {
                slideRefs.current[i] = el
              }}
              data-slide={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${(i % n) + 1} of ${n}`}
              aria-hidden={i !== index}
              className={cn(
                "absolute left-1/2 h-(--ic-h) w-(--ic-w) will-change-transform",
                slideAnchor[variant],
                i !== index && "cursor-pointer"
              )}
              style={{ opacity: i === index ? 1 : 0 }}
            >
              <img
                src={img.src}
                alt={img.alt}
                draggable={false}
                decoding="async"
                loading={i < n && Math.abs(i - index) <= 3 ? "eager" : "lazy"}
                className={cn(
                  "size-full object-cover",
                  variant === "spiral" && "rounded-[10px] [backface-visibility:visible]",
                  variant === "cinema-arc" && "rounded-[50%/5%] shadow-[0_24px_60px_-24px_rgb(0_0_0/0.8)]",
                  variant === "glass-exit" &&
                    "rounded-[14px] shadow-[0_2px_6px_rgb(15_23_22/0.08),0_18px_40px_-16px_rgb(15_23_22/0.3)]"
                )}
              />
              {variant === "cinema-arc" && (
                <div
                  aria-hidden
                  className="absolute inset-x-0 top-[calc(100%+6px)] h-full opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
                >
                  <img src={img.src} alt="" draggable={false} className="size-full -scale-y-100 rounded-[50%/5%] object-cover" />
                </div>
              )}
            </div>
          ))}
        </div>

        {variant === "cinema-arc" && n > 1 && (
          <div className="absolute inset-x-0 bottom-3 z-[60] flex justify-center px-3">
            <div className="flex max-w-full gap-1.5 overflow-x-auto rounded-full p-1 [scrollbar-width:none]">
              {images.map((img, i) => (
                <button
                  key={`${img.src}-thumb-${i}`}
                  type="button"
                  aria-label={`Show image ${i + 1}: ${img.alt}`}
                  aria-current={i === index}
                  onClick={() => goTo(i)}
                  className={cn(
                    "h-7 w-11 shrink-0 overflow-hidden rounded-[8px] opacity-45 outline-none transition-[opacity,box-shadow] duration-150 hover:opacity-80",
                    "focus-visible:ring-2 focus-visible:ring-white/90",
                    i === index && "opacity-100 ring-2 ring-white/85"
                  )}
                >
                  <img src={img.src} alt="" draggable={false} loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {!n && (
          <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">No images to show</p>
        )}
      </div>

      {controls && n > 0 && (
        <div className="mt-3 flex items-center gap-2 px-1">
          <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{current?.caption}</p>
          <span className="mr-1 font-mono text-xs text-muted-foreground tabular-nums" aria-hidden>
            {pad(index + 1)} / {pad(n)}
          </span>
          {!!autoplay && n > 1 && (
            <Button
              data-autoplay-toggle
              variant="ghost"
              size="icon-sm"
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setUserPaused((p) => !p)}
            >
              {userPaused ? <PlayIcon /> : <PauseIcon />}
            </Button>
          )}
          <Button variant="outline" size="icon-sm" aria-label="Previous image" disabled={n < 2 || atStart} onClick={() => step(-1)}>
            <ChevronLeftIcon />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Next image" disabled={n < 2 || atEnd} onClick={() => step(1)}>
            <ChevronRightIcon />
          </Button>
        </div>
      )}

      <p className="sr-only" aria-live={playing ? "off" : "polite"} aria-atomic="true">
        {announcement}
      </p>
    </section>
  )
}

/** the screening room behind cinema-arc: three ceiling lights and a floor */
function CinemaRoom() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(28%_70%_at_18%_0%,rgb(255_255_255/0.07),transparent_70%),radial-gradient(28%_70%_at_50%_0%,rgb(255_255_255/0.09),transparent_70%),radial-gradient(28%_70%_at_82%_0%,rgb(255_255_255/0.07),transparent_70%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-white/[0.035] to-transparent" />
    </div>
  )
}

export { ImageCarousel }
