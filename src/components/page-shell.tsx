import { ArrowLeft } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { type CSSProperties, type PropsWithChildren } from "react"

import { Link } from "~/i18n/navigation"

import { Footer } from "./footer"
import { SiteFrame } from "./site-frame"

// Frame for the short text pages (about, contact, privacy).
export async function PageShell({
  slug,
  title,
  children,
}: PropsWithChildren<{ slug: string; title: string }>) {
  const t = await getTranslations("Nav")

  return (
    <SiteFrame
      localeHref={`/${slug}`}
      start={
        <Link
          href="/"
          className="-ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          {t("home")}
        </Link>
      }
    >
      <main className="rise" style={{ "--i": 0 } as CSSProperties}>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
        <div className="mt-6 space-y-4">{children}</div>
      </main>
      <Footer order={1} />
    </SiteFrame>
  )
}
