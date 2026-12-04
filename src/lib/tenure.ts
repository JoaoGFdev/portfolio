import { type Period } from "~/data/career"

// How long each job lasted, shown next to its dates on the home page.

function monthIndex(value: string) {
  const [year, month] = value.split("-").map(Number)
  return year! * 12 + (month! - 1)
}

/** Whole months in a period; an ongoing one counts the current month. */
export function months({ start, end }: Period, now = new Date()) {
  const last = end
    ? monthIndex(end)
    : now.getFullYear() * 12 + now.getMonth() + 1
  return Math.max(1, last - monthIndex(start))
}

export function totalMonths(periods: readonly Period[], now = new Date()) {
  return periods.reduce((sum, period) => sum + months(period, now), 0)
}

/** "2 years 8 months" in the page's language. */
export function formatTenure(value: number, locale: string) {
  const years = Math.floor(value / 12)
  const rest = value % 12
  const unit = (n: number, u: "year" | "month") =>
    new Intl.NumberFormat(locale, {
      style: "unit",
      unit: u,
      unitDisplay: "long",
    }).format(n)
  return [years ? unit(years, "year") : "", rest ? unit(rest, "month") : ""]
    .filter(Boolean)
    .join(" ")
}
