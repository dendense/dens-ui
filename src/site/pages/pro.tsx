import * as React from "react"
import { ArrowRightIcon, ArrowUpRightIcon, LockIcon, MonitorIcon, SmartphoneIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Link, REPO_URL, useTheme } from "../lib"
import { ProName } from "../parts/brand"
import { CodeBlock } from "../parts/code"
import { H2, PageHeader } from "../parts/shell"

/*
 * Dens-UI Pro preview pages. Nothing from the Pro source lives in this MIT repo:
 * the live previews are iframes of a compiled build served from denslab/dens-ui-pro-demo.
 */
const DEMO_URL = import.meta.env.DEV ? "http://localhost:5193/" : "https://denslab.github.io/dens-ui-pro-demo/"
const DEMO_ORIGIN = new URL(DEMO_URL).origin
/** Set when the Polar checkout is live. Until then the pricing shows that sales have not opened. */
const CHECKOUT_URL: string | null = null
/**
 * Google Form for manual orders while there is no checkout. Buyers get payment details by email, so no account
 * details ever go on this page.
 */
const ORDER_URL: string | null = "https://docs.google.com/forms/d/e/1FAIpQLSf24zSbvAYhQaNahQ7w8tbLN7SgogF_LKpcsdWprJl_sVUYCA/viewform"
const MANUAL = !CHECKOUT_URL && !!ORDER_URL

type View = "trading" | "data-table" | "store" | "mail" | "files" | "music" | "streaming" | "forms" | "kit" | "ai" | "workspace" | "chat" | "effects" | "controls" | "display" | "navbar" | "glass"

const TRADING_CAPTION = "Live, compiled preview with synthetic prices and trades. Not financial advice. The source is not part of this site."
const SAMPLE_CAPTION = "Live, compiled preview with fictional sample data. The source is not part of this site."

/**
 * A bare view of the compiled preview (no device switch, no caption), sized by its container. Used for the Dither
 * Field in the Pro Mode header on the home page.
 */
export function DemoFrame({ view, title, className }: { view: "dither-sphere"; title: string; className?: string }) {
  const theme = useTheme()
  const frame = React.useRef<HTMLIFrameElement>(null)
  const [firstTheme] = React.useState(theme)
  const sendTheme = React.useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: "dens-theme", theme }, DEMO_ORIGIN)
  }, [theme])
  React.useEffect(sendTheme, [sendTheme])
  return (
    <iframe
      ref={frame}
      src={`${DEMO_URL}?view=${view}&embed=1&theme=${firstTheme}`}
      title={title}
      onLoad={sendTheme}
      className={cn("block border-0", className)}
    />
  )
}

function LivePreview({
  view,
  title,
  height = 780,
  caption = TRADING_CAPTION,
  actions,
}: {
  view: View
  title: string
  height?: number
  caption?: string
  /** Extra links shown before "Open full screen". */
  actions?: React.ReactNode
}) {
  const theme = useTheme()
  const frame = React.useRef<HTMLIFrameElement>(null)
  const [device, setDevice] = React.useState<"desktop" | "phone">("desktop")
  // The first theme goes in the URL; later changes go by postMessage so the demo keeps its state.
  const [firstTheme] = React.useState(theme)
  const src = `${DEMO_URL}?view=${view}&embed=1&theme=${firstTheme}`
  const full = `${DEMO_URL}?view=${view}&theme=${theme}`

  const sendTheme = React.useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: "dens-theme", theme }, DEMO_ORIGIN)
  }, [theme])
  React.useEffect(sendTheme, [sendTheme, device])

  return (
    <figure className="grid gap-3">
      <div className="flex items-center gap-2">
        <div role="radiogroup" aria-label="Preview size" className="hidden items-center gap-0.5 rounded-full bg-muted p-0.5 md:flex">
          {(
            [
              ["desktop", "Desktop", MonitorIcon],
              ["phone", "Phone", SmartphoneIcon],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={device === id}
              onClick={() => setDevice(id)}
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-panel [&_svg]:size-3.5"
            >
              <Icon aria-hidden /> {label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1">{actions}</div>
        <Button variant="ghost" size="sm" asChild>
          <a href={full} target="_blank" rel="noreferrer">
            Open full screen <ArrowUpRightIcon />
          </a>
        </Button>
      </div>
      <div
        className={cn(
          "overflow-hidden rounded-2xl bg-background ring-1 ring-border/80",
          device === "phone" && "md:mx-auto md:w-[390px] md:rounded-[36px] md:ring-[6px] md:ring-foreground/85"
        )}
      >
        <iframe
          key={device}
          ref={frame}
          src={src}
          title={title}
          loading="lazy"
          onLoad={sendTheme}
          className="block max-h-[calc(100dvh-7rem)] w-full border-0"
          style={{ height: device === "phone" ? 760 : height }}
        />
      </div>
      <figcaption className="text-[13px] text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}

/** A short "what is in it" list: term on the left, one line on the right. */
function Spec({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="max-w-[880px] divide-y divide-border/70 border-y border-border/70">
      {rows.map(([term, desc]) => (
        <div key={term} className="grid gap-1 py-3.5 sm:grid-cols-[200px_1fr] sm:gap-6">
          <dt className="font-semibold">{term}</dt>
          <dd className="text-pretty text-muted-foreground">{desc}</dd>
        </div>
      ))}
    </dl>
  )
}

function SourceNote() {
  return (
    <p className="mt-4 flex items-center gap-2 text-[13px] text-muted-foreground">
      <LockIcon aria-hidden className="size-3.5" />
      The full source comes with a Dens-UI Pro licence.{" "}
      <Link to="/pro" className="font-semibold text-foreground underline-offset-4 hover:underline">
        See pricing
      </Link>
    </p>
  )
}

/* ---------- showcase ---------- */

export type ShowcaseGroup = "templates" | "components"

export const SHOWCASE: { view: View; group: ShowcaseGroup; label: string; to: string; blurb: string; height: number }[] = [
  { view: "store", group: "templates", label: "Storefront", to: "/pro/storefront", height: 820, blurb: "An online store: catalogue, product page, cart and checkout." },
  { view: "mail", group: "templates", label: "Mail", to: "/pro/mail", height: 760, blurb: "An email client with folders, threads, bulk actions and a composer." },
  { view: "files", group: "templates", label: "Files", to: "/pro/files", height: 760, blurb: "File storage with uploads, folders, a right-click menu and trash." },
  { view: "music", group: "templates", label: "Music", to: "/pro/music", height: 800, blurb: "A music app with albums, playlists, a library and a play queue." },
  { view: "streaming", group: "templates", label: "Streaming", to: "/pro/streaming", height: 820, blurb: "A video app with seasons, resume and a next-episode countdown." },
  { view: "chat", group: "templates", label: "AI Chat", to: "/pro/ai-chat-app", height: 780, blurb: "An assistant app with a chat list, model picker, search, export and settings." },
  { view: "trading", group: "templates", label: "Trading", to: "/pro/trading-dashboard", height: 780, blurb: "A paper-trading screen with a chart, order panel and statistics." },
  { view: "data-table", group: "templates", label: "Data table", to: "/pro/data-table", height: 720, blurb: "A data table with filters, selection, bulk actions and CSV export." },
  { view: "forms", group: "components", label: "Form kit", to: "/pro/form-kit", height: 820, blurb: "Combobox, date pickers, masked and number inputs, OTP, a range slider and a multi-step form." },
  { view: "kit", group: "components", label: "Interaction kit", to: "/pro/interaction-kit", height: 820, blurb: "Draggable sheets, toasts with undo, a context menu, an upload queue, shortcuts and animated tabs." },
  { view: "ai", group: "components", label: "AI kit", to: "/pro/ai-kit", height: 780, blurb: "A streaming chat for your own model and a command palette with nested pages." },
  { view: "workspace", group: "components", label: "Workspace kit", to: "/pro/workspace-kit", height: 820, blurb: "An app shell, a data grid for 100,000 rows, settings pages and a notification center." },
  { view: "controls", group: "components", label: "Controls kit", to: "/pro/controls-kit", height: 820, blurb: "Buttons that show their progress, select-all checkboxes, choice cards, saving switches and typed confirmations." },
  { view: "display", group: "components", label: "Display set", to: "/pro/display-set", height: 820, blurb: "Cards that open into a detail view, a swipeable stack, skeletons drawn from your layout and a fast masonry feed." },
  { view: "navbar", group: "components", label: "Smart Navbar", to: "/pro/smart-navbar", height: 820, blurb: "A navbar that hides on scroll down, returns on scroll up, turns solid after the hero and marks the section in view." },
  { view: "glass", group: "components", label: "Glass kit", to: "/pro/glass-kit", height: 860, blurb: "Clear and frosted glass for panels, menus, sheets, dialogs and toasts, tinted so text stays readable over any picture." },
  { view: "effects", group: "components", label: "Effects kit", to: "/pro/effects-kit", height: 820, blurb: "Halftone and dithering filters for pictures, and dot grids and dithered fields for backgrounds." },
]

/**
 * Pro items behind one switcher, each running live from the compiled preview. Pass a group to show only the app
 * templates or only the component kits; without one, every item is listed.
 */
export function ProShowcase({ group }: { group?: ShowcaseGroup }) {
  const list = group ? SHOWCASE.filter((x) => x.group === group) : SHOWCASE
  const [view, setView] = React.useState<View>(list[0].view)
  const it = list.find((x) => x.view === view) ?? list[0]
  const panelId = `pro-showcase-${React.useId().replace(/:/g, "")}`
  return (
    <div className="grid gap-4">
      <div
        role="tablist"
        aria-label={group === "templates" ? "Template to preview" : group === "components" ? "Component kit to preview" : "Pro item to preview"}
        className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {list.map((x) => (
          <button
            key={x.view}
            type="button"
            role="tab"
            aria-selected={view === x.view}
            aria-controls={panelId}
            onClick={() => setView(x.view)}
            className="h-9 shrink-0 rounded-full px-4 text-sm font-semibold text-muted-foreground outline-none ring-1 ring-inset ring-border transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-foreground aria-selected:text-background aria-selected:ring-foreground"
          >
            {x.label}
          </button>
        ))}
      </div>
      <div id={panelId} role="tabpanel" aria-label={it.label}>
        <p className="mb-3 text-pretty text-[15px] text-muted-foreground">{it.blurb}</p>
        <LivePreview
          view={it.view}
          title={`Dens-UI Pro ${it.label.toLowerCase()}, live preview`}
          height={it.height}
          caption={it.view === "trading" ? TRADING_CAPTION : SAMPLE_CAPTION}
          actions={
            <Button variant="ghost" size="sm" asChild>
              <Link to={it.to}>
                {it.label} details <ArrowRightIcon />
              </Link>
            </Button>
          }
        />
      </div>
    </div>
  )
}

/* ---------- overview ---------- */

/** The two plans and the renewal note. Prices here must match the Pro strip and the order form. */
export function ProPlans() {
  return (
    <>
      <div className="grid max-w-[820px] gap-4 sm:grid-cols-2">
        <Plan
          name="Personal"
          price="$49"
          rupiah="Rp 499.000"
          note="Launch price for the first buyers, then $79."
          points={["1 developer", "Every template and component on this page", "Unlimited projects, client work and SaaS included", "2 years of updates", "Private repo access and a registry token"]}
        />
        <Plan
          name="Team"
          price="$199"
          rupiah="Rp 1.999.000"
          note="For one team, one invoice."
          points={["Up to 5 developers", "Every template and component on this page", "Unlimited projects, client work and SaaS included", "2 years of updates", "Private repo access and a registry token"]}
        />
      </div>
      <p className="mt-4 max-w-[68ch] text-pretty text-muted-foreground">
        After two years you keep using every version you received. Another two years of updates costs $15, or Rp 149.000.
      </p>
    </>
  )
}

/** What every Pro item comes with. */
export function ProIncluded() {
  return (
    <Spec
      rows={[
        ["Your data, one place", "Each item takes one data-source object. The sample one shows the shape; replace it with calls to your API and the screens stay as they are."],
        ["Every state", "Loading skeletons in the shape of the content, empty states that say what to do next, errors with a retry, and undo on actions that can be reversed."],
        ["Light, dark and phones", "Colours come from the Dens-UI theme tokens, so both themes work without extra code. Every screen has its own phone layout, not a squeezed desktop one."],
        ["Keyboard", "A sensible focus order, visible focus, arrow keys in lists and grids, and shortcuts where the app type calls for them, such as j and k in Mail."],
        ["Built on the free kit", "Pro installs the free components it needs from the public registry, so fixes to Dens-UI reach your copy too. Music and Streaming run on the free Music Player and Video Player."],
        ["Plain source", "React, TypeScript and Tailwind files in your repo. No runtime package to depend on; change anything."],
      ]}
    />
  )
}


function Plan({
  name,
  price,
  rupiah,
  note,
  points,
}: {
  name: string
  price: string
  /** Price for buyers paying in rupiah. */
  rupiah: string
  note: string
  points: string[]
}) {
  return (
    <section aria-label={`${name} plan`} className="flex flex-col rounded-[22px] bg-card p-6 shadow-panel ring-1 ring-border/60">
      <h3 className="text-[15px] font-semibold">{name}</h3>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="font-mono text-[40px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{price}</span>
        <span className="text-sm text-muted-foreground">one-time</span>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        <span className="font-mono tabular-nums text-foreground">{rupiah}</span> when paying in rupiah
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
      <ul className="mt-5 grid gap-2 text-sm">
        {points.map((p) => (
          <li key={p} className="flex gap-2.5">
            <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-primary" />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-6 pt-1">
        {CHECKOUT_URL ? (
          <Button asChild className="w-full">
            <a href={CHECKOUT_URL}>Buy {name}</a>
          </Button>
        ) : ORDER_URL ? (
          <Button asChild className="w-full">
            <a href={ORDER_URL} target="_blank" rel="noreferrer">
              Order {name} <ArrowUpRightIcon />
            </a>
          </Button>
        ) : (
          <p className="rounded-full bg-muted px-4 py-2 text-center text-sm font-medium text-muted-foreground">Checkout opens soon</p>
        )}
      </div>
    </section>
  )
}

const REGISTRY_SNIPPET = `{
  "registries": {
    "@dens-pro": {
      "url": "https://dens-pro-registry.denyfarras.workers.dev/r/{name}.json",
      "headers": { "Authorization": "Bearer \${DENS_PRO_TOKEN}" }
    }
  }
}`

const detailLink = (to: string) => (
  <>
    {" "}
    <Link to={to} className="font-semibold text-foreground underline-offset-4 hover:underline">
      Details
    </Link>
  </>
)

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}

export function ProPage() {
  return (
    <article>
      <PageHeader
        title={<ProName />}
        lead="Complete apps built from the free Dens-UI kit: an online store, a mail client, file storage, a music app, a video streaming app, an AI assistant, a trading dashboard and a data table. Each one runs on sample data that you replace with your own API in one place, and already has the parts that take longest to get right: loading, empty and error states, dark mode, phone layouts and keyboard support. Pro also adds form, interaction, AI, workspace and effects components the free kit does not have. You get the source and a licence to ship it in your products."
        className="mb-6"
      />
      <div className="mb-2 flex flex-wrap gap-3">
        <Button onClick={() => scrollToId("pricing")}>See pricing</Button>
        <Button variant="outline" onClick={() => scrollToId("templates")}>
          App templates
        </Button>
        <Button variant="outline" onClick={() => scrollToId("components")}>
          Components
        </Button>
      </div>

      <H2 id="templates">App templates</H2>
      <p className="mb-5 max-w-[68ch] text-pretty text-muted-foreground">
        Complete apps to start a product from. The names, shops, songs and shows in the previews are fictional, and the sample audio and video were made for Dens-UI.
      </p>
      <ProShowcase group="templates" />
      <div className="mt-8">
        <Spec
          rows={[
            ["Storefront", <>Catalogue with filters and search, product page with gallery and options, cart, checkout and order confirmation.{detailLink("/pro/storefront")}</>],
            ["Mail", <>Folders, search, bulk archive and delete with undo, threads, reply and forward, and a composer that saves drafts.{detailLink("/pro/mail")}</>],
            ["Files", <>Grid and list views, breadcrumbs, right-click menu, move, rename, trash and restore, and uploads with progress.{detailLink("/pro/files")}</>],
            ["Music", <>Shelves, search, albums, playlists, artists, a library and a play queue, on the free Music Player.{detailLink("/pro/music")}</>],
            ["Streaming", <>Featured title, rows, seasons and episodes, resume, Skip intro and a next-episode countdown, on the free Video Player.{detailLink("/pro/streaming")}</>],
            ["AI Chat", <>An assistant app for your own model: chat list, model picker, Ctrl or ⌘K search, Markdown export, and settings for instructions, memory, data and usage.{detailLink("/pro/ai-chat-app")}</>],
            ["Trading dashboard", <>Watchlist, chart, order panel, open positions, journal and statistics on one screen, with a tab bar on phones.{detailLink("/pro/trading-dashboard")}</>],
            ["Data table", <>Sorting, faceted filters, search, row selection with bulk actions, column visibility, pagination and CSV export.{detailLink("/pro/data-table")}</>],
          ]}
        />
      </div>
      <h3 id="trading-and-data" className="mb-3 mt-10 scroll-mt-24 text-[17px] font-semibold tracking-[-0.01em]">
        Inside the trading dashboard
      </h3>
      <Spec
        rows={[
          ["Trading chart", "Candles in your theme colours, 12 drawing tools, draggable SL and TP lines, session shading and a candle countdown."],
          ["Order panel", "Market, limit and stop orders with stop loss and take profit, lot size from % risk, and one-click position actions."],
          ["Statistics and sessions", "Net profit, win rate, profit factor, drawdown, an equity curve, results per session, and a Tokyo, London and New York session clock."],
        ]}
      />

      <H2 id="components">Components</H2>
      <p className="mb-5 max-w-[68ch] text-pretty text-muted-foreground">
        Single pieces for your own screens, installed one at a time. Each follows the Dens-UI tokens, works with the keyboard and
        respects reduced motion.
      </p>
      <ProShowcase group="components" />
      <div className="mt-8">
        <Spec
          rows={[
            ["Form kit", <>Combobox and Multi-select, Tag Input, Date Picker and Date Range Picker, OTP Input, Number Input, Masked Input, Range Slider and Stepper.{detailLink("/pro/form-kit")}</>],
            ["Interaction kit", <>Sheet with drag and snap points, Toast with undo and promises, Context Menu, Upload Queue, Hotkeys with a help dialog, Animated Tabs and Number Flow.{detailLink("/pro/interaction-kit")}</>],
            ["AI kit", <>AI Chat with streamed Markdown replies, Stop, Retry, attachments and a conversation list, and a Command Palette with nested pages.{detailLink("/pro/ai-kit")}</>],
            ["Workspace kit", <>App Shell with a resizable sidebar, a Data Grid for 100,000+ rows, ready Settings pages and a Notification Center.{detailLink("/pro/workspace-kit")}</>],
            ["Controls kit", <>Action, Copy and Split Button, Checkbox Group, Choice Cards and Segmented Control, Async Switch, Password Input, Confirm Flow and Filter Menu.{detailLink("/pro/controls-kit")}</>],
            ["Form Field", <>Label, hint, error and character count wired to any control, error timing, an error summary and server errors on the right field.{detailLink("/pro/form-field")}</>],
            ["Display set", <>Expandable Card, Card Stack, Auto Skeleton and a virtualised Masonry Feed with optimistic saves.{detailLink("/pro/display-set")}</>],
            ["Smart Navbar", <>The free Navbar with hide on scroll, a look that changes after the hero, reading progress and scroll spy.{detailLink("/pro/smart-navbar")}</>],
            ["Glass kit", <>Clear and frosted glass for panels and for the floating Pro components, with text that stays readable over any backdrop and an optional edge that bends the picture.{detailLink("/pro/glass-kit")}</>],
            ["Effects kit", <>Halftone Dots, Halftone CMYK and Image Dithering for pictures, and Dither Field and Dot Grid for backgrounds, in your theme colours.{detailLink("/pro/effects-kit")}</>],
          ]}
        />
      </div>
      <p className="mt-4 max-w-[68ch] text-pretty text-muted-foreground">
        Everything in Dens-UI v1.0.0 stays free under MIT. Pro only adds new work, so nothing you use today moves behind a paywall.
      </p>

      <H2 id="included">What every item includes</H2>
      <ProIncluded />

      <H2 id="pricing">Pricing</H2>
      <ProPlans />
      {MANUAL && (
        <p className="mt-3 max-w-[68ch] text-pretty text-muted-foreground">
          Orders are handled by hand for now. The order form asks for your plan and email, and payment details follow by email
          within one working day: bank transfer or QRIS in rupiah, or dollars for buyers outside Indonesia.
        </p>
      )}

      <H2 id="access">How you get it</H2>
      <ol className="grid max-w-[68ch] list-decimal gap-2 pl-5 text-pretty text-muted-foreground marker:font-mono marker:text-foreground">
        {MANUAL ? (
          <>
            <li>Fill in the order form. Payment details reach your email within one working day.</li>
            <li>
              After you pay, your licence key and install steps arrive by email. Add your GitHub username to the form to also get
              read access to the private repo.
            </li>
          </>
        ) : (
          <>
            <li>Buy a licence. The receipt has your licence key.</li>
            <li>Connect your GitHub account to get read access to the private repo.</li>
          </>
        )}
        <li>Add the Pro registry to components.json, keep the key in .env.local as DENS_PRO_TOKEN, and install items with the shadcn CLI.</li>
      </ol>
      <div className="mt-5 grid max-w-[760px] gap-3">
        <CodeBlock code={REGISTRY_SNIPPET} lang="tsx" title="components.json" />
        <CodeBlock code="npx shadcn@latest add @dens-pro/storefront" lang="bash" />
      </div>

      <H2 id="licence">Licence in short</H2>
      <Spec
        rows={[
          ["You can", "Use Pro in any number of your own and client projects, including paid SaaS, and keep using what you received forever."],
          ["You cannot", "Share or resell the source, publish it as a UI kit, theme or template, or share your licence key."],
          ["Open source parts", "The trading chart runs on TradingView Lightweight Charts (Apache-2.0, logo kept on the chart) the tables on TanStack Table and TanStack Virtual (MIT), and the date pickers on date-fns (MIT). Music and Streaming use the free Dens-UI players (MIT)."],
        ]}
      />
      <p className="mt-4 text-[13px] text-muted-foreground">
        Questions before buying? Ask in an issue on{" "}
        <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline-offset-4 hover:underline">
          GitHub
        </a>
        .
      </p>
    </article>
  )
}

/* ---------- item pages ---------- */

const items = {
  "trading-dashboard": {
    title: "Trading dashboard",
    lead: "A paper-trading screen you connect to your own prices. Fills are simulated on the candles you see, so traders can practise and you can demo a product before the broker side exists.",
    view: "trading" as View,
    usage: `import { TradingDashboard } from "@/components/dens-pro/trading-dashboard/trading-dashboard"
import type { TradingDataSource } from "@/components/dens-pro/trading-core/types"

// Replace the sample feed with your API. Candle times are in seconds.
const myFeed: TradingDataSource = {
  async getCandles(symbol, tf) {
    const res = await fetch(\`/api/candles?symbol=\${symbol}&tf=\${tf}\`)
    if (!res.ok) throw new Error(\`Prices did not load (\${res.status})\`)
    return res.json() // [{ time, open, high, low, close, volume? }]
  },
  // Optional: push live ticks, return an unsubscribe function.
  subscribe(symbol, tf, onCandle) {
    const ws = new WebSocket(\`wss://example.com/ticks/\${symbol}/\${tf}\`)
    ws.onmessage = (e) => onCandle(JSON.parse(e.data))
    return () => ws.close()
  },
}

export default function Page() {
  return <TradingDashboard dataSource={myFeed} startBalance={10_000} riskPct={1} />
}`,
    spec: [
      ["Layout", "Watchlist, chart and order panel side by side on wide screens; positions, journal and statistics in tabs below. Phones get a five-tab bar."],
      ["Data", "One getCandles() function, an optional subscribe() for live ticks. Sample feed with four symbols included."],
      ["States", "Loading skeleton in the shape of candles, empty chart, error with retry, empty positions and journal."],
      ["Keyboard", "Every drawing tool has a shortcut, undo and redo, and Delete removes the selected drawing. The equity curve steps with the arrow keys."],
      ["Storage", "The account with its journal, and the drawings, persist in localStorage per symbol. Pass storageKey={null} to turn that off."],
      ["Install", "npx shadcn@latest add @dens-pro/trading-dashboard pulls the chart, order panel, statistics and session clock with it."],
    ] as [string, string][],
  },
  "data-table": {
    title: "Data table",
    lead: "A TanStack Table setup with the parts every admin screen ends up needing, in the Dens-UI style. Bring columns and rows; the toolbar, menus and states are done.",
    view: "data-table" as View,
    usage: `import type { ColumnDef } from "@tanstack/react-table"
import { DataTable, SortHeader, inList } from "@/components/dens-pro/data-table/data-table"

const columns: ColumnDef<Order>[] = [
  { accessorKey: "id", header: ({ column }) => <SortHeader column={column} title="Order" /> },
  { accessorKey: "status", header: "Status", filterFn: inList },
  { accessorKey: "amount", header: ({ column }) => <SortHeader column={column} title="Amount" />, meta: { align: "right" } },
]

export function Orders({ data, loading, error, refetch }: Props) {
  return (
    <DataTable
      label="Orders"
      columns={columns}
      data={data}
      loading={loading}
      error={error}
      onRetry={refetch}
      search={{ placeholder: "Search orders" }}
      filters={[{ column: "status", title: "Status" }]}
      selectable
      exportFileName="orders"
    />
  )
}`,
    spec: [
      ["Find", "Global search, faceted filters with counts, sortable headers, and a clear message when a filter matches nothing."],
      ["Act", "Row selection across pages with a slot for bulk actions, column visibility menu, CSV export of the selected rows or, with none selected, everything the filters show."],
      ["States", "Loading rows, empty table, no matches, error with retry."],
      ["CSV", "RFC 4180 quoting, a BOM so Excel opens UTF-8 correctly, and cells that start with = + - @ are defused."],
      ["Install", "npx shadcn@latest add @dens-pro/data-table"],
    ] as [string, string][],
  },
  storefront: {
    title: "Storefront",
    lead: "An online store you connect to your catalogue and your payment backend. Filters, product pages, cart and checkout are done; you write two functions.",
    view: "store" as View,
    height: 820,
    usage: `import { Storefront } from "@/components/dens-pro/storefront/storefront"
import type { StoreDataSource } from "@/components/dens-pro/storefront/sample-data"

const store: StoreDataSource = {
  async listProducts(signal) {
    const res = await fetch("/api/products", { signal })
    if (!res.ok) throw new Error(\`Products did not load (\${res.status})\`)
    return res.json() // [{ id, name, category, images, price, compareAt?, colors, option?, stock, description, details }]
  },
  async placeOrder(order, signal) {
    // Your backend creates the payment with your provider and returns the order id.
    const res = await fetch("/api/orders", { method: "POST", body: JSON.stringify(order), signal })
    if (!res.ok) throw new Error("The order did not go through. Please try again.")
    return res.json() // { id }
  },
}

export default function Shop() {
  return <Storefront dataSource={store} storeName="Your shop" tagline="Small-batch goods, shipped weekly." />
}`,
    spec: [
      ["Catalogue", "Category pills, search, colour filter, price slider, in-stock switch and sort. Filters sit in a side column on wide screens and in a sheet on phones."],
      ["Product", "Gallery, colour and option pickers, quantity, stock notes, sale prices, details and related products."],
      ["Cart and checkout", "Cart sheet with a free-shipping meter and undo on remove; checkout with contact, address and delivery, validation that focuses the first problem, and an order confirmation."],
      ["Payment", "No card fields: placeOrder() hands the order to your backend, which talks to your payment provider."],
      ["States", "Loading cards, empty results with a reset, error with retry, failed order kept on screen with a clear message."],
      ["Install", "npx shadcn@latest add @dens-pro/storefront"],
    ] as [string, string][],
  },
  mail: {
    title: "Mail",
    lead: "An email client for your mail API or your product's inbox. Three panes on wide screens, list then thread on phones, and shortcuts for people who live in their inbox.",
    view: "mail" as View,
    height: 760,
    usage: `import { Mail } from "@/components/dens-pro/mail/mail"
import type { MailDataSource } from "@/components/dens-pro/mail/sample-data"

const mail: MailDataSource = {
  me: { name: "Nadia Putri", email: "nadia@example.com" },
  async listThreads(folder, query, signal) {
    const res = await fetch(\`/api/threads?folder=\${folder}&q=\${encodeURIComponent(query)}\`, { signal })
    if (!res.ok) throw new Error(\`Mail did not load (\${res.status})\`)
    return res.json() // [{ id, subject, folder, labels, unread, starred, messages }]
  },
  async update(ids, patch) {
    // patch: { unread?, starred?, folder? }
    await fetch("/api/threads", { method: "PATCH", body: JSON.stringify({ ids, patch }) })
  },
  async send(draft) {
    const res = await fetch("/api/send", { method: "POST", body: JSON.stringify(draft) })
    if (!res.ok) throw new Error("The message was not sent.")
  },
}

export default function Inbox() {
  return <Mail dataSource={mail} appName="Mail" />
}`,
    spec: [
      ["List", "Folders with an unread count, search, star, labels, multi-select with Shift-click ranges, and bulk archive, trash, restore and mark read."],
      ["Thread", "Earlier messages collapsed, attachments with sizes, reply, reply all and forward."],
      ["Compose", "Recipient chips with contact suggestions and email checks, Cc, attachments, Ctrl+Enter to send, a draft that survives a reload, and undo on discard."],
      ["Keyboard", "j and k to move, Enter to open, e archive, # trash, s star, u unread, c compose, / search, Esc back."],
      ["States", "Loading rows, Inbox zero, no search results, error with retry, and undo toasts on archive and delete."],
      ["Install", "npx shadcn@latest add @dens-pro/mail"],
    ] as [string, string][],
  },
  files: {
    title: "Files",
    lead: "A file manager for your storage backend: browse, organise and upload, with the selection and keyboard behaviour people expect from a desktop file manager.",
    view: "files" as View,
    height: 760,
    usage: `import { Files } from "@/components/dens-pro/files/files"
import type { FilesDataSource } from "@/components/dens-pro/files/sample-data"

const api = (path: string, init?: RequestInit) =>
  fetch(\`/api/files\${path}\`, init).then((r) => {
    if (!r.ok) throw new Error(\`Storage request failed (\${r.status})\`)
    return r.json()
  })

const storage: FilesDataSource = {
  quota: () => api("/quota"), // { used, total } in bytes
  list: (view, signal) => api(\`?view=\${JSON.stringify(view)}\`, { signal }),
  folders: (signal) => api("/folders", { signal }),
  createFolder: (name, parentId) => api("/folders", { method: "POST", body: JSON.stringify({ name, parentId }) }),
  update: (ids, patch) => api("", { method: "PATCH", body: JSON.stringify({ ids, patch }) }),
  remove: (ids) => api("", { method: "DELETE", body: JSON.stringify({ ids }) }),
  upload: (file, parentId, onProgress, signal) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open("POST", \`/api/files/upload?parent=\${parentId ?? ""}\`)
      xhr.upload.onprogress = (e) => onProgress(e.loaded / e.total)
      xhr.onload = () => (xhr.status < 300 ? resolve(JSON.parse(xhr.response)) : reject(new Error("Upload failed")))
      xhr.onerror = () => reject(new Error("Connection lost during upload."))
      signal.addEventListener("abort", () => xhr.abort())
      xhr.send(file)
    }),
}

export default function Drive() {
  return <Files dataSource={storage} />
}`,
    spec: [
      ["Browse", "My files, Recent, Starred, Shared and Trash, breadcrumbs, search in the folder, sort, and grid or list view, with a storage meter."],
      ["Select", "Click, Ctrl or Cmd-click and Shift-click, a bulk action bar, and a menu on right-click, the ⋯ button, Shift+F10 or the menu key."],
      ["Organise", "New folder, rename with the name selected but not the extension, move with a folder picker that will not move a folder into itself, star, trash with undo, restore and delete forever."],
      ["Upload", "Drop files anywhere or pick them, see progress per file, cancel, and retry the ones that failed."],
      ["Keyboard", "Arrow keys, Enter to open, Space to select, Delete, F2 to rename, Ctrl+A, Esc."],
      ["Install", "npx shadcn@latest add @dens-pro/files"],
    ] as [string, string][],
  },
  music: {
    title: "Music",
    lead: "A music app on the free Music Player. Your API supplies the catalogue and the listener's library; the template handles pages, the queue and playback.",
    view: "music" as View,
    height: 800,
    usage: `import { Music } from "@/components/dens-pro/music/music"
import type { MusicDataSource } from "@/components/dens-pro/music/sample-data"

const get = (path: string, signal?: AbortSignal) =>
  fetch(\`/api/music\${path}\`, { signal }).then((r) => {
    if (!r.ok) throw new Error(\`Music did not load (\${r.status})\`)
    return r.json()
  })
const send = (path: string, body: unknown) => fetch(\`/api/music\${path}\`, { method: "POST", body: JSON.stringify(body) }).then((r) => r.json())

// Every song carries its own audio URL in \`src\`.
const music: MusicDataSource = {
  home: (signal) => get("/home", signal),
  album: (id, signal) => get(\`/albums/\${id}\`, signal),
  playlist: (id, signal) => get(\`/playlists/\${id}\`, signal),
  artist: (id, signal) => get(\`/artists/\${id}\`, signal),
  search: (q, signal) => get(\`/search?q=\${encodeURIComponent(q)}\`, signal),
  genres: () => get("/genres"),
  library: (signal) => get("/me/library", signal),
  setLiked: (songId, liked) => send("/me/liked", { songId, liked }),
  setSaved: (kind, id, saved) => send("/me/saved", { kind, id, saved }),
  createPlaylist: (title) => send("/me/playlists", { title }),
  addToPlaylist: (playlistId, songIds) => send(\`/playlists/\${playlistId}/songs\`, { songIds }),
}

export default function Listen() {
  return <Music dataSource={music} appName="Music" />
}`,
    spec: [
      ["Pages", "Home with recent items and shelves, search with mood tiles, album, playlist, artist, liked songs and the library, with back and forward."],
      ["Playback", "Runs on the free MusicPlayerProvider: shuffle, repeat, seek, volume, media keys and lock-screen controls."],
      ["Queue", "Play next, add to queue, remove and clear, shown in a side panel or a sheet."],
      ["Library", "Like songs, save albums, playlists and artists, create playlists and add songs to them, each with a toast."],
      ["Phones", "Tab bar, mini player and a full-screen player sheet."],
      ["Install", "npx shadcn@latest add @dens-pro/music"],
    ] as [string, string][],
  },
  streaming: {
    title: "Streaming",
    lead: "A video-on-demand app on the free Video Player. Your API supplies titles, playback URLs and the viewer's progress; the template handles browsing and the watch view.",
    view: "streaming" as View,
    height: 820,
    usage: `import { Streaming } from "@/components/dens-pro/streaming/streaming"
import type { StreamingDataSource } from "@/components/dens-pro/streaming/sample-data"

const get = (path: string, signal?: AbortSignal) =>
  fetch(\`/api/tv\${path}\`, { signal }).then((r) => {
    if (!r.ok) throw new Error(\`The catalogue did not load (\${r.status})\`)
    return r.json()
  })
const send = (path: string, body: unknown) => fetch(\`/api/tv\${path}\`, { method: "POST", body: JSON.stringify(body) }).then(() => {})

// Episodes carry src, captions, and optional introEnd and creditsAt in seconds.
const tv: StreamingDataSource = {
  home: (signal) => get("/home", signal), // { featured, rows: [{ id, title, items }] }
  title: (id, signal) => get(\`/titles/\${id}\`, signal),
  browse: (kind, signal) => get(\`/browse/\${kind}\`, signal),
  search: (q, signal) => get(\`/search?q=\${encodeURIComponent(q)}\`, signal),
  continueWatching: (signal) => get("/me/continue", signal),
  saveProgress: (p) => send("/me/progress", p),
  myList: (signal) => get("/me/list", signal),
  setInList: (titleId, on) => send("/me/list", { titleId, on }),
}

export default function Watch() {
  return <Streaming dataSource={tv} appName="Reel" />
}`,
    spec: [
      ["Browse", "Featured title, continue watching with progress, titled rows, series and films with genre filters, search and My list."],
      ["Title page", "Season picker, episodes with progress bars, cast and details, and more like this."],
      ["Watch", "Runs on the free Video Player with captions, speed and picture-in-picture, resumes where the viewer stopped, and saves progress as they watch."],
      ["Episode flow", "Skip intro while the intro plays, then a next-episode card with an eight-second countdown and Watch credits."],
      ["Artwork", "Uses your poster and backdrop URLs, and draws artwork in the Dens-UI palette for titles that have none."],
      ["Install", "npx shadcn@latest add @dens-pro/streaming"],
    ] as [string, string][],
  },
  "form-kit": {
    title: "Form kit",
    lead: "The form fields that take longest to get right, in the Dens-UI style: search-as-you-type selects, dates typed in the reader's own order, inputs that format as you type, and multi-step forms that check each step.",
    view: "forms" as View,
    height: 820,
    usage: `import { Combobox } from "@/components/dens-pro/combobox/combobox"
import { DateRangePicker, futurePresets } from "@/components/dens-pro/date-picker/date-picker"
import { MaskedInput, MASKS } from "@/components/dens-pro/masked-input/masked-input"
import { Stepper, StepperNav, StepperPanel, StepperFooter, type StepDef } from "@/components/dens-pro/stepper/stepper"

const steps: StepDef[] = [
  // validate() returns a message to stay on the step, or nothing to move on. It may be async.
  { id: "trip", title: "Your trip", validate: () => (!city ? "Pick a city." : undefined) },
  { id: "pay", title: "Payment", validate: async () => (await checkCard(card)) ? undefined : "Check the card number." },
]

export function Booking() {
  return (
    <Stepper steps={steps} onComplete={submit}>
      <StepperNav label="Booking steps" />
      <StepperPanel id="trip">
        <Combobox options={cities} value={city} onValueChange={setCity} placeholder="Search cities" />
        <DateRangePicker value={range} onValueChange={setRange} min={new Date()} presets={futurePresets(new Date())} />
      </StepperPanel>
      <StepperPanel id="pay">
        {/* value and onValueChange carry the raw digits; the field shows them grouped. */}
        <MaskedInput mask={MASKS.card} value={card} onValueChange={setCard} />
      </StepperPanel>
      <StepperFooter finishLabel="Book" />
    </Stepper>
  )
}`,
    spec: [
      ["Combobox", "Single and multi-select with ranked, highlighted matches, groups, adding a typed value, server search with debounce, loading and error states, and a virtualised list for 10,000+ options."],
      ["Tag Input", "Turns typed or pasted text into chips on Enter, comma or paste, checks each one, and puts the last chip back for editing on Backspace."],
      ["Date pickers", "Typed dates in the locale's order with a calendar to pick from. The range picker has presets, two months on wide screens and one on phones, closed days, and Apply. Built on date-fns."],
      ["OTP Input", "Code boxes over one real input, so paste and SMS autofill work, with groups and a shake on a wrong code."],
      ["Number and Masked Input", "A locale-aware spinbutton with Shift and Alt steps, hold-to-repeat buttons and a label you drag to change the value. Masks for phone, card (with a Luhn check), dates, NPWP and Rupiah that keep the caret in place and hand you the raw value."],
      ["Range Slider", "Two thumbs over a histogram of your data, marks to snap to, value bubbles while dragging, and number fields that stay in step."],
      ["Stepper", "Steps that check themselves before moving on (async checks too), sliding panels, focus on the first problem, a compact phone layout, and a draft kept in localStorage."],
      ["Keyboard", "Every field follows its ARIA pattern: arrow keys in lists and calendar grids, Page Up and Page Down, Home and End, and Escape to back out."],
      ["Install", "Each piece on its own, for example npx shadcn@latest add @dens-pro/combobox or @dens-pro/date-picker."],
    ] as [string, string][],
  },
  "interaction-kit": {
    title: "Interaction kit",
    lead: "The moving parts that make an app feel finished: sheets you can drag, toasts you can undo, a right-click menu, uploads with progress, keyboard shortcuts and tabs that animate. The motion is written in-house, with no animation library.",
    view: "kit" as View,
    height: 820,
    usage: `import { ToastProvider, useToast } from "@/components/dens-pro/toast/toast"
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetBody } from "@/components/dens-pro/sheet/sheet"
import { HotkeysProvider, useHotkeys } from "@/components/dens-pro/hotkeys/hotkeys"

// Wrap the app once.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <HotkeysProvider>{children}</HotkeysProvider>
    </ToastProvider>
  )
}

export function Inbox() {
  const toast = useToast()
  const archive = (id: string) => {
    api.archive(id)
    toast({ title: "Conversation archived", action: { label: "Undo", onClick: () => api.restore(id) } })
  }
  // "?" opens a dialog that lists every registered shortcut.
  useHotkeys([{ keys: "e", description: "Archive", group: "Mail", handler: () => archive(selected) }])

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Filters</Button>
      </SheetTrigger>
      {/* On phones: opens at half height, pull up to full, flick down to close. */}
      <SheetContent side="bottom" snapPoints={[0.5, 1]}>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        <SheetBody>…</SheetBody>
      </SheetContent>
    </Sheet>
  )
}`,
    spec: [
      ["Sheet", "Opens from any side, follows the finger, closes on a flick, and on phones rests at snap points such as half and full height."],
      ["Toast", "Stacks with a swipe to dismiss, pauses while hovered, takes an action such as Undo, and follows a promise from loading to done or failed."],
      ["Context Menu", "Opens on right-click, long-press, Shift+F10 or the menu key, with submenus, checkable items and shortcuts shown."],
      ["Upload Queue", "A drop zone, file type and size checks, a set number of uploads at once, progress per file, cancel and retry."],
      ["Hotkeys", "Register shortcuts per screen with useHotkeys. Keys show as ⌘ on Apple and Ctrl elsewhere, typing in fields is left alone, and ? lists them all."],
      ["Animated Tabs and Number Flow", "An indicator that slides between tabs, panels that slide in the direction you moved, and numbers that roll from one value to the next."],
      ["Motion", "Springs and drag tracking in plain React hooks, animating only transform and opacity. Reduced motion turns movement into fades."],
      ["Install", "Each piece on its own, for example npx shadcn@latest add @dens-pro/sheet or @dens-pro/toast."],
    ] as [string, string][],
  },
  "ai-kit": {
    title: "AI kit",
    lead: "A chat for the model you already run and a command palette for every app. You connect your own backend; the kit handles streaming, Markdown, stopping and retrying, the conversation list and the keyboard.",
    view: "ai" as View,
    usage: `import { AiChat, type AiChatHandle, type ChatDataSource } from "@/components/dens-pro/ai-chat/ai-chat"
import { CommandPalette, useCommandPalette, type Command } from "@/components/dens-pro/command-palette/command-palette"

const api = (path: string, init?: RequestInit) =>
  fetch(\`/api/chat\${path}\`, init).then((r) => {
    if (!r.ok) throw new Error(\`Chats did not load (\${r.status})\`)
    return r.json()
  })

const chat: ChatDataSource = {
  listConversations: (signal) => api("/conversations", { signal }),
  loadMessages: (id, signal) => api(\`/conversations/\${id}/messages\`, { signal }),
  createConversation: (first) => api("/conversations", { method: "POST", body: JSON.stringify({ first }) }),
  // Yield the reply as Markdown chunks. Stop aborts the signal; partial text stays on screen.
  async *reply({ conversationId, messages, signal }) {
    const res = await fetch(\`/api/chat/\${conversationId}/reply\`, { method: "POST", body: JSON.stringify({ messages }), signal })
    if (!res.ok || !res.body) throw new Error("The reply did not start. Try again.")
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      yield value
    }
  },
}

export default function Assistant() {
  const chatRef = React.useRef<AiChatHandle>(null)
  const palette = useCommandPalette() // Ctrl+K, or ⌘K on Apple devices
  const commands: Command[] = [
    { id: "new", label: "New chat", shortcut: "mod+shift+o", run: () => chatRef.current?.newChat() },
    {
      id: "projects",
      label: "Open project",
      // A function loads the nested page when it opens.
      children: async (signal) =>
        (await api("/projects", { signal })).map((p: { id: string; name: string }) => ({
          id: p.id,
          label: p.name,
          run: () => location.assign(\`/projects/\${p.id}\`),
        })),
    },
  ]

  return (
    <>
      <AiChat ref={chatRef} dataSource={chat} appName="Assistant" suggestions={["Summarise this week", "Draft a reply"]} />
      <CommandPalette open={palette.open} onOpenChange={palette.setOpen} commands={commands} />
    </>
  )
}`,
    spec: [
      ["Streaming", "Replies arrive token by token from an async iterator you write, and render as safe Markdown with tables, lists and code blocks that highlight and copy."],
      ["Control", "Stop keeps the partial reply, Regenerate asks again, and a failed reply shows its error with Retry. The thread follows the reply until the reader scrolls up."],
      ["Composer", "Grows with the text, sends on Enter and adds a line on Shift+Enter, takes pasted or dropped files, and offers suggested prompts on an empty chat."],
      ["Conversations", "Grouped by day, with rename, delete and undo. useConversations lets your own sidebar show the list while AI Chat shows the thread."],
      ["Command Palette", "Ranked search with the matched letters marked, groups, nested pages that slide in (loaded on open if you pass a function), recent commands, and commands that run async with a spinner and inline errors."],
      ["Install", "Each piece on its own: npx shadcn@latest add @dens-pro/ai-chat or @dens-pro/command-palette."],
    ] as [string, string][],
  },
  "workspace-kit": {
    title: "Workspace kit",
    lead: "The frame and the heavy parts of a work app: a sidebar you can resize and fold, a grid that stays fast at 100,000 rows, the settings pages every product needs, and a notification center.",
    view: "workspace" as View,
    height: 820,
    usage: `import { AppShell, type NavGroup } from "@/components/dens-pro/app-shell/app-shell"
import { DataGrid, type GridColumn } from "@/components/dens-pro/data-grid/data-grid"
import { NotificationBell } from "@/components/dens-pro/notification-center/notification-center"

type Order = { id: string; customer: string; region: string; status: string; total: number }

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const columns: GridColumn<Order>[] = [
  { id: "id", header: "Order", value: (o) => o.id, pin: "left", width: 110 },
  { id: "customer", header: "Customer", value: (o) => o.customer, editor: "text", validate: (v) => (String(v).trim() ? null : "Enter a name.") },
  { id: "region", header: "Region", value: (o) => o.region, groupable: true },
  { id: "status", header: "Status", value: (o) => o.status, editor: { options: [{ label: "Paid", value: "paid" }, { label: "Refunded", value: "refunded" }] } },
  { id: "total", header: "Total", value: (o) => o.total, align: "right", aggregate: "sum", format: (v: number) => usd.format(v) },
]

const nav: NavGroup[] = [
  { items: [{ id: "orders", label: "Orders", icon: <ReceiptIcon />, href: "/orders" }, { id: "customers", label: "Customers", icon: <UsersIcon />, href: "/customers" }] },
]

export function Orders({ rows, notifications }: { rows: Order[]; notifications: AppNotification[] }) {
  return (
    <AppShell
      brand={({ rail }) => <Logo compact={rail} />}
      nav={nav}
      activeId="orders"
      storageKey="admin-shell" // remembers the width and whether the sidebar is folded
      header={
        <div className="flex flex-1 items-center justify-between">
          <h1 className="text-lg font-semibold">Orders</h1>
          <NotificationBell notifications={notifications} onMarkRead={api.markRead} onMarkAllRead={api.markAllRead} />
        </div>
      }
    >
      <DataGrid
        label="Orders"
        rows={rows}
        columns={columns}
        getRowId={(o) => o.id}
        defaultGrouping={["region"]}
        storageKey="orders-grid" // remembers widths, order and pinning
        // Throw to refuse an edit; the message shows on the cell.
        onCellEdit={(o, column, value) => api.updateOrder(o.id, { [column]: value })}
      />
    </AppShell>
  )
}`,
    spec: [
      ["App Shell", "A sidebar you resize by dragging or with the arrow keys, that folds to an icon rail with Ctrl or ⌘B and remembers its width, a header, and a sheet on phones. SplitView adds a list-and-detail pair that shows one pane at a time on phones."],
      ["Data Grid", "Virtualised rows for 100,000+ records, columns you resize, drag to reorder and pin left or right, a sticky header, and rows that open to show details. Built on TanStack Table and TanStack Virtual."],
      ["Edit and copy", "Edit in place with Enter, Tab and Escape, with your own checks and save errors shown on the cell. Select a range of cells to copy as TSV, or paste from a spreadsheet."],
      ["Group and total", "Group by any column with subtotals on each group row and a totals row at the bottom: sum, count, average, minimum or maximum."],
      ["Settings", "A layout with section navigation and a save bar for unsaved changes, and ready sections: profile with a photo, password with a strength guide, two-step sign-in and devices, billing with plans and invoices, team invites and roles, API keys shown once, and notification switches per channel."],
      ["Notification Center", "A bell with the unread count that opens a panel, or a bottom sheet on phones: All and Unread tabs, day groups, mark one or all as read, and items with actions such as Accept that can run async."],
      ["Keyboard", "The grid follows the ARIA grid pattern with arrow keys, Home, End, Page Up and Page Down. The sidebar edge is a window splitter you move with the arrow keys."],
      ["Install", "Each piece on its own: npx shadcn@latest add @dens-pro/app-shell, @dens-pro/data-grid, @dens-pro/settings or @dens-pro/notification-center."],
    ] as [string, string][],
  },
  "ai-chat-app": {
    title: "AI Chat",
    lead: "An assistant app ready to put your model behind: a chat list that folds away, a model picker, search across chats, export, and the settings people expect. Built from the AI kit and the Workspace kit, and connected with the same ChatDataSource as AI Chat.",
    view: "chat" as View,
    usage: `import { AiChatApp } from "@/components/dens-pro/ai-chat-app/ai-chat-app"
import type { ChatDataSource } from "@/components/dens-pro/ai-chat/ai-chat"

// The same data source as AI Chat. Read the chosen model in reply(),
// for example from a ref you update in onModelChange.
const chat: ChatDataSource = {
  listConversations: (signal) => api("/conversations", { signal }),
  loadMessages: (id, signal) => api(\`/conversations/\${id}/messages\`, { signal }),
  createConversation: (first) => api("/conversations", { method: "POST", body: JSON.stringify({ first }) }),
  reply: (request) => streamReply(request), // an async iterable of Markdown chunks
  deleteConversation: (id) => api(\`/conversations/\${id}\`, { method: "DELETE" }),
}

const models = [
  { id: "swift", name: "Swift", description: "Quick answers for everyday questions." },
  { id: "deep", name: "Deep", description: "Takes longer and works through harder problems." },
]

export default function Assistant({ user, usage, prefs }: Props) {
  return (
    <AiChatApp
      dataSource={chat}
      appName="Assistant"
      models={models}
      defaultModel="swift"
      account={{ name: user.name, email: user.email, plan: user.plan }}
      usage={{ used: usage.used, limit: usage.limit, resetsAt: usage.resetsAt }} // resetsAt in epoch ms
      prefs={prefs}
      // Reject to show the message in the save bar.
      onSavePrefs={(next) => api("/me/prefs", { method: "PUT", body: JSON.stringify(next) })}
      onExportAll={() => api("/me/export", { method: "POST" })}
      onDeleteAll={() => api("/conversations", { method: "DELETE" })}
      onSignOut={signOut}
    />
  )
}`,
    spec: [
      ["Sidebar", "New chat, Search chats and the conversation list in an App Shell sidebar that you resize or fold to an icon rail, and that becomes a sheet on phones. The account button at the bottom opens settings."],
      ["Chat", "Everything in AI Chat: streamed Markdown replies, Stop, Regenerate and Retry, attachments, suggested prompts, and rename, delete and undo in the list."],
      ["Header", "A model picker with a line on what each model is for, the chat title, and Export, which saves the open chat as a Markdown file."],
      ["Search and shortcuts", "Ctrl or ⌘K opens a palette to find chats, start one, use a suggestion, switch model or jump to a settings section. Ctrl or ⌘Shift+O starts a new chat."],
      ["Settings", "Custom instructions with a character count, tone and memory, the default model, data controls to export or delete every chat (with a confirmation), and an account page with a usage meter and when it resets."],
      ["States", "Skeletons while chats load, an error with Try again if they do not, an empty list that says what to do, and save errors shown where they happened."],
      ["Install", "npx shadcn@latest add @dens-pro/ai-chat-app"],
    ] as [string, string][],
  },
  "controls-kit": {
    title: "Controls kit",
    lead: "The everyday controls, finished: buttons that show their own progress, selections that scale from three options to thirty, switches that save to a server, and confirmations for the actions that cannot be undone.",
    view: "controls" as View,
    height: 820,
    usage: `import { ActionButton } from "@/components/dens-pro/action-button/action-button"
import { AsyncSwitch, SettingRow } from "@/components/dens-pro/async-switch/async-switch"
import { ConfirmDialog } from "@/components/dens-pro/confirm-flow/confirm-flow"
import { Button } from "@/components/ui/button"

export function Danger({ project }: { project: { name: string } }) {
  return (
    <>
      {/* Shows loading, then success or the error, and keeps its width. */}
      <ActionButton onAction={() => api.publish()} successLabel="Published">
        Publish
      </ActionButton>

      {/* Flips at once and flips back with a message if the server says no. */}
      <SettingRow title="Email digests" description="A summary every Monday.">
        {(ids) => <AsyncSwitch checked={digest} onCheckedChange={(on) => api.setDigest(on)} aria-labelledby={ids.labelId} />}
      </SettingRow>

      <ConfirmDialog
        trigger={<Button variant="destructive">Delete project</Button>}
        title="Delete this project?"
        destructive
        typeToConfirm={project.name}
        onConfirm={() => api.deleteProject()}
      />
    </>
  )
}`,
    spec: [
      ["Action, Copy and Split Button", "Loading, success and error states at a fixed width, an optional second press or press-and-hold to confirm, a copy button that says so, and a main action with a menu of the rest."],
      ["Checkbox Group", "Select all with a mixed state, Shift+click to set a range, a limit on how many, and a card layout."],
      ["Choice Cards and Segmented Control", "Radio cards with a description, price and note for plan pickers, and a segmented control whose marker slides to the choice."],
      ["Async Switch", "Changes at once, shows that it is saving, and returns to the old value with a message when the server fails. A ready setting row ties the label and hint to it."],
      ["Password Input", "Show and hide, a strength meter whose rules are written out, a Caps Lock warning, and a check that two fields match."],
      ["Confirm Flow", "A confirm dialog that can ask for a typed name, keeps the dialog open with the error if the action fails, and becomes a bottom sheet on phones."],
      ["Filter Menu", "A menu you type into to filter, with highlighted matches, action, checkbox and radio sections, and items loaded from a server."],
      ["Install", "Each piece on its own, for example npx shadcn@latest add @dens-pro/action-button or @dens-pro/confirm-flow."],
    ] as [string, string][],
  },
  "form-field": {
    title: "Form Field",
    lead: "The wiring around a field: label, hint, error and character count joined to the control for screen readers, errors shown at the right moment, and server errors placed on the field they belong to.",
    view: "forms" as View,
    height: 820,
    usage: `import { ErrorSummary, Form, FormField, FormSubmit } from "@/components/dens-pro/form-field/form-field"
import { FieldErrors, email, minLength, required, validateWith } from "@/components/dens-pro/form-field/rules"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const rules = {
  name: [required("Enter your name.")],
  email: [required("Enter your email."), email("Check the email address.")],
  bio: [minLength(20, "Write at least 20 characters.")],
}

export function Signup() {
  return (
    <Form
      validate={(data) => validateWith(rules, data)}
      onValidSubmit={async (data) => {
        const res = await api.signup(data)
        // Errors from the server land on their own fields.
        if (res.errors) throw new FieldErrors(res.errors)
      }}
    >
      <ErrorSummary />
      <FormField name="name" label="Name" required>
        <Input name="name" autoComplete="name" />
      </FormField>
      <FormField name="email" label="Email" required>
        <Input name="email" type="email" autoComplete="email" />
      </FormField>
      <FormField name="bio" label="About you" optional maxLength={160}>
        <Textarea name="bio" />
      </FormField>
      <FormSubmit pendingLabel="Creating account">Create account</FormSubmit>
    </Form>
  )
}`,
    spec: [
      ["Wiring", "id, aria-describedby, aria-invalid and aria-required reach the control on their own. Controls with other props, such as the Pro Combobox, take a render function."],
      ["Timing", "A field shows its error once it has been left, not while it is first typed in. After a submit, errors update as the reader fixes them."],
      ["On submit", "Focus moves to the first field with a problem, or to an error summary whose links jump to each field."],
      ["Server errors", "Throw FieldErrors from your submit handler and each message shows under its field, clearing when that field is edited. Zod and Valibot issues convert with issuesToErrors."],
      ["Character count", "A count against a limit that turns to a warning near the end, with the remaining characters read out politely."],
      ["Install", "npx shadcn@latest add @dens-pro/form-field"],
    ] as [string, string][],
  },
  "display-set": {
    title: "Display set",
    lead: "Ways to show content that feel alive: cards that open into their detail view, a stack you swipe through, skeletons drawn from your real layout, and a feed that stays fast at any length.",
    view: "display" as View,
    height: 820,
    usage: `import { ExpandableCard } from "@/components/dens-pro/expandable-card/expandable-card"
import { AutoSkeleton } from "@/components/dens-pro/auto-skeleton/auto-skeleton"
import { MasonryFeed, SaveToggle } from "@/components/dens-pro/masonry-feed/masonry-feed"

export function Stories({ story }: { story: Story }) {
  return (
    // The picture travels from the card into the detail view and back.
    <ExpandableCard title={story.title} media={<img src={story.cover} alt="" />} preview={<p>{story.summary}</p>}>
      <Article story={story} />
    </ExpandableCard>
  )
}

export function Profile({ member }: { member: Member | null }) {
  // The skeleton is measured from MemberCard itself, so nothing shifts when the data arrives.
  return <AutoSkeleton data={member} placeholder={SAMPLE_MEMBER}>{(m) => <MemberCard member={m} />}</AutoSkeleton>
}

export function Feed({ posts, more, loadMore }: FeedProps) {
  return (
    <MasonryFeed
      items={posts}
      getKey={(p) => p.id}
      estimateHeight={(p, width) => width / p.ratio + 96}
      hasMore={more}
      loadMore={loadMore}
      renderItem={(p) => <PostTile post={p} action={<SaveToggle saved={p.saved} onSavedChange={(on) => api.save(p.id, on)} />} />}
    />
  )
}`,
    spec: [
      ["Expandable Card", "A card that grows into a full detail view, with its picture moving between the two. Escape, the close button and the back gesture play it in reverse, and focus returns to the card."],
      ["Card Stack", "Swipe right or left, or use the arrow keys, with a hint while dragging, undo, and each decision read out."],
      ["Auto Skeleton", "Measures your real component, draws text bars and blocks where its content sits, and crossfades to the content. Pulse or shimmer."],
      ["Masonry Feed", "Columns that fill shortest first, only the visible tiles rendered, more loaded near the end with a retry when it fails, and skeleton tiles while waiting."],
      ["Save Toggle", "Bookmarks that change at once and roll back with a message if the server fails."],
      ["Motion", "Only transform, opacity and clip-path animate, and reduced motion swaps the movement for a fade."],
      ["Install", "Each piece on its own: npx shadcn@latest add @dens-pro/expandable-card, @dens-pro/auto-skeleton or @dens-pro/masonry-feed."],
    ] as [string, string][],
  },
  "smart-navbar": {
    title: "Smart Navbar",
    lead: "The free Navbar with scroll behaviour: it gets out of the way while reading, comes back when wanted, changes its look after the hero, and knows which section is on screen.",
    view: "navbar" as View,
    height: 820,
    usage: `import { SmartNavbar, useScrollSpy } from "@/components/dens-pro/smart-navbar/smart-navbar"
import { NavbarBrand, NavbarLink, NavbarLinks } from "@/components/ui/navbar"

const sections = ["features", "pricing", "faq"]

export function SiteHeader({ hero }: { hero: React.RefObject<HTMLElement | null> }) {
  const active = useScrollSpy(sections)
  return (
    // Glass over the hero picture, solid once the hero has scrolled away.
    <SmartNavbar position="fixed" variant="glass" condensedVariant="solid" condenseAfter={hero} progress>
      <NavbarBrand href="/">Acme</NavbarBrand>
      <NavbarLinks>
        {sections.map((id) => (
          <NavbarLink key={id} href={\`#\${id}\`} active={active === id}>
            {id}
          </NavbarLink>
        ))}
      </NavbarLinks>
    </SmartNavbar>
  )
}`,
    spec: [
      ["Hide and show", "Slides away after a short scroll down and returns on a scroll up or near the top. Small jitters are ignored."],
      ["Keyboard", "Stays in view while focus is inside it, so tabbing into a hidden bar brings it back."],
      ["Condense", "After a hero element or a scroll offset, the bar shrinks slightly and crossfades between looks: solid, glass or ink."],
      ["Reading progress", "An optional line along the bottom edge that fills as the page is read."],
      ["Scroll spy", "useScrollSpy returns the section in view, for NavbarLink's active state."],
      ["Motion", "Only transform and opacity animate, and reduced motion drops the slide."],
      ["Install", "npx shadcn@latest add @dens-pro/smart-navbar"],
    ] as [string, string][],
  },
  "glass-kit": {
    title: "Glass kit",
    lead: "Clear glass and frosted glass for the floating parts of an app and for panels over a picture, a map or a video. Both follow light and dark mode, and the tint keeps text readable whatever is behind it.",
    view: "glass" as View,
    height: 860,
    usage: `/* globals.css, once, after dens-ui.css */
@import "./components/dens-pro/glass-kit/glass.css";

// app.tsx
import { Glass, MaterialProvider } from "@/components/dens-pro/glass-kit/glass"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/dens-pro/sheet/sheet"
import { ToastProvider } from "@/components/dens-pro/toast/toast"

// One provider sets the material for every menu, sheet, dialog, toast and picker inside it.
export function App({ children }: { children: React.ReactNode }) {
  return (
    <MaterialProvider material="frosted">
      <ToastProvider>{children}</ToastProvider>
    </MaterialProvider>
  )
}

// A panel over a picture. refract bends the picture along the edge, like thick glass.
export function NextFerry() {
  return (
    <Glass refract className="w-60 p-6">
      <p className="text-sm text-muted-foreground">Next ferry</p>
      <p className="text-4xl font-bold tabular-nums">18:40</p>
    </Glass>
  )
}

// Or choose per component. "solid" opts out of the provider.
export function Timetable() {
  return (
    <Sheet>
      <SheetTrigger>Timetable</SheetTrigger>
      <SheetContent material="glass">
        <SheetTitle>Evening sailings</SheetTitle>
      </SheetContent>
    </Sheet>
  )
}`,
    spec: [
      ["Glass", "Clear, so the shapes behind it still show. The Glass panel is almost free of blur; menus and dialogs blur more, because they open over text."],
      ["Frosted", "A heavy blur and a fine grain, so only the colour behind it comes through."],
      ["Edge bend", "The Glass panel can bend the picture along its edge. It is drawn in Chromium browsers; in others the edge is straight."],
      ["Components", "Sheet, Toast, Context Menu, Filter Menu, Command Palette, Combobox and Multi-select, the date pickers, Confirm Dialog, Notification Bell and Upload Queue take a material prop. Smart Navbar has a frosted variant."],
      ["One switch", "MaterialProvider sets the default for everything inside it, and a component's own prop wins. Without either, everything stays solid."],
      ["Contrast", "With the default theme, main, muted and coloured text keep at least 4.5:1 over pure black and pure white."],
      ["Access", "People who ask for less transparency or more contrast get the plain solid panel, and browsers without backdrop blur get a nearly opaque one."],
      ["Install", "npx shadcn@latest add @dens-pro/glass-kit, then import glass.css once after dens-ui.css. The components above bring the kit with them."],
    ] as [string, string][],
  },
  "effects-kit": {
    title: "Effects kit",
    lead: "Print and screen textures drawn on the GPU: halftone and dithering filters for pictures, and dot grids and dithered fields for backgrounds. Colours come from the theme, so every effect follows light and dark mode.",
    view: "effects" as View,
    height: 820,
    usage: `import { DotGrid } from "@/components/dens-pro/effects-kit/dot-grid"
import { HalftoneDots } from "@/components/dens-pro/effects-kit/halftone-dots"
import { ImageDithering } from "@/components/dens-pro/effects-kit/image-dithering"

// Backgrounds take children, so text sits on top of the effect.
export function Hero() {
  return (
    <DotGrid preset="subtle" className="rounded-2xl px-6 py-16">
      <h1>Ship the release notes</h1>
    </DotGrid>
  )
}

// src takes a URL, a File from an input or a drop, or an <img>. Colours are any CSS value.
export function Cover({ photo }: { photo: File }) {
  return (
    <HalftoneDots
      src={photo}
      preset="newsprint"
      colorFront="var(--brand)"
      alt="Team photo"
      className="aspect-video rounded-xl"
    />
  )
}

export function Avatar({ url }: { url: string }) {
  return <ImageDithering src={url} preset="ink" size={2} alt="" className="size-24 rounded-full" />
}`,
    spec: [
      ["Halftone Dots", "Classic, gooey, hollow or soft dots on a square or hex grid, with optional grain, in two theme colours or the picture's own."],
      ["Halftone CMYK", "Cyan, magenta, yellow and black screens at their print angles, with flood and gain per ink, and a two-ink preset in Mars Green and Hermès Orange."],
      ["Image Dithering", "Bayer 2x2, 4x4 and 8x8 or random dithering in one to seven tones, in theme colours or the picture's own."],
      ["Dither Field", "An animated dithered background: noise, warp, dots, wave, ripple, swirl or a lit sphere."],
      ["Dot Grid", "A still grid of circles, diamonds, squares or triangles, with random size and opacity if you want them."],
      ["Theme", "Colours are CSS values such as var(--brand), read from the element and read again when the theme changes. Picture effects invert on their own, so a photo stays a positive on a dark ground."],
      ["Pictures", "A URL, a File or Blob, or an <img>. Pictures from other sites need CORS. A new picture replaces the old one only once it has loaded, so nothing flashes."],
      ["Performance and access", "WebGL2 with pixel density capped at 2. Drawing stops off screen and in hidden tabs, reduced motion shows a still frame, and without WebGL2 a plain colour shows. Effects are hidden from screen readers unless you pass alt."],
      ["Install", "npx shadcn@latest add @dens-pro/effects-kit"],
    ] as [string, string][],
    credit: { text: "The shaders are modified from Paper Shaders, Apache-2.0. Powered by Paper Shaders:", href: "https://shaders.paper.design" },
  },
} as const

export function isProItem(name: string): name is keyof typeof items {
  return name in items
}

export function ProItemPage({ name }: { name: keyof typeof items }) {
  const it = items[name]
  return (
    <article>
      <PageHeader title={it.title} lead={it.lead} />
      <Tabs defaultValue="preview" className="gap-4">
        <TabsList variant="line">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <LivePreview
            view={it.view}
            title={`Dens-UI Pro ${it.title.toLowerCase()}, live preview`}
            height={"height" in it ? it.height : it.view === "data-table" ? 720 : 780}
            caption={it.view === "trading" ? TRADING_CAPTION : SAMPLE_CAPTION}
          />
        </TabsContent>
        <TabsContent value="usage">
          <CodeBlock code={it.usage} title="Usage" maxHeight={640} />
          <SourceNote />
        </TabsContent>
      </Tabs>
      <H2>What you get</H2>
      <Spec rows={it.spec} />
      {"credit" in it && (
        <p className="mt-4 max-w-[68ch] text-pretty text-sm text-muted-foreground">
          {it.credit.text}{" "}
          <a href={it.credit.href} className="underline underline-offset-4 hover:text-foreground">
            {it.credit.href.replace("https://", "")}
          </a>
        </p>
      )}
      <SourceNote />
    </article>
  )
}
