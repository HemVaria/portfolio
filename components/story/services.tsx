"use client"

import { useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { CalBookingButton } from "@/components/cal-booking"
import { book, dL, dM, focus, label, MOTION, Scramble } from "./kit"

type Demo = "build" | "agent" | "schedule" | "speed"

// The five services, one line each. Open a row for what you get and the matching case studies.
const SERVICES: { t: string; d: string; s: string[]; get: string[]; work: [string, string][]; demo: Demo; page: string }[] = [
  {
    t: "Product engineering",
    d: "Whole products, from the database to the last pixel.",
    s: ["Next.js", "Node.js", "PostgreSQL"],
    get: ["Database, API and interface built as one", "Roles and permissions from day one", "Deployed, documented and handed over"],
    work: [["revtrack-gst-invoicing", "RevTrack"], ["hr-automation-platform", "HR Automation Platform"]],
    demo: "build",
    page: "web-development",
  },
  {
    t: "AI & agents",
    d: "AI as infrastructure: agents, multimodal pipelines and MCP tools.",
    s: ["Claude Code", "MCP", "Whisper"],
    get: ["Agents that work inside your tools, not a chat box", "A person approves anything risky", "Runs on your accounts and your data"],
    work: [["ai-voice-sales-agent", "AI Sales Voice Agent"], ["meta-ads-automation", "Performance Marketing Automation"]],
    demo: "agent",
    page: "ai-agents",
  },
  {
    t: "Automation",
    d: "Work that runs itself, on a schedule, without anyone touching it.",
    s: ["n8n", "Cron Workers", "GitHub Actions"],
    get: ["The repeated task mapped before anything is built", "Runs on a schedule or a trigger", "Alerts you when something needs a person"],
    work: [["content-seo-automation", "Content and SEO Automation Engine"], ["ecommerce-order-automation", "E-commerce Order and Shipping"]],
    demo: "schedule",
    page: "ai-automation",
  },
  {
    t: "Edge & speed",
    d: "Fast sites on Cloudflare's edge, tuned for Core Web Vitals.",
    s: ["Cloudflare", "Web Vitals", "Vercel"],
    get: ["Sites and workers on Cloudflare's edge", "Core Web Vitals checked before launch", "Caching and images tuned"],
    work: [["ecommerce-order-automation", "E-commerce Order and Shipping"], ["ai-voice-sales-agent", "AI Sales Voice Agent"]],
    demo: "speed",
    page: "website-redesign",
  },
  {
    t: "AI video & images",
    d: "Product reels, carousels and ad creatives, made with AI.",
    s: ["Reels", "Carousels", "Ad creatives"],
    get: ["Reels and carousels in your brand style", "Your real product kept accurate", "Fresh pieces every week if you need them"],
    work: [],
    demo: "build",
    page: "ai-video-images",
  },
]

// A tiny looping sketch of each service. Plays only while its row is hovered or open.
function MiniDemo({ kind, active }: { kind: Demo; active: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    const q = gsap.utils.selector(ref)
    const t = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6 })
    if (kind === "build") {
      t.from(q("[data-b]"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.35, ease: "power2.out", stagger: 0.12 })
    } else if (kind === "agent") {
      t.set(q("[data-sel]"), { attr: { width: 0, height: 0 } })
        .fromTo(q("[data-cur]"), { x: 150, y: 50 }, { x: 52, y: 14, duration: 0.6, ease: "power2.inOut" })
        .to(q("[data-cur]"), { x: 120, y: 40, duration: 0.45, ease: "power2.inOut" })
        .to(q("[data-sel]"), { attr: { width: 68, height: 26 }, duration: 0.45, ease: "power2.inOut" }, "<")
        .to(q("[data-sel]"), { attr: { "fill-opacity": 0.3 }, duration: 0.15 })
        .to({}, { duration: 0.5 })
    } else if (kind === "schedule") {
      t.from(q("[data-log]"), { opacity: 0, x: -6, duration: 0.25, stagger: 0.45 }).to({}, { duration: 0.6 })
    } else {
      const n = { v: 320 }
      const out = q("[data-ms]")[0]
      t.fromTo(q("[data-bar]"), { attr: { width: 150 } }, { attr: { width: 18 }, duration: 1.1, ease: "power3.out" }).fromTo(
        n,
        { v: 320 },
        { v: 38, duration: 1.1, ease: "power3.out", onUpdate: () => (out.textContent = `${Math.round(n.v)} ms`) },
        "<",
      )
    }
    if (!matchMedia(MOTION).matches) t.progress(0.99)
    tl.current = t
    return () => {
      t.kill()
    }
  }, [kind])

  useEffect(() => {
    if (!matchMedia(MOTION).matches) return
    if (active) tl.current?.play()
    else tl.current?.pause()
  }, [active])

  const mono = { fontFamily: "var(--font-story-mono), monospace", fontSize: 9 }
  return (
    <svg ref={ref} viewBox="0 0 168 56" aria-hidden className="h-14 w-[168px] overflow-visible">
      {kind === "build" && (
        <g fill="#111">
          <rect data-b x="0" y="0" width="168" height="8" />
          <rect data-b x="0" y="12" width="36" height="44" />
          <rect data-b x="42" y="12" width="60" height="20" fill="#111" fillOpacity="0.35" />
          <rect data-b x="108" y="12" width="60" height="20" />
          <rect data-b x="42" y="36" width="126" height="20" fill="none" stroke="#111" />
        </g>
      )}
      {kind === "agent" && (
        <g>
          <rect x="52" y="14" width="68" height="26" fill="none" stroke="#111" />
          <rect data-sel x="52" y="14" width="0" height="0" fill="#111" fillOpacity="0.12" stroke="#111" />
          <text x="60" y="30" style={mono} fill="#111">invoice</text>
          <path data-cur d="M0 0 L0 13 L3.5 10 L6 15.5 L8 14.5 L5.6 9.2 L10.4 9.2 Z" fill="#111" stroke="#fff" strokeWidth="1" />
        </g>
      )}
      {kind === "schedule" &&
        ["08:00  report    ✓", "08:05  invoices  ✓", "08:10  replies   ✓"].map((l, i) => (
          <text key={l} data-log x="0" y={14 + i * 18} style={{ ...mono, whiteSpace: "pre" }} fill="#111">
            {l}
          </text>
        ))}
      {kind === "speed" && (
        <g>
          <rect x="0" y="22" width="150" height="10" fill="none" stroke="#111" />
          <rect data-bar x="0" y="22" width="150" height="10" fill="#111" />
          <text data-ms x="0" y="50" style={mono} fill="#111">
            38 ms
          </text>
        </g>
      )}
    </svg>
  )
}

function Row({ v, i, open, onToggle }: { v: (typeof SERVICES)[number]; i: number; open: boolean; onToggle: () => void }) {
  const id = useId()
  const [hover, setHover] = useState(false)
  return (
    <li
      data-row
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className="group relative overflow-hidden border-t border-ink last:border-b"
    >
      {/* gray wipe on hover */}
      <span
        aria-hidden
        className={`absolute inset-0 origin-left bg-press transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-x-100 motion-reduce:transition-none ${open ? "scale-x-100" : "scale-x-0"}`}
      />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-labelledby={`${id}-title`}
        onClick={onToggle}
        className={`relative flex w-full flex-col gap-3 py-7 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink text-left md:grid md:grid-cols-12 md:items-center md:gap-6 md:py-9`}
      >
        <span className={`${label} md:col-span-1`}>0{i + 1}</span>
        <span id={`${id}-title`} className={`${dM} flex items-center justify-between gap-4 md:col-span-4 md:justify-start`}>
          {v.t}
          <span aria-hidden className={`${label} text-base transition-transform duration-300 ${open ? "rotate-45" : ""}`}>
            +
          </span>
        </span>
        <span className="text-[15px] leading-normal text-soft group-hover:text-ink md:col-span-4">{v.d}</span>
        <span className="relative hidden min-h-14 md:col-span-3 md:flex md:items-center md:justify-end">
          {/* tool chips, swapped for the mini demo while the row is hovered or open */}
          <span className={`flex flex-wrap justify-end gap-2 transition-opacity duration-300 ${hover || open ? "opacity-0" : ""}`}>
            {v.s.map((s) => (
              <span key={s} className={`${label} border border-current px-2 py-1`}>
                {s}
              </span>
            ))}
          </span>
          <span className={`absolute inset-y-0 right-0 flex items-center transition-opacity duration-300 ${hover || open ? "" : "opacity-0"}`}>
            <MiniDemo kind={v.demo} active={hover || open} />
          </span>
        </span>
      </button>

      {/* Height animates with the grid 0fr to 1fr trick; ScrollTrigger re-measures once it settles. */}
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-title`}
        inert={!open}
        onTransitionEnd={(e) => e.propertyName === "grid-template-rows" && ScrollTrigger.refresh()}
        className={`relative grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="grid gap-8 pb-9 md:grid-cols-12 md:gap-6">
            <div className="md:hidden">
              <MiniDemo kind={v.demo} active={open} />
            </div>
            <div className="md:col-span-4 md:col-start-2">
              <p className={`${label} text-soft`}>What you get</p>
              <ul className="mt-3 space-y-2">
                {v.get.map((g) => (
                  <li key={g} className="flex gap-3 leading-snug">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-ink" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-4">
              <p className={`${label} text-soft`}>{v.work.length ? "Related work" : "See it"}</p>
              <ul className="mt-3 border-t border-ink/20">
                {[...v.work.map(([slug, name]) => [`/work/${slug}`, name]), [`/services/${v.page}`, "Full service page"]].map(([href, name]) => (
                  <li key={href} className="border-b border-ink/20">
                    <Link href={href} className={`${focus} group/l flex min-h-11 items-center justify-between gap-4 py-2 hover:underline`}>
                      {name}
                      <span aria-hidden className="transition-transform group-hover/l:translate-x-1">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-3 md:flex md:items-end md:justify-end">
              <CalBookingButton
                calLink="hehehem-s8zjfl/15min"
                className={`${book} w-full justify-between md:w-auto`}
              >
                Book a call about this <span aria-hidden>→</span>
              </CalBookingButton>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

export default function Services() {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add(MOTION, () => {
      gsap.from("[data-row]", {
        yPercent: 40,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ref.current!.querySelector("ul"), start: "top 80%", toggleActions: "play none none none" },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} id="services" className="scroll-mt-20 px-5 py-20 md:px-12 md:py-48">
      <Scramble as="h2" text="What I do." className={dL} />
      <ul className="mt-10 md:mt-16">
        {SERVICES.map((v, i) => (
          <Row key={v.t} v={v} i={i} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
        ))}
      </ul>
      <Link href="/services" className={`${label} ${focus} mt-8 inline-flex min-h-11 items-center gap-2 hover:underline`}>
        All services, including Shopify, redesigns and maintenance <span aria-hidden>→</span>
      </Link>
    </section>
  )
}
