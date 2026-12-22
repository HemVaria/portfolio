"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { VIDEOS } from "@/lib/reels"
import { bodyL, focus, solid } from "./kit"

// One row, equal heights. A big play button on the cover, then the browser's own player (pause, seek, volume, full screen).
export default function VideoWall() {
  const row = useRef<HTMLUListElement>(null)
  const [on, setOn] = useState<string | null>(null) // the video whose cover is off

  const start = (v: HTMLVideoElement, file: string) => {
    setOn(file)
    v.play().catch(() => {}) // if the browser refuses, its own controls are already showing
    v.focus({ preventScroll: true })
  }
  // One at a time: the others stop and go back to their covers.
  const only = (v: HTMLVideoElement) => row.current!.querySelectorAll("video").forEach((o) => o !== v && o.currentSrc && o.load())
  const slide = (dir: number) => {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches
    row.current!.scrollBy({ left: dir * row.current!.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" })
  }

  const arrow = `${focus} grid size-11 cursor-pointer place-items-center border border-ink transition-[background-color,color,transform] duration-150 ease-out hover:bg-ink hover:text-paper active:scale-[0.97]`
  return (
    <div className="mt-8 md:mt-12">
      <div className="flex items-end justify-between gap-6">
        <p className={`${bodyL} text-soft`}>Styles I can make for you.</p>
        <div className="hidden gap-2 md:flex">
          {[-1, 1].map((d) => (
            <button key={d} type="button" onClick={() => slide(d)} aria-label={d < 0 ? "Previous videos" : "More videos"} className={arrow}>
              <svg viewBox="0 0 16 16" aria-hidden className={`size-4 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 8h12M9 3l5 5-5 5" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <ul ref={row} aria-label="AI video styles" className="-mx-5 mt-6 flex snap-x scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 pb-4 md:-mx-12 md:mt-8 md:scroll-px-12 md:gap-4 md:px-12">
        {VIDEOS.map(({ file, t, d, w, h }) => (
          // Landscape clips would be wider than a phone at full height, so there they keep to the screen width.
          <li key={file} className={`shrink-0 snap-start ${w > h ? "w-[82vw] md:w-auto" : ""}`}>
            <div className="group relative overflow-hidden border border-ink bg-ink">
              <video
                src={`/media/ai/wall/${file}.mp4`}
                poster={`/media/ai/wall/${file}.webp`}
                width={w}
                height={h}
                controls={on === file}
                controlsList="nodownload"
                playsInline
                preload="none"
                aria-label={t}
                onPlay={(e) => only(e.currentTarget)}
                onEnded={(e) => {
                  e.currentTarget.load()
                  setOn(null)
                }}
                className={`${focus} block ${w > h ? "h-auto w-full md:h-[min(62svh,560px)] md:w-auto" : "h-[min(62svh,560px)] w-auto"}`}
                style={{ aspectRatio: `${w}/${h}` }}
              />
              {on !== file && (
                <button
                  type="button"
                  aria-label={`Play ${t}`}
                  onClick={(e) => start(e.currentTarget.parentElement!.querySelector("video")!, file)}
                  className={`${focus} absolute inset-0 grid cursor-pointer place-items-center focus-visible:-outline-offset-4`}
                >
                  <span className="grid size-16 place-items-center rounded-full bg-paper text-ink shadow-[0_8px_24px_-8px_rgba(17,17,17,0.6)] transition-[background-color,color,transform] duration-150 ease-out group-hover:bg-white group-active:scale-[0.95]">
                    <svg viewBox="0 0 24 24" aria-hidden className="size-7 translate-x-0.5" fill="currentColor">
                      <path d="M7 4.5v15l12-7.5z" />
                    </svg>
                  </span>
                </button>
              )}
            </div>
            <p className="mt-3 font-semibold">{t}</p>
            <p className="text-[15px] leading-normal text-soft">{d}</p>
          </li>
        ))}
      </ul>
      <Link
        href="/reels"
        className={`${solid} mt-4`}
      >
        Watch them all
      </Link>
    </div>
  )
}
