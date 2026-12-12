import * as React from "react"
import { ArrowUpRightIcon, LockIcon, MonitorIcon, SmartphoneIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Link, REPO_URL, useTheme } from "../lib"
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

type View = "trading" | "data-table"

function LivePreview({ view, title, height = 780 }: { view: View; title: string; height?: number }) {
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
        <Button variant="ghost" size="sm" className="ml-auto" asChild>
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
        Live, compiled preview with synthetic prices and trades. Not financial advice. The source is not part of this site.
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

/* ---------- overview ---------- */

function Plan({
  name,
  price,
  note,
  points,
}: {
  name: string
  price: string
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
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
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
      "url": "<registry URL from your receipt>/r/{name}.json",
      "headers": { "Authorization": "Bearer \${DENS_PRO_TOKEN}" }
    }
  }
}`

export function ProPage() {
  return (
    <article>
      <PageHeader
        title="Dens-UI Pro"
        lead="Whole screens built on the free kit, ready to wire to your own data. The first release is a paper-trading dashboard and a data table, with loading, empty and error states, light and dark themes, and phone layouts done. Try them here; the source comes with a licence."
      />
      <LivePreview view="trading" title="Dens-UI Pro trading dashboard, live preview" />

      <H2 id="included">What is in the first release</H2>
      <Spec
        rows={[
          [
            "Trading dashboard",
            <>
              Watchlist, chart, order panel, open positions, journal and statistics on one screen, with a tab bar on phones.{" "}
              <Link to="/pro/trading-dashboard" className="font-semibold text-foreground underline-offset-4 hover:underline">
                Details
              </Link>
            </>,
          ],
          ["Trading chart", "Candles in your theme colours, 12 drawing tools (trend line, Fibonacci, box, long and short position and more), draggable SL and TP lines, session shading and a candle countdown."],
          ["Order panel", "Market, limit and stop orders with stop loss and take profit, lot size from % risk, and a positions table with one-click stop, target, break-even and close."],
          ["Statistics", "Net profit, win rate, profit factor, average R, max drawdown, an equity curve you can step through with the keyboard, and results per session."],
          ["Session clock", "Tokyo, London and New York open or closed, the time to the next change, and the time left in the current candle."],
          [
            "Data table",
            <>
              Sorting, faceted filters, search, row selection with bulk actions, column visibility, pagination and CSV export.{" "}
              <Link to="/pro/data-table" className="font-semibold text-foreground underline-offset-4 hover:underline">
                Details
              </Link>
            </>,
          ],
        ]}
      />
      <p className="mt-4 max-w-[68ch] text-pretty text-muted-foreground">
        Everything in Dens-UI v0.2.0 stays free under MIT. Pro only adds new work, so nothing you use today moves behind a paywall.
      </p>

      <H2 id="pricing">Pricing</H2>
      <div className="grid max-w-[820px] gap-4 sm:grid-cols-2">
        <Plan
          name="Personal"
          price="$49"
          note="Launch price for the first buyers, then $79."
          points={["1 developer", "Unlimited projects, client work and SaaS included", "2 years of updates", "Private repo access and a registry token"]}
        />
        <Plan
          name="Team"
          price="$199"
          note="For one team, one invoice."
          points={["Up to 10 developers", "Unlimited projects, client work and SaaS included", "2 years of updates", "Private repo access and a registry token"]}
        />
      </div>
      <p className="mt-4 max-w-[68ch] text-pretty text-muted-foreground">
        After two years you keep using every version you received. Another two years of updates costs $15.
      </p>

      <H2 id="access">How you get it</H2>
      <ol className="grid max-w-[68ch] list-decimal gap-2 pl-5 text-pretty text-muted-foreground marker:font-mono marker:text-foreground">
        <li>Buy a licence. The receipt has your licence key.</li>
        <li>Connect your GitHub account to get read access to the private repo.</li>
        <li>Or add the Pro registry to components.json, keep the key in .env.local as DENS_PRO_TOKEN, and install items with the shadcn CLI.</li>
      </ol>
      <div className="mt-5 grid max-w-[760px] gap-3">
        <CodeBlock code={REGISTRY_SNIPPET} lang="tsx" title="components.json" />
        <CodeBlock code="npx shadcn@latest add @dens-pro/trading-dashboard" lang="bash" />
      </div>

      <H2 id="licence">Licence in short</H2>
      <Spec
        rows={[
          ["You can", "Use Pro in any number of your own and client projects, including paid SaaS, and keep using what you received forever."],
          ["You cannot", "Share or resell the source, publish it as a UI kit, theme or template, or share your licence key."],
          ["Open source parts", "The chart runs on TradingView Lightweight Charts (Apache-2.0, logo kept on the chart) and the table on TanStack Table (MIT)."],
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
          <LivePreview view={it.view} title={`Dens-UI Pro ${it.title.toLowerCase()}, live preview`} height={it.view === "data-table" ? 720 : 780} />
        </TabsContent>
        <TabsContent value="usage">
          <CodeBlock code={it.usage} title="Usage" maxHeight={640} />
          <SourceNote />
        </TabsContent>
      </Tabs>
      <H2>What you get</H2>
      <Spec rows={it.spec} />
      <SourceNote />
    </article>
  )
}
