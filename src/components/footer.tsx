import { getTranslations } from "next-intl/server"
import { type CSSProperties } from "react"

import { Link } from "~/i18n/navigation"
import { email } from "~/lib/site"

const pages = ["about", "contact", "privacy"] as const

export async function Footer({ order = 4 }: { order?: number }) {
  const t = await getTranslations("Footer")
  const tn = await getTranslations("Nav")

  return (
    <footer className="rise mt-20 border-t border-rule pt-8 pb-4" style={{ "--i": order } as CSSProperties}>
      <p>
        {t("cta")}{" "}
        <a
          href={`mailto:${email}`}
          className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
        >
          {email}
        </a>
      </p>
      <nav aria-label="joaogf.dev" className="mt-6">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
          {pages.map((page) => (
            <li key={page}>
              <Link href={`/${page}`} className="transition-colors hover:text-ink">
                {tn(page)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  )
}
