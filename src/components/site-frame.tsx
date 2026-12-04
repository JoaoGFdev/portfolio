import { type PropsWithChildren, type ReactNode } from "react"

import { PixelField } from "./pixel-field"
import { ToggleLocale } from "./toggle-locale"
import { ToggleTheme } from "./toggle-theme"

// Shared frame for every page: the pixel background, a narrow column, and the
// language and theme toggles in the top row.
export function SiteFrame({
  start,
  localeHref,
  children,
}: PropsWithChildren<{ start?: ReactNode; localeHref?: string }>) {
  return (
    <>
      <PixelField />
      <div className="relative z-10 mx-auto max-w-[40rem] px-5 py-6 sm:py-10">
        <div className="mb-14 flex items-center justify-between sm:mb-20">
          <div>{start}</div>
          <div className="flex items-center gap-1">
            <ToggleLocale href={localeHref} />
            <ToggleTheme />
          </div>
        </div>
        {children}
      </div>
    </>
  )
}
