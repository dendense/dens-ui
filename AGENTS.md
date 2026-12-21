# Dens-UI for AI agents

This file is for AI coding agents (Claude Code, Codex, Cursor, Copilot, Gemini CLI and others). It covers two situations:

- **[Using Dens-UI in a project](#using-dens-ui-in-a-project)**: your user gave you a link to this repo (`github.com/dendense/dens-ui`) or the docs (`dendense.github.io/dens-ui`) and wants to build with it. This is the common case.
- **[Working on this repo](#working-on-this-repo)**: you are editing Dens-UI itself.

Dens-UI is a theme plus React components that are copied into a project the shadcn/ui way (React, Tailwind CSS v4, Radix). There is no `dens-ui` npm package. Read [README.md](README.md) for install commands and [DESIGN.md](DESIGN.md) for the design system.

---

## Using Dens-UI in a project

Follow these steps in order. Do not skip ahead to writing UI code: the questions in step 2 decide what you build, and the skills in step 1 decide how well it is built.

### Step 1. Check the two design skills

Dens-UI expects the agent that uses it to have two skills installed:

| Skill | What it does | Source |
| --- | --- | --- |
| **impeccable** | Design workflow: captures product context, shapes the design, builds to a quality floor, then audits and polishes. Ships a design hook that scans every UI file you edit. | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| **unslop** | Finds and removes the marks of AI-generated UI (purple gradients, glows, gradient text, emoji labels, uneven spacing) and gives the screen its own character. | [heydamir/unslop](https://github.com/heydamir/unslop) |

Check whether both are available in your session (your skill list, or `.claude/skills/`, `.agents/skills/`, or your tool's equivalent).

If either is missing, **stop and tell your user**, give them the commands below, and wait until they confirm they have installed them and reloaded the agent. Installing tools changes their machine, so let them run it or approve it. Do not write UI code until both skills are present. If your user says they will not install them, explain what they lose (no design hook, no anti-slop pass), and continue only after they say so in their own words.

**impeccable** (works in Claude Code, Codex, Cursor, Copilot, Gemini CLI and more; the installer detects the tools and offers the design hook, so accept it):

```bash
npx impeccable install
```

**unslop** in Claude Code:

```bash
claude plugin install unslop --marketplace heydamir/unslop
```

**unslop** in Codex:

```
$skill-installer install https://github.com/heydamir/unslop/tree/main/skills/unslop
```

Other agents: copy `skills/unslop/` from [heydamir/unslop](https://github.com/heydamir/unslop) into the project's skills folder (for example `.agents/skills/unslop/`).

After installing, the user reloads their agent (in Claude Code, start a new session or run `/reload-plugins`).

### Step 2. Ask the design questions

Before installing components, ask your user these questions **in one message**, in the language they write in. Offer the defaults so they can answer quickly. Do not guess an answer they did not give. If they say "up to you", "default" or skip a question, use the default and say which defaults you used.

1. **What are you building, and for whom?**
   The screen or product (dashboard, admin panel, landing page, login, mobile-style app, music or media page, docs), who uses it, and the one job they come to do.

2. **What design should it look like?**
   - *Dens-UI default*: soft light-gray ground, large-radius white panels, pill controls, offset soft shadows (see the [docs site](https://dendense.github.io/dens-ui)).
   - *Denser*: the same look tightened for data-heavy operations screens.
   - *Their own direction*: a style, mood or era they describe in words.

   Also ask: **light, dark, or both?** Default: both, with light as the starting theme.

3. **Which color palette?** Mars Green `#008C8D` stays the brand color in every Dens-UI option. Offer:
   - *Default*: Mint `#C0EBD7` + Hermès orange `#FF8A00`.
   - *Powder + Periwinkle*: `#FFF2DF` + `#53589A`.
   - *Champagne + Cartier red*: `#EBE3A5` + `#A42423`.
   - *Lake blue + Klein blue*: `#AED4E1` + `#0B3289`.
   - *Skin + Pomegranate*: `#FCE2C4` + `#F74835`.
   - *Their own brand colors*: ask for the hex values and which one is the main color.

   The pairings are the palette sheets shown on the [docs home](https://dendense.github.io/dens-ui).

4. **Any design references?**
   Links or screenshots of sites, apps or Dribbble/Behance shots they like. For each, ask what to take from it (layout, density, type, color, motion) and anything they want to avoid. Default: the Dens-UI blocks (ops dashboard, split login, hero, mobile screens) on the docs site.

5. **Project setup.** Framework (Vite, Next.js, other), whether Tailwind CSS v4 and shadcn/ui are already set up, and which components they need first. You can check this yourself in their repo instead of asking.

Repeat the answers back in a short summary and get a yes before you build.

### Step 3. Record the brief with impeccable

Run impeccable's setup with the answers (`/impeccable init` in Claude Code, `$impeccable init` in Codex). That writes `PRODUCT.md` in the user's project. Put the chosen palette, light/dark choice and references in it. If the project has no `DESIGN.md`, use the Dens-UI [DESIGN.md](DESIGN.md) as the starting design system and change only the values the user chose.

The user's answers win. Do not swap their palette, references or style for your own taste, and do not "improve" the Dens-UI look into something else they did not ask for.

### Step 4. Install the theme and components

Follow [Quick start](README.md#quick-start) in the README:

```bash
npx shadcn@latest add https://dendense.github.io/dens-ui/r/theme.json
npx shadcn@latest add https://dendense.github.io/dens-ui/r/<component>.json
```

Then import `src/styles/dens-ui.css` right after `@import "tailwindcss"`.

### Step 5. Apply the palette

Change token values in the installed `src/styles/dens-ui.css`, in both `:root` (light) and `.dark`. Keep the token names so every component picks the change up.

| Choice | Tokens to set |
| --- | --- |
| Default | Nothing to change. |
| A sheet pairing | `--soft` and `--success` = the soft color; `--highlight` = the accent; `--highlight-foreground` = the sheet's ink for that accent: Periwinkle `#FFF2DF`, Cartier red `#EBE3A5`, Klein blue `#AED4E1`, Pomegranate `#200604`. In `.dark`, keep `--soft` a deep tint of the same hue, not the light pastel. |
| Own brand colors | `--brand` (large fills), `--primary` (actions, links), `--ring` (focus), `--highlight` (the one accent), `--soft` (tint), then the matching `-foreground` tokens and `--chart-1`. |

Check contrast before you continue: body text and button labels at least 4.5:1, large text and UI parts at least 3:1, in light and dark. Darken `--primary` for text and links if the brand color is too light, the same way Dens-UI uses `#00797a` for text while `#008c8d` fills panels.

Keep the Dens-UI color rules from [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md): the brand color does the work, the accent is rare and only marks what waits on the user, and one brand panel per screen.

### Step 6. Build with impeccable

Build the screens through impeccable (`/impeccable` and the command that fits, such as `shape` to plan and then the build). Read its `reference/craft-floor.md` before editing UI. Compose from Dens-UI components and blocks before writing new ones. Fix what its design hook reports as you go.

### Step 7. Run unslop, then check

1. Run **unslop** on every screen you built and apply its fixes.
2. Run `/impeccable audit` or `/impeccable polish` on the result.
3. Look at the render at desktop and phone widths, in light and dark, before you call it done.

### Step 8. Report back

Tell your user which answers and defaults you used, the palette tokens you changed, which skills ran (impeccable, unslop), and anything you could not check.

---

## Working on this repo

For changes to Dens-UI itself:

- Use the impeccable skill for any UI or design change, and read its `reference/craft-floor.md` before editing.
- `DESIGN.md` here is the public copy of the design system. Keep it in sync with the design source of truth when tokens or rules change.
- The registry in `public/r/` is generated: run `npm run registry` (or `npm run build`) after changing a component in `src/components/ui`, and commit the regenerated JSON.
- `npm run build` must pass. It builds the registry, type-checks and builds the docs site.
- Docs sidebar labels: give every new component or docs page a `since` version (`since` in `src/site/catalog.ts`, or on the item in `docsNav` in `src/site/parts/shell.tsx`). It shows "New" for one month after that version's date in the `CHANGELOG.md` heading (`## 1.0.0 · 2026-12-20`), checked on the day the site is built, so the label drops on the first GitHub Pages build after the month. A version with no dated heading yet counts as new. `VERSION` comes from `package.json`. Items of the Pro plan also get `pro: true`, which shows "Pro". There is no separate Pro section: a Pro kit goes in `proKits` under the group of the component it leads with, and a Pro app template goes in "Blocks and templates".
- Demo names and numbers in blocks are fictional and must stay labelled as examples. Do not invent customers, download counts or benchmarks.
- Keep the TradingView attribution on the candlestick, area and line charts (Apache-2.0 licence of Lightweight Charts™).
