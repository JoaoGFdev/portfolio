import { describe, expect, it } from "vitest"

import robots from "~/app/robots"
import sitemap from "~/app/sitemap"

import { homeJsonLd, serializeJsonLd } from "./json-ld"
import { llmsTxt } from "./llms"

describe("sitemap", () => {
  it("lists every page in both languages with lastmod and translations", () => {
    const entries = sitemap()
    expect(entries.map((e) => e.url)).toEqual([
      "https://www.joaogf.dev/en",
      "https://www.joaogf.dev/pt",
      "https://www.joaogf.dev/en/about",
      "https://www.joaogf.dev/pt/about",
      "https://www.joaogf.dev/en/contact",
      "https://www.joaogf.dev/pt/contact",
      "https://www.joaogf.dev/en/privacy",
      "https://www.joaogf.dev/pt/privacy",
    ])
    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date)
      expect(Object.keys(entry.alternates?.languages ?? {})).toEqual([
        "en",
        "pt",
      ])
    }
  })
})

describe("robots", () => {
  it("points to the sitemap", () => {
    expect(robots().sitemap).toBe("https://www.joaogf.dev/sitemap.xml")
  })
})

describe("llms.txt", () => {
  const text = llmsTxt()
  it("follows the llmstxt.org layout", () => {
    const lines = text.split("\n")
    expect(lines[0]).toBe("# João Guilherme Fonseca")
    expect(lines[2]?.startsWith("> ")).toBe(true)
    expect(text.match(/^# /gm)).toHaveLength(1)
    // Every list item inside an H2 section is a "[name](url): notes" link.
    const sections = text.split(/^## /m).slice(1)
    for (const section of sections) {
      const items = section.split("\n").filter((l) => l.startsWith("- "))
      expect(items.length).toBeGreaterThan(0)
      for (const item of items)
        expect(item).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)]+\)/)
    }
  })

  it("has a when-to-use section", () => {
    expect(text).toContain("## When to use this site")
    expect(text).toContain("Accept: text/markdown")
  })
})

describe("home JSON-LD", () => {
  const graph = homeJsonLd("en")["@graph"]
  const byType = (type: string) => graph.find((node) => node["@type"] === type)

  it("describes the person with contact, address and product terms", () => {
    const person = byType("Person")
    expect(person).toMatchObject({
      name: "João Guilherme Fonseca",
      url: "https://www.joaogf.dev/en",
      sameAs: [
        "https://github.com/JoaoGFdev",
        "https://www.linkedin.com/in/joaogfonseca/",
      ],
    })
    expect((person as { knowsAbout: string[] }).knowsAbout[0]).toBe(
      "Full-stack development",
    )
  })

  it("has a complete Organization", () => {
    const org = byType("Organization") as Record<string, unknown>
    expect(org.contactPoint).toMatchObject({
      "@type": "ContactPoint",
      email: "me@joaogf.dev",
    })
    expect(org.address).toMatchObject({
      "@type": "PostalAddress",
      addressCountry: "BR",
    })
  })

  it("serializes safely inside a script tag", () => {
    expect(serializeJsonLd({ a: "</script>" })).toBe('{"a":"\\u003c/script>"}')
  })
})
