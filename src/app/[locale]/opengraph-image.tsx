import { ImageResponse } from "next/og"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { routing } from "~/i18n/routing"
import { personName } from "~/lib/site"

// Share card in the site's navy palette: name, role and domain.

export const alt = `${personName}, full-stack developer`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: raw } = await params
  const locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale
  const t = await getTranslations({ locale, namespace: "Header" })

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#16275c",
          color: "#eef1fa",
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          <div style={{ width: 120, height: 10, background: "#eef1fa" }} />
          <div style={{ width: 60, height: 10, background: "#f29bbe" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 104,
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
            }}
          >
            {personName}
          </div>
          <div style={{ marginTop: 28, fontSize: 44, color: "#a9b4d6" }}>
            {`${t("role")} · ${t("location")}`}
          </div>
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, color: "#f29bbe" }}>
          joaogf.dev
        </div>
      </div>
    ),
    size,
  )
}
