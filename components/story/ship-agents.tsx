"use client"

import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { BLUE, click, flyTo, hesitate, INK, makeAgent, makeBox, select, status, wait, type Agent } from "./agents"
import { dXL, focus, label, MOTION } from "./kit"

const WORDS = ["SHIPPING", "IS", "THE", "WORK."]
const CREW = ["Design", "Build", "Test", "Deploy"] // one agent per word
const HIDDEN = "inset(0% 100% 100% 0%)"
const SHOWN = "inset(0% 0% 0% 0%)"

// The agent finale: an Editor agent crosses out "Ideas are easy.", then four agents swarm in
// and build "SHIPPING IS THE WORK." one word each. Plays once when it scrolls into view.
export default function ShipAgents() {
  const stage = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const replay = useRef<() => void>(() => {})
  const [done, setDone] = useState(false)

  useLayoutEffect(() => {
    const el = stage.current!
    const root = layer.current!
    const idea = el.querySelector<HTMLElement>("[data-idea]")!
    const strike = el.querySelector<HTMLElement>("[data-strike]")!
    const words = [...el.querySelectorAll<HTMLElement>("[data-word]")]
    if (!matchMedia(MOTION).matches) {
      gsap.set(strike, { scaleX: 1 })
      gsap.set(idea, { opacity: 0.35 })
      setDone(true)
      return
    }
    let run = 0
    let crew: Agent[] = []

    const reset = () => {
      crew.forEach((a) => a.el.remove())
      root.replaceChildren()
      gsap.set(words, { clipPath: HIDDEN })
      gsap.set(strike, { scaleX: 0 })
      gsap.set(idea, { opacity: 1 })
    }
    reset()

    const local = (n: HTMLElement) => {
      const r = n.getBoundingClientRect()
      const s = el.getBoundingClientRect()
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }
    }

    const play = async () => {
      const id = ++run
      reset()
      setDone(false)
      const W = el.clientWidth
      const t0 = performance.now()
      status("5 agents shipping…")

      // 1. The Editor selects the idea line and strikes it out.
      const editor = makeAgent(root, "Editor", INK)
      crew = [editor]
      const eb = makeBox(root, INK)
      const ir = local(idea)
      gsap.set(editor.el, { x: -60, y: ir.y + ir.h, autoAlpha: 1 })
      await flyTo(editor, ir.x - 2, ir.y - 2, W)
      await hesitate(editor)
      if (id !== run) return
      await select(editor, eb, ir, W, 0.5)
      await click(editor, root)
      gsap.to(eb.el, { autoAlpha: 0, duration: 0.25 })
      await gsap.to(strike, { scaleX: 1, duration: 0.35, ease: "power2.inOut" })
      gsap.to(idea, { opacity: 0.35, duration: 0.4 })
      flyTo(editor, -60, ir.y - 40, W).then(() => editor.el.remove())
      if (id !== run) return

      // 2. Four agents build the line, one word each, overlapping like a team.
      await Promise.all(
        words.map(async (w, i) => {
          const a = makeAgent(root, CREW[i], i % 2 ? BLUE : INK)
          crew.push(a)
          const b = makeBox(root, a.color)
          const r = local(w)
          const fromLeft = i < 2
          await wait(i * 0.28 + Math.random() * 0.1)
          if (id !== run) return
          gsap.set(a.el, { x: fromLeft ? -60 : W + 60, y: r.y + r.h * Math.random(), autoAlpha: 1 })
          await flyTo(a, r.x - 2, r.y - 2, W)
          await hesitate(a)
          if (id !== run) return
          gsap.to(w, { clipPath: SHOWN, duration: 0.55, ease: "power2.inOut" })
          await select(a, b, r, W, 0.55)
          await click(a, root)
          gsap.to(b.el, { autoAlpha: 0, duration: 0.3, onComplete: () => b.el.remove() })
          await flyTo(a, fromLeft ? -60 : W + 60, r.y - 50, W)
          a.el.remove()
        }),
      )
      if (id !== run) return
      status(`Shipped in ${((performance.now() - t0) / 1000).toFixed(1)}s`, 3000)
      setDone(true)
    }
    replay.current = play

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        play()
      },
      { threshold: 0.6 },
    )
    io.observe(el)

    return () => {
      run++
      io.disconnect()
      gsap.killTweensOf([...words, strike, idea])
      gsap.set(words, { clearProps: "clipPath" })
      root.replaceChildren()
    }
  }, [])

  return (
    <section className="px-5 py-24 md:px-12 md:py-44">
      <h2 className="sr-only">Ideas are easy. Shipping is the work.</h2>
      <div ref={stage} aria-hidden className="relative">
        <p data-idea className="relative w-fit text-[clamp(2rem,6vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
          Ideas are easy.
          <span data-strike className="absolute top-[54%] right-[-2%] left-[-2%] h-[0.09em] origin-left scale-x-0 bg-[#111]" />
        </p>
        <p className={`${dXL} mt-4 flex flex-wrap gap-x-[0.25em] md:mt-6`}>
          {WORDS.map((w, i) => (
            <span key={w} data-word className={`inline-block ${i === WORDS.length - 1 ? "text-[#2B3BFF]" : ""}`}>
              {w}
            </span>
          ))}
        </p>
        <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden" />
      </div>
      <div className="mt-10 flex justify-end">
        {done && (
          <button
            type="button"
            onClick={() => replay.current()}
            className={`${label} ${focus} min-h-11 px-2 text-[#5E5B55] hover:text-[#2B3BFF]`}
          >
            ↻ Replay
          </button>
        )}
      </div>
    </section>
  )
}
