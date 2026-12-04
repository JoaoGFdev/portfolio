import { type Metadata } from "next"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { PageShell } from "~/components/page-shell"
import { routing } from "~/i18n/routing"
import { pageMetadata } from "~/lib/metadata"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: "About" })
  return pageMetadata(locale, "about", t("title"), t("description"))
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("About")
  const body = t.raw("body") as string[]

  return (
    <PageShell slug="about" title={t("title")}>
      {body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </PageShell>
  )
}
