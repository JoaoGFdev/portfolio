import { describe, expect, it } from "vitest"

import { formatTenure, months, totalMonths } from "./tenure"

const now = new Date(2026, 11, 4) // December 2026

describe("months", () => {
  it("counts closed periods end-exclusive", () => {
    expect(months({ start: "2024-03", end: "2026-03" }, now)).toBe(24)
  })
  it("counts the current month for ongoing periods", () => {
    expect(months({ start: "2026-03", end: null }, now)).toBe(10)
  })
  it("never returns less than a month", () => {
    expect(months({ start: "2026-03", end: "2026-03" }, now)).toBe(1)
  })
  it("sums roles at one employer", () => {
    expect(
      totalMonths(
        [
          { start: "2021-09", end: "2022-03" },
          { start: "2019-07", end: "2021-09" },
        ],
        now,
      ),
    ).toBe(32)
  })
})

describe("formatTenure", () => {
  it("formats years and months per language", () => {
    expect(formatTenure(32, "en")).toBe("2 years 8 months")
    expect(formatTenure(24, "en")).toBe("2 years")
    expect(formatTenure(5, "pt")).toBe("5 meses")
    expect(formatTenure(13, "pt")).toBe("1 ano 1 mês")
  })
})
