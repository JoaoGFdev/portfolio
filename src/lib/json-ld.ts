import { skillGroups } from "~/data/career"
import { type Locale } from "~/i18n/routing"

import en from "../../messages/en.json"
import pt from "../../messages/pt.json"
import {
  absoluteUrl,
  email,
  pagePath,
  personName,
  profiles,
  siteName,
  siteUrl,
} from "./site"

const messages = { en, pt }

// Schema.org graph for the home page: the person the site is about, the
// JoaoGF brand that publishes it, and the website itself.
export function homeJsonLd(locale: Locale) {
  const m = messages[locale]
  const personId = `${siteUrl}/#person`
  const orgId = `${siteUrl}/#organization`
  const address = {
    "@type": "PostalAddress",
    addressLocality: "Vila Velha",
    addressRegion: "ES",
    addressCountry: "BR",
  }
  const contactPoint = {
    "@type": "ContactPoint",
    contactType:
      locale === "pt" ? "contato profissional" : "professional inquiries",
    email,
    url: absoluteUrl(pagePath(locale, "contact")),
    availableLanguage: ["pt-BR", "en"],
  }
  // Main product terms first: they also appear in the page title and header.
  const knowsAbout = [
    "Full-stack development",
    "Frontend development",
    "Mobile development",
    "AI features",
    ...Object.values(skillGroups).flat(),
  ]

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: personName,
        alternateName: ["João Guilherme", siteName],
        jobTitle: m.Header.role,
        description: m.Metadata.description,
        url: absoluteUrl(pagePath(locale, "")),
        image: absoluteUrl(`${pagePath(locale, "")}/opengraph-image`),
        email: `mailto:${email}`,
        address,
        contactPoint,
        knowsAbout,
        knowsLanguage: ["pt-BR", "en"],
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Universidade Vila Velha (UVV)",
        },
        worksFor: { "@type": "Organization", name: "Acelera Concursos" },
        sameAs: [profiles.github, profiles.linkedin],
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: siteName,
        url: siteUrl,
        description: m.Metadata.description,
        logo: absoluteUrl("/icon.png"),
        founder: { "@id": personId },
        email,
        address,
        contactPoint,
        sameAs: [profiles.github, profiles.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        inLanguage: locale === "pt" ? "pt-BR" : "en",
        publisher: { "@id": orgId },
        about: { "@id": personId },
      },
    ],
  }
}

/** Serializes JSON-LD for a <script> tag without letting "<" end it early. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
