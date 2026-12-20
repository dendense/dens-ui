import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { Badge, StatusDot } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { componentGroups, components } from "../catalog"
import { Link, REGISTRY_URL } from "../lib"
import { CopyButton } from "../parts/code"
import { PaletteSheet, sheetPairs } from "../parts/palette-sheet"
import { DashboardBlock } from "../blocks/dashboard"
import { LoginBlock } from "../blocks/login"
import { HeroPhoto, HeroSplit } from "../blocks/hero"
import { DemoFrame, ProIncluded, ProPlans, ProShowcase, SHOWCASE } from "./pro"
import { ProName } from "../parts/brand"
import { resetProMode, setProMode, useProMode } from "../parts/pro-mode"

function InstallLine({ cmd = `npx shadcn@latest add ${REGISTRY_URL}/button.json` }: { cmd?: string }) {
  return (
    <div className="flex max-w-full items-start gap-3 rounded-[24px] bg-card py-2 pl-4 pr-2 shadow-panel ring-1 ring-border">
      <span className="select-none pt-1.5 font-mono text-[13px] text-primary">$</span>
      <code className="min-w-0 flex-1 py-1.5 font-mono text-[13px] leading-relaxed [overflow-wrap:break-word]">
        {cmd.split("/").map((part, i, all) => (
          <React.Fragment key={i}>
            {part}
            {i < all.length - 1 && (
              <>
                /<wbr />
              </>
            )}
          </React.Fragment>
        ))}
      </code>
      <CopyButton value={cmd} className="shrink-0 rounded-full" />
    </div>
  )
}

function SheetCard() {
  return (
    <Card className="gap-3 py-[3cqw] shadow-raised">
      <div className="flex items-center justify-between gap-2 px-[3.2cqw]">
        <span className="text-[clamp(11px,2.6cqw,15px)] font-semibold">Runs today</span>
        <Badge variant="highlight" className="text-[clamp(9px,2cqw,12px)]">Waiting on you</Badge>
      </div>
      <div className="px-[3.2cqw]">
        <Tabs defaultValue="today">
          <TabsList className="h-[clamp(28px,6.6cqw,40px)] [&_button]:px-[clamp(6px,2.2cqw,14px)] [&_button]:text-[clamp(10px,2.3cqw,14px)]" aria-label="Range">
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="7d">7 days</TabsTrigger>
            <TabsTrigger value="30d">30 days</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex items-center justify-between gap-2 px-[3.2cqw]">
        <Label htmlFor="hero-retry" className="text-[clamp(10px,2.3cqw,14px)] font-medium">
          <StatusDot /> Auto-retry
        </Label>
        <Switch id="hero-retry" defaultChecked />
      </div>
    </Card>
  )
}

/** The Pro Mode switch. It stays the same element in both modes, so focus stays on it after the wave. */
function ProModeToggle() {
  const pro = useProMode()
  return (
    <div className="mb-8 flex w-fit items-center gap-3 rounded-full bg-card py-1.5 pl-4 pr-1.5 shadow-panel ring-1 ring-border">
      <Label htmlFor="pro-mode" className="text-sm font-semibold">
        Pro Mode
      </Label>
      <span aria-hidden className="w-6 text-[13px] text-muted-foreground">
        {pro ? "On" : "Off"}
      </span>
      <Switch id="pro-mode" checked={pro} onCheckedChange={setProMode} />
      <span className="sr-only" aria-live="polite">
        {pro ? "Pro Mode is on. This page now shows Dens-UI Pro." : ""}
      </span>
    </div>
  )
}

const sectionTitle = "text-[34px] font-bold leading-tight tracking-[-0.035em]"
const sectionLead = "mt-2 max-w-[60ch] text-pretty text-[16px] leading-relaxed text-muted-foreground"

function ProHero() {
  return (
    <>
      <h1 className="text-[clamp(56px,9vw,96px)] font-bold leading-[0.92] tracking-[-0.04em]">
        <ProName />
      </h1>
      <p className="mt-6 text-pretty text-[19px] leading-relaxed text-muted-foreground">
        Eight app templates and five component kits on the same theme. Each template runs on sample data that you swap for
        your API in one place, with loading, empty and error states, dark mode, phone layouts and keyboard support already
        done. One-time licence, plain source in your repo.
      </p>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4">
        <InstallLine cmd="npx shadcn@latest add @dens-pro/storefront" />
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link to="/pro">
              See pricing <ArrowRightIcon />
            </Link>
          </Button>
          <Button size="lg" variant="outline" onClick={() => setProMode(false)}>
            Back to the free kit
          </Button>
        </div>
        <p className="text-[14px] text-muted-foreground">
          From <span className="font-semibold tabular-nums text-foreground">$49</span> or{" "}
          <span className="font-semibold tabular-nums text-foreground">Rp 499.000</span>, with two years of updates.
        </p>
      </div>
    </>
  )
}

function ProIndex() {
  const groups = [
    { label: "App templates", items: SHOWCASE.filter((x) => x.group === "templates") },
    { label: "Component kits", items: SHOWCASE.filter((x) => x.group === "components") },
  ]
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div>
        <h2 className={sectionTitle}>Everything in Pro</h2>
        <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
          One licence covers every item. Each one installs with the shadcn CLI from the private registry and pulls in the free
          components it needs.
        </p>
      </div>
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {groups.map((g) => (
          <div key={g.label}>
            <h3 className="border-b border-border pb-2 text-sm font-semibold">{g.label}</h3>
            <ul className="mt-1">
              {g.items.map((it) => (
                <li key={it.view}>
                  <Link
                    to={it.to}
                    className="group grid gap-0.5 rounded-lg py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="text-[15px] font-semibold group-hover:text-primary">{it.label}</span>
                    <span className="text-pretty text-[13.5px] text-muted-foreground">{it.blurb}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export function HomePage() {
  const [pair, setPair] = React.useState(0)
  const total = components.length
  const pro = useProMode()
  // Pro Mode belongs to the home page: leaving it puts the site back to the free kit.
  React.useEffect(() => resetProMode, [])
  return (
    <div>
      {/* First viewport */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:gap-16 lg:pt-16 xl:grid-cols-[minmax(0,1fr)_600px]">
        <div className="max-w-xl">
          <ProModeToggle />
          {pro ? (
            <ProHero />
          ) : (
            <>
          <h1 className="text-[clamp(56px,9vw,96px)] font-bold leading-[0.92] tracking-[-0.04em]">
            Dens<span className="text-brand">-</span>UI
          </h1>
          <p className="mt-6 text-pretty text-[19px] leading-relaxed text-muted-foreground">
            {total} React components and a theme you copy into your project, not a package you depend on.
            Mars Green, one orange accent, soft light panels and a near-black dark mode. Built on Radix and
            Tailwind v4, and installable with the shadcn CLI.
          </p>
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4">
            <InstallLine />
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/docs/installation">
                  Get started <ArrowRightIcon />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/docs/components/button">Browse components</Link>
              </Button>
            </div>
            <Link
              to="/pro"
              className="group w-fit text-pretty rounded-sm text-[14px] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-semibold text-foreground"><ProName /></span>: app templates, a trading dashboard, and form, interaction, AI, workspace and effects kits
              <ArrowRightIcon aria-hidden className="ml-1 inline size-3.5 align-[-2px] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
            </>
          )}
        </div>
        {pro ? (
          <figure className="grid w-full gap-3">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[28px] bg-[#0f1716] shadow-raised lg:aspect-square ring-1 ring-border/60">
              <DemoFrame view="dither-sphere" title="Dither Field from the Dens-UI Pro effects kit, Signal preset" className="size-full" />
            </div>
            <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
              <span>Dither Field, Signal preset: a live render from the effects kit.</span>
              <Link to="/pro/effects-kit" className="font-semibold text-foreground underline-offset-4 hover:underline">
                Effects kit
              </Link>
            </figcaption>
          </figure>
        ) : (
        <div className="w-full">
          <PaletteSheet pair={pair} topSlot={<SheetCard />} />
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Palette pairing">
            <span className="mr-1 text-[13px] text-muted-foreground">Pairings from the sheet:</span>
            {sheetPairs.map((p, i) => (
              <button
                key={p.accent.name}
                type="button"
                onClick={() => setPair(i)}
                aria-pressed={pair === i}
                aria-label={`${p.soft.name} and ${p.accent.name}`}
                title={`${p.soft.name} + ${p.accent.name}`}
                className="flex h-8 items-center gap-0.5 rounded-full bg-card px-1.5 ring-1 ring-border transition-shadow outline-none hover:shadow-panel focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground"
              >
                <span className="size-5 rounded-full" style={{ background: "#008C8D" }} />
                <span className="size-5 rounded-full" style={{ background: p.soft.hex }} />
                <span className="size-5 rounded-full" style={{ background: p.accent.hex }} />
              </button>
            ))}
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground">
            The theme ships Mars Green with Mint and Hermès orange; the other pairings are the reference sheets, kept as supporting colors.
          </p>
        </div>
        )}
      </section>

      {/* The kit at work, or the Pro templates */}
      {pro ? (
        <section aria-labelledby="home-templates" className="border-t border-border/70 bg-surface/60">
          <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
            <div className="mb-8">
              <h2 id="home-templates" className={sectionTitle}>Eight apps, running live</h2>
              <p className={sectionLead}>
                Each template is a working app on sample data. Pick one to try it here; the source is plain React, TypeScript
                and Tailwind.
              </p>
            </div>
            <ProShowcase group="templates" />
          </div>
        </section>
      ) : (
      <section className="border-t border-border/70 bg-surface/60">
        <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[60ch]">
              <h2 className="text-[34px] font-bold leading-tight tracking-[-0.035em]">An ops console, built only from the kit</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">
                Sidebar, Tabs, Card, Table, Badge, Button, Tooltip and Kbd, composed the way the reference dashboards are. Switch the theme in the top bar to see dark mode.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/blocks/dashboard">View block source <ArrowRightIcon /></Link>
            </Button>
          </div>
          <DashboardBlock />
          <p className="mt-3 text-[13px] text-muted-foreground">Demo data. Lumbung is a fictional workspace; its people and figures are invented.</p>
        </div>
      </section>
      )}

      {/* Hero / header blocks, or the Pro kits */}
      {pro ? (
        <section aria-labelledby="home-kits" className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
          <div className="mb-8">
            <h2 id="home-kits" className={sectionTitle}>Five kits for your own screens</h2>
            <p className={sectionLead}>
              Single pieces to install one at a time: forms, interactions, AI, a workspace shell and GPU effects. Each follows the
              theme tokens, works with the keyboard and respects reduced motion.
            </p>
          </div>
          <ProShowcase group="components" />
        </section>
      ) : (
      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
        <Tabs defaultValue="photo" className="gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[60ch]">
              <h2 className="text-[34px] font-bold leading-tight tracking-[-0.035em]">Headers that open a page</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">
                Two hero blocks built from Navbar, Button and Card: a full-bleed photo with a glass navbar, and a split layout with
                cards floating on the image. Your photos go where the dot-matrix cat sits.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <TabsList aria-label="Hero variant">
                <TabsTrigger value="photo">Photo</TabsTrigger>
                <TabsTrigger value="split">Split</TabsTrigger>
              </TabsList>
              <Button variant="outline" asChild>
                <Link to="/blocks/hero">View block source <ArrowRightIcon /></Link>
              </Button>
            </div>
          </div>
          <TabsContent value="photo">
            <HeroPhoto />
          </TabsContent>
          <TabsContent value="split">
            <HeroSplit />
          </TabsContent>
        </Tabs>
      </section>
      )}

      {/* Pro offer, or pricing in Pro Mode */}
      {pro ? (
        <section aria-labelledby="home-pricing" className="border-y border-border/70 bg-surface/60">
          <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="home-pricing" className={sectionTitle}>One licence, every item</h2>
                <p className={sectionLead}>Personal for one developer, Team for up to ten. Both cover every template and kit.</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/pro">Licence and how you get it <ArrowRightIcon /></Link>
              </Button>
            </div>
            <ProPlans />
          </div>
        </section>
      ) : (
      <section aria-labelledby="home-pro" className="border-y border-border/70 bg-surface/60">
        <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
          <div className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-[64ch]">
              <h2 id="home-pro" className="text-[34px] font-bold leading-tight tracking-[-0.035em]">
                <ProName />: whole apps on the same kit
              </h2>
              <p className="mt-3 text-pretty text-[16px] leading-relaxed text-muted-foreground">
                The free kit gives you the parts. Pro gives you finished apps made from them: an online store, a mail client,
                file storage, a music app, a streaming app, an AI assistant, a trading dashboard and a data table. Each one runs on sample data you
                swap for your API in one place, with loading, empty and error states, dark mode, phone layouts and keyboard support
                already done. Pro also adds form, interaction, AI, workspace and effects components the free kit does not have. One-time licence, source in
                your repo.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/pro">
                  Explore Dens-UI Pro <ArrowRightIcon />
                </Link>
              </Button>
            </div>
          </div>
          <ProShowcase />
        </div>
      </section>
      )}

      {/* Index */}
      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6">
        {pro ? (
          <ProIndex />
        ) : (
        <div className="grid gap-12 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <div>
            <h2 className="text-[34px] font-bold leading-tight tracking-[-0.035em]">Everything in the kit</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
              Each component is one file in <code className="font-mono text-[14px] text-foreground">components/ui</code>. Install the ones you need; nothing else comes along.
            </p>
          </div>
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {componentGroups.map((g) => (
              <div key={g.label}>
                <h3 className="border-b border-border pb-2 text-sm font-semibold">{g.label}</h3>
                <ul className="mt-1">
                  {g.slugs.map((s) => {
                    const c = components.find((x) => x.slug === s)!
                    return (
                      <li key={s}>
                        <Link
                          to={`/docs/components/${s}`}
                          className="group flex items-baseline gap-3 rounded-lg py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="w-32 shrink-0 text-[15px] font-semibold group-hover:text-primary">{c.name}</span>
                          <span className="line-clamp-1 text-[13.5px] text-muted-foreground">{c.description}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
        )}
      </section>

      {pro ? (
        <section aria-labelledby="home-included" className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-6">
          <h2 id="home-included" className={`${sectionTitle} mb-6`}>What every item includes</h2>
          <ProIncluded />
        </section>
      ) : (
      <section className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[34px] font-bold leading-tight tracking-[-0.035em]">Blocks: whole screens to start from</h2>
          <div className="flex gap-2">
            <Button variant="outline" asChild><Link to="/blocks/login">Login</Link></Button>
            <Button variant="outline" asChild><Link to="/blocks/mobile">Mobile</Link></Button>
          </div>
        </div>
        <LoginBlock />
      </section>
      )}
    </div>
  )
}
