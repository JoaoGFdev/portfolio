import { type Metadata } from "next"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { PageShell } from "~/components/page-shell"
import { routing } from "~/i18n/routing"
import { pageMetadata } from "~/lib/metadata"
import { email, profiles } from "~/lib/site"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: "Contact" })
  return pageMetadata(locale, "contact", t("title"), t("description"))
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("Contact")
  const body = t.raw("body") as string[]
  const th = await getTranslations("Header")
  const channels = [
    { label: t("email"), href: `mailto:${email}`, text: email },
    {
      label: "LinkedIn",
      href: profiles.linkedin,
      text: "linkedin.com/in/joaogfonseca",
    },
    { label: "GitHub", href: profiles.github, text: "github.com/JoaoGFdev" },
    { label: t("location"), href: null, text: th("location") },
  ]

  return (
    <PageShell slug="contact" title={t("title")}>
      {body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h2 className="font-display pt-6 text-3xl font-bold tracking-[-0.015em] [font-stretch:85%]">
        {t("channels")}
      </h2>
      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-[8rem_1fr]">
        {channels.map(({ label, href, text }) => (
          <div key={label} className="contents">
            <dt className="font-semibold">{label}</dt>
            <dd className="-mt-3 sm:mt-0">
              {href ? (
                <a
                  href={href}
                  className="text-blue decoration-blue/30 hover:decoration-blue font-medium underline underline-offset-4"
                >
                  {text}
                </a>
              ) : (
                <span className="text-muted">{text}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </PageShell>
  )
}
