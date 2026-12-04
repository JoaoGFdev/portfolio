import { describe, expect, it } from "vitest"

import { notFoundMarkdown, pageMarkdown, prefersMarkdown } from "./markdown"

describe("prefersMarkdown", () => {
  it.each([
    ["text/markdown", true],
    ["text/markdown, text/html;q=0.8", true],
    ["text/x-markdown", true],
    ["text/html, text/markdown;q=0.9", false],
    ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", false],
    ["*/*", false],
    ["text/markdown;q=0", false],
    ["", false],
    [null, false],
  ])("%s → %s", (accept, expected) => {
    expect(prefersMarkdown(accept)).toBe(expected)
  })
})

describe("pageMarkdown", () => {
  it("renders the home page with experience, projects, skills and education", () => {
    const md = pageMarkdown("en", "")
    expect(md).toMatch(/^# João Guilherme Fonseca\n/)
    expect(md).toContain("## Experience")
    expect(md).toContain("### Full-Stack Developer · Acelera Concursos")
    expect(md).toContain("### Game Developer · UVV")
    expect(md).toContain("## Projects")
    expect(md).toContain("### Personal Apps")
    expect(md).not.toContain("Playlist Bridge")
    expect(md).toContain("- **Frontend:** TypeScript")
    expect(md).toContain("## Education")
    expect(md).toContain("mailto:me@joaogf.dev")
    expect(md).toContain("https://www.joaogf.dev/llms.txt")
  })

  it("renders Portuguese from the Portuguese messages", () => {
    const md = pageMarkdown("pt", "")
    expect(md).toContain("## Experiência")
    expect(md).toContain("Desenvolvedor full-stack")
  })

  it.each(["about", "contact", "privacy"] as const)(
    "renders /%s with substantial content",
    (slug) => {
      const md = pageMarkdown("en", slug)
      expect(md.startsWith("# ")).toBe(true)
      expect(md.length).toBeGreaterThan(500)
    },
  )
})

describe("notFoundMarkdown", () => {
  it("explains the error and links to the sitemap and llms.txt", () => {
    const md = notFoundMarkdown("en", "/missing`page")
    expect(md).toMatch(/^# 404 · Page not found/)
    expect(md).toContain("`/missingpage`")
    expect(md).toContain("https://www.joaogf.dev/sitemap.xml")
    expect(md).toContain("https://www.joaogf.dev/llms.txt")
    expect(md.length).toBeGreaterThan(20)
  })
})
