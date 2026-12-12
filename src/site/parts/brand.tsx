import { cn } from "@/lib/utils"
import { mark } from "./sheet-geometry"

/** The Dens-UI mark: the palette sheet in miniature. */
export function Mark({ className }: { className?: string }) {
  // 32 × 32 frame, radius 9 = block radius 5 + margin 4 (concentric); blocks from sheet-geometry
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <rect width="32" height="32" rx="9" fill="#0c0b0b" />
      <g transform="translate(4 4)">
        <path d={mark.top} fill="#008c8d" />
        <path d={mark.left} fill="#c0ebd7" />
        <path d={mark.right} fill="#ff8a00" />
      </g>
    </svg>
  )
}

export function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-[18px]", className)} fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

/**
 * The Dens-UI Pro name as a wordmark: "Pro" in Hermès orange. Use it where the
 * product is named as a brand (headings, the home page link), not inside buttons
 * or running prose.
 */
export function ProName() {
  return (
    <>
      Dens-UI <span className="text-highlight">Pro</span>
    </>
  )
}
