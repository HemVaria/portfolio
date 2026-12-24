"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { BAYER, click, flyTo, INK, makeAgent, wait, type Agent } from "./agents"
import { dL, label } from "./kit"

const SRC = "/images/portrait.webp"
const CELL = 3 // CSS px per dither dot, same as the hero shape
const PACE = 3 // how much faster the agents move here than in the hero

// The portrait as a 1-bit dither. When it scrolls in, three agents paint it on in loose strokes;
// a lens follows the pointer and shows the real photo underneath.
export default function Portrait() {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current!
    const cv = canvas.current!
    const root = layer.current!
    const g = cv.getContext("2d")!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const img = new Image()
    // The photo only starts downloading when the section is close, so it never competes with the first paint.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        img.src = SRC
      },
      { rootMargin: "900px 0px" },
    )
    near.observe(el)

    let W = 0
    let H = 0
    let lum = new Float32Array(0) // luminance per dither cell
    let paint = new Float32Array(0) // how much each cell has been painted, 0 to 1
    let grain = new Float32Array(0) // fixed noise per cell so brush edges look ragged
    let cols = 0
    let rows = 0
    const dots = document.createElement("canvas")
    const lens = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0 }
    const fill = { v: reduce ? 1 : 0 } // final pass that fills whatever the brushes missed
    let painting = false
    let started = false
    let raf = 0
    const brushes: { a: Agent; down: boolean; x: number; y: number }[] = []

    // Cover-crop source rect for the box aspect.
    const crop = () => {
      const s = Math.min(img.width / W, img.height / H)
      return { sw: W * s, sh: H * s, sx: (img.width - W * s) / 2, sy: (img.height - H * s) / 2 }
    }

    function build() {
      W = el.clientWidth
      H = el.clientHeight
      if (!W || !H || !img.complete) return
      const dpr = Math.min(devicePixelRatio, 2)
      cv.width = W * dpr
      cv.height = H * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(W / CELL)
      rows = Math.ceil(H / CELL)
      const tmp = document.createElement("canvas")
      tmp.width = cols
      tmp.height = rows
      const t = tmp.getContext("2d", { willReadFrequently: true })!
      const { sx, sy, sw, sh } = crop()
      t.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows)
      const px = t.getImageData(0, 0, cols, rows).data
      lum = new Float32Array(cols * rows)
      for (let i = 0; i < lum.length; i++) {
        const l = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255
        lum[i] = Math.min(1, Math.max(0, (l - 0.5) * 1.3 + 0.66)) // a little contrast for the dither
      }
      // ponytail: a resize mid-paint restarts the strokes' canvas; the final fill still completes it.
      paint = new Float32Array(cols * rows)
      grain = Float32Array.from({ length: cols * rows }, Math.random)
      dots.width = cols
      dots.height = rows
      paintDots()
      draw()
    }

    // Threshold the luminance; unpainted cells get a bias that keeps them paper.
    function paintDots() {
      const d = dots.getContext("2d")!
      const out = d.createImageData(cols, rows)
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const bias = (1 - Math.max(paint[i], fill.v)) * 1.1
          if (lum[i] + bias <= BAYER[(y & 7) * 8 + (x & 7)]) {
            out.data[i * 4] = out.data[i * 4 + 1] = out.data[i * 4 + 2] = 17
            out.data[i * 4 + 3] = 255
          }
        }
      d.putImageData(out, 0, 0)
    }

    // One dab of a round brush with a soft, grainy edge, in CSS px.
    function dab(px: number, py: number) {
      const rc = (Math.max(W, H) * 0.08) / CELL
      const cx = px / CELL
      const cy = py / CELL
      for (let y = Math.max(0, Math.floor(cy - rc * 1.2)); y < Math.min(rows, cy + rc * 1.2); y++)
        for (let x = Math.max(0, Math.floor(cx - rc * 1.2)); x < Math.min(cols, cx + rc * 1.2); x++) {
          const i = y * cols + x
          const v = (1.15 - Math.hypot(x - cx, y - cy) / rc) * 2.2 - grain[i] * 0.6
          if (v > paint[i]) paint[i] = Math.min(1, v)
        }
    }
    // Brushes that are down paint the whole path since the last frame, so fast moves leave no gaps.
    const tick = () => {
      for (const b of brushes) {
        const x = gsap.getProperty(b.a.el, "x") as number
        const y = gsap.getProperty(b.a.el, "y") as number
        if (b.down) {
          const steps = Math.max(1, Math.ceil(Math.hypot(x - b.x, y - b.y) / (Math.max(W, H) * 0.025)))
          for (let s = 1; s <= steps; s++) dab(b.x + ((x - b.x) * s) / steps, b.y + ((y - b.y) * s) / steps)
        }
        b.x = x
        b.y = y
      }
    }

    function draw() {
      g.clearRect(0, 0, W, H)
      g.imageSmoothingEnabled = false
      g.drawImage(dots, 0, 0, cols * CELL, rows * CELL)
      if (lens.r > 0.5) {
        const { sx, sy, sw, sh } = crop()
        g.save()
        g.beginPath()
        g.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2)
        g.clip()
        g.imageSmoothingEnabled = true
        g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H)
        g.restore()
        g.beginPath()
        g.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2)
        g.strokeStyle = "#111111"
        g.lineWidth = 1
        g.stroke()
      }
    }

    function frame() {
      raf = 0
      const k = reduce ? 1 : 0.22
      lens.x += (lens.tx - lens.x) * k
      lens.y += (lens.ty - lens.y) * k
      lens.r += (lens.tr - lens.r) * k
      const busy = painting || Math.abs(lens.tx - lens.x) + Math.abs(lens.ty - lens.y) + Math.abs(lens.tr - lens.r) > 0.3
      if (painting) paintDots()
      draw()
      if (busy) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }

    // Each agent takes a horizontal band and zigzags across it with the brush down.
    async function paintIn() {
      if (started) return
      started = true
      painting = true
      gsap.ticker.add(tick)
      kick()
      const crew = ["Sketch", "Shade", "Detail"].map((n) => makeAgent(root, n, INK))
      await Promise.all(
        crew.map(async (a, i) => {
          const b = { a, down: false, x: 0, y: 0 }
          brushes.push(b)
          const top = H * (i / 3) - H * 0.04
          const band = H / 3 + H * 0.08
          const fromLeft = i % 2 === 0
          const pts = [0, 1, 2, 3, 4].map((k) => ({
            x: W * ((k % 2 === 0) === fromLeft ? 0.06 : 0.94) + (Math.random() - 0.5) * W * 0.06,
            y: top + (band * k) / 4 + (Math.random() - 0.5) * H * 0.03,
          }))
          gsap.set(a.el, { x: fromLeft ? -40 : W + 40, y: pts[0].y, autoAlpha: 1 })
          await wait(i * 0.1)
          await flyTo(a, pts[0].x, pts[0].y, W).timeScale(PACE)
          await click(a, root).timeScale(PACE)
          b.down = true
          for (const p of pts.slice(1)) await flyTo(a, p.x, p.y, W).timeScale(PACE)
          b.down = false
          // Leaving the stage doesn't hold up the finished photo.
          flyTo(a, fromLeft ? W + 60 : -60, pts[4].y - 30, W).timeScale(PACE).then(() => a.el.remove())
        }),
      )
      gsap.to(fill, {
        v: 1,
        duration: 0.3,
        ease: "power2.inOut",
        onComplete: () => {
          painting = false
          gsap.ticker.remove(tick)
          paintDots()
          kick()
        },
      })
    }

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      lens.tx = e.clientX - r.left
      lens.ty = e.clientY - r.top
      if (lens.r < 0.5) {
        lens.x = lens.tx
        lens.y = lens.ty
      }
      lens.tr = Math.min(W, H) * (W < 500 ? 0.3 : 0.22)
      kick()
    }
    const leave = () => {
      lens.tr = 0
      kick()
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerdown", move)
    el.addEventListener("pointerleave", leave)

    // Paint it in the first time it scrolls into view.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !reduce) paintIn()
      },
      { threshold: 0.25 },
    )
    const ro = new ResizeObserver(build)
    img.onload = () => {
      build()
      ro.observe(el)
      io.observe(el)
    }

    return () => {
      near.disconnect()
      cancelAnimationFrame(raf)
      gsap.ticker.remove(tick)
      brushes.forEach((b) => gsap.killTweensOf([b.a.el, b.a.push]))
      gsap.killTweensOf(fill)
      root.replaceChildren()
      io.disconnect()
      ro.disconnect()
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerdown", move)
      el.removeEventListener("pointerleave", leave)
    }
  }, [])

  return (
    <section id="about" className="scroll-mt-20 px-5 py-20 md:grid md:grid-cols-12 md:items-end md:gap-6 md:px-12 md:py-48">
      <div className="md:col-span-5">
        <h2 className={dL}>Hi, I&apos;m Hem.</h2>
        <p className={`${label} mt-4 text-soft`}>
          <span className="[@media(hover:none)]:hidden">Move over the photo.</span>
          <span className="hidden [@media(hover:none)]:inline">Touch the photo.</span>
        </p>
      </div>
      <div
        ref={box}
        className="relative mt-10 aspect-square w-full cursor-none touch-pan-y select-none md:col-span-6 md:col-start-7 md:mt-0 md:max-h-[80vh]"
      >
        <canvas ref={canvas} role="img" aria-label="Portrait of Hem Varia" className="absolute inset-0 size-full" />
        <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
      </div>
    </section>
  )
}
