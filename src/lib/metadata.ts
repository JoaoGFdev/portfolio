import { type Metadata } from "next"

import { type Locale } from "~/i18n/routing"

import { pagePath, type PageSlug, personName, siteName } from "./site"

// Canonical, hreflang and Open Graph fields for a page under /[locale].
export function pageMetadata(
  locale: Locale,
  slug: Exclude<PageSlug, "">,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: pagePath(locale, slug),
      languages: {
        en: pagePath("en", slug),
        pt: pagePath("pt", slug),
        "x-default": `/${slug}`,
      },
    },
    openGraph: {
      title: `${title} | ${personName}`,
      description,
      url: pagePath(locale, slug),
      siteName,
      locale: locale === "pt" ? "pt_BR" : "en_US",
      alternateLocale: locale === "pt" ? "en_US" : "pt_BR",
      type: "website",
      // Setting openGraph here replaces the parent's, file-based image included.
      images: [
        {
          url: `/${locale}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${personName}, full-stack developer`,
        },
      ],
    },
  }
}
