import {
  getRedirectUrl,
  getRewrittenUrl,
  isRewrite,
  unstable_doesMiddlewareMatch,
} from "next/experimental/testing/server"
import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"

import proxy, { config } from "./proxy"

const base = "https://www.joaogf.dev"

function request(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(path, base), { headers })
}

const markdown = { accept: "text/markdown" }
const html = { accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8" }

describe("proxy: Markdown negotiation", () => {
  it.each([
    ["/", "/api/markdown/en/home"],
    ["/en", "/api/markdown/en/home"],
    ["/pt", "/api/markdown/pt/home"],
    ["/en/about", "/api/markdown/en/about"],
    ["/pt/privacy", "/api/markdown/pt/privacy"],
    ["/contact", "/api/markdown/en/contact"],
    ["/en/resume", "/api/markdown/en/resume"],
  ])("rewrites %s to %s", (path, target) => {
    const response = proxy(request(path, markdown))
    expect(isRewrite(response)).toBe(true)
    expect(getRewrittenUrl(response)).toBe(`${base}${target}`)
    expect(response.headers.get("vary")).toBe("Accept")
  })

  it("rewrites unknown paths to the Markdown 404", () => {
    const response = proxy(request("/__probe-404", markdown))
    expect(getRewrittenUrl(response)).toBe(`${base}/api/markdown/en/not-found`)
    // Forwarded to the route handler as a request header override.
    expect(response.headers.get("x-middleware-request-x-markdown-path")).toBe(
      "/__probe-404",
    )
  })

  it("uses the saved or preferred language for unprefixed paths", () => {
    const viaHeader = proxy(
      request("/", { ...markdown, "accept-language": "pt-BR,pt;q=0.9" }),
    )
    expect(getRewrittenUrl(viaHeader)).toBe(`${base}/api/markdown/pt/home`)
    const viaCookie = proxy(
      request("/", {
        ...markdown,
        "accept-language": "pt-BR",
        cookie: "NEXT_LOCALE=en",
      }),
    )
    expect(getRewrittenUrl(viaCookie)).toBe(`${base}/api/markdown/en/home`)
  })
})

describe("proxy: HTML keeps the next-intl routing", () => {
  it("redirects / to the locale and varies on Accept", () => {
    const response = proxy(request("/", html))
    expect(getRedirectUrl(response)).toBe(`${base}/en`)
    expect(response.headers.get("vary")).toContain("Accept")
  })

  it("serves /en without rewriting to Markdown", () => {
    const response = proxy(request("/en", html))
    expect(getRewrittenUrl(response) ?? "").not.toContain("/api/markdown")
    expect(response.headers.get("vary")).toContain("Accept")
  })
})

describe("proxy matcher", () => {
  it.each([
    ["/", true],
    ["/en/about", true],
    ["/llms.txt", false],
    ["/sitemap.xml", false],
    ["/api/markdown/en/home", false],
  ])("%s → %s", (url, expected) => {
    expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })).toBe(
      expected,
    )
  })
})
