import { type MetadataRoute } from "next"

import { absoluteUrl, locales, pagePath, pages } from "~/lib/site"

// Every indexable page in both languages, each linked to its translation.
// Built at deploy time, so lastmod is the date the content last shipped.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return pages.flatMap((slug) =>
    locales.map((locale) => ({
      url: absoluteUrl(pagePath(locale, slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: slug === "" ? 1 : 0.5,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, absoluteUrl(pagePath(l, slug))]),
        ),
      },
    })),
  )
}
