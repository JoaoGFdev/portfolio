import { FileText, Github, Linkedin, Mail } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"
import { type CSSProperties } from "react"

import { type Locale } from "~/i18n/routing"
import { email, profiles, resumePdf } from "~/lib/site"

export async function Header() {
  const t = await getTranslations("Header")
  const th = await getTranslations("Home")
  const locale = (await getLocale()) as Locale

  const links = [
    { href: `mailto:${email}`, label: email, Icon: Mail, iconOnly: false },
    { href: resumePdf[locale], label: th("resume"), Icon: FileText, iconOnly: false },
    { href: profiles.github, label: "GitHub", Icon: Github, iconOnly: true },
    { href: profiles.linkedin, label: "LinkedIn", Icon: Linkedin, iconOnly: true },
  ]

  return (
    <header className="rise" style={{ "--i": 0 } as CSSProperties}>
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">
        João Guilherme Fonseca
      </h1>
      <p className="mt-1 text-muted">{th("lede")}</p>
      <p className="mt-6">{t("description")}</p>

      <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {links.map(({ href, label, Icon, iconOnly }) => (
          <li key={href}>
            <a
              href={href}
              aria-label={iconOnly ? label : undefined}
              title={iconOnly ? label : undefined}
              className="group inline-flex items-center gap-1.5 text-ink transition-colors hover:text-accent"
            >
              <Icon aria-hidden className="size-4 text-muted transition-colors group-hover:text-accent" />
              {iconOnly ? null : label}
            </a>
          </li>
        ))}
      </ul>
    </header>
  )
}
