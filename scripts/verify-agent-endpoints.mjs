// Checks the agent-facing endpoints of a running site: Markdown negotiation,
// Markdown 404s, JSON-LD, metadata, sitemap, robots.txt and llms.txt.
//
// Usage: `pnpm preview` (or deploy), then `pnpm verify:agents`.
// BASE_URL picks another host, e.g. BASE_URL=https://joaogf.dev.

const base = process.env.BASE_URL ?? "http://localhost:3000"
const failures = []

function check(name, ok, detail = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${!ok && detail ? ` (${detail})` : ""}`)
  if (!ok) failures.push(name)
}

async function get(path, accept) {
  const response = await fetch(new URL(path, base), {
    headers: accept ? { accept } : {},
    redirect: "follow",
  })
  return { response, body: await response.text() }
}

const vary = (r) => (r.headers.get("vary") ?? "").toLowerCase()
const type = (r) => r.headers.get("content-type") ?? ""

// 1. Markdown negotiation on the home page.
{
  const { response, body } = await get("/", "text/markdown")
  check(
    "home: Markdown is 200",
    response.status === 200,
    String(response.status),
  )
  check(
    "home: Content-Type text/markdown",
    type(response).startsWith("text/markdown"),
    type(response),
  )
  check(
    "home: Vary includes Accept",
    vary(response).split(/,\s*/).includes("accept"),
    vary(response),
  )
  check("home: Markdown body", body.startsWith("# ") && body.length > 500)
}
{
  const { response, body } = await get("/", "text/html")
  check("home: HTML is 200", response.status === 200, String(response.status))
  check(
    "home: HTML content type",
    type(response).startsWith("text/html"),
    type(response),
  )
  // Informational: Next.js sets its own Vary on rendered pages. The proxy
  // runs before the CDN cache, so the HTML/Markdown split stays correct.
  console.log(`· home: HTML Vary is "${vary(response)}"`)

  const jsonLd = body.match(
    /<script type="application\/ld\+json">(.*?)<\/script>/s,
  )?.[1]
  let graph = []
  try {
    graph = JSON.parse(jsonLd ?? "")["@graph"] ?? []
  } catch {}
  const org = graph.find((n) => n["@type"] === "Organization")
  check(
    "home: JSON-LD Person",
    graph.some((n) => n["@type"] === "Person"),
  )
  check(
    "home: Organization has contactPoint and address",
    Boolean(
      org?.contactPoint?.email && org?.address?.["@type"] === "PostalAddress",
    ),
  )
  check("home: <html lang>", /<html[^>]+lang="[a-z]/.test(body))
  check(
    "home: canonical",
    /<link rel="canonical" href="https:\/\/www\.joaogf\.dev\/(en|pt)"/.test(
      body,
    ),
  )
  check(
    "home: og:type",
    /<meta property="og:type" content="website"/.test(body),
  )
  const ogImage = body.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  check("home: og:image", Boolean(ogImage))
  if (ogImage) {
    const local = new URL(
      new URL(ogImage).pathname + new URL(ogImage).search,
      base,
    )
    const image = await fetch(local)
    check(
      "og:image serves a PNG",
      image.ok && type(image) === "image/png",
      `${image.status} ${type(image)}`,
    )
  }
}

// 2. Markdown 404.
{
  const { response, body } = await get("/__agent-404-probe", "text/markdown")
  check("404: status 404", response.status === 404, String(response.status))
  check(
    "404: Content-Type text/markdown",
    type(response).startsWith("text/markdown"),
    type(response),
  )
  check(
    "404: body explains and links",
    body.length >= 20 &&
      body.includes("/llms.txt") &&
      body.includes("/sitemap.xml"),
  )
  check("404: names the requested path", body.includes("`/__agent-404-probe`"))
}
{
  const { response } = await get("/__agent-404-probe", "text/html")
  check("404: HTML still 404", response.status === 404, String(response.status))
}

// 3. Trust pages, both representations.
for (const page of ["about", "contact", "privacy"]) {
  for (const locale of ["en", "pt"]) {
    const html = await get(`/${locale}/${page}`, "text/html")
    const text = html.body
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<[^>]+>/g, " ")
    check(
      `/${locale}/${page}: HTML 200 with 500+ chars`,
      html.response.status === 200 && text.replace(/\s+/g, " ").length > 500,
    )
    const md = await get(`/${locale}/${page}`, "text/markdown")
    check(
      `/${locale}/${page}: og:image`,
      /<meta property="og:image" content="/.test(html.body),
    )
    check(
      `/${locale}/${page}: Markdown 200`,
      md.response.status === 200 &&
        type(md.response).startsWith("text/markdown"),
    )
  }
  const bare = await get(`/${page}`, "text/html")
  check(
    `/${page}: redirects to a locale`,
    bare.response.status === 200 && /\/(en|pt)\//.test(bare.response.url),
  )
}

// 4. Machine-readable files.
{
  const { response, body } = await get("/sitemap.xml")
  const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  check(
    "sitemap.xml: XML 200",
    response.status === 200 && type(response).includes("xml"),
  )
  check(
    "sitemap.xml: urlset namespace",
    body.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'),
  )
  check(
    "sitemap.xml: 8 URLs with lastmod",
    locs.length === 8 && (body.match(/<lastmod>/g) ?? []).length === 8,
  )
}
{
  const { response, body } = await get("/robots.txt")
  check(
    "robots.txt: links the sitemap",
    response.status === 200 &&
      body.includes("Sitemap: https://www.joaogf.dev/sitemap.xml"),
  )
}
{
  const { response, body } = await get("/llms.txt")
  check(
    "llms.txt: 200 text",
    response.status === 200 && type(response).startsWith("text/"),
  )
  check(
    "llms.txt: H1 + summary",
    body.startsWith("# ") && body.split("\n")[2]?.startsWith("> "),
  )
  check(
    "llms.txt: when-to-use section",
    body.includes("## When to use this site"),
  )
}

console.log(
  failures.length
    ? `\n${failures.length} check(s) failed`
    : "\nAll checks passed",
)
process.exit(failures.length ? 1 : 0)
