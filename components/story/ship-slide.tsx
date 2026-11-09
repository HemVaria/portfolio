"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { BLUE, click, flyTo, hesitate, makeAgent, status, wait } from "./agents"
import { dM, focus, label, MOTION } from "./kit"

const KNOB = 80 // px
const PLACEHOLDER = "an agent that answers my DMs"

// Nose to the right, a lighter fold along the keel.
const PLANE = [
  "#...........",
  "####........",
  "#######.....",
  "##########..",
  "############",
  "..#########.",
  "....######..",
  "......###...",
]

function Plane() {
  return (
    <svg width={36} height={24} viewBox="0 0 12 8" shapeRendering="crispEdges" aria-hidden>
      {PLANE.flatMap((row, y) =>
        [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)),
      )}
    </svg>
  )
}

const deliver = (text: string) => dispatchEvent(new CustomEvent("agents:idea", { detail: { text } }))

// One compact strip: type the idea at a terminal prompt (or press Enter), slide the plane to ship it,
// and a Courier agent carries it down to the footer, where it is attached to the WhatsApp link.
export default function ShipSlide() {
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLButtonElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const trail = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLElement | null>(null)
  const drag = useRef<{ dx: number; last: number } | null>(null)
  const alive = useRef(true)
  const [idea, setIdea] = useState("")
  const [phase, setPhase] = useState<"idle" | "shipping" | "delivered">("idle")
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      layer.current?.remove()
    }
  }, [])

  const motion = () => matchMedia(MOTION).matches
  const max = () => track.current!.clientWidth - KNOB
  const slide = (x: number) => {
    gsap.set(knob.current, { x })
    gsap.set(fill.current, { scaleX: (x + KNOB) / track.current!.clientWidth })
  }
  const puff = (x: number) => {
    if (!motion()) return
    const s = document.createElement("span")
    s.className = "absolute top-1/2 size-1.5 bg-[#2B3BFF]"
    s.style.left = `${x}px`
    s.style.marginTop = `${(Math.random() - 0.5) * 16 - 3}px`
    trail.current!.append(s)
    gsap.to(s, { opacity: 0, x: -18 - Math.random() * 22, duration: 0.6, ease: "power1.out", onComplete: () => s.remove() })
  }
  const snapBack = () => {
    gsap.to(knob.current, { x: 0, duration: 0.35, ease: "power3.out" })
    gsap.to(fill.current, { scaleX: KNOB / track.current!.clientWidth, duration: 0.35, ease: "power3.out" })
  }

  // The Courier picks the idea up at the end of the track and flies it down toward the footer.
  const courier = async (name: string) => {
    if (!motion()) return
    const tr = track.current!.getBoundingClientRect()
    const host = document.createElement("div")
    host.className = "pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    document.body.append(host)
    layer.current = host
    const a = makeAgent(host, "Courier", BLUE)
    const chip = document.createElement("span")
    chip.className = "absolute top-12 left-3 max-w-[16rem] truncate bg-[#111] px-2 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap text-[#F2F0EB] uppercase"
    chip.textContent = name
    a.el.append(chip)
    gsap.set(a.el, { x: tr.right - 40, y: tr.top + tr.height / 2, autoAlpha: 1 })
    await hesitate(a)
    await click(a, host)
    const footer = document.getElementById("talk")
    const y = footer ? Math.min(footer.getBoundingClientRect().top + 160, innerHeight + 80) : innerHeight + 80
    await flyTo(a, innerWidth * 0.4, y, innerWidth)
    host.remove()
    layer.current = null
  }

  const ship = async () => {
    const name = idea.trim()
    if (!name) {
      input.current?.focus()
      if (motion()) gsap.fromTo(box.current, { x: -6 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" })
      snapBack()
      return
    }
    setPhase("shipping")
    const lines = [`building "${name.toLowerCase()}"…`, "checks passed", "live ✓"]
    lines.forEach((_, i) => setTimeout(() => alive.current && setLog(lines.slice(0, i + 1)), i * 450))

    // Finish the slide, then the plane flies off the end of the track trailing pixels.
    const go = { x: gsap.getProperty(knob.current, "x") as number }
    if (motion()) {
      await new Promise<void>((res) =>
        gsap.to(go, {
          x: max() + KNOB + 60,
          duration: 0.7,
          ease: "power2.in",
          onUpdate: () => {
            slide(go.x)
            puff(Math.min(go.x, max()))
          },
          onComplete: res,
        }),
      )
      gsap.set(fill.current, { scaleX: 1 })
    } else {
      slide(max())
    }
    if (!alive.current) return
    status("Shipped by you ✓", 2500)
    await courier(name)
    if (!alive.current) return
    deliver(name)
    await wait(0.2)
    if (alive.current) setPhase("delivered")
  }

  const again = () => {
    setPhase("idle")
    setLog([])
    setIdea("")
    deliver("")
    gsap.set(knob.current, { x: 0 })
    gsap.set(fill.current, { scaleX: KNOB / track.current!.clientWidth })
    input.current?.focus()
  }

  const toFooter = () => (window.lenis ? window.lenis.scrollTo("#talk", { offset: -80 }) : document.getElementById("talk")?.scrollIntoView({ behavior: "smooth" }))

  return (
    <section className="px-5 py-12 md:px-12 md:py-20">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className={dM}>Your turn.</h2>
        <p className={`${label} text-[#5E5B55]`}>Type it. Slide it. An agent delivers it.</p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-12">
        <div
          ref={box}
          className="bg-[#111] px-5 py-4 font-mono text-[#F2F0EB] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#2B3BFF] md:col-span-7 min-w-0"
        >
          <label htmlFor="ship-idea" className="sr-only">
            Your idea
          </label>
          <div className="flex items-baseline gap-2 text-base md:text-lg">
            <span aria-hidden className="text-[#2B3BFF]">
              &gt;
            </span>
            <span aria-hidden>ship</span>
            <span aria-hidden>&quot;</span>
            <input
              ref={input}
              id="ship-idea"
              value={idea}
              disabled={phase !== "idle"}
              onChange={(e) => setIdea(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && phase === "idle" && ship()}
              maxLength={40}
              placeholder={PLACEHOLDER}
              autoComplete="off"
              enterKeyHint="send"
              className="min-w-0 flex-1 bg-transparent caret-[#2B3BFF] outline-none placeholder:text-[#F2F0EB]/35"
            />
            <span aria-hidden>&quot;</span>
          </div>
          <ol aria-live="polite" className="mt-3 min-h-[3.4rem] space-y-0.5 text-[11px] tracking-[0.14em] text-[#F2F0EB]/60 uppercase">
            {log.map((l) => (
              <li key={l} className={l.endsWith("✓") ? "text-[#8E99FF]" : ""}>
                {l}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-3 md:col-span-5">
          <div ref={track} className="relative h-14 overflow-hidden border border-[#111] bg-[#FBFAF7] select-none">
            <div ref={fill} aria-hidden className="absolute inset-0 origin-left bg-[#2B3BFF]" style={{ transform: `scaleX(${KNOB / 400})` }} />
            <div ref={trail} aria-hidden className="absolute inset-0" />
            <span className={`${label} pointer-events-none absolute inset-0 flex items-center justify-center pl-16 ${phase === "idle" ? "" : "text-white"}`}>
              {phase === "idle" ? "Slide to ship →" : phase === "shipping" ? "Shipping…" : "Shipped ✓"}
            </span>
            <button
              ref={knob}
              type="button"
              aria-label="Slide to ship, or press Enter"
              disabled={phase !== "idle"}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                drag.current = { dx: e.clientX - (gsap.getProperty(knob.current, "x") as number), last: 0 }
              }}
              onPointerMove={(e) => {
                const d = drag.current
                if (!d) return
                const x = Math.min(max(), Math.max(0, e.clientX - d.dx))
                slide(x)
                if (Math.abs(x - d.last) > 12) {
                  d.last = x
                  puff(x)
                }
              }}
              onPointerUp={() => {
                if (!drag.current) return
                drag.current = null
                const x = gsap.getProperty(knob.current, "x") as number
                if (x >= max() * 0.92) ship()
                else snapBack()
              }}
              onPointerCancel={() => {
                drag.current = null
                snapBack()
              }}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && phase === "idle") {
                  e.preventDefault()
                  ship()
                }
              }}
              className={`${focus} absolute top-0 left-0 z-10 flex h-full cursor-grab touch-none items-center justify-center bg-[#111] text-[#F2F0EB] active:cursor-grabbing disabled:cursor-default`}
              style={{ width: KNOB }}
            >
              <Plane />
            </button>
          </div>

          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
            {phase === "delivered" ? (
              <>
                <button type="button" onClick={again} className={`${label} ${focus} min-h-11 px-1 text-[#5E5B55] hover:text-[#2B3BFF]`}>
                  ↻ Ship another
                </button>
                <button type="button" onClick={toFooter} className={`${label} ${focus} min-h-11 px-1 hover:text-[#2B3BFF]`}>
                  Delivered to the footer ↓
                </button>
              </>
            ) : (
              <p className={`${label} text-[#5E5B55]`}>{phase === "idle" ? "Or press Enter." : "In flight…"}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
