import { getTranslations } from "next-intl/server"

import { Section } from "./section"

export async function EducationSection() {
  const t = await getTranslations("EducationSection")
  const ts = await getTranslations("Sections")

  return (
    <Section id="education" title={ts("education")} order={3}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4">
        <h3 className="font-medium">{t("title")}</h3>
        <span className="text-sm text-muted tabular-nums">
          {t("date").replace(" | ", " – ")}
        </span>
        <p className="text-sm text-muted">{t("institution")}</p>
      </div>
    </Section>
  )
}
