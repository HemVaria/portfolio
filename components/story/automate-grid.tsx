"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { BLUE, click, dodge, flyTo, hesitate, INK, makeAgent, makeBox, select, status, wait, type Rect } from "./agents"
import { dL, focus, label, MOTION } from "./kit"

// Card text on the belt, and the agent that takes that task. From the "I automate" list.
const TASKS = [
  { card: "IG reply", agent: "IG replies" },
  { card: "ad report", agent: "Meta Ads" },
  { card: "invoice", agent: "Invoices" },
  { card: "shipping", agent: "Shipping" },
  { card: "candidate", agent: "Recruiting" },
  { card: "drip email", agent: "Drip emails" },
  { card: "lead", agent: "Lead magnets" },
  { card: "follow-up", agent: "Follow-ups" },
  { card: "blog post", agent: "Blog posts" },
  { card: "SEO brief", agent: "SEO research" },
]
const SPAWN_MS = 260 // a new task arrives this often, all day
const HAND_MS = 900 // a person does one task at a time
const MAX_QUEUE = 140

type By = "hand" | "agent" | "you"
type Task = { x: number; y: number; tx: number; ty: number; k: number; done: "" | By; s: number; claimed: boolean }
type Crew = {
  claim: (k: number) => (Rect & { task: Task }) | null
  grab: (t: Task) => void
  release: () => void
  idle: (i: number) => { x: number; y: number }
  take: (r: Rect) => void
}

// Tasks stream in and pile up at a person's desk. Visitors pick tasks to automate (one agent per task),
// or drag a selection over the pile, or tap a card, to clear work themselves.
export default function AutomateGrid() {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const crewApi = useRef<Crew | null>(null)
  const pickedRef = useRef<number[]>([])
  const asked = useRef(false)
  const [auto, setAuto] = useState(false)
  const [picked, setPicked] = useState<number[]>([])
  const [choice, setChoice] = useState<number[]>([0, 2, 3])
  const [ask, setAsk] = useState(false)
  const [counts, setCounts] = useState({ waiting: 0, hand: 0, agent: 0, you: 0 })

  useEffect(() => {
    const el = box.current!
    const cv = canvas.current!
    const g = cv.getContext("2d")!
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0
    let H = 0
    let cw = 64 // card size
    let ch = 26
    let lane = 0
    let station = 0
    let perCol = 3
    const queue: Task[] = []
    const flying: Task[] = []
    // Each task keeps its slot in the pile until it leaves, so the pile never reshuffles.
    const used: boolean[] = []
    const tally = { hand: 0, agent: 0, you: 0 }
    let lastSpawn = 0
    let lastServe = 0
    let last = performance.now()
    let raf = 0
    let visible = false

    const slot = (t: Task) => {
      t.tx = station - 24 - (Math.floor(t.s / perCol) + 1) * (cw + 3)
      t.ty = lane - (t.s % perCol) * (ch + 3)
    }
    const take = () => {
      let s = 0
      while (used[s]) s++
      used[s] = true
      return s
    }
    const finish = (t: Task, by: By) => {
      queue.splice(queue.indexOf(t), 1)
      used[t.s] = false
      t.done = by
      t.tx = W + cw
      t.ty = lane
      flying.push(t)
    }
    const settled = (t: Task) => Math.abs(t.x - t.tx) < 2 && Math.abs(t.y - t.ty) < 2

    const layout = () => {
      W = el.clientWidth
      H = el.clientHeight
      const dpr = Math.min(devicePixelRatio, 2)
      cv.width = W * dpr
      cv.height = H * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      cw = W < 640 ? 74 : 104 // fits "✓ drip email"
      ch = W < 640 ? 20 : 26
      lane = H * 0.72
      station = W * (W < 640 ? 0.62 : 0.6)
      perCol = Math.max(3, Math.floor((lane - 40) / (ch + 3)))
      queue.forEach(slot)
    }

    crewApi.current = {
      // The nearest settled card of this task that no other agent has taken.
      claim: (k) => {
        const t = queue.filter((t) => t.k === k && !t.claimed && settled(t)).sort((a, b) => a.s - b.s)[0]
        if (!t) return null
        t.claimed = true
        return { task: t, x: t.tx - 4, y: t.ty - 4, w: cw + 8, h: ch + 8 }
      },
      grab: (t) => queue.includes(t) && finish(t, "agent"),
      release: () => queue.forEach((t) => (t.claimed = false)),
      // Each agent waits in its own cell of a 3-wide grid beside the desk so name tags never stack.
      idle: (i) => ({
        x: station + 24 + (i % 3) * Math.min(100, (W - station - 70) / 3) + Math.random() * 10,
        y: lane - ch * 2.5 - Math.floor(i / 3) * 34 - Math.random() * 8,
      }),
      // The visitor's own selection: every card it touches (or the one card under a tap) is done.
      take: (r) => {
        for (const t of queue.filter((t) => t.x < r.x + r.w && t.x + cw > r.x && t.y < r.y + r.h && t.y + ch > r.y)) finish(t, "you")
      },
    }

    function step(now: number) {
      const dt = Math.min(now - last, 50)
      last = now
      // Arrivals
      if (now - lastSpawn > SPAWN_MS && queue.length < MAX_QUEUE) {
        lastSpawn = now
        const t: Task = { x: -cw, y: lane, tx: 0, ty: 0, k: Math.floor(Math.random() * TASKS.length), done: "", s: take(), claimed: false }
        queue.push(t)
        slot(t)
      }
      // The person at the desk takes the nearest card no agent is on, one at a time
      const next = queue.filter((t) => !t.claimed).sort((a, b) => a.s - b.s)[0]
      if (next && now - lastServe > HAND_MS) {
        lastServe = now
        finish(next, "hand")
      }
      // Motion: ease toward targets; finished tasks race off to the right
      const k = Math.min(1, dt / 120)
      for (const t of [...queue, ...flying]) {
        t.x += (t.tx - t.x) * k
        t.y += (t.ty - t.y) * k
      }
      for (let i = flying.length - 1; i >= 0; i--)
        if (flying[i].x > W) {
          tally[flying[i].done as By]++
          flying.splice(i, 1)
        }
    }

    function draw() {
      g.clearRect(0, 0, W, H)
      // belt
      g.fillStyle = INK
      g.fillRect(0, lane + ch + 6, W, 1)
      // desk
      g.fillRect(station - 6, lane - ch * 2.2, 12, ch * 3.2 + 6)
      g.font = `500 ${W < 640 ? 9 : 11}px ui-monospace, monospace`
      g.textBaseline = "middle"
      g.fillText("BY HAND", station - 6, lane - ch * 2.2 - 12)
      const auto = pickedRef.current
      for (const t of [...queue, ...flying]) {
        const name = TASKS[t.k].card
        if (t.done) {
          g.fillStyle = t.done === "hand" ? INK : BLUE
          g.fillRect(t.x, t.y, cw, ch)
          g.fillStyle = "#FFFFFF"
          g.fillText(`✓ ${name}`, t.x + 6, t.y + ch / 2 + 1)
          continue
        }
        g.fillStyle = "#FBFAF7"
        g.fillRect(t.x, t.y, cw, ch)
        g.strokeStyle = INK
        g.strokeRect(t.x + 0.5, t.y + 0.5, cw - 1, ch - 1)
        // A blue mark on cards an agent will take
        const mine = auto.includes(t.k)
        if (mine) {
          g.fillStyle = BLUE
          g.fillRect(t.x + 5, t.y + ch / 2 - 2, 4, 4)
        }
        g.fillStyle = INK
        g.fillText(name, t.x + (mine ? 13 : 6), t.y + ch / 2 + 1)
      }
    }

    let lastCount = 0
    function frame(now: number) {
      raf = 0
      step(now)
      draw()
      if (now - lastCount > 150) {
        lastCount = now
        setCounts({ waiting: queue.length, ...tally })
      }
      if (visible) raf = requestAnimationFrame(frame)
    }

    let askTimer = 0
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        last = performance.now()
        if (visible && !raf && !reduce) raf = requestAnimationFrame(frame)
        // First time the section is in view: let the pile grow a moment, then invite the visitor to automate it.
        clearTimeout(askTimer)
        if (visible && !asked.current && !reduce)
          askTimer = window.setTimeout(() => {
            asked.current = true
            if (!pickedRef.current.length) setAsk(true)
          }, 2500)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    const ro = new ResizeObserver(() => {
      layout()
      if (reduce) draw()
    })
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(askTimer)
      io.disconnect()
      ro.disconnect()
      crewApi.current = null
    }
  }, [])

  // One agent per picked task keeps selecting its cards and clicking them away.
  useEffect(() => {
    const root = layer.current!
    if (!auto || !picked.length || !matchMedia(MOTION).matches) return
    const W = root.clientWidth
    let alive = true
    const crew = picked.map((k, i) => makeAgent(root, TASKS[k].agent, i % 2 ? BLUE : INK))
    const boxes = crew.map((a) => makeBox(root, a.color))
    const undodge = dodge(box.current!, () => crew)
    status(`${crew.length} agent${crew.length === 1 ? "" : "s"} clearing the pile`)

    crew.forEach(async (a, i) => {
      const b = boxes[i]
      gsap.set(a.el, { x: W + 40, y: 30 + i * 46, autoAlpha: 1 })
      await wait(i * 0.25)
      while (alive) {
        const r = crewApi.current?.claim(picked[i])
        if (!r) {
          const p = crewApi.current?.idle(i) ?? { x: W - 80, y: 40 }
          await flyTo(a, p.x, p.y, W)
          await wait(0.4 + Math.random() * 0.4)
          continue
        }
        await flyTo(a, r.x, r.y, W)
        if (!alive) return
        await hesitate(a)
        await select(a, b, r, W, 0.3)
        if (!alive) return
        await click(a, root)
        crewApi.current?.grab(r.task)
        gsap.to(b.el, { autoAlpha: 0, duration: 0.2 })
      }
    })

    return () => {
      alive = false
      status(null)
      crewApi.current?.release()
      undodge()
      crew.forEach((a, i) => {
        gsap.killTweensOf([a.el, a.push, boxes[i].el])
        gsap.to(boxes[i].el, { autoAlpha: 0, duration: 0.2, onComplete: () => boxes[i].el.remove() })
        flyTo(a, W + 60, (gsap.getProperty(a.el, "y") as number) - 40, W).then(() => a.el.remove())
      })
    }
  }, [auto, picked])

  // Drag a selection box over the pile (or tap a card) to clear those cards yourself.
  useEffect(() => {
    const el = box.current!
    const cv = canvas.current!
    const sel = makeBox(layer.current!, BLUE)
    let start: { x: number; y: number } | null = null
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const rect = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
      x: Math.min(a.x, b.x),
      y: Math.min(a.y, b.y),
      w: Math.abs(b.x - a.x),
      h: Math.abs(b.y - a.y),
    })
    const down = (e: PointerEvent) => {
      if (e.target !== cv || e.button > 0) return
      start = at(e)
      cv.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!start) return
      const r = rect(start, at(e))
      if (r.w + r.h < 8) return
      gsap.set(sel.el, { x: r.x, y: r.y, width: r.w, height: r.h, autoAlpha: 1 })
      sel.size.textContent = `${Math.round(r.w)} × ${Math.round(r.h)}`
    }
    const up = (e: PointerEvent) => {
      if (!start) return
      const p = at(e)
      const r = rect(start, p)
      start = null
      gsap.to(sel.el, { autoAlpha: 0, duration: 0.2 })
      crewApi.current?.take(r.w + r.h < 8 ? { x: p.x, y: p.y, w: 1, h: 1 } : r)
    }
    const cancel = () => {
      start = null
      gsap.set(sel.el, { autoAlpha: 0 })
    }
    cv.addEventListener("pointerdown", down)
    cv.addEventListener("pointermove", move)
    cv.addEventListener("pointerup", up)
    cv.addEventListener("pointercancel", cancel)
    return () => {
      cv.removeEventListener("pointerdown", down)
      cv.removeEventListener("pointermove", move)
      cv.removeEventListener("pointerup", up)
      cv.removeEventListener("pointercancel", cancel)
      sel.el.remove()
    }
  }, [])

  useEffect(() => {
    if (ask && popup.current && matchMedia(MOTION).matches)
      gsap.from(popup.current, { y: 16, opacity: 0, duration: 0.4, ease: "power3.out" })
  }, [ask])

  // The switch opens the picker; turning it off sends the agents home.
  const toggle = () => {
    if (auto) {
      pickedRef.current = []
      setPicked([])
      setAuto(false)
    } else setAsk(true)
  }
  const send = () => {
    pickedRef.current = choice
    setPicked(choice)
    setAuto(true)
    setAsk(false)
  }
  const pick = (k: number) => setChoice((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]))

  return (
    <section className="px-5 py-16 md:px-12 md:py-32">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className={dL}>Same task, all day.</h2>
          <p className="mt-4 max-w-[36ch] text-[#5E5B55]">Work keeps arriving. Done by hand, it piles up. Pick what to automate, or drag over the pile to clear it yourself.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={auto}
          onClick={toggle}
          className={`${focus} group flex min-h-11 items-center gap-4 self-start md:self-end`}
        >
          <span className={`${label}`}>Automation</span>
          <span
            aria-hidden
            className={`relative h-9 w-[4.5rem] border-2 border-[#111] transition-colors duration-300 ${auto ? "bg-[#2B3BFF]" : "bg-[#FBFAF7]"}`}
          >
            <span
              className={`absolute top-1 left-1 size-6 transition-transform duration-300 ease-[cubic-bezier(.7,0,.2,1)] ${auto ? "translate-x-9 bg-white" : "bg-[#111]"}`}
            />
          </span>
          <span className={`${label} w-[3ch] ${auto ? "text-[#2B3BFF]" : ""}`}>{auto ? "On" : "Off"}</span>
        </button>
      </div>

      <div ref={box} className="relative mt-8 h-[38vh] min-h-[260px] border-y border-[#111] md:mt-10 md:h-[46vh] md:min-h-[320px]">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full cursor-crosshair touch-pan-y" />
        <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
        {ask && (
          <div
            ref={popup}
            role="dialog"
            aria-labelledby="automate-title"
            className="absolute top-3 right-0 left-0 z-30 border border-[#111] bg-[#F2F0EB] p-5 md:top-6 md:right-6 md:left-auto md:w-[440px]"
          >
            <div className="flex items-start justify-between gap-4">
              <p className={`${label} text-[#5E5B55]`}>Work is piling up</p>
              <button type="button" onClick={() => setAsk(false)} className={`${label} ${focus} -mt-3 -mr-2 min-h-11 px-2`}>
                Not now
              </button>
            </div>
            <h3 id="automate-title" className="text-xl font-semibold tracking-[-0.02em] md:text-2xl">
              Pick what to automate.
            </h3>
            <div className="mt-1 flex items-center justify-between gap-4">
              <p className="text-sm text-[#5E5B55]">Pick as many as you like. Each one gets its own agent.</p>
              <button
                type="button"
                onClick={() => setChoice(choice.length === TASKS.length ? [] : TASKS.map((_, k) => k))}
                className={`${label} ${focus} -mr-2 min-h-11 shrink-0 px-2 hover:text-[#2B3BFF]`}
              >
                {choice.length === TASKS.length ? "Clear" : "All"}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {TASKS.map((t, k) => {
                const on = choice.includes(k)
                return (
                  <button
                    key={t.card}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(k)}
                    className={`${label} ${focus} min-h-10 border px-3 transition-colors ${on ? "border-[#2B3BFF] bg-[#2B3BFF] text-white" : "border-[#111] hover:bg-[#111] hover:text-[#F2F0EB]"}`}
                  >
                    {on && "✓ "}
                    {t.agent}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              disabled={!choice.length}
              onClick={send}
              className={`${label} ${focus} mt-5 flex min-h-11 w-full items-center justify-between bg-[#111] px-5 text-[#F2F0EB] transition-colors enabled:hover:bg-[#2B3BFF] disabled:opacity-30`}
            >
              Send {choice.length} agent{choice.length === 1 ? "" : "s"} <span aria-hidden>→</span>
            </button>
          </div>
        )}
      </div>
      <dl className={`${label} mt-4 flex flex-wrap gap-x-8 gap-y-2`}>
        <div className="flex gap-2">
          <dt className="text-[#5E5B55]">Waiting</dt>
          <dd>{counts.waiting}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-[#5E5B55]">Done by hand</dt>
          <dd>{counts.hand}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-[#2B3BFF]">Done by agents</dt>
          <dd>{counts.agent}</dd>
        </div>
        {counts.you > 0 && (
          <div className="flex gap-2">
            <dt className="text-[#2B3BFF]">Cleared by you</dt>
            <dd>{counts.you}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
