# Changelog

## Unreleased

### Docs site
- Snow falls behind the first screen of the home page (three.js, `src/site/parts/snow-scene.ts`). Flakes have real depth, the nearest show six arms, and moving the mouse sideways pushes the air. They fade behind text so it stays readable. The snowflake button next to Pro Mode turns the snow off and the choice is remembered; reduced motion shows no snow.
- `?pro` in the address (`https://dendense.github.io/dens-ui/?pro`) opens the home page with Pro Mode already on.
- The docs sidebar has no separate Pro section any more: each Pro kit sits in the group of the component it leads with (Interaction and AI kits in Actions, Form kit in Forms, Effects kit in Media, Workspace kit in Navigation), the Pro app templates sit in "Blocks and templates", and "Overview and pricing" sits under Installation in Getting started.
- The docs sidebar marks new items with "New" and items of the Pro plan with "Pro". "New" lasts one month from the release date of the version that added the item (from the headings in this file) and is checked when the site is built, so it drops on the first GitHub Pages build after that month.

## 1.0.0 · 2026-12-20

The first stable release. The component APIs, token names and registry item names in this version are stable: from here on, a breaking change to any of them comes only with a major version and a migration note. Nothing in the components changed from 0.2.5, so upgrading needs no code changes.

### Changed
- Version 1.0.0 in `package.json`, the theme header (`dens-ui.css`, `theme.json`) and the README badge.

### Docs site
- **Pro Mode** on the home page: a switch above the title turns the page into its Dens-UI Pro version. A dithered wave in Mars Green rolls in from the top-left corner and the page behind it already shows the Pro templates and kits running live, pricing, and what every item includes, with a sharper, inkier look and Hermès Orange in the brand role. The top bar switches to the Pro items. Switching off rolls an ink wave back. Reduced motion switches without the wave, and leaving the home page turns Pro Mode off. The wave is drawn by the site (`src/site/parts/pro-mode.ts`); it is not Pro code.
- Dens-UI Pro pages for the Form, Interaction, AI, Workspace and Effects kits and the AI Chat app, with live previews from the compiled demo.
- The Pro overview separates app templates from component kits, each with its own live-preview switcher.
- Pro pricing with a manual order form and rupiah prices, and a Pro offer strip above the home page top bar.
- The site reloads once when a deploy has removed a lazily loaded chunk, instead of showing a blank page.

## 0.2.5 · 2026-12-13

### Changed
- **Chart**: `CandlestickChart` and `AreaChart` now draw through [TradingView Lightweight Charts™](https://github.com/tradingview/lightweight-charts) (Apache-2.0), themed from the Dens-UI tokens. Colours and font are re-read on every light/dark switch, the canvas resizes with its container and is freed on unmount. The candlestick chart pans and zooms by drag and pinch; the mouse wheel and vertical swipes keep scrolling the page. Readout, legend, keyboard navigation and the hidden data table work as before.
- `Candle.time` (and an AreaChart `index` value) may be an ISO day (`"2026-09-01"`) or unix seconds for a real time axis. Any other string is still drawn as a plain label.
- The `chart` registry item now lists `lightweight-charts` as a dependency. `BarChart`, `DonutChart`, `BarList` and `SegmentedBar` are unchanged and still need no library.

### Added
- **Image Carousel** (`image-carousel.tsx`): an image carousel with three motions, picked with `variant`.
  - `spiral`: photos ride a helix round a vertical axis and join into one ribbon; at the sides of the turn they blur and pick up a Mars Green and magenta colour split.
  - `cinema-arc`: wide screens on a curved wall in a dark room, with ceiling lights, a floor reflection, motion blur that follows the speed, and a thumbnail strip.
  - `glass-exit`: cards step along a diagonal and smear into a glass flare with a colour split as they leave the frame and come back in.
  - Drag or swipe with a throw, ← → Home End, sideways wheel and trackpad swipes, and click an image to bring it forward. Controlled or uncontrolled index, looping, and autoplay that pauses on hover, on focus, offscreen and in hidden tabs, with a pause button.
  - A labelled carousel region with slide groups, polite announcements of manual moves, named buttons and a visible focus ring. Under `prefers-reduced-motion` the images crossfade in place.
  - One spring and transform, opacity and filter only; no animation library. Demo images are crops of the dens.fm sky plates and two palette posters, in `public/media/carousel`.
- `LineChart`: `AreaChart` without the fill.
- **AGENTS.md**: a workflow for AI agents that are handed this repo. They check for the impeccable and unslop skills, ask the user about the design direction, palette and references, then build, run unslop and check light, dark, desktop and phone. `CLAUDE.md` imports it, the README links it, and the docs site serves `llms.txt`.

### Docs site
- **Dens-UI Pro** pages: an overview with a live preview of every Pro item (Storefront, Mail, Files, Music, Streaming, Trading, Data table), a page per item with usage, pricing and licence notes, and a Pro section on the home page. The previews are iframes of a compiled build served from `denslab/dens-ui-pro-demo`; no Pro source is in this repo, and every component here stays MIT.
- The Dens-UI Pro name is written as a wordmark with "Pro" in Hermès Orange (`ProName`).

## 0.2.0 · 2026-11-21

### Added
- **Chart** (`chart.tsx`): SVG charts with no chart library.
  - `CandlestickChart` for trading: OHLC candles (up hollow, down filled), volume, an optional moving average, a last-price line and a crosshair readout.
  - `AreaChart` (one or more series), `BarChart` (single or grouped), `DonutChart` with a centre total, `BarList` for ranked shares, `SegmentedBar` for one whole split into parts.
  - Keyboard readout (← →, Home, End, Escape) and a visually hidden data table on every chart.
- **Post Card** (`post-card.tsx`): image-led cards for blog posts in stacked, horizontal and overlay layouts, with tag, meta, title link over the whole card, excerpt and author row.
- **Divider** (`divider.tsx`): section breaks as a line, a fading line, a labelled rule, dots or the Mars Green mark, with 24 / 48 / 80px spacing.
- **Skeleton**: `SkeletonText`, `SkeletonImage` and `SkeletonPostCard`, plus a `shimmer` variant next to `pulse`.
- **Music Player** (`music-player.tsx`): one audio queue with a Now Playing card, a mini row, an app bottom bar and a playlist. Shuffle, repeat (off / all / one), volume, seek, Media Session support, and an `ink` tone.
- **Video Player** (`video-player.tsx`): Dens-UI controls over the native `<video>`: seek with buffer, volume, 0.5× to 2× speed, WebVTT captions, picture in picture, full screen, keyboard shortcuts and controls that fade during playback.
- **Slider** (`slider.tsx`): single value or range, plus a 4px media size with a buffer fill. Used by both players.
- Theme: `--chart-up`, `--chart-down` and the `animate-shimmer` and `animate-eq` utilities.
- Docs: a Desktop apps guide (Tauri, Electron, Wails, Dioxus / Leptos, native toolkits), Hero blocks on the home page, and a "Buy me a Coffee" dialog in the site header.

### Changed
- `--chart-1` … `--chart-5` are a new categorical set, checked for colour-blind separation in light and dark. If you used the old values for your own charts, the hues stay in the same family (teal, orange, blue) but series 4 and 5 are now olive and magenta.
- The docs group Table and Progress with Chart under a new "Data" section, and the players under "Media".

## 0.1.0

First release: 24 components, the Mars Green theme, five blocks and the shadcn registry.
