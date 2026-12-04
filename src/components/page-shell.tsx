import { ArrowLeft } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { type PropsWithChildren } from "react"

import { Link } from "~/i18n/navigation"

import { Footer } from "./footer"
import { ToggleLocale } from "./toggle-locale"
import { ToggleTheme } from "./toggle-theme"

// Frame for the short text pages (about, contact, privacy): same column,
// type and footer as the home page, with a way back home.
export async function PageShell({
  slug,
  title,
  children,
}: PropsWithChildren<{ slug: string; title: string }>) {
  const t = await getTranslations("Nav")

  return (
    <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 md:py-10">
      <div className="flex items-center justify-between gap-1">
        <Link
          href="/"
          className="text-muted hover:bg-rule/60 hover:text-ink inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t("home")}
        </Link>
        <div className="flex gap-1">
          <ToggleLocale href={`/${slug}`} />
          <ToggleTheme />
        </div>
      </div>

      <main>
        <h1 className="font-display mt-10 text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.025em] [font-stretch:75%] md:mt-16">
          {title}
        </h1>
        <div className="mt-8 max-w-[65ch] space-y-5">{children}</div>
      </main>
      <Footer />
    </div>
  )
}
