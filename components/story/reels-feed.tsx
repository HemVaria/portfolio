"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CalBookingButton } from "@/components/cal-booking"
import { CATEGORIES, VIDEOS } from "@/lib/reels"
import { CAL_LINK } from "@/lib/site"
import { bodyL, book, dL, dM, label } from "./tokens"

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
const btn = `${label} ${ring} inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97]`
const outline = `${btn} border border-paper bg-ink/60 text-paper hover:bg-paper hover:text-ink`
const whatsapp = (msg: string) => `https://wa.me/918200487838?text=${encodeURIComponent(msg)}`

// Every screen of the feed in order: a category's videos, then its closing screen.
const SLIDES = CATEGORIES.flatMap((c) => [...VIDEOS.filter((v) => v.cat === c.id).map((v) => v.file), `${c.id}-end`])
const catOf = (id: string) => VIDEOS.find((v) => v.file === id)?.cat ?? id.replace(/-end$/, "")
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

// Full-screen video feed at /reels. Native scroll snapping does the swiping; the video on screen is the only one playing.
export default function ReelsFeed() {
  const feed = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const quiet = useRef(false) // same as `muted`, readable from the effect without restarting the video
  const [active, setActive] = useState(SLIDES[0])
  const [muted, setMuted] = useState(false)
  const [paused, setPaused] = useState(true)
  const at = SLIDES.indexOf(active)

  const video = (id: string) => feed.current!.querySelector<HTMLVideoElement>(`[id="${id}"] video`)
  const mute = (m: boolean) => {
    quiet.current = m
    setMuted(m)
  }
  const play = (v: HTMLVideoElement) => {
    v.muted = quiet.current
    v.play().catch((e: Error) => {
      // Browsers refuse sound until the visitor has tapped something (e.g. someone opening a shared link).
      if (e.name !== "NotAllowedError" || v.muted) return
      mute(true)
      v.muted = true
      v.play().catch(() => {})
    })
  }
  const go = (id: string | undefined, jump = false) => {
    const el = id && document.getElementById(id)
    if (el) feed.current!.scrollTo({ top: el.offsetTop, behavior: jump || calm() ? "instant" : "smooth" })
  }
  const step = (d: number) => go(SLIDES[SLIDES.indexOf(active) + d])

  // A mouse wheel or trackpad flick moves exactly one reel; the flick's leftover momentum is ignored.
  const wheel = useRef({ at: 0, size: 0, moved: 0 })
  useEffect(() => {
    const el = feed.current!
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !e.deltaY) return // pinch zoom, sideways scroll
      e.preventDefault()
      const w = wheel.current
      const now = performance.now()
      const size = Math.abs(e.deltaY)
      const fresh = now - w.at > 150 || size > w.size * 1.5 + 10
      w.at = now
      w.size = size
      if (!fresh || now - w.moved < 500) return
      w.moved = now
      step(Math.sign(e.deltaY))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { root: feed.current, threshold: 0.6 })
    feed.current!.querySelectorAll("[data-slide]").forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])

  useEffect(() => {
    const v = video(active)
    feed.current!.querySelectorAll("video").forEach((o) => o !== v && o.pause())
    bar.current!.style.transform = "scaleX(0)"
    const tab = tabs.current!.querySelector<HTMLElement>("[aria-current]")!
    tabs.current!.scrollTo({ left: tab.offsetLeft - 20, behavior: calm() ? "instant" : "smooth" })
    if (v) {
      v.currentTime = 0
      if (!calm()) play(v)
    }
    const key = (e: KeyboardEvent) => {
      const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
      if (!d) return
      e.preventDefault()
      step(d)
    }
    addEventListener("keydown", key)
    return () => removeEventListener("keydown", key)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const toggleSound = () => {
    const v = video(active)
    mute(!muted)
    if (v) v.muted = !muted
    // iPhones allow sound per video, and only after a tap: reloading the others inside this tap covers them too.
    if (muted) feed.current!.querySelectorAll("video").forEach((o) => o !== v && o.load())
  }
  const stop = () => video(active)?.pause()

  return (
    <main className="fixed inset-0 bg-ink text-paper">
      <h1 className="sr-only">AI video styles by Hem Varia</h1>

      <header className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between bg-linear-to-b from-ink via-ink/70 to-transparent px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-6 lg:flex-nowrap lg:px-8 lg:pt-4">
        <Link href="/#ai-media" className={`${label} ${ring} flex min-h-11 items-center gap-2 px-2`}>
          <span aria-hidden>←</span> Back
        </Link>
        <nav ref={tabs} aria-label="Video types" className="relative order-last flex w-full overflow-x-auto [scrollbar-width:none] lg:order-none lg:w-auto">
          {CATEGORIES.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              aria-current={catOf(active) === c.id || undefined}
              onClick={(e) => {
                e.preventDefault()
                go(c.id, true)
              }}
              className={`${ring} flex min-h-11 shrink-0 items-center px-3 text-[15px] font-semibold text-paper/70 -outline-offset-2! transition-colors duration-150 hover:text-paper aria-[current]:text-paper aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8`}
            >
              {c.t}
            </a>
          ))}
        </nav>
        <button type="button" onClick={toggleSound} className={`${label} ${ring} flex min-h-11 cursor-pointer items-center gap-2 px-3 transition-colors duration-150 ${muted ? "bg-paper text-ink" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75">
            <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
            <path d={muted ? "M17 9.5l5 5M22 9.5l-5 5" : "M16.5 9a4.5 4.5 0 010 6M19 6.5a8 8 0 010 11"} />
          </svg>
          {muted ? "Turn sound on" : "Mute"}
        </button>
      </header>

      <div
        ref={feed}
        data-lenis-prevent
        className="relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]"
      >
        {CATEGORIES.map((c, ci) => (
          <section key={c.id} id={c.id} aria-label={c.t}>
            {VIDEOS.filter((v) => v.cat === c.id).map(({ file, t, d, w, h }) => (
              <article
                key={file}
                id={file}
                data-slide
                className="relative h-dvh snap-start snap-always overflow-hidden lg:grid lg:grid-cols-[minmax(17rem,1fr)_auto_minmax(17rem,1fr)] lg:gap-8 lg:px-8 lg:pt-20 lg:pb-8"
              >
                <button
                  type="button"
                  aria-label={`${active === file && !paused ? "Pause" : "Play"} ${t}`}
                  onClick={() => {
                    const v = video(file)!
                    if (v.paused) play(v)
                    else v.pause()
                  }}
                  className={`${ring} relative block h-full w-full cursor-pointer -outline-offset-4! lg:col-start-2 lg:w-auto lg:self-center ${w > h ? "lg:h-auto" : ""}`}
                >
                  <video
                    src={`/media/ai/wall/${file}.mp4`}
                    poster={`/media/ai/wall/${file}.webp`}
                    width={w}
                    height={h}
                    loop
                    playsInline
                    preload={Math.abs(SLIDES.indexOf(file) - at) < 2 ? "auto" : "none"}
                    onPlay={() => setPaused(false)}
                    onPause={() => file === active && setPaused(true)}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget
                      if (file === active && v.duration) bar.current!.style.transform = `scaleX(${v.currentTime / v.duration})`
                    }}
                    className={`h-full w-full object-contain ${w > h ? "lg:h-auto lg:w-[min(calc(100vw-42rem),64rem)]" : "lg:h-[calc(100dvh-7rem)] lg:w-auto lg:max-w-[calc(100vw-42rem)]"}`}
                    style={{ aspectRatio: `${w}/${h}` }}
                  />
                  {active === file && paused && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-16 place-items-center rounded-full bg-paper text-ink">
                        <svg viewBox="0 0 24 24" aria-hidden className="size-7 translate-x-0.5" fill="currentColor">
                          <path d="M7 4.5v15l12-7.5z" />
                        </svg>
                      </span>
                    </span>
                  )}
                </button>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-ink via-ink/75 to-transparent px-5 pt-20 pb-[max(1.5rem,env(safe-area-inset-bottom))] *:pointer-events-auto lg:static lg:col-start-3 lg:self-end lg:bg-none lg:p-0">
                  <h2 className={dM}>{t}</h2>
                  <p className="mt-2 text-base text-paper/80">{d}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <CalBookingButton calLink={CAL_LINK} notes={`I like the "${t}" video style.`} onOpen={stop} className={`${book} grow lg:grow-0`}>
                      I want this style
                    </CalBookingButton>
                    <a href={whatsapp(`Hi Hem, I like the "${t}" video style. Can you make one for my brand?`)} target="_blank" rel="noopener noreferrer" onClick={stop} className={outline}>
                      WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}

            <div id={`${c.id}-end`} data-slide className="grid h-dvh snap-start snap-always place-content-center justify-items-start px-5 pt-20 lg:px-8">
              <h2 className={`${dL} max-w-[12ch]`}>Want one for your brand?</h2>
              <p className={`${bodyL} mt-5 max-w-[34ch] text-paper/80`}>Tell me which style you liked. We can talk it through on a short call.</p>
              <div className="mt-8 flex flex-wrap gap-2">
                <CalBookingButton calLink={CAL_LINK} notes={`I was watching: ${c.t}.`} className={book}>
                  Book a call
                </CalBookingButton>
                <a href={whatsapp(`Hi Hem, I was watching your ${c.t.toLowerCase()}. Can you make one for my brand?`)} target="_blank" rel="noopener noreferrer" className={outline}>
                  WhatsApp
                </a>
              </div>
              <button type="button" onClick={() => go(CATEGORIES[(ci + 1) % CATEGORIES.length].id, ci === CATEGORIES.length - 1)} className={`${ring} mt-8 min-h-11 cursor-pointer text-left text-base underline underline-offset-4 hover:no-underline`}>
                {ci === CATEGORIES.length - 1 ? "Watch again from the start" : `Next: ${CATEGORIES[ci + 1].t}`}
              </button>
            </div>
          </section>
        ))}
      </div>

      <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-0.5">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-paper" style={{ transform: "scaleX(0)" }} />
      </div>
    </main>
  )
}
