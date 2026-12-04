import { ChevronRight } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { type Role, work } from "~/data/career"
import { formatTenure, totalMonths } from "~/lib/tenure"

import { Description, Section, Stack } from "./section"

type T = Awaited<ReturnType<typeof getTranslations<"WorkExperienceSection">>>

function RoleBody({ t, role }: { t: T; role: Role }) {
  return (
    <>
      <p className="mb-3 text-[0.8125rem] text-muted">
        {t(`${role.key}.type`)}, {t(`${role.key}.location`)}
      </p>
      <Description text={t(`${role.key}.description`)} />
      <Stack items={t(`${role.key}.skills`)} />
    </>
  )
}

// One row per employer: name, role and dates, opening to the details. The
// latest job starts open.
export async function WorkSection() {
  const t = await getTranslations("WorkExperienceSection")
  const ts = await getTranslations("Sections")
  const locale = await getLocale()

  return (
    <Section id="experience" title={ts("experience")} order={1}>
      <ul className="-mx-3">
        {work.map(({ id, roles }, row) => {
          const latest = roles[0]!
          const first = roles[roles.length - 1]!
          const start = t(`${first.key}.date`).split(" | ")[0]
          const end = t(`${latest.key}.date`).split(" | ")[1]

          return (
            <li key={id} id={id}>
              <details className="entry group rounded-lg transition-colors open:bg-paper-deep/60" open={row === 0}>
                <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 rounded-lg px-3 py-2.5 transition-colors hover:bg-paper-deep/60">
                  <span className="flex min-w-0 items-center gap-1.5 font-medium">
                    <ChevronRight
                      aria-hidden
                      className="entry-chevron -ml-1 size-3.5 shrink-0 text-muted"
                    />
                    {t(`${latest.key}.name`)}
                  </span>
                  <span className="text-sm text-muted tabular-nums">
                    {start} – {end}
                  </span>
                  <span className="pl-[1.125rem] text-sm text-muted">
                    {t(`${latest.key}.role`)}
                  </span>
                  <span className="text-right text-[0.8125rem] text-muted/80">
                    {formatTenure(totalMonths(roles), locale)}
                  </span>
                </summary>

                <div className="px-3 pt-1 pb-4 pl-[1.875rem]">
                  {roles.length === 1 ? (
                    <RoleBody t={t} role={latest} />
                  ) : (
                    <div className="space-y-6">
                      <p className="text-muted">
                        {t(`transitions.${id}` as "transitions.uvv")}
                      </p>
                      {roles.map((role) => (
                        <div key={role.key}>
                          <p className="font-medium">
                            {t(`${role.key}.role`)}
                            <span className="ml-2 text-sm font-normal text-muted">
                              {t(`${role.key}.date`)}
                            </span>
                          </p>
                          <div className="mt-1">
                            <RoleBody t={t} role={role} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
