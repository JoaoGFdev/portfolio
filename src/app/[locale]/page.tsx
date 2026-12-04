import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"

import { EducationSection } from "~/components/education-section"
import { Footer } from "~/components/footer"
import { Header } from "~/components/header"
import { ProjectsSection } from "~/components/projects-section"
import { SiteFrame } from "~/components/site-frame"
import { WorkSection } from "~/components/work-section"
import { routing } from "~/i18n/routing"
import { homeJsonLd, serializeJsonLd } from "~/lib/json-ld"

// Tenures are measured up to "today", so refresh the static page daily.
export const revalidate = 86400

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const jsonLd = homeJsonLd(
    hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
  )

  return (
    <SiteFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Header />
      <main>
        <WorkSection />
        <ProjectsSection />
        <EducationSection />
      </main>
      <Footer />
    </SiteFrame>
  )
}
