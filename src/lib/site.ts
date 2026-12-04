import { type Locale, routing } from "~/i18n/routing"

// Single source for the public facts that pages, Markdown, JSON-LD, the
// sitemap and llms.txt all repeat.

export const siteUrl = "https://www.joaogf.dev"
export const siteName = "JoaoGF"
export const personName = "João Guilherme Fonseca"
export const email = "me@joaogf.dev"

export const profiles = {
  github: "https://github.com/JoaoGFdev",
  linkedin: "https://www.linkedin.com/in/joaogfonseca/",
} as const

export const resumePdf: Record<Locale, string> = {
  en: "/cv/joao-guilherme-fonseca-resume.pdf",
  pt: "/cv/joao-guilherme-fonseca-curriculo.pdf",
}

// Indexable pages, by slug under /[locale]. "" is the home page.
export const pages = ["", "about", "contact", "privacy"] as const
export type PageSlug = (typeof pages)[number]

// Pages that exist but stay out of the sitemap (the print-only résumé).
export const unlistedPages = ["resume"] as const

export function isPageSlug(value: string): value is PageSlug {
  return (pages as readonly string[]).includes(value)
}

export function pagePath(locale: Locale, slug: PageSlug | "resume") {
  return slug ? `/${locale}/${slug}` : `/${locale}`
}

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString()
}

export const locales = routing.locales
