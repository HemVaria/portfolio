"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { dL, label } from "./kit"

// Kinds of work I build and automate (general, not project names).
const ROWS = [
  // what gets made
  ["Websites", "Shopify stores", "Redesigns", "Web apps", "AI product reels", "Carousels", "Landing pages"],
  // what then runs on its own
  ["E-commerce orders", "Lead follow-up calls", "Meta Ads", "Invoices", "Instagram replies", "SEO research", "Blog publishing"],
]

// Two rows: what I build, then what I automate. They drift on their own; scrolling speeds them up
// and leans them in the scroll direction, then they settle.
export default function Marquee() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tracks = gsap.utils.toArray<HTMLElement>("[data-track]")
      const pos = tracks.map(() => 0)
      let boost = 0
      let skew = 0
      // Each track holds its words twice; measure once (and on resize), not every frame.
      let halves = tracks.map((t) => t.scrollWidth / 2)
      const measure = () => (halves = tracks.map((t) => t.scrollWidth / 2))
      const tick = () => {
        const r = gsap.ticker.deltaRatio(60) // same speed on 60 Hz and 120 Hz screens
        boost *= Math.pow(0.92, r)
        skew += (gsap.utils.clamp(-12, 12, boost * 1.4) - skew) * (1 - Math.pow(0.85, r))
        tracks.forEach((t, i) => {
          const half = halves[i]
          const dir = i % 2 ? 1 : -1
          pos[i] = (pos[i] + dir * (0.6 + Math.abs(boost)) * r) % half
          if (dir === 1 && pos[i] > 0) pos[i] -= half
          gsap.set(t, { x: pos[i], skewX: -skew * dir })
        })
      }
      const run = (on: boolean) => {
        gsap.ticker.remove(tick) // never registered twice
        if (on) gsap.ticker.add(tick)
      }
      // Runs only while the band is on screen, so it costs nothing elsewhere on the page.
      const st = ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (s) => {
          const v = s.getVelocity() / 300
          boost = gsap.utils.clamp(-12, 12, v)
        },
        onToggle: (s) => run(s.isActive),
      })
      run(st.isActive)
      addEventListener("resize", measure)
      return () => {
        gsap.ticker.remove(tick)
        removeEventListener("resize", measure)
        st.kill()
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} aria-labelledby="automate-title" className="overflow-hidden border-y border-ink py-16 md:py-24">
      <h2 id="automate-title" className={`${label} px-5 text-soft md:px-12`}>
        I build, then automate
      </h2>
      {ROWS.map((words, r) => (
        <div key={r} className="mt-6 whitespace-nowrap motion-reduce:whitespace-normal motion-reduce:px-5 md:mt-8">
          <ul data-track className="inline-flex will-change-transform motion-reduce:flex motion-reduce:flex-wrap">
            {[...words, ...words].map((w, i) => (
              <li
                key={i}
                aria-hidden={i >= words.length || undefined}
                className={`${dL} flex shrink-0 items-center gap-[0.35em] pr-[0.35em] motion-reduce:aria-hidden:hidden`}
              >
                <span className={i % 2 ? "font-light italic" : ""}>{w}</span>
                <span aria-hidden className="inline-block size-[0.22em] bg-ink" />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
