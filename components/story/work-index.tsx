"use client"

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight } from "lucide-react"
import { CalBookingButton } from "@/components/cal-booking"
import { bodyL, book, dL, dM, focus, label, outline, Scramble, usePrefersMotion } from "./kit"
import { AdsScene, BillScene, CallScene, OrderScene } from "./work-scenes"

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
  Scene?: ComponentType // the first four play as small working screens; the rest are plain rows
}

// In words a client would use. Every card and row opens the pitch, never a raw link.
const projects: Project[] = [
  {
    title: "Full e-commerce automation",
    text: "Invoices, shipping, tracking and updates. Your whole order process, running in one place.",
    tag: "Live",
    live: true,
    steps: ["A new order comes in", "The courier is booked", "Invoice and shipping label are made", "Tracking goes back to your store", "Your team gets an update"],
    caseStudy: "ecommerce-order-automation",
    Scene: OrderScene,
  },
  {
    title: "An AI that calls new leads",
    text: "It rings people seconds after they sign up, then sends the right follow-up emails.",
    tag: "Built and tested",
    steps: ["Someone signs up", "The AI calls them within seconds", "It texts a payment link or books a callback", "The right follow-up emails start"],
    caseStudy: "ai-voice-sales-agent",
    Scene: CallScene,
  },
  {
    title: "Ads that report on themselves",
    text: "A clear report, useful suggestions, and new campaigns ready for a person to approve.",
    tag: "Demo on a call",
    private: true,
    image: "/images/projects/thumbs/performance-marketing.webp",
    caseStudy: "meta-ads-automation",
    Scene: AdsScene,
  },
  {
    title: "RevTrack, simple GST billing",
    text: "Bills, expenses and income in one place. My team's own product.",
    tag: "Live",
    live: true,
    image: "/images/projects/thumbs/revtrack.webp",
    caseStudy: "revtrack-gst-invoicing",
    Scene: BillScene,
  },
  {
    title: "IMS, an agency in one system",
    text: "Clients, jobs, approvals and invoices for a creative agency, all in one place.",
    tag: "Code on GitHub",
    image: "/images/projects/thumbs/ims.webp",
    repo: "https://github.com/HemVaria/Ims",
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
    return <img src={p.image} alt="" className={`block w-full object-cover grayscale ${className}`} />
  return (
    <ol className={`flex w-full flex-col justify-center gap-2.5 bg-surface px-[8%] text-[clamp(0.75rem,0.6rem+0.5vw,0.9375rem)] leading-tight font-medium ${className}`}>
      {p.steps?.map((s) => (
        <li key={s} className="relative flex items-center gap-3 before:size-2 before:shrink-0 before:rounded-full before:bg-ink after:absolute after:top-1/2 after:left-[3.5px] after:h-[calc(100%+0.625rem)] after:w-px after:bg-ink last:after:hidden">
          {s}
        </li>
      ))}
    </ol>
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
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose()
      if (e.key !== "Tab") return
      // Tab goes round inside the window.
      const all = el.querySelectorAll<HTMLElement>("button, a")
      const end = e.shiftKey ? all[0] : all[all.length - 1]
      if (document.activeElement !== end && el.contains(document.activeElement)) return
      e.preventDefault()
      ;(e.shiftKey ? all[all.length - 1] : all[0]).focus()
    }
    addEventListener("keydown", keys)
    return () => {
      document.documentElement.style.overflow = ""
      window.lenis?.start()
      removeEventListener("keydown", keys)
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
        className="max-h-[100dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-t-[28px] bg-paper md:mx-5 md:rounded-[28px]"
      >
        <Picture p={project} className="aspect-video border-b border-ink/10" />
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

const SPAN = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"]

function WorkCard({ p, span, onOpen }: { p: Project & { Scene: ComponentType }; span: string; onOpen: () => void }) {
  const dark = p.Scene === CallScene
  return (
    <li
      className={`group relative flex flex-col gap-5 rounded-[28px] border p-5 transition-[border-color,transform] duration-150 ease-out has-[button:active]:scale-[0.99] md:p-6 ${span} ${dark ? "border-ink bg-ink text-paper" : "border-ink/10 bg-surface hover:border-ink/30"}`}
    >
      <div>
        <p className={`${label} flex items-center gap-2 ${dark ? "text-paper/65" : "text-soft"}`}>
          {p.live && <span aria-hidden className="size-1.5 rounded-full bg-ink" />}
          {p.tag}
        </p>
        <h3 className="mt-3 pr-12 text-xl leading-tight font-semibold tracking-[-0.03em] text-balance lg:text-2xl">
          {/* The button covers the whole card. */}
          <button
            type="button"
            onClick={onOpen}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:z-10 after:rounded-[28px] after:outline-offset-3 after:outline-ink focus-visible:after:outline-2"
          >
            {/* "e-commerce" must not break at its hyphen */}
            {p.title.split(" ").map((w, i) => (
              <span key={i}>
                {i > 0 && " "}
                <span className="whitespace-nowrap">{w}</span>
              </span>
            ))}
          </button>
        </h3>
        <p className={`mt-1.5 max-w-[46ch] text-[15px] leading-normal ${dark ? "text-paper/75" : "text-soft"}`}>{p.text}</p>
        <span
          aria-hidden
          className={`absolute top-5 right-5 grid size-10 place-items-center rounded-full transition-colors duration-150 md:top-6 md:right-6 ${dark ? "bg-paper/10 group-hover:bg-paper group-hover:text-ink" : "bg-paper group-hover:bg-ink group-hover:text-paper"}`}
        >
          <ArrowUpRight className="size-[18px]" strokeWidth={1.75} />
        </span>
      </div>
      <p.Scene />
    </li>
  )
}

const cards = projects.filter((p): p is Project & { Scene: ComponentType } => !!p.Scene)
const rows = projects.filter((p) => !p.Scene)

export default function WorkIndex() {
  const [all, setAll] = useState(false)
  const [pitch, setPitch] = useState<Project | null>(null)
  const closePitch = useCallback(() => setPitch(null), [])

  // The page got longer or shorter, so everything below re-measures.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [all])

  return (
    <section id="work" className="scroll-mt-20 px-5 py-16 md:px-12 md:py-28">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Scramble as="h2" text="Things I built." className={dL} />
        <p className={`${bodyL} max-w-[24ch] text-balance text-soft md:text-right`}>Pick one and I&apos;ll show you how it works.</p>
      </div>
      <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-4 lg:grid-cols-12">
        {cards.map((p, i) => (
          <WorkCard key={p.title} p={p} span={SPAN[i]} onOpen={() => setPitch(p)} />
        ))}
      </ul>
      <ul id="more-work" hidden={!all} className="mt-8 border-b border-ink/15">
        {rows.map((p) => (
          <li key={p.title} className="border-t border-ink/15">
            <button type="button" onClick={() => setPitch(p)} className={`${focus} flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left active:bg-press md:gap-8 md:py-4`}>
              <span>
                <span className="block text-lg leading-snug font-semibold tracking-[-0.02em] sm:text-xl">{p.title}</span>
                <span className="mt-0.5 block text-[15px] leading-normal text-soft">{p.text}</span>
              </span>
              <span className={`${label} shrink-0 max-sm:hidden`}>{p.tag}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" aria-expanded={all} aria-controls="more-work" onClick={() => setAll(!all)} className={`${outline} mt-6`}>
        {all ? "Show fewer" : `Show ${rows.length} more`}
      </button>
      {pitch && <Funnel project={pitch} onClose={closePitch} />}
    </section>
  )
}
