import { type NextRequest, NextResponse } from "next/server"
import { hasLocale } from "next-intl"
import createMiddleware from "next-intl/middleware"

import { type Locale, routing } from "./i18n/routing"
import { markdownPathHeader, prefersMarkdown } from "./lib/markdown"
import { isPageSlug } from "./lib/site"

// Sends "/" to /en or /pt using the NEXT_LOCALE cookie, then Accept-Language.
const intl = createMiddleware(routing)

// Picks the language for an unprefixed Markdown request the same way next-intl
// does for HTML: saved choice first, then the browser's preference.
function negotiateLocale(request: NextRequest): Locale {
  const saved = request.cookies.get("NEXT_LOCALE")?.value
  if (hasLocale(routing.locales, saved)) return saved
  const accept = request.headers.get("accept-language") ?? ""
  for (const part of accept.split(",")) {
    const tag = part.split(";")[0]?.trim().toLowerCase().split("-")[0]
    if (hasLocale(routing.locales, tag)) return tag
  }
  return routing.defaultLocale
}

/**
 * Maps a path to the Markdown route that answers it: `/`, `/en`, `/pt/about`
 * and so on map to a page, everything else to the Markdown 404.
 */
export function markdownTarget(request: NextRequest): string {
  const { pathname } = request.nextUrl
  const segments = pathname.split("/").filter(Boolean)
  const [first, ...rest] = segments
  const prefixed = hasLocale(routing.locales, first)
  const locale = prefixed ? first : negotiateLocale(request)
  const slug = (prefixed ? rest : segments).join("/")

  if (isPageSlug(slug) || slug === "resume") {
    return `/api/markdown/${locale}/${slug || "home"}`
  }
  return `/api/markdown/${locale}/not-found`
}

export default function proxy(request: NextRequest) {
  if (prefersMarkdown(request.headers.get("accept"))) {
    // The route handler reads the original path from this header to name it
    // in a 404; the rewritten URL's query string does not reach it.
    const headers = new Headers(request.headers)
    headers.set(markdownPathHeader, request.nextUrl.pathname)
    const response = NextResponse.rewrite(
      new URL(markdownTarget(request), request.url),
      { request: { headers } },
    )
    response.headers.set("Vary", "Accept")
    return response
  }

  // Same URL, different representation: caches must key on Accept.
  const response = intl(request)
  response.headers.append("Vary", "Accept")
  return response
}

export const config = {
  // Skip API routes, Next internals, Vercel internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
}
