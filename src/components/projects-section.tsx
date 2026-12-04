import { getTranslations } from "next-intl/server"

import { projects } from "~/data/career"

import { Section, Stack } from "./section"

export async function ProjectsSection() {
  const t = await getTranslations("ProjectsSection")
  const ts = await getTranslations("Sections")

  return (
    <Section id="projects" title={ts("projects")} order={2}>
      <div className="space-y-8">
        {projects.map((key) => (
          <article key={key}>
            <h3 className="font-medium">{t(`${key}.name`)}</h3>
            <p className="mt-1">{t(`${key}.description`)}</p>
            <Stack items={t(`${key}.skills`)} />
          </article>
        ))}
      </div>
    </Section>
  )
}
