"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import type Matter from "matter-js"
import { dL, FINE, focus, label, Scramble, usePrefersMotion } from "./kit"

// The full stack (old skills section plus what the automation work uses).
const TOOLS = [
  "Claude Code", "MCP", "Agentic AI", "Generative AI", "Hermes Agent", "n8n", "Cloudflare Workers", "D1", "KV",
  "GitHub Actions", "Next.js", "React", "Node.js", "JavaScript", "Python", "HTML", "CSS", "Astro", "Strapi",
  "PostgreSQL", "Prisma", "Supabase", "Firebase", "Whisper", "YOLOv8", "BLIP", "OpenCV", "TensorFlow",
  "Hugging Face", "OpenRouter", "GLM", "Gradio", "Remotion", "Twilio", "Vapi", "Shopify", "Shiprocket",
  "Meta Marketing API", "Microsoft Graph", "DataForSEO", "Resend", "SEO Tools", "Google Cloud", "Google Colab",
  "Google Antigravity", "Power BI", "Git", "GitHub", "VS Code", "Figma", "Canva", "Photoshop", "Premiere Pro",
  "CapCut", "Filmora",
]

// Simple Icons slugs for chips that have a brand mark.
const ICONS: Record<string, string> = {
  "Claude Code": "claude", n8n: "n8n", "Cloudflare Workers": "cloudflareworkers", D1: "cloudflare", KV: "cloudflare",
  "GitHub Actions": "githubactions", "Next.js": "nextdotjs", React: "react", "Node.js": "nodedotjs",
  JavaScript: "javascript", Python: "python", HTML: "html5", CSS: "css", Astro: "astro", Strapi: "strapi",
  PostgreSQL: "postgresql", Prisma: "prisma", Supabase: "supabase", Firebase: "firebase", OpenCV: "opencv",
  TensorFlow: "tensorflow", "Hugging Face": "huggingface", OpenRouter: "openrouter", Gradio: "gradio",
  Shopify: "shopify", "Meta Marketing API": "meta", Resend: "resend", "Google Cloud": "googlecloud",
  "Google Colab": "googlecolab", Git: "git", GitHub: "github", Figma: "figma",
}

// What each tool is for, for the filter row.
const CATS: Record<string, string[]> = {
  AI: ["Claude Code", "MCP", "Agentic AI", "Generative AI", "Hermes Agent", "Whisper", "YOLOv8", "BLIP", "OpenCV", "TensorFlow", "Hugging Face", "OpenRouter", "GLM", "Gradio", "Vapi", "Google Antigravity"],
  Automation: ["n8n", "Cloudflare Workers", "GitHub Actions", "Twilio", "Shopify", "Shiprocket", "Meta Marketing API", "Microsoft Graph", "Resend", "DataForSEO", "SEO Tools"],
  Web: ["Next.js", "React", "Node.js", "JavaScript", "HTML", "CSS", "Astro", "Strapi", "Git", "GitHub", "VS Code", "Google Cloud"],
  Data: ["D1", "KV", "PostgreSQL", "Prisma", "Supabase", "Firebase", "Python", "Power BI", "Google Colab"],
  Media: ["Remotion", "Figma", "Canva", "Photoshop", "Premiere Pro", "CapCut", "Filmora"],
}
const catOf = (t: string) => Object.keys(CATS).find((c) => CATS[c].includes(t))

// Where a tool shows up in the case studies. Copied from the `stack` lists in lib/work.ts
// (importing that file would ship every case study's text in this bundle); keep them in sync.
const STUDY = {
  meta: ["meta-ads-automation", "Performance Marketing Automation"],
  shop: ["ecommerce-order-automation", "E-commerce Order and Shipping Automation"],
  voice: ["ai-voice-sales-agent", "AI Sales Voice Agent and Lead Funnel"],
  seo: ["content-seo-automation", "Content and SEO Automation Engine"],
  hr: ["hr-automation-platform", "HR Automation Platform"],
  rev: ["revtrack-gst-invoicing", "RevTrack"],
} as const
const USED: Record<string, (typeof STUDY)[keyof typeof STUDY][]> = {
  "Claude Code": [STUDY.meta, STUDY.seo],
  "Meta Marketing API": [STUDY.meta],
  Whisper: [STUDY.meta],
  "Cloudflare Workers": [STUDY.shop, STUDY.voice, STUDY.seo],
  KV: [STUDY.shop],
  D1: [STUDY.voice],
  Shopify: [STUDY.shop],
  Shiprocket: [STUDY.shop],
  Resend: [STUDY.shop],
  Vapi: [STUDY.voice],
  "GitHub Actions": [STUDY.seo],
  DataForSEO: [STUDY.seo],
  "Microsoft Graph": [STUDY.hr],
  PostgreSQL: [STUDY.hr],
  "Next.js": [STUDY.rev],
}

const tone = (t: string) =>
  t === "Claude Code" || t === "n8n"
    ? "bg-[#2B3BFF] text-white border-[#2B3BFF]"
    : t === "Cloudflare Workers" || t === "Next.js" || t === "MCP" || t === "Python"
      ? "bg-[#111] text-[#F2F0EB]"
      : "bg-[#FBFAF7]"

// Icon colour follows the chip: white on the dark and blue chips, ink elsewhere.
const iconInk = (t: string) => (tone(t).includes("text-white") ? "FFFFFF" : tone(t).includes("bg-[#111]") ? "F2F0EB" : "111111")

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export default function StackPile() {
  const listRef = useRef<HTMLUListElement>(null)
  const lib = useRef<typeof Matter | null>(null)
  const reset = useRef<() => void>(() => {})
  const jump = useRef<(names: string[]) => void>(() => {})
  const wakeLoop = useRef<() => void>(() => {})
  const [live, setLive] = useState(false)
  const [cat, setCat] = useState<string | null>(null)
  const [pick, setPick] = useState<string | null>(null)
  const motion = usePrefersMotion()

  // Load matter-js only when the pile nears view.
  useEffect(() => {
    const el = listRef.current
    if (!motion || !el) return
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        lib.current = (await import("matter-js")).default
        setLive(true)
      },
      { rootMargin: "700px 0px" }, // start up before it scrolls in, so the setup cost isn't felt
    )
    io.observe(el)
    return () => io.disconnect()
  }, [motion])

  // Layout effect so words are placed before the first paint in physics mode.
  useLayoutEffect(() => {
    const M = lib.current
    const box = listRef.current
    if (!live || !M || !box) return
    const items = [...box.children] as HTMLElement[]
    const fine = matchMedia(FINE).matches
    const mouse = fine ? M.Mouse.create(box) : null
    if (mouse) {
      const wheel = (mouse as unknown as { mousewheel: EventListener }).mousewheel
      ;["wheel", "mousewheel", "DOMMouseScroll"].forEach((t) => box.removeEventListener(t, wheel))
    }

    let engine: Matter.Engine
    let bodies: Matter.Body[] = []
    let starts: { x: number; y: number; angle: number }[] = []
    let dims: { w: number; h: number }[] = [] // measured once: reading offsetWidth every frame forced a layout per chip
    let raf = 0
    let width = 0
    let visible = false
    let held = false // a finger or the mouse is down on the pile
    let last = new Float32Array(0) // last transform written per chip, so unchanged chips cost no DOM write

    const init = () => {
      const W = box.clientWidth
      const H = box.clientHeight
      width = W
      engine = M.Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: 0.001 } })
      const wall = { isStatic: true }
      M.Composite.add(engine.world, [
        M.Bodies.rectangle(W / 2, H + 25, W * 2, 50, wall),
        M.Bodies.rectangle(-25, 0, 50, H * 4, wall),
        M.Bodies.rectangle(W + 25, 0, 50, H * 4, wall),
      ])
      starts = []
      dims = items.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }))
      last = new Float32Array(items.length * 3).fill(NaN)
      bodies = items.map((el, i) => {
        const { w, h } = dims[i]
        const s = { x: rand(w / 2 + 20, W - w / 2 - 20), y: -h - i * 28, angle: rand(-0.3, 0.3) }
        starts.push(s)
        return M.Bodies.rectangle(s.x, s.y, w, h, { restitution: 0.25, friction: 0.6, frictionAir: 0.015, angle: s.angle })
      })
      M.Composite.add(engine.world, bodies)
      if (mouse) {
        M.Composite.add(engine.world, M.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2 } }))
      }
      render()
    }
    const render = () =>
      bodies.forEach((b, i) => {
        const x = b.position.x
        const y = b.position.y
        const a = b.angle
        if (last[i * 3] === x && last[i * 3 + 1] === y && last[i * 3 + 2] === a) return
        last[i * 3] = x
        last[i * 3 + 1] = y
        last[i * 3 + 2] = a
        items[i].style.transform = `translate(${x - dims[i].w / 2}px,${y - dims[i].h / 2}px) rotate(${a}rad)`
      })
    // The loop runs only while something is moving or held; once every chip is asleep it stops (a settled pile costs nothing).
    const wake = (b: Matter.Body) => M.Sleeping.set(b, false)
    const loop = () => {
      M.Engine.update(engine, 1000 / 60)
      render()
      raf = held || bodies.some((b) => !b.isSleeping) ? requestAnimationFrame(loop) : 0
    }
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop)
    }
    const teardown = () => {
      cancelAnimationFrame(raf)
      raf = 0
      M.Composite.clear(engine.world, false)
      M.Engine.clear(engine)
    }

    reset.current = () =>
      bodies.forEach((b, i) => {
        wake(b)
        M.Body.setPosition(b, starts[i])
        M.Body.setAngle(b, starts[i].angle)
        M.Body.setVelocity(b, { x: 0, y: 0 })
        M.Body.setAngularVelocity(b, 0)
      })

    // Chips in the chosen category leap out of the pile.
    jump.current = (names) =>
      bodies.forEach((b, i) => {
        if (!names.includes(TOOLS[i])) return
        wake(b)
        M.Body.setVelocity(b, { x: rand(-3, 3), y: -rand(12, 18) })
        M.Body.setAngularVelocity(b, rand(-0.1, 0.1))
      })

    const bump = (e: PointerEvent) => {
      const b = bodies[items.indexOf(e.currentTarget as HTMLElement)]
      wake(b)
      M.Body.setVelocity(b, { x: rand(-6, 6), y: -14 })
      M.Body.setAngularVelocity(b, rand(-0.2, 0.2))
    }
    if (!fine) items.forEach((el) => el.addEventListener("pointerdown", bump))

    init()
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) kick()
      else {
        cancelAnimationFrame(raf)
        raf = 0
      }
    })
    io.observe(box)
    // Anything that can move a chip wakes the loop: the pile's own pointer events, and the buttons above it.
    const down = () => {
      held = true
      kick()
    }
    const up = () => (held = false)
    box.addEventListener("pointerdown", down)
    addEventListener("pointerup", up)
    addEventListener("pointercancel", up)
    wakeLoop.current = kick

    let timer = 0
    const resize = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (Math.abs(box.clientWidth - width) <= 50) return
        teardown()
        init()
        kick()
      }, 200)
    }
    window.addEventListener("resize", resize)

    return () => {
      io.disconnect()
      clearTimeout(timer)
      box.removeEventListener("pointerdown", down)
      removeEventListener("pointerup", up)
      removeEventListener("pointercancel", up)
      window.removeEventListener("resize", resize)
      items.forEach((el) => el.removeEventListener("pointerdown", bump))
      if (mouse) {
        const m = mouse as unknown as Record<string, EventListener>
        box.removeEventListener("mousemove", m.mousemove)
        box.removeEventListener("mousedown", m.mousedown)
        box.removeEventListener("mouseup", m.mouseup)
        box.removeEventListener("touchmove", m.mousemove)
        box.removeEventListener("touchstart", m.mousedown)
        box.removeEventListener("touchend", m.mouseup)
      }
      teardown()
      reset.current = () => {}
      jump.current = () => {}
      wakeLoop.current = () => {}
    }
  }, [live])

  // A tap (not a drag) on a chip opens its card.
  const down = useRef({ x: 0, y: 0, t: 0 })
  const choose = (c: string | null) => {
    setCat(c)
    if (c) {
      jump.current(CATS[c])
      wakeLoop.current()
    }
  }
  const used = pick ? USED[pick] : undefined

  return (
    <section id="tools" className="scroll-mt-20 px-5 pt-20 md:px-12 md:pt-48">
      <Scramble as="h2" text="The tools I reach for." className={`${dL} text-center`} />
      <div role="group" aria-label="Filter tools" className="mt-8 flex flex-wrap justify-center gap-2">
        {[null, ...Object.keys(CATS)].map((c) => (
          <button
            key={c ?? "All"}
            type="button"
            aria-pressed={cat === c}
            onClick={() => choose(c)}
            className={`${label} ${focus} min-h-11 border px-4 transition-colors ${cat === c ? "border-[#2B3BFF] bg-[#2B3BFF] text-white" : "border-[#111] hover:bg-[#111] hover:text-[#F2F0EB]"}`}
          >
            {c ?? "All"}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        {live && (
          <>
            <p className={`${label} text-[#5E5B55]`}>
              <span className="hidden [@media(hover:hover)]:inline">Drag them around. Click one for where I used it.</span>
              <span className="[@media(hover:hover)]:hidden">Tap one for where I used it.</span>
            </p>
            <button
              type="button"
              onClick={() => {
                reset.current()
                wakeLoop.current()
              }}
              className={`${label} ${focus} min-h-11 border border-[#111] px-4 hover:bg-[#111] hover:text-[#F2F0EB]`}
            >
              Drop again
            </button>
          </>
        )}
      </div>
      <div className="relative mt-10">
      {pick && (
        <div
          role="dialog"
          aria-labelledby="tool-card"
          className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 z-40 w-[min(92%,440px)] -translate-x-1/2 border border-[#111] bg-[#F2F0EB] p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <p className={`${label} text-[#5E5B55]`}>{catOf(pick) ?? "Tool"}</p>
            <button type="button" onClick={() => setPick(null)} className={`${label} ${focus} -mt-3 -mr-2 min-h-11 px-2`}>
              Close
            </button>
          </div>
          <h3 id="tool-card" className="text-2xl font-semibold tracking-[-0.02em]">
            {pick}
          </h3>
          {used ? (
            <>
              <p className={`${label} mt-4 text-[#5E5B55]`}>Used in</p>
              <ul className="mt-2 border-t border-[#111]/20">
                {used.map(([slug, name]) => (
                  <li key={slug} className="border-b border-[#111]/20">
                    <Link href={`/work/${slug}`} className={`${focus} group flex min-h-11 items-center justify-between gap-4 py-2 hover:text-[#2B3BFF]`}>
                      {name}
                      <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-3 text-sm text-[#5E5B55]">Part of my everyday kit. No case study written up for it yet.</p>
          )}
        </div>
      )}
      <ul
        ref={listRef}
        aria-label="Tools"
        className={
          live
            ? "relative -mx-5 h-[110svh] min-h-[720px] overflow-hidden border-y border-[#111] md:-mx-12 md:h-svh md:min-h-[640px]"
            : // Same box as the live pile when motion is on, so going live doesn't push the page down.
              "-mx-5 flex flex-wrap content-start justify-center gap-3 border-y border-[#111] px-5 py-24 md:-mx-12 md:px-12 motion-safe:h-[110svh] motion-safe:min-h-[720px] motion-safe:overflow-hidden md:motion-safe:h-svh md:motion-safe:min-h-[640px]"
        }
      >
        {TOOLS.map((t) => (
          <li
            key={t}
            tabIndex={0}
            role="button"
            aria-pressed={pick === t}
            onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY, t: performance.now() })}
            onPointerUp={(e) => {
              const d = down.current
              if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6 && performance.now() - d.t < 350) setPick(t)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                setPick(t)
              }
            }}
            className={`${focus} border border-[#111] px-3 py-1.5 text-[clamp(0.875rem,1.7vw,1.3rem)] md:px-4 md:py-2 font-semibold whitespace-nowrap select-none transition-[opacity,box-shadow] duration-300 ${tone(t)} ${live ? "absolute top-0 left-0 cursor-grab touch-manipulation will-change-transform" : ""} ${cat && !CATS[cat].includes(t) ? "opacity-20" : ""} ${(cat && CATS[cat].includes(t)) || pick === t ? "shadow-[0_0_0_3px_#2B3BFF]" : ""}`}
          >
            {ICONS[t] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://cdn.simpleicons.org/${ICONS[t]}/${iconInk(t)}`}
                alt=""
                width={16}
                height={16}
                draggable={false}
                className="mr-2 inline-block size-[0.9em] align-[-0.1em]"
              />
            )}
            {t}
          </li>
        ))}
      </ul>
      </div>
    </section>
  )
}
