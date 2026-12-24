"use client"

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react"
import {
  BookOpen, Bot, Briefcase, Clapperboard, FileText, Github, Handshake, LayoutTemplate, Linkedin, Mail,
  MessageCircle, MonitorSmartphone, Package, PhoneCall, Rocket, Search, ShoppingBag, TrendingUp, User, Workflow, Wrench,
  type LucideIcon,
} from "lucide-react"
import { CalBookingButton } from "@/components/cal-booking"
import { problems } from "@/lib/problems"
import { CAL_LINK } from "@/lib/site"
import { focus, label } from "./kit"

type Item = { t: string; line: string; href: string; Icon: LucideIcon }
type Card = { t: string; line: string; cta: string; href?: string; image?: string } // no href: the card books a call
type Panel = { id: string; t: string; href: string; all?: string; groups: { t?: string; items: Item[] }[]; card: Card }
type Go = (e: MouseEvent, href: string) => void

// One source for the desktop panels and the phone menu.
const PANELS: Panel[] = [
  {
    id: "services",
    t: "Services",
    href: "/services",
    all: "All services",
    groups: [
      {
        t: "Put AI to work",
        items: [
          { t: "AI automation", line: "Repeated work that runs itself", href: "/services/ai-automation", Icon: Workflow },
          { t: "AI agents and voice", line: "Calls and follow-ups, handled", href: "/services/ai-agents", Icon: Bot },
          { t: "AI video and images", line: "Product ads, reels and UGC style", href: "/services/ai-video-images", Icon: Clapperboard },
        ],
      },
      {
        t: "Sell online",
        items: [
          { t: "Shopify and e-commerce", line: "Orders, invoices and shipping in one", href: "/services/shopify-ecommerce", Icon: ShoppingBag },
          { t: "Website redesign", line: "Make an old site clear and fast", href: "/services/website-redesign", Icon: LayoutTemplate },
          { t: "Web development", line: "Custom sites and web apps", href: "/services/web-development", Icon: MonitorSmartphone },
        ],
      },
      {
        t: "Launch and grow",
        items: [
          { t: "White label for agencies", line: "Built by me, under your name", href: "/services/white-label-agencies", Icon: Handshake },
          { t: "MVP development", line: "A first version people can use", href: "/services/mvp-development", Icon: Rocket },
          { t: "Website maintenance", line: "Kept fast, safe and up to date", href: "/services/website-maintenance", Icon: Wrench },
        ],
      },
    ],
    card: { t: "Not sure which one you need?", line: "Tell me what slows you down. You get a written plan and a fixed price.", cta: "Book a call" },
  },
  {
    id: "problem",
    t: "Your problem",
    href: "/problems",
    all: "All problems",
    groups: [{ items: problems.map(({ id, t, line, Icon }) => ({ t, line, Icon, href: `/problems#${id}` })) }],
    card: { t: "See it working", line: "Full e-commerce automation, from new order to delivery.", cta: "View case study", href: "/work/ecommerce-order-automation" },
  },
  {
    id: "work",
    t: "Work",
    href: "/work",
    groups: [
      {
        items: [
          { t: "E-commerce automation", line: "Invoices, shipping and tracking", href: "/work/ecommerce-order-automation", Icon: Package },
          { t: "AI voice agent", line: "Calls new leads within seconds", href: "/work/ai-voice-sales-agent", Icon: PhoneCall },
          { t: "Meta ads automation", line: "Reports, ideas and ready campaigns", href: "/work/meta-ads-automation", Icon: TrendingUp },
          { t: "Content and SEO engine", line: "Publishing and an 800+ post move", href: "/work/content-seo-automation", Icon: Search },
          { t: "RevTrack", line: "Simple GST billing, my team's product", href: "/work/revtrack-gst-invoicing", Icon: FileText },
          { t: "All case studies", line: "How each one was built", href: "/work", Icon: Briefcase },
        ],
      },
    ],
    card: { t: "12 AI videos", line: "Ads, explainers and animation.", cta: "Watch them", href: "/reels", image: "/media/ai/wall/explainer-3d.webp" },
  },
  {
    id: "about",
    t: "About",
    href: "/#about",
    groups: [
      {
        items: [
          { t: "About me", line: "Who builds your project", href: "/#about", Icon: User },
          { t: "Blog", line: "Notes on how I build things", href: "/blog", Icon: BookOpen },
          { t: "Email", line: "hemvaria007@gmail.com", href: "mailto:hemvaria007@gmail.com", Icon: Mail },
          { t: "WhatsApp", line: "+91 82004 87838", href: "https://wa.me/918200487838", Icon: MessageCircle },
          { t: "LinkedIn", line: "Connect with me", href: "https://linkedin.com/in/hem-varia", Icon: Linkedin },
          { t: "GitHub", line: "See my code", href: "https://github.com/HemVaria", Icon: Github },
        ],
      },
    ],
    card: { t: "Hi, I'm Hem", line: "AI automation engineer in Vadodara, India.", cta: "Let's talk", href: "#talk", image: "/images/portrait.webp" },
  },
]

const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})

// One menu row: icon tile, name, one line. The whole row is the link.
function Row({ item: { t, line, href, Icon }, go }: { item: Item; go: Go }) {
  return (
    <a
      href={href}
      {...ext(href)}
      onClick={(e) => go(e, href)}
      className={`${focus} group/row flex min-h-14 items-center gap-3 rounded-2xl p-2.5 transition-colors duration-150 ease-out hover:bg-paper active:bg-press`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-paper transition-colors duration-150 ease-out group-hover/row:bg-ink group-hover/row:text-paper">
        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] leading-snug font-semibold tracking-[-0.01em]">{t}</span>
        <span className="block text-[13.5px] leading-snug text-soft">{line}</span>
      </span>
    </a>
  )
}

function PanelCard({ card, go, wide }: { card: Card; go: Go; wide: boolean }) {
  const { t, line, cta, href, image } = card
  const cls = `${focus} group/card relative isolate flex w-full cursor-pointer gap-4 overflow-hidden rounded-2xl p-5 text-left transition-transform duration-150 ease-out active:scale-[0.99] ${
    wide ? "items-center justify-between" : "min-h-52 flex-col justify-end"
  } bg-ink text-paper`
  const inner = (
    <>
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
          <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/70 to-ink/10" />
        </>
      )}
      <span className="block">
        <span className="block text-lg leading-tight font-semibold tracking-[-0.02em]">{t}</span>
        <span className="mt-1 block text-[14px] leading-snug">{line}</span>
      </span>
      <span className={`${label} flex shrink-0 items-center gap-2`}>
        {cta}
        <span aria-hidden className="transition-transform duration-150 ease-out group-hover/card:translate-x-1 motion-reduce:transform-none">→</span>
      </span>
    </>
  )
  return href ? (
    <a href={href} onClick={(e) => go(e, href)} className={cls}>{inner}</a>
  ) : (
    <CalBookingButton calLink={CAL_LINK} className={cls}>{inner}</CalBookingButton>
  )
}

// Desktop: a mouse opens panels on hover, the down arrow opens them from the keyboard. Each name is a link to its own page.
export function MegaNav({ go, onOpenChange }: { go: Go; onOpenChange: (open: boolean) => void }) {
  const [open, setOpen] = useState<string | null>(null)
  const [swap, setSwap] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const timer = useRef(0)

  const show = (id: string | null) => {
    clearTimeout(timer.current)
    if (id === open) return
    setSwap(!!id && !!open) // moving along the bar changes panels at once; only the first one animates in
    setOpen(id)
    onOpenChange(!!id)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (!open) return
    const shut = () => {
      clearTimeout(timer.current)
      setSwap(false)
      setOpen(null)
      onOpenChange(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (nav.current?.contains(document.activeElement)) nav.current.querySelector<HTMLElement>(`[aria-controls="mm-${open}"]`)?.focus()
      shut()
    }
    const down = (e: globalThis.PointerEvent) => !nav.current?.contains(e.target as Node) && shut()
    addEventListener("keydown", key)
    addEventListener("pointerdown", down)
    return () => {
      removeEventListener("keydown", key)
      removeEventListener("pointerdown", down)
    }
  }, [open, onOpenChange])

  const enter = (e: PointerEvent, id: string) => e.pointerType === "mouse" && show(id)
  const leave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => show(null), 160)
  }

  return (
    <nav
      ref={nav}
      aria-label="Main"
      className="hidden lg:block"
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && show(null)}
      // every link and card inside a panel closes it
      onClick={(e) => (e.target as Element).closest("[data-panel] :is(a,button)") && show(null)}
    >
      <ul className="flex items-center">
        {PANELS.map((p) => {
          const on = open === p.id
          const wide = p.groups.length > 1
          return (
            <li key={p.id} className="flex h-14 items-center" onPointerEnter={(e) => enter(e, p.id)} onPointerLeave={leave}>
              <a
                href={p.href}
                aria-expanded={on}
                aria-controls={`mm-${p.id}`}
                onClick={(e) => {
                  show(null)
                  go(e, p.href)
                }}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowDown") return
                  e.preventDefault()
                  show(p.id)
                }}
                className={`${focus} flex h-10 items-center rounded-full px-4 text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors duration-150 ease-out ${on ? "bg-ink text-paper" : "hover:bg-ink/8"}`}
              >
                {p.t}
              </a>
              {/* the top padding bridges the gap under the bar, so the mouse never leaves the menu on its way down */}
              <div
                id={`mm-${p.id}`}
                data-panel
                className={`absolute inset-x-0 top-full origin-top pt-3 ${
                  on
                    ? `visible z-10 opacity-100 ${swap ? "" : "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:scale-100"}`
                    : `invisible opacity-0 motion-safe:scale-[0.98] ${open ? "" : "transition-[opacity,scale,visibility] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"}`
                }`}
              >
                <div
                  data-lenis-prevent
                  className={`grid max-h-[calc(100dvh-7rem)] gap-3 overflow-y-auto overscroll-contain rounded-[28px] border border-ink/10 bg-surface p-3 shadow-[0_24px_60px_-20px_rgba(17,17,17,0.35)] ${wide ? "" : "grid-cols-[1fr_17rem]"}`}
                >
                  <div className={wide ? "grid grid-cols-3 gap-3" : ""}>
                    {p.groups.map((g) => (
                      <div key={g.t ?? p.id}>
                        {g.t && <p className={`${label} px-2.5 pt-2 pb-2 text-soft`}>{g.t}</p>}
                        <ul className={wide ? "" : "grid grid-cols-2 gap-1"}>
                          {g.items.map((i) => (
                            <li key={i.t}><Row item={i} go={go} /></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className={wide ? "grid grid-cols-[1fr_auto] gap-3" : "flex"}>
                    <PanelCard card={p.card} go={go} wide={wide} />
                    {wide && (
                      <a href={p.href} onClick={(e) => go(e, p.href)} className={`${label} ${focus} flex items-center gap-2 rounded-2xl border border-ink px-6 transition-colors duration-150 ease-out hover:bg-ink hover:text-paper`}>
                        {p.all} <span aria-hidden>→</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// Phones and tablets: the same panels as rows that open one at a time.
export function MenuList({ go, rowClass }: { go: Go; rowClass: string }) {
  return (
    <div className="border-t border-ink">
      {PANELS.map((p) => (
        <details key={p.id} name="menu" data-row className="group border-b border-ink">
          <summary className={`${focus} ${rowClass} flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-[min(1rem,1.6vh)] [&::-webkit-details-marker]:hidden`}>
            {p.t}
            <span aria-hidden className="text-3xl font-normal transition-transform duration-200 ease-out group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <div className="-mx-2.5 pb-4">
            {p.groups.map((g) => (
              <div key={g.t ?? p.id}>
                {g.t && <p className={`${label} px-2.5 pt-3 pb-1 text-soft`}>{g.t}</p>}
                <ul className="sm:grid sm:grid-cols-2">
                  {g.items.map((i) => (
                    <li key={i.t} className="[&_a>span:first-child]:bg-surface"><Row item={i} go={go} /></li>
                  ))}
                </ul>
              </div>
            ))}
            {p.all && (
              <a href={p.href} onClick={(e) => go(e, p.href)} className={`${label} ${focus} mx-2.5 mt-3 flex min-h-12 items-center justify-between rounded-2xl border border-ink px-5 active:bg-press`}>
                {p.all} <span aria-hidden>→</span>
              </a>
            )}
          </div>
        </details>
      ))}
    </div>
  )
}
