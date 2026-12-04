"use client"

import { useEffect, useRef } from "react"

// A field of small square pixels behind the page. A sparse random set glows
// faintly and twinkles; pixels near the pointer light up in the accent color,
// with some randomness so it reads as pixels rather than a spotlight, and
// fade out after it moves on. Reduced motion draws one still frame.

const CELL = 12 // grid pitch in CSS pixels
const SIZE = 8 // square size in CSS pixels
const RADIUS = 140 // pointer reach in CSS pixels
const FRAME_MS = 1000 / 40

function readColors() {
  const style = getComputedStyle(document.documentElement)
  return {
    base: style.getPropertyValue("--pixel").trim() || "#3a4f94",
    hot: style.getPropertyValue("--pixel-hot").trim() || "#f29bbe",
  }
}

export function PixelField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let colors = readColors()
    let cols = 0
    let rows = 0
    let rest = new Float32Array(0) // resting brightness, 0 for most cells
    let phase = new Float32Array(0) // twinkle offset per cell
    let grain = new Float32Array(0) // how strongly a cell answers the pointer
    let heat = new Float32Array(0) // current pointer glow, decays each frame
    const pointer = { x: -1e4, y: -1e4, active: false }
    let raf = 0
    let last = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = window.innerWidth
      const height = window.innerHeight
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / CELL)
      rows = Math.ceil(height / CELL)
      const n = cols * rows
      rest = new Float32Array(n)
      phase = new Float32Array(n)
      grain = new Float32Array(n)
      heat = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        rest[i] = Math.random() < 0.16 ? 0.1 + Math.random() * 0.22 : 0
        phase[i] = Math.random() * Math.PI * 2
        grain[i] = Math.random()
      }
    }

    function draw(time: number) {
      const offset = (CELL - SIZE) / 2
      ctx!.clearRect(0, 0, cols * CELL, rows * CELL)
      const reach = pointer.active ? RADIUS : 0
      const minCol = Math.max(0, Math.floor((pointer.x - reach) / CELL))
      const maxCol = Math.min(cols - 1, Math.floor((pointer.x + reach) / CELL))
      const minRow = Math.max(0, Math.floor((pointer.y - reach) / CELL))
      const maxRow = Math.min(rows - 1, Math.floor((pointer.y + reach) / CELL))

      // Pointer: warm the cells within reach, more in the middle.
      if (pointer.active) {
        for (let r = minRow; r <= maxRow; r++) {
          for (let c = minCol; c <= maxCol; c++) {
            const i = r * cols + c
            const dx = c * CELL + CELL / 2 - pointer.x
            const dy = r * CELL + CELL / 2 - pointer.y
            const d = Math.sqrt(dx * dx + dy * dy)
            if (d >= RADIUS || grain[i]! < 0.35) continue
            const target = (1 - d / RADIUS) ** 2 * grain[i]!
            if (target > heat[i]!) heat[i] = target
          }
        }
      }

      ctx!.fillStyle = colors.base
      for (let i = 0; i < rest.length; i++) {
        const base = rest[i]!
        if (base === 0) continue
        const twinkle = reduce.matches
          ? 1
          : 0.55 + 0.45 * Math.sin(time * 0.0009 + phase[i]!)
        ctx!.globalAlpha = base * twinkle
        ctx!.fillRect((i % cols) * CELL + offset, Math.floor(i / cols) * CELL + offset, SIZE, SIZE)
      }

      let warm = false
      ctx!.fillStyle = colors.hot
      for (let i = 0; i < heat.length; i++) {
        const h = heat[i]!
        if (h < 0.01) {
          heat[i] = 0
          continue
        }
        warm = true
        ctx!.globalAlpha = Math.min(0.45, h * 0.6)
        ctx!.fillRect((i % cols) * CELL + offset, Math.floor(i / cols) * CELL + offset, SIZE, SIZE)
        heat[i] = h * 0.93
      }
      ctx!.globalAlpha = 1
      return warm
    }

    function loop(time: number) {
      raf = 0
      if (time - last >= FRAME_MS) {
        last = time
        const warm = draw(time)
        // With reduced motion, keep drawing only while a glow is fading.
        if (reduce.matches && !warm && !pointer.active) return
      }
      if (!document.hidden) raf = requestAnimationFrame(loop)
    }

    function start() {
      if (!raf && !document.hidden) raf = requestAnimationFrame(loop)
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === "touch") return
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
      start()
    }

    function onLeave() {
      pointer.active = false
    }

    function onResize() {
      resize()
      draw(performance.now())
      start()
    }

    // Theme switches change the CSS colors; read them again.
    const observer = new MutationObserver(() => {
      colors = readColors()
      draw(performance.now())
      start()
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    resize()
    draw(performance.now())
    start()
    window.addEventListener("resize", onResize)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    document.addEventListener("visibilitychange", start)
    reduce.addEventListener("change", start)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      document.removeEventListener("visibilitychange", start)
      reduce.removeEventListener("change", start)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full print:hidden"
      // Calmer behind the text column, livelier toward the edges.
      style={{
        maskImage:
          "linear-gradient(90deg, #000, rgb(0 0 0 / 0.4) calc(50% - 22rem), rgb(0 0 0 / 0.4) calc(50% + 22rem), #000)",
      }}
    />
  )
}
