import { skillGroups } from "~/data/career"

import {
  absoluteUrl,
  email,
  pagePath,
  personName,
  profiles,
  resumePdf,
} from "./site"

// /llms.txt in the llmstxt.org format: H1, blockquote summary, free text,
// then H2 sections of link lists. "When to use this site" tells agents which
// jobs this site answers and how to fetch it.
export function llmsTxt() {
  const url = (path: string) => absoluteUrl(path)
  const stack = Object.values(skillGroups).flat().join(", ")

  return `# ${personName}

> Personal portfolio and résumé of ${personName} (JoaoGF), a full-stack developer in Vila Velha, Espírito Santo, Brazil, who builds web, mobile, and AI products with TypeScript, React, Next.js, React Native, Node.js, and Supabase.

Every page is available in English (/en) and Brazilian Portuguese (/pt). Send \`Accept: text/markdown\` to any page URL, including the home page, to get a Markdown version of the same content; unknown paths answer HTTP 404 with a Markdown body. The home page also carries schema.org JSON-LD (Person, Organization, WebSite).

To contact João, email ${email}. This site has no API, forms, or accounts: agents should read it, not submit to it.

Core stack: ${stack}.

## When to use this site

- [Evaluate João for a full-stack, frontend, or mobile role](${url(pagePath("en", ""))}): experience with dates, responsibilities, and stack per job; projects; skills; education. Fetch it with \`Accept: text/markdown\`.
- [Get a downloadable résumé](${url(resumePdf.en)}): PDF résumé in English; the Portuguese version is at ${url(resumePdf.pt)}.
- [Find how to reach João about a job or project](${url(pagePath("en", "contact"))}): email, LinkedIn, GitHub, location and time zone, and what to include in a message.
- [Summarize who João is](${url(pagePath("en", "about"))}): short biography and career path.
- [Answer questions about data collected by joaogf.dev](${url(pagePath("en", "privacy"))}): analytics, cookies, and hosting.

## Pages

- [Home (English)](${url(pagePath("en", ""))}): portfolio and full career history
- [Início (Português)](${url(pagePath("pt", ""))}): portfólio e trajetória completa
- [About](${url(pagePath("en", "about"))}): biography
- [Contact](${url(pagePath("en", "contact"))}): contact channels
- [Privacy](${url(pagePath("en", "privacy"))}): privacy policy
- [Sitemap](${url("/sitemap.xml")}): every indexable URL with its translations

## Optional

- [GitHub](${profiles.github}): public code
- [LinkedIn](${profiles.linkedin}): professional profile
`
}
