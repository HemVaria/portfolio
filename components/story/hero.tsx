"use client"

import { useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import AgentBuild from "./agents"
import { CalBookingButton } from "@/components/cal-booking"
import { CAL_LINK } from "@/lib/site"
import { book, dXL, FINE, focus, label, outline, Scramble, useMedia, usePrefersMotion } from "./kit"

const CELL = 24

// three.js is the biggest script on the page and the sphere isn't needed for first paint, so it loads after hydration.
const Morph = dynamic(() => import("./morph"), { ssr: false })


export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const motion = usePrefersMotion()
  const trail = useMedia(FINE) && motion

  useEffect(() => {
    const sec = ref.current
    const cv = canvasRef.current
    if (!trail || !sec || !cv) return
    const g = cv.getContext("2d")!
    const dpr = Math.min(devicePixelRatio, 2)
    let W = 0
    let H = 0
    const size = () => {
      W = sec.clientWidth
      H = sec.clientHeight
      cv.width = W * dpr
      cv.height = H * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()

    const cells = new Map<string, { x: number; y: number; life: number }>()
    let prev: [number, number] | null = null
    let raf = 0
    let last = 0

    const light = (x: number, y: number) => cells.set(`${x},${y}`, { x, y, life: 1 })
    // Bresenham, so fast moves leave a continuous trail.
    const line = (x0: number, y0: number, x1: number, y1: number) => {
      const dx = Math.abs(x1 - x0)
      const dy = -Math.abs(y1 - y0)
      const sx = x0 < x1 ? 1 : -1
      const sy = y0 < y1 ? 1 : -1
      let err = dx + dy
      for (;;) {
        light(x0, y0)
        if (x0 === x1 && y0 === y1) break
        const e2 = 2 * err
        if (e2 >= dy) {
          err += dy
          x0 += sx
        }
        if (e2 <= dx) {
          err += dx
          y0 += sy
        }
      }
    }
    const draw = (now: number) => {
      const dt = now - last
      last = now
      g.clearRect(0, 0, W, H)
      g.fillStyle = "#111111"
      for (const [k, c] of cells) {
        c.life -= dt / 450
        if (c.life <= 0) {
          cells.delete(k)
          continue
        }
        g.globalAlpha = c.life * 0.85
        g.fillRect(c.x * CELL + 1, c.y * CELL + 1, CELL - 2, CELL - 2)
      }
      raf = cells.size ? requestAnimationFrame(draw) : 0
    }
    const move = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect()
      const cx = Math.floor((e.clientX - r.left) / CELL)
      const cy = Math.floor((e.clientY - r.top) / CELL)
      if (prev) line(prev[0], prev[1], cx, cy)
      else light(cx, cy)
      prev = [cx, cy]
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(draw)
      }
    }
    const leave = () => (prev = null)
    const detach = () => {
      sec.removeEventListener("pointermove", move)
      sec.removeEventListener("pointerleave", leave)
      prev = null
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        sec.addEventListener("pointermove", move)
        sec.addEventListener("pointerleave", leave)
      } else detach()
    })
    io.observe(sec)
    window.addEventListener("resize", size)
    return () => {
      io.disconnect()
      detach()
      window.removeEventListener("resize", size)
      cancelAnimationFrame(raf)
    }
  }, [trail])

  return (
    <section
      ref={ref}
      className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-[linear-gradient(#DCDCD866_1px,transparent_1px),linear-gradient(90deg,#DCDCD866_1px,transparent_1px)] bg-[size:24px_24px] px-5 pt-20 pb-8 md:block md:h-svh md:min-h-[600px] md:p-0"
    >
      <AgentBuild />
      {trail && <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />}
      <Scramble
        as="h1"
        agent="Content"
        text="Hem Varia"
        trigger="load"
        className={`${dXL} relative z-10 max-md:text-[27vw] md:pointer-events-none md:absolute md:bottom-[5vh] md:left-12 md:whitespace-nowrap`}
      />
      <div className="z-[5] h-[34svh] max-md:order-2 md:absolute md:top-20 md:right-0 md:h-[58%] md:w-[44%]">
        <Morph className="h-full" />
      </div>
      <div className="relative z-10 flex flex-col gap-5 max-md:order-1 max-md:mt-6 md:absolute md:top-[16vh] md:left-12 md:w-[30ch]">
        <p className={`${label} text-soft`}>AI automation engineer · Vadodara, IN</p>
        <p
          data-agent="Reports"
          className="w-fit text-[clamp(1.375rem,2.3vw,2.125rem)] leading-[1.12] font-medium tracking-[-0.025em]"
        >
          I build AI tools and automation that take slow, repeated work off people&apos;s hands.
        </p>
        {/* Proof, from the live case studies in lib/work.ts. Keep it to true, current facts. */}
        <p className="max-w-[44ch] text-[15px] leading-normal text-soft">
          <span className="text-ink">Live now:</span> e-commerce orders that ship themselves, with invoices and
          tracking done, and GST invoicing for small businesses.
        </p>
        <div data-agent="Follow-up" className="flex flex-col gap-2 md:flex-row">
          <span data-point="Follow-up" className="flex flex-col">
            <CalBookingButton calLink={CAL_LINK} className={book}>
              Book a call
            </CalBookingButton>
          </span>
          <a href="#work" className={outline}>
            See projects ↓
          </a>
        </div>
        <a href="/services/white-label-agencies" className={`${focus} inline-flex min-h-11 items-center gap-2 text-[15px] text-soft underline decoration-ink/30 underline-offset-4 hover:decoration-ink`}>
          Agencies: I build AI and web projects under your name <span aria-hidden>→</span>
        </a>
      </div>
    </section>
  )
}
