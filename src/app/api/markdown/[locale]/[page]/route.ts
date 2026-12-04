import { hasLocale } from "next-intl"

import { routing } from "~/i18n/routing"
import {
  markdownContentType,
  markdownPathHeader,
  notFoundMarkdown,
  pageMarkdown,
} from "~/lib/markdown"
import { isPageSlug } from "~/lib/site"

// Markdown twin of each page. `src/proxy.ts` rewrites requests that prefer
// text/markdown here; "home" stands for the locale root and anything unknown
// answers a Markdown 404.

const headers = {
  "Content-Type": markdownContentType,
  Vary: "Accept",
  "X-Robots-Tag": "noindex",
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string; page: string }> },
) {
  const { locale: rawLocale, page } = await params
  const locale = hasLocale(routing.locales, rawLocale)
    ? rawLocale
    : routing.defaultLocale
  const slug = page === "home" ? "" : page

  if (
    hasLocale(routing.locales, rawLocale) &&
    (isPageSlug(slug) || slug === "resume")
  ) {
    return new Response(pageMarkdown(locale, slug), {
      headers: {
        ...headers,
        "Cache-Control": "public, max-age=0, s-maxage=3600",
      },
    })
  }

  const path =
    request.headers.get(markdownPathHeader) ?? `/${rawLocale}/${page}`
  return new Response(notFoundMarkdown(locale, path), {
    status: 404,
    headers: { ...headers, "Cache-Control": "no-store" },
  })
}
