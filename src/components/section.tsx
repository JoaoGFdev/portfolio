import { type CSSProperties, type PropsWithChildren } from "react"

// A block of the page: a small muted title, then its content. `order` sets its
// place in the load-in sequence.
export function Section({
  id,
  title,
  order,
  children,
}: PropsWithChildren<{ id: string; title: string; order: number }>) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      id={id}
      className="rise mt-16"
      style={{ "--i": order } as CSSProperties}
    >
      <h2 id={`${id}-title`} className="text-sm font-medium text-muted">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

// Splits a "- item\n- item" message into list items, or one paragraph.
export function Description({ text }: { text: string }) {
  const lines = text.split("\n").filter(Boolean)
  const isList = lines.every((line) => line.startsWith("- "))

  if (!isList) return <p>{text}</p>

  return (
    <ul className="space-y-1.5">
      {lines.map((line) => (
        <li
          key={line}
          className="relative pl-4 before:absolute before:top-[0.8em] before:left-0 before:size-1 before:bg-accent/70"
        >
          {line.slice(2)}
        </li>
      ))}
    </ul>
  )
}

export function Stack({ items }: { items: string }) {
  return <p className="mt-3 text-[0.8125rem] text-muted">{items}</p>
}
