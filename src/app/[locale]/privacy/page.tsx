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
  const t = await getTranslations({ locale, namespace: "Privacy" })
  return pageMetadata(locale, "privacy", t("title"), t("description"))
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("Privacy")
  const body = t.raw("body") as string[]

  return (
    <PageShell slug="privacy" title={t("title")}>
      {body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className="text-muted text-sm">{t("updated")}</p>
    </PageShell>
  )
}
