import { projects, skillGroups, work } from "~/data/career"
import { type Locale } from "~/i18n/routing"

import en from "../../messages/en.json"
import pt from "../../messages/pt.json"
import {
  absoluteUrl,
  email,
  pagePath,
  pages,
  type PageSlug,
  personName,
  profiles,
  resumePdf,
} from "./site"

// Markdown versions of every page, for agents that send Accept: text/markdown.
// Built from the same messages and data as the HTML so the two never drift.

type Messages = typeof en
const messages: Record<Locale, Messages> = { en, pt }

export const markdownContentType = "text/markdown; charset=utf-8"

// Set by src/proxy.ts on rewritten requests: the path the agent asked for.
export const markdownPathHeader = "x-markdown-path"

/**
 * True when the Accept header ranks text/markdown above text/html (RFC 9110
 * quality values). Browsers list text/html, so they keep getting HTML.
 */
export function prefersMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false
  let markdown = 0
  let html = 0
  for (const part of accept.split(",")) {
    const [rawType = "", ...params] = part.trim().toLowerCase().split(";")
    const type = rawType.trim()
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="))
    const q = qParam ? Number(qParam.slice(2)) : 1
    if (Number.isNaN(q)) continue
    if (type === "text/markdown" || type === "text/x-markdown") {
      markdown = Math.max(markdown, q)
    } else if (type === "text/html" || type === "application/xhtml+xml") {
      html = Math.max(html, q)
    }
  }
  return markdown > 0 && markdown > html
}

function bullets(text: string) {
  const lines = text.split("\n").filter(Boolean)
  return lines.every((line) => line.startsWith("- ")) ? lines.join("\n") : text
}

function nav(locale: Locale) {
  const m = messages[locale].Nav
  const label: Record<PageSlug, string> = {
    "": m.home,
    about: m.about,
    contact: m.contact,
    privacy: m.privacy,
  }
  return [
    ...pages.map(
      (slug) => `- [${label[slug]}](${absoluteUrl(pagePath(locale, slug))})`,
    ),
    `- [llms.txt](${absoluteUrl("/llms.txt")})`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
  ].join("\n")
}

function contactLines(locale: Locale) {
  return [
    `- Email: [${email}](mailto:${email})`,
    `- GitHub: ${profiles.github}`,
    `- LinkedIn: ${profiles.linkedin}`,
    `- ${messages[locale].Resume.download}: ${absoluteUrl(resumePdf[locale])}`,
  ].join("\n")
}

function home(locale: Locale) {
  const m = messages[locale]
  const w = m.WorkExperienceSection
  const out: string[] = [
    `# ${personName}`,
    `${m.Header.role} · ${m.Header.location}`,
    m.Header.description,
    contactLines(locale),
    `## ${m.Sections.experience}`,
  ]

  for (const { roles } of work) {
    for (const role of roles) {
      const r = w[role.key as keyof typeof w] as {
        name: string
        role: string
        date: string
        type: string
        location: string
        description: string
        skills: string
      }
      out.push(
        `### ${r.role} · ${r.name}`,
        `${r.date} · ${r.type} · ${r.location}`,
        bullets(r.description),
        `Stack: ${r.skills}`,
      )
    }
  }

  out.push(`## ${m.Sections.projects}`)
  for (const key of projects) {
    const p = m.ProjectsSection[key]
    out.push(`### ${p.name}`, p.description, `Stack: ${p.skills}`)
  }

  out.push(`## ${m.Sections.skills}`)
  out.push(
    Object.entries(skillGroups)
      .map(
        ([group, items]) =>
          `- **${m.SkillsSection[group as keyof typeof skillGroups]}:** ${items.join(", ")}`,
      )
      .join("\n"),
  )

  const e = m.EducationSection
  out.push(
    `## ${m.Sections.education}`,
    `### ${e.title}`,
    `${e.institution} · ${e.date} · ${e.city}`,
  )

  out.push(`## ${m.Footer.cta}`, `[${email}](mailto:${email})`)
  return out
}

function textPage(locale: Locale, key: "About" | "Contact" | "Privacy") {
  const m = messages[locale][key]
  const out = [`# ${m.title}`, ...m.body]
  if (key === "Contact")
    out.push(`## ${messages[locale].Contact.channels}`, contactLines(locale))
  if (key === "Privacy") out.push(`_${messages[locale].Privacy.updated}_`)
  return out
}

/** Full Markdown document for a page, ending with site navigation. */
export function pageMarkdown(locale: Locale, slug: PageSlug | "resume") {
  const body =
    slug === "" || slug === "resume"
      ? home(locale)
      : textPage(
          locale,
          ({ about: "About", contact: "Contact", privacy: "Privacy" } as const)[
            slug
          ],
        )
  return [...body, "---", nav(locale)].join("\n\n") + "\n"
}

/** Markdown body for a 404: what happened and where to go next. */
export function notFoundMarkdown(locale: Locale, path: string) {
  const m = messages[locale].NotFound
  return (
    [
      `# 404 · ${m.title}`,
      `${m.body}`,
      `Requested path: \`${path.replace(/`/g, "")}\``,
      `Start from the home page (${absoluteUrl(pagePath(locale, ""))}), the list of every page in the sitemap (${absoluteUrl("/sitemap.xml")}), or the agent guide at ${absoluteUrl("/llms.txt")}.`,
      "---",
      nav(locale),
    ].join("\n\n") + "\n"
  )
}
