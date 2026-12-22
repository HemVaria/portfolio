"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Pointer, Volume2, VolumeX } from "lucide-react"
import { CalBookingButton } from "@/components/cal-booking"
import { VIDEOS } from "@/lib/reels"
import { CAL_LINK } from "@/lib/site"
import { book, dM, FINE, focus, label, useMedia } from "./kit"

// One of each type in turn: talking head, explainer, product, story.
const MIX = [
  "design-tips", "explainer-3d", "ugc-presenter", "paper-stop-motion",
  "creator-talk", "animated-titles", "asmr-reel", "anime",
  "fashion-talk", "scene-relight", "retro-tv-ad", "art-film",
].map((f) => VIDEOS.find((v) => v.file === f)!)
type Clip = (typeof MIX)[number]

const DIR = "/media/ai/wall"
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

function morph(change: () => void) {
  if (calm() || !document.startViewTransition) return change()
  document.startViewTransition(() => flushSync(change)).ready.catch(() => {}) // skipped in a background tab
}

// Twelve short silent loops play at once (loop/name.mp4). A tap opens the full video, big and with sound.
export default function ReelWall() {
  const wall = useRef<HTMLUListElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const [near, setNear] = useState(-1) // the tile under the mouse
  const [hint, setHint] = useState(-1) // the tile the "tap here" note points at
  const [big, setBig] = useState<Clip | null>(null)
  const [last, setLast] = useState("") // the tile the big video grows out of and shrinks back into
  const [sound, setSound] = useState(true)
  const fine = useMedia(FINE)
  const hinting = hint >= 0 && !last
  const lit = near >= 0 ? near : hinting ? hint : -1

  // Only tiles on screen play, and none while a big one is open.
  useEffect(() => {
    if (big || calm()) return
    const loops = [...wall.current!.querySelectorAll("video")]
    const seen = new IntersectionObserver((es) =>
      es.forEach((e) => {
        const v = e.target as HTMLVideoElement
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      }),
    )
    loops.forEach((v) => seen.observe(v))
    return () => {
      seen.disconnect()
      loops.forEach((v) => v.pause())
    }
  }, [big])

  // Once per visit: the tile nearest the middle of the screen lights up with a note, for a few seconds or until one is opened.
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>
    const seen = new IntersectionObserver(
      ([e]) => {
        clearTimeout(wait)
        if (e.intersectionRatio < 0.3) return
        wait = setTimeout(() => {
          seen.disconnect()
          const far = [...wall.current!.children].map((tile) => {
            const r = tile.getBoundingClientRect()
            return Math.hypot(r.x + r.width / 2 - innerWidth / 2, r.y + r.height / 2 - innerHeight / 2)
          })
          setHint(far.indexOf(Math.min(...far)))
          wait = setTimeout(() => setHint(-1), 8000)
        }, 700)
      },
      { threshold: [0, 0.3] },
    )
    seen.observe(wall.current!)
    return () => {
      clearTimeout(wait)
      seen.disconnect()
    }
  }, [])

  const open = (c: Clip) => {
    const v = player.current!
    v.poster = `${DIR}/${c.file}.webp`
    v.src = `${DIR}/${c.file}.mp4`
    v.muted = !sound
    // Started inside the tap itself: iPhones refuse sound that starts any later.
    v.play().catch((e: Error) => {
      if (e.name !== "NotAllowedError") return
      setSound(false)
      v.muted = true
      v.play().catch(() => {})
    })
    flushSync(() => setLast(c.file))
    morph(() => setBig(c))
  }
  const close = useCallback(() => {
    player.current!.pause()
    morph(() => setBig(null))
  }, [])

  useEffect(() => {
    if (!big) return
    const prev = document.activeElement as HTMLElement | null
    document.documentElement.style.overflow = "hidden"
    window.lenis?.stop()
    back.current?.focus({ preventScroll: true })
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close()
    addEventListener("keydown", esc)
    return () => {
      document.documentElement.style.overflow = ""
      window.lenis?.start()
      removeEventListener("keydown", esc)
      prev?.focus({ preventScroll: true })
    }
  }, [big, close])

  return (
    <>
      <ul ref={wall} aria-label="AI video styles" onPointerLeave={() => setNear(-1)} className="grid grid-cols-3 gap-px md:grid-cols-4 lg:grid-cols-6">
        {MIX.map((c, n) => (
          <li key={c.file} className={`relative transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${lit === n ? "z-10 scale-[1.07]" : lit >= 0 ? "opacity-35" : ""}`}>
            <button
              type="button"
              aria-label={`Play ${c.t} with sound`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setNear(n)}
              onClick={() => open(c)}
              className={`${focus} relative block aspect-[9/16] w-full cursor-pointer overflow-hidden`}
              style={{ viewTransitionName: !big && last === c.file ? "reel" : undefined }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${DIR}/${c.file}.webp`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              <video src={`${DIR}/loop/${c.file}.mp4`} muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" />
              <span className={`${label} absolute bottom-3 left-3 bg-ink px-2 py-1 transition-opacity duration-200 ${near === n ? "" : "opacity-0"}`}>{c.t}</span>
            </button>
            {hinting && lit === n && (
              <span aria-hidden className="pointer-events-none">
                <span className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-paper text-ink">
                  <span className="absolute inset-0 rounded-full bg-paper motion-safe:animate-ping" />
                  <Pointer className="relative size-6" />
                </span>
                <span className="absolute top-full left-1/2 mt-3 w-full max-w-[180px] -translate-x-1/2 bg-paper px-3 py-3 text-center text-[15px] leading-tight font-semibold text-ink before:absolute before:bottom-full before:left-1/2 before:-translate-x-1/2 before:border-8 before:border-transparent before:border-b-paper">
                  {fine ? "Click" : "Tap"} here to play it with sound
                </span>
              </span>
            )}
          </li>
        ))}
      </ul>

      {/* Always in the page, so the tap that opens it can also start its sound. */}
      <div
        data-lenis-prevent
        hidden={!big}
        role="dialog"
        aria-modal="true"
        aria-label={big?.t}
        onClick={close}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-ink/95 p-5 text-paper md:flex-row md:gap-10"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={big ? { viewTransitionName: "reel", aspectRatio: `${big.w} / ${big.h}` } : undefined}
          className={`relative ${big && big.w > big.h ? "w-[min(90vw,860px)]" : "h-[min(64svh,720px)] md:h-[min(84svh,760px)]"}`}
        >
          <video ref={player} loop playsInline preload="none" className="absolute inset-0 size-full bg-ink" />
          <button
            type="button"
            aria-label="Sound"
            aria-pressed={sound}
            onClick={() => {
              player.current!.muted = sound
              setSound(!sound)
            }}
            className={`${focus} absolute top-0 right-0 grid size-12 cursor-pointer place-items-center bg-ink/70 hover:bg-ink`}
          >
            {sound ? <Volume2 aria-hidden className="size-5" /> : <VolumeX aria-hidden className="size-5" />}
          </button>
        </div>
        {big && (
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[300px]">
            <p className={dM}>{big.t}</p>
            <p className="mt-2 mb-5 text-[15px] text-paper/70">{big.d}</p>
            <div className="flex flex-col gap-2">
              <CalBookingButton calLink={CAL_LINK} notes={`I'd like a video like: ${big.t}`} onOpen={close} className={book}>
                I want this style <span aria-hidden>→</span>
              </CalBookingButton>
              <button
                ref={back}
                type="button"
                onClick={close}
                className={`${label} ${focus} min-h-12 cursor-pointer border border-paper/50 px-5 py-3 transition-[transform,background-color,color] duration-150 ease-out hover:bg-paper hover:text-ink active:scale-[0.97]`}
              >
                Back to the wall
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
