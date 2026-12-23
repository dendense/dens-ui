import * as React from "react"
import { ArrowRightIcon, MenuIcon, MoonIcon, SunIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { isNew, Link, REPO_URL, VERSION, setTheme, usePath, useTheme } from "../lib"
import { componentGroups, components } from "../catalog"
import { Mark, ProName } from "./brand"
import { BuyMeACoffee } from "./donate"
import { GitHubLink } from "./github-stars"
import { useProMode } from "./pro-mode"

function ThemeToggle() {
  const theme = useTheme()
  const next = theme === "dark" ? "light" : "dark"
  return (
    <Button variant="ghost" size="icon" aria-label={`Switch to ${next} theme`} onClick={() => setTheme(next)}>
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}

const topLinks = [
  { to: "/docs/installation", label: "Docs", match: "/docs/" },
  { to: "/docs/components/button", label: "Components", match: "/docs/components" },
  { to: "/blocks/dashboard", label: "Blocks", match: "/blocks" },
  { to: "/docs/theming", label: "Theming", match: "/docs/theming" },
  { to: "/pro", label: "Pro", match: "/pro" },
]

/** The top bar on the home page while Pro Mode is on: Pro items first, the free docs last. */
const proLinks = [
  { to: "/pro", label: "Overview", match: "/pro" },
  { to: "/pro/storefront", label: "Templates", match: "/pro/storefront" },
  { to: "/pro/form-kit", label: "Kits", match: "/pro/form-kit" },
  { to: "/pro/effects-kit", label: "Effects", match: "/pro/effects-kit" },
  { to: "/docs/installation", label: "Free docs", match: "/docs/" },
]

/**
 * The Pro offer above the top bar, on the home page only. One ink strip and one link: the whole line goes to the
 * Pro page, so the target is the full strip. Prices must match the plans on the Pro page.
 */
export function ProStrip() {
  return (
    <Link
      to="/pro"
      className="group block bg-foreground text-background outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <span className="mx-auto flex max-w-[1400px] items-center justify-center gap-x-3 px-4 py-2.5 text-[13px] leading-snug sm:px-6">
        <span className="shrink-0 font-semibold">
          <ProName />
        </span>
        <span className="min-w-0 text-background/75">
          <span className="sm:hidden">
            Templates and kits, <span className="whitespace-nowrap tabular-nums">from $49</span>
          </span>
          <span className="hidden sm:inline">
            App templates and component kits on this same theme, from <span className="tabular-nums">$49</span> or{" "}
            <span className="tabular-nums">Rp 499.000</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 font-medium underline-offset-4 group-hover:underline">
          See Pro
          <ArrowRightIcon aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  )
}

export function TopBar() {
  const path = usePath()
  const pro = useProMode() && path === "/"
  const links = pro ? proLinks : topLinks
  const active = (m: string) =>
    m === "/docs/" ? path.startsWith("/docs/") && !path.startsWith("/docs/components") && !path.startsWith("/docs/theming") : path.startsWith(m)
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Mark />
          <span className="whitespace-nowrap text-[17px] font-bold tracking-[-0.02em]">{pro ? <ProName /> : "Dens-UI"}</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={active(l.match) ? "page" : undefined}
              className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-panel"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <span className="mr-2 hidden font-mono text-xs text-muted-foreground lg:inline">v{VERSION}</span>
          <BuyMeACoffee />
          <ThemeToggle />
          <GitHubLink />
        </div>
      </div>
    </header>
  )
}

type NavItem = { to: string; label: string; since?: string; pro?: boolean }

/**
 * Pro kits sit in the group of the component they lead with, after the free
 * items; Pro app templates sit with the blocks. Each carries the "Pro" label.
 */
const proKits: Record<string, NavItem[]> = {
  Actions: [
    { to: "/pro/controls-kit", label: "Controls kit", since: "1.0.0", pro: true },
    { to: "/pro/interaction-kit", label: "Interaction kit", since: "1.0.0", pro: true },
    { to: "/pro/ai-kit", label: "AI kit", since: "1.0.0", pro: true },
  ],
  Forms: [
    { to: "/pro/form-kit", label: "Form kit", since: "1.0.0", pro: true },
    { to: "/pro/form-field", label: "Form Field", since: "1.0.0", pro: true },
  ],
  Display: [
    { to: "/pro/display-set", label: "Display set", since: "1.0.0", pro: true },
    { to: "/pro/glass-kit", label: "Glass kit", since: "1.1.0", pro: true },
  ],
  Media: [{ to: "/pro/effects-kit", label: "Effects kit", since: "1.0.0", pro: true }],
  Navigation: [
    { to: "/pro/smart-navbar", label: "Smart Navbar", since: "1.0.0", pro: true },
    { to: "/pro/workspace-kit", label: "Workspace kit", since: "1.0.0", pro: true },
  ],
}

const docsNav: { label: string; items: NavItem[] }[] = [
  {
    label: "Getting started",
    items: [
      { to: "/docs/introduction", label: "Introduction" },
      { to: "/docs/installation", label: "Installation" },
      { to: "/pro", label: "Overview and pricing", pro: true },
      { to: "/docs/theming", label: "Theming" },
      { to: "/docs/desktop", label: "Desktop apps" },
    ],
  },
  ...componentGroups.map((g) => ({
    label: g.label,
    items: [
      ...g.slugs.map((s) => {
        const c = components.find((x) => x.slug === s)!
        return { to: `/docs/components/${s}`, label: c.name, since: c.since }
      }),
      ...(proKits[g.label] ?? []),
    ],
  })),
  {
    label: "Blocks and templates",
    items: [
      { to: "/blocks/dashboard", label: "Dashboard" },
      { to: "/blocks/hero", label: "Hero" },
      { to: "/blocks/footer", label: "Footer" },
      { to: "/blocks/login", label: "Login" },
      { to: "/blocks/mobile", label: "Mobile" },
      { to: "/pro/trading-dashboard", label: "Trading dashboard", since: "0.2.5", pro: true },
      { to: "/pro/data-table", label: "Data table", since: "0.2.5", pro: true },
      { to: "/pro/storefront", label: "Storefront", since: "0.2.5", pro: true },
      { to: "/pro/mail", label: "Mail", since: "0.2.5", pro: true },
      { to: "/pro/files", label: "Files", since: "0.2.5", pro: true },
      { to: "/pro/music", label: "Music", since: "0.2.5", pro: true },
      { to: "/pro/streaming", label: "Streaming", since: "0.2.5", pro: true },
      { to: "/pro/ai-chat-app", label: "AI Chat", since: "1.0.0", pro: true },
    ],
  },
]

function NavTag({ tone, children }: { tone: "new" | "pro"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-1.5 text-[11px] font-semibold leading-[18px]",
        tone === "new" ? "bg-soft text-soft-foreground" : "bg-highlight/20 text-foreground",
      )}
    >
      {children}
    </span>
  )
}

function DocsNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePath()
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-6 pb-10">
      {docsNav.map((g) => (
        <div key={g.label} className="flex flex-col gap-0.5">
          <div className="px-3 pb-1.5 text-[13px] font-semibold text-foreground">{g.label}</div>
          {g.items.map((it) => (
            <Link
              key={it.to}
              to={it.to}
              onClick={onNavigate}
              aria-current={path === it.to ? "page" : undefined}
              className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-card/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:shadow-panel"
            >
              <span className="flex items-center gap-1.5">
                <span className="mr-auto truncate">{it.label}</span>
                {isNew(it.since) && <NavTag tone="new">New</NavTag>}
                {it.pro && <NavTag tone="pro">Pro</NavTag>}
              </span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  )
}

export function DocsLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const path = usePath()
  React.useEffect(() => {
    setOpen(false)
  }, [path])
  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-56 shrink-0 overflow-y-auto pt-8 lg:block">
        <DocsNav />
      </aside>
      <div className="min-w-0 flex-1 pb-24 pt-6 lg:pt-10">
        <div className="mb-6 lg:hidden">
          <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? <XIcon /> : <MenuIcon />} {open ? "Close menu" : "Browse docs"}
          </Button>
          {open && (
            <div className="mt-3 rounded-[26px] bg-surface p-3 ring-1 ring-border">
              <DocsNav onNavigate={() => setOpen(false)} />
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}

export function PageHeader({ title, lead, className }: { title: React.ReactNode; lead?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-10 max-w-[68ch]", className)}>
      <h1 className="text-balance text-4xl font-bold tracking-[-0.035em] sm:text-[44px] sm:leading-[1.05]">{title}</h1>
      {lead && <p className="mt-4 text-pretty text-[17px] leading-relaxed text-muted-foreground">{lead}</p>}
    </div>
  )
}

export function H2({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-4 mt-14 scroll-mt-24 text-[22px] font-bold tracking-[-0.02em]">
      {children}
    </h2>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <Mark className="size-5" />
          <span>
            Dens-UI by{" "}
            <a href="https://dendense.vercel.app/" target="_blank" rel="noreferrer" className="font-semibold text-foreground underline-offset-4 hover:underline">
              Denslab
            </a>{" "}
            · MIT licensed
          </span>
        </div>
        <div className="flex gap-5">
          <a className="hover:text-foreground" href={REPO_URL}>GitHub</a>
          <Link className="hover:text-foreground" to="/docs/installation">Installation</Link>
          <Link className="hover:text-foreground" to="/docs/theming">Theming</Link>
        </div>
      </div>
    </footer>
  )
}
