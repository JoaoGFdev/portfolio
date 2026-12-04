import { describe, expect, it } from "vitest"

import { GET } from "./route"

function get(locale: string, page: string, headers: HeadersInit = {}) {
  return GET(
    new Request(`https://www.joaogf.dev/api/markdown/${locale}/${page}`, {
      headers,
    }),
    { params: Promise.resolve({ locale, page }) },
  )
}

describe("GET /api/markdown/[locale]/[page]", () => {
  it("answers known pages with Markdown", async () => {
    const response = await get("en", "home")
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe(
      "text/markdown; charset=utf-8",
    )
    expect(response.headers.get("vary")).toBe("Accept")
    expect(await response.text()).toMatch(/^# João Guilherme Fonseca/)
  })

  it.each([
    ["pt", "about"],
    ["en", "contact"],
    ["en", "privacy"],
    ["pt", "resume"],
  ])("answers /%s/%s", async (locale, page) => {
    expect((await get(locale, page)).status).toBe(200)
  })

  it("answers unknown pages with a Markdown 404 naming the requested path", async () => {
    const response = await get("en", "not-found", {
      "x-markdown-path": "/__probe",
    })
    expect(response.status).toBe(404)
    expect(response.headers.get("content-type")).toBe(
      "text/markdown; charset=utf-8",
    )
    const body = await response.text()
    expect(body).toContain("`/__probe`")
    expect(body).toContain("/llms.txt")
  })

  it("treats an unknown locale as a 404", async () => {
    expect((await get("fr", "home")).status).toBe(404)
  })
})
