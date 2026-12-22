"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { CalBookingButton } from "@/components/cal-booking"
import { bodyL, book, dL, dM, FINE, focus, label, outline, Scramble, useMedia, usePrefersMotion } from "./kit"

type Project = {
  title: string
  text: string
  tag: string
  image?: string
  steps?: string[] // the picture for a project without a screenshot; keep them true to lib/work.ts
  private?: boolean
  repo?: string
  live?: boolean
  caseStudy?: string
}

const FIRST = 6 // rows before "Show more"

// Live work first, in words a client would use. Every row opens the pitch, never a raw link.
const projects: Project[] = [
  {
    title: "Orders that ship themselves",
    text: "Normal orders go out on their own. Unusual ones wait for a person's OK.",
    tag: "Live",
    live: true,
    steps: ["A new order comes in", "It is sorted: normal or unusual", "A person approves the unusual ones", "Shipping label and invoice are made", "Tracking and email go out"],
    caseStudy: "ecommerce-order-automation",
  },
  {
    title: "An AI that calls new leads",
    text: "It rings people seconds after they sign up, then sends the right follow-up emails.",
    tag: "Live",
    live: true,
    steps: ["Someone signs up", "The AI calls them within seconds", "It texts a payment link or books a callback", "The right follow-up emails start"],
    caseStudy: "ai-voice-sales-agent",
  },
  {
    title: "RevTrack, simple GST billing",
    text: "Bills, expenses and income in one place. My team's own product.",
    tag: "Live",
    live: true,
    image: "/images/projects/thumbs/revtrack.webp",
    caseStudy: "revtrack-gst-invoicing",
  },
  {
    title: "Ads that report on themselves",
    text: "A daily report, clear suggestions, and new campaigns ready for a person to approve.",
    tag: "Demo on a call",
    private: true,
    image: "/images/projects/thumbs/performance-marketing.webp",
    caseStudy: "meta-ads-automation",
  },
  {
    title: "Ads and videos from one brief",
    text: "Write one brief, get images and animated videos in your brand's style.",
    tag: "Demo on a call",
    private: true,
    image: "/images/projects/thumbs/content-factory.webp",
  },
  {
    title: "Invoices that send themselves",
    text: "They are made and sent on their own, so nobody chases paperwork.",
    tag: "Demo on a call",
    private: true,
    image: "/images/projects/thumbs/invoice-automation.webp",
  },
  {
    title: "IMS, an agency in one system",
    text: "Clients, jobs, approvals and invoices for a creative agency, all in one place.",
    tag: "Code on GitHub",
    image: "/images/projects/thumbs/ims.webp",
    repo: "https://github.com/HemVaria/Ims",
  },
  {
    title: "AI video editor",
    text: "Cuts and captions videos with code instead of by hand.",
    tag: "Code on GitHub",
    image: "/images/projects/thumbs/ai-video-editor.webp",
    repo: "https://github.com/HemVaria/AI-Multimodal-Video-Captioning-Tool",
  },
  {
    title: "Text Switch, typing shortcuts",
    text: "Type a short code, get the full message. AI can rewrite it for you.",
    tag: "In progress",
    image: "/images/projects/thumbs/text-switch.webp",
  },
  {
    title: "AICEK, an AI setup checker",
    text: "Scores an AI coding setup out of 100 and shows what to fix.",
    tag: "Code on GitHub",
    image: "/images/projects/thumbs/aicek.webp",
    repo: "https://github.com/HemVaria/aicek",
  },
]

function Picture({ p, className = "" }: { p: Project; className?: string }) {
  if (p.image)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.image} alt="" className={`block w-full object-cover ${className}`} />
  return (
    <ol className={`flex w-full flex-col justify-center gap-2.5 bg-surface px-[8%] text-[clamp(0.75rem,0.6rem+0.5vw,0.9375rem)] leading-tight font-medium ${className}`}>
      {p.steps?.map((s) => (
        <li key={s} className="relative flex items-center gap-3 before:size-2 before:shrink-0 before:bg-ink after:absolute after:top-1/2 after:left-[3.5px] after:h-[calc(100%+0.625rem)] after:w-px after:bg-ink last:after:hidden">
          {s}
        </li>
      ))}
    </ol>
  )
}

// With a mouse: one small window follows the cursor, and its strip of pictures slides to the row you are on.
function Preview({ listRef, active, warm }: { listRef: RefObject<HTMLUListElement | null>; active: number; warm: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const motion = usePrefersMotion()

  useEffect(() => {
    const el = ref.current
    const list = listRef.current
    if (!el || !list) return
    const d = motion ? 0.45 : 0
    const x = gsap.quickTo(el, "x", { duration: d, ease: "power3" })
    const y = gsap.quickTo(el, "y", { duration: d, ease: "power3" })
    gsap.set(el, { autoAlpha: 0, scale: 0.92 })
    const place = (e: PointerEvent, jump: boolean) => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      const left = e.clientX + 24 + w > innerWidth ? Math.max(0, e.clientX - 24 - w) : e.clientX + 24
      const top = e.clientY + 24 + h > innerHeight ? e.clientY - 24 - h : e.clientY + 24
      if (jump) {
        x(left, left)
        y(top, top)
      } else {
        x(left)
        y(top)
      }
    }
    const show = (s: boolean) =>
      gsap.to(el, { autoAlpha: s ? 1 : 0, scale: s ? 1 : 0.92, duration: motion ? 0.25 : 0, ease: "power3.out", overwrite: "auto" })
    const move = (e: PointerEvent) => place(e, false)
    // Scrolling can bring the list under a still mouse, so it starts at the cursor instead of waiting for a move.
    const enter = (e: PointerEvent) => {
      place(e, true)
      show(true)
    }
    const leave = () => show(false)
    list.addEventListener("pointermove", move)
    list.addEventListener("pointerenter", enter)
    list.addEventListener("pointerleave", leave)
    return () => {
      list.removeEventListener("pointermove", move)
      list.removeEventListener("pointerenter", enter)
      list.removeEventListener("pointerleave", leave)
    }
  }, [listRef, motion])

  return (
    <div ref={ref} aria-hidden className="pointer-events-none invisible fixed top-0 left-0 z-30 aspect-video w-[min(380px,46vw)] overflow-hidden border border-ink bg-surface">
      <div
        className="absolute inset-0 transition-transform duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(-${active * 100}%)` }}
      >
        {warm && projects.map((p) => <Picture key={p.title} p={p} className="h-full" />)}
      </div>
    </div>
  )
}

const PHONE = "918200487838"
const EMAIL = "hemvaria007@gmail.com"

// Every project opens a short pitch with a few ways to reach me. Private builds say why they aren't public.
function Funnel({ project, onClose }: { project: Project; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const motion = usePrefersMotion()

  useEffect(() => {
    const el = panel.current!
    const prev = document.activeElement as HTMLElement | null
    document.documentElement.style.overflow = "hidden"
    window.lenis?.stop()
    el.querySelector<HTMLElement>("button, a")?.focus()
    if (motion) {
      gsap.fromTo(el.parentElement, { opacity: 0 }, { opacity: 1, duration: 0.2 })
      gsap.fromTo(el, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" })
    }
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    addEventListener("keydown", esc)
    return () => {
      document.documentElement.style.overflow = ""
      window.lenis?.start()
      removeEventListener("keydown", esc)
      prev?.focus()
    }
  }, [motion, onClose])

  const msg = `Hi Hem, I saw "${project.title}" on your site. Could you build something like it for my team?`
  const other = `${outline} w-full justify-between!`
  return (
    <div data-lenis-prevent className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 md:items-center" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="funnel-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[100dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain border border-ink bg-paper md:mx-5"
      >
        <Picture p={project} className="aspect-video border-b border-ink" />
        <div className="p-5 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <p className={`${label} text-soft`}>{project.tag}</p>
            <button type="button" onClick={onClose} className={`${label} ${focus} -mt-3 -mr-2 min-h-11 cursor-pointer px-2`}>
              Close
            </button>
          </div>
          <h3 id="funnel-title" className={`${dM} mt-2`}>
            {project.title}
          </h3>
          <p className="mt-4 text-[15px] leading-normal text-soft">
            {project.text}{" "}
            {project.private
              ? "It runs for real teams, so it isn't public. I can show it to you on a call and build one for yours."
              : "I can walk you through it and build something like it for your team."}
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <CalBookingButton calLink="hehehem-s8zjfl/15min" notes={`I'd like to see: ${project.title}`} onOpen={onClose} className={`${book} w-full justify-between!`}>
              Book a 15-min demo <span aria-hidden>→</span>
            </CalBookingButton>
            <a href={`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className={other}>
              Message on WhatsApp <span aria-hidden>↗</span>
            </a>
            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`${project.title}, for my team`)}&body=${encodeURIComponent(msg)}`} className={other}>
              Email me <span aria-hidden>→</span>
            </a>
            {project.caseStudy && (
              <a href={`/work/${project.caseStudy}`} className={other}>
                Read the case study <span aria-hidden>→</span>
              </a>
            )}
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className={other}>
                View code on GitHub <span aria-hidden>↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function WorkIndex() {
  const listRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [warm, setWarm] = useState(false) // the pictures load once a mouse reaches the section
  const [all, setAll] = useState(false)
  const [pitch, setPitch] = useState<Project | null>(null)
  const fine = useMedia(FINE)
  const closePitch = useCallback(() => setPitch(null), [])

  // The page got longer or shorter, so everything below re-measures.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [all])

  return (
    <section id="work" onPointerEnter={() => setWarm(true)} className="scroll-mt-20 px-5 py-16 md:px-12 md:py-28 lg:grid lg:grid-cols-12 lg:gap-6">
      <div className="lg:col-span-4">
        <Scramble as="h2" text="Things I built." className={dL} />
        <p className={`${bodyL} mt-4 max-w-[24ch] text-balance text-soft`}>Pick one and I&apos;ll show you how it works.</p>
      </div>
      <div className="mt-8 lg:col-span-8 lg:mt-0">
        <ul ref={listRef} className="group/list border-b border-ink">
          {projects.map((p, i) => (
            <li
              key={p.title}
              hidden={!all && i >= FIRST}
              onPointerEnter={() => setActive(i)}
              className="border-t border-ink transition-opacity duration-200 group-hover/list:opacity-40 focus-within:opacity-100! hover:opacity-100!"
            >
              <button type="button" onClick={() => setPitch(p)} className={`${focus} flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left active:bg-press md:gap-8 md:py-4`}>
                <span>
                  <span className="block text-lg leading-snug font-semibold tracking-[-0.02em] sm:text-xl lg:text-2xl">{p.title}</span>
                  <span className="mt-0.5 block text-[15px] leading-normal text-soft">{p.text}</span>
                </span>
                <span className={`${label} flex shrink-0 items-center gap-2 ${p.live ? "" : "max-sm:hidden"}`}>
                  {p.live && <span aria-hidden className="size-1.5 rounded-full bg-ink" />}
                  {p.tag}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`${outline} mt-6`}>
          {all ? "Show fewer" : `Show ${projects.length - FIRST} more`}
        </button>
      </div>
      {fine && <Preview listRef={listRef} active={active} warm={warm} />}
      {pitch && <Funnel project={pitch} onClose={closePitch} />}
    </section>
  )
}
