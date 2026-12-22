"use client"

import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"
import { FINE, focus, label, MOTION } from "./kit"

gsap.registerPlugin(MotionPathPlugin)

export const INK = "#111111"
const SIGNAL = "#FA4616" // --color-signal; only the agent that points at the booking button wears it
const ARROW = "M0 0 L0 19 L5 14.6 L8.6 22.6 L11.6 21.2 L8.1 13.4 L15 13.4 Z"
const HIDDEN = "inset(0% 100% 100% 0%)"
const SHOWN = "inset(0% 0% 0% 0%)"

export type Rect = { x: number; y: number; w: number; h: number }

// 8x8 Bayer matrix: the ordered dither used by the hero shape, the portrait and the agent reveal.
export const BAYER = (() => {
  const b2 = (x: number, y: number) => ((x & 1) * 2 + (y & 1) * 3) % 4
  const m: number[] = []
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) m.push((b2(x >> 2, y >> 2) + b2(x >> 1, y >> 1) * 4 + b2(x, y) * 16 + 0.5) / 64)
  return m
})()

export type Agent = { el: HTMLElement; push: HTMLElement; tag: HTMLElement; color: string }
export type Box = { el: HTMLElement; size: HTMLElement }

// Shown in the navbar status pill; null puts "Available for projects" back.
export const status = (text: string | null, ttl?: number) => dispatchEvent(new CustomEvent("agents:status", { detail: { text, ttl } }))

export const wait = (s: number) => new Promise<void>((r) => gsap.delayedCall(s, r))
const pos = (a: Agent) => ({ x: gsap.getProperty(a.el, "x") as number, y: gsap.getProperty(a.el, "y") as number })

export function makeAgent(root: HTMLElement, name: string, color: string): Agent {
  const el = document.createElement("div")
  el.className = "absolute top-0 left-0"
  el.style.visibility = "hidden"
  el.innerHTML = `<div class="relative" style="transform-origin:0 0"><svg width="16" height="23" viewBox="-1 -1 17 25" style="display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))"><path d="${ARROW}" fill="${color}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><span data-tag class="absolute top-5 left-3 px-2 py-0.5 font-mono text-[10px] tracking-wider whitespace-nowrap uppercase" style="background:${color};color:${color === INK ? "#fff" : INK}">${name}</span></div>`
  root.append(el)
  const push = el.firstElementChild as HTMLElement
  return { el, push, tag: push.querySelector<HTMLElement>("[data-tag]")!, color }
}

export function makeBox(root: HTMLElement, color: string): Box {
  const el = document.createElement("div")
  el.className = "absolute top-0 left-0"
  el.style.cssText += `visibility:hidden;border:1.5px solid ${color};background:${color}12`
  const corner = (v: string, h: string) =>
    `<span style="position:absolute;${v}:-4px;${h}:-4px;width:7px;height:7px;background:#fff;border:1.5px solid ${color}"></span>`
  // The size label sits bottom left: the cursor finishes the drag at the bottom right.
  el.innerHTML =
    corner("top", "left") + corner("top", "right") + corner("bottom", "left") + corner("bottom", "right") +
    `<span data-size class="absolute top-full left-0 mt-2 px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap" style="background:${color};color:${color === INK ? "#fff" : INK}"></span>`
  root.append(el)
  return { el, size: el.querySelector<HTMLElement>("[data-size]")! }
}

// Near the right edge the name tag flips to the left of the arrow so it never runs off or covers the box label.
const flipTag = (a: Agent, w: number) => {
  const left = pos(a).x > w - 150
  a.tag.style.left = left ? "auto" : ""
  a.tag.style.right = left ? "4px" : ""
}

// Human-ish flight: a curved spline through a sideways midpoint, a small overshoot past the target, then a settle.
export function flyTo(a: Agent, x: number, y: number, w: number) {
  const p = pos(a)
  const dx = x - p.x
  const dy = y - p.y
  const d = Math.hypot(dx, dy) || 1
  const bend = (Math.random() - 0.5) * 0.35 * d
  const over = Math.min(12, d * 0.04)
  return gsap
    .timeline()
    .to(a.el, {
      motionPath: {
        path: [
          { x: p.x + dx * 0.5 - (dy / d) * bend, y: p.y + dy * 0.5 + (dx / d) * bend },
          { x: x + (dx / d) * over, y: y + (dy / d) * over },
        ],
        curviness: 1.25,
      },
      duration: 0.4 + d / 1500 + Math.random() * 0.15,
      ease: "power2.inOut",
      onUpdate: () => flipTag(a, w),
    })
    .to(a.el, { x, y, duration: 0.22, ease: "power2.out" })
}

// A breath before acting, like a hand lining up.
export const hesitate = (a: Agent) =>
  gsap.to(a.el, { x: "+=2", y: "-=1.5", duration: 0.1 + Math.random() * 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" })

// Cursor drags from the box's top left to bottom right while the box and its live size label grow.
export function select(a: Agent, b: Box, r: Rect, w: number, dur = 0.55) {
  gsap.set(b.el, { x: r.x, y: r.y, width: 0, height: 0, autoAlpha: 1 })
  return gsap
    .timeline()
    .to(a.el, { x: r.x + r.w, y: r.y + r.h, duration: dur, ease: "power2.inOut", onUpdate: () => flipTag(a, w) }, 0)
    .to(b.el, {
      width: r.w,
      height: r.h,
      duration: dur,
      ease: "power2.inOut",
      onUpdate: () => (b.size.textContent = `${Math.round(b.el.offsetWidth)} × ${Math.round(b.el.offsetHeight)}`),
    }, 0)
}

export function click(a: Agent, root: HTMLElement) {
  const p = pos(a)
  const ring = document.createElement("span")
  ring.className = "absolute rounded-full"
  ring.style.cssText = `left:${p.x - 11}px;top:${p.y - 11}px;width:22px;height:22px;border:1.5px solid ${a.color}`
  root.append(ring)
  return gsap
    .timeline()
    .to(a.push, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1 }, 0)
    .fromTo(ring, { scale: 0.2, opacity: 1 }, { scale: 1.9, opacity: 0, duration: 0.5, ease: "power2.out", onComplete: () => ring.remove() }, 0)
}

// Desktop: agents dodge the visitor's pointer, then spring back.
export function dodge(area: HTMLElement, agents: () => Agent[]) {
  if (!matchMedia(FINE).matches) return () => {}
  const move = (e: PointerEvent) => {
    const s = area.getBoundingClientRect()
    for (const a of agents()) {
      const p = pos(a)
      const dx = p.x - (e.clientX - s.left)
      const dy = p.y - (e.clientY - s.top)
      const d = Math.hypot(dx, dy)
      if (d > 90 || d === 0) continue
      gsap.timeline({ overwrite: "auto" })
        .to(a.push, { x: (dx / d) * (90 - d), y: (dy / d) * (90 - d), duration: 0.25, ease: "power2.out" })
        .to(a.push, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" })
    }
  }
  area.addEventListener("pointermove", move)
  return () => area.removeEventListener("pointermove", move)
}

// Agents that stay in the hero after the build. Click one: it says what it does and takes you there.
type Stay = { say: string; go: string; home: string; inside: boolean; point?: string }
const STAY: Record<string, Stay> = {
  Reports: { say: "I write the reports. See what else I do", go: "#services", home: "[data-morph]", inside: true },
  "Follow-up": { say: "I chase follow-ups. Let's talk", go: "#talk", home: '[data-agent="Follow-up"]', inside: false, point: '[data-point="Follow-up"]' },
}

// Hero: agents fly in, select each [data-agent="Name"] element in the parent section and reveal it.
// Plays on every load; the Rebuild button replays it. The inline script in app/layout.tsx hides the content before first paint.
// ponytail: positions are measured when a run starts; a resize mid-run leaves boxes slightly off until they fade.
export default function AgentBuild() {
  const layer = useRef<HTMLDivElement>(null)
  const replay = useRef<() => void>(() => {})
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    const root = layer.current!
    // The parent's ref isn't attached yet when a child layout effect runs, so read the DOM parent instead.
    const sec = root.parentElement!
    const html = document.documentElement
    const targets = [...sec.querySelectorAll<HTMLElement>("[data-agent]")]
    if (!matchMedia(MOTION).matches) {
      html.classList.remove("agents")
      return
    }

    let crew: Agent[] = []
    let run = 0
    const staying = new Set<Agent>()
    const offs: (() => void)[] = []
    const local = (el: Element) => {
      const r = el.getBoundingClientRect()
      const q = sec.getBoundingClientRect()
      return { x: r.left - q.left, y: r.top - q.top, w: r.width, h: r.height }
    }

    // A staying agent wanders near its home element, points at its link on hover, and is clickable.
    const linger = (a: Agent, stay: Stay, id: number) => {
      staying.add(a)
      const live = () => id === run && a.el.isConnected
      const W = sec.clientWidth
      a.el.style.pointerEvents = "auto"
      a.el.style.cursor = "pointer"
      a.el.addEventListener("click", async () => {
        a.tag.textContent = `${stay.say} ↓`
        await wait(0.9)
        if (!live()) return
        if (window.lenis) window.lenis.scrollTo(stay.go, { offset: -80 })
        else document.querySelector(stay.go)?.scrollIntoView({ behavior: "smooth" })
        gsap.killTweensOf(a.el)
        gsap.to(a.el, { y: `+=${sec.clientHeight}`, autoAlpha: 0, duration: 0.8, ease: "power2.in", onComplete: () => a.el.remove() })
      })

      let pointing = false
      const link = stay.point ? sec.querySelector(stay.point) : null
      if (link) {
        const enter = () => {
          pointing = true
          gsap.killTweensOf(a.el)
          const r = local(link)
          flyTo(a, r.x + r.w - 6, r.y + r.h - 4, W)
        }
        const leave = () => (pointing = false)
        link.addEventListener("pointerenter", enter)
        link.addEventListener("pointerleave", leave)
        offs.push(() => {
          link.removeEventListener("pointerenter", enter)
          link.removeEventListener("pointerleave", leave)
        })
      }

      ;(async () => {
        while (live()) {
          const home = sec.querySelector(stay.home)
          if (pointing || !home) {
            await wait(0.3)
            continue
          }
          const r = local(home)
          const p = stay.inside
            ? { x: r.x + r.w * (0.25 + Math.random() * 0.5), y: r.y + r.h * (0.25 + Math.random() * 0.5) }
            : { x: Math.min(W - 140, r.x + r.w + 24 + Math.random() * 30), y: r.y + Math.random() * r.h }
          await flyTo(a, p.x, p.y, W)
          await wait(1.4 + Math.random() * 1.6)
        }
      })()
    }

    const play = async () => {
      const id = ++run
      crew.forEach((a) => a.el.remove())
      staying.clear()
      offs.splice(0).forEach((off) => off())
      setReady(false)
      // Only the name is revealed by its agent; the pitch and buttons are on screen from the first frame.
      const reveal = targets.filter((el) => el.tagName === "H1")
      gsap.set(reveal, { clipPath: HIDDEN })
      html.classList.remove("agents")
      await document.fonts.ready
      if (id !== run) return
      const s = sec.getBoundingClientRect()
      const W = sec.clientWidth
      crew = targets.map((el) => makeAgent(root, el.dataset.agent!, el.dataset.agent === "Follow-up" ? SIGNAL : INK))
      const rects = targets.map((el) => {
        const r = el.getBoundingClientRect()
        return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }
      })
      // Figma-style smart guides: a thin line along any edge this box shares with another target.
      const guide = (r: Rect, i: number) => {
        const lines: HTMLElement[] = []
        for (const edge of [r.x, r.x + r.w]) {
          const hits = rects.filter((o, j) => j !== i && (Math.abs(o.x - edge) < 2 || Math.abs(o.x + o.w - edge) < 2))
          if (!hits.length) continue
          const top = Math.min(r.y, ...hits.map((h) => h.y)) - 12
          const bottom = Math.max(r.y + r.h, ...hits.map((h) => h.y + h.h)) + 12
          const l = document.createElement("div")
          l.className = "absolute w-px"
          l.style.cssText += `left:${edge}px;top:${top}px;height:${bottom - top}px;background:${INK}`
          root.append(l)
          lines.push(l)
        }
        gsap.fromTo(lines, { scaleY: 0, transformOrigin: "50% 0" }, { scaleY: 1, duration: 0.3, ease: "power2.out" })
        return () => gsap.to(lines, { autoAlpha: 0, duration: 0.25, onComplete: () => lines.forEach((l) => l.remove()) })
      }
      const t0 = performance.now()
      status(`${targets.length} agents building…`)

      await Promise.all(
        targets.map(async (el, i) => {
          const a = crew[i]
          const b = makeBox(root, a.color)
          const rect = rects[i]
          const fromLeft = i % 2 === 0
          await wait(0.1 + i * 0.2 + Math.random() * 0.1)
          if (id !== run) return
          gsap.set(a.el, { x: fromLeft ? -60 : W + 60, y: rect.y + rect.h * (0.3 + Math.random() * 0.6), autoAlpha: 1 })
          await flyTo(a, rect.x - 2, rect.y - 2, W)
          await hesitate(a)
          if (id !== run) return
          if (reveal.includes(el)) gsap.to(el, { clipPath: SHOWN, duration: 0.4, ease: "power3.out" })
          const unguide = guide(rect, i)
          await select(a, b, rect, W, 0.4)
          await wait(0.12)
          await click(a, root)
          unguide()
          gsap.to(b.el, { autoAlpha: 0, duration: 0.3, onComplete: () => b.el.remove() })
          gsap.set(el, { clearProps: "clipPath" })
          const stay = STAY[el.dataset.agent!]
          // It only stays beside a button when there is free space there, so it never covers the words (phones).
          if (stay && (stay.inside || rect.x + rect.w + 164 < W)) return linger(a, stay, id)
          await flyTo(a, fromLeft ? W + 60 : -60, rect.y - 40, W)
          a.el.remove()
        }),
      )
      if (id !== run) return
      status(`Built in ${((performance.now() - t0) / 1000).toFixed(1)}s`, 3000)
      setReady(true)
    }

    replay.current = play
    // Staying agents stop dodging so they can be clicked.
    const undodge = dodge(sec, () => crew.filter((a) => !staying.has(a)))
    play()

    return () => {
      run++
      status(null)
      undodge()
      offs.splice(0).forEach((off) => off())
      gsap.killTweensOf(targets)
      gsap.set(targets, { clearProps: "clipPath" })
      root.replaceChildren()
      html.classList.remove("agents")
    }
  }, [])

  return (
    <>
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden" />
      {ready && (
        <button
          type="button"
          onClick={() => replay.current()}
          className={`${label} ${focus} absolute right-12 bottom-[5vh] z-30 hidden min-h-11 items-center px-2 text-soft hover:underline md:flex`}
        >
          ↻ Rebuild
        </button>
      )}
    </>
  )
}
