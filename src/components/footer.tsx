import { getTranslations } from "next-intl/server"

import { Link } from "~/i18n/navigation"

const pages = ["about", "contact", "privacy"] as const

export async function Footer() {
  const t = await getTranslations("Footer")
  const tn = await getTranslations("Nav")

  return (
    <footer className="mt-24 border-t border-rule pt-10 pb-4">
      <p className="font-display text-3xl font-bold tracking-[-0.015em] [font-stretch:85%] md:text-4xl">
        {t("cta")}
      </p>
      <a
        href="mailto:me@joaogf.dev"
        className="mt-3 inline-block text-lg font-medium text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue"
      >
        {t("email")}
      </a>
      <nav aria-label="joaogf.dev" className="mt-10">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          {pages.map((page) => (
            <li key={page}>
              <Link
                href={`/${page}`}
                className="underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-muted"
              >
                {tn(page)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  )
}
