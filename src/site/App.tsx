import * as React from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { usePath } from "./lib"
import { DocsLayout, Footer, ProStrip, TopBar } from "./parts/shell"
import { useProMode } from "./parts/pro-mode"
import { HomePage } from "./pages/home"
import { ComponentPage, InstallationPage, IntroductionPage, NotFound, ThemingPage } from "./pages/docs"
import { DesktopPage } from "./pages/desktop"
import { BlockPage, isBlock } from "./pages/blocks"
import { ProItemPage, ProPage, isProItem } from "./pages/pro"

function Route({ path }: { path: string }) {
  if (path === "/") return <HomePage />
  let page: React.ReactNode
  if (path === "/docs" || path === "/docs/introduction") page = <IntroductionPage />
  else if (path === "/docs/installation") page = <InstallationPage />
  else if (path === "/docs/theming") page = <ThemingPage />
  else if (path === "/docs/desktop") page = <DesktopPage />
  else if (path.startsWith("/docs/components/")) {
    const slug = path.slice("/docs/components/".length)
    page = <ComponentPage key={slug} slug={slug} />
  } else if (path === "/pro") page = <ProPage />
  else if (path.startsWith("/pro/")) {
    const name = path.slice("/pro/".length)
    page = isProItem(name) ? <ProItemPage key={name} name={name} /> : <NotFound />
  } else if (path.startsWith("/blocks/")) {
    const name = path.slice("/blocks/".length)
    page = isBlock(name) ? <BlockPage key={name} name={name} /> : <NotFound />
  } else page = <NotFound />
  return <DocsLayout>{page}</DocsLayout>
}

export function App() {
  const path = usePath()
  const pro = useProMode()
  React.useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [path])
  return (
    <TooltipProvider>
      <div className="flex min-h-dvh flex-col">
        <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-card focus:px-4 focus:py-2 focus:shadow-raised">
          Skip to content
        </a>
        {path === "/" && !pro && <ProStrip />}
        <TopBar />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <Route path={path} />
        </main>
        <Footer />
      </div>
    </TooltipProvider>
  )
}
