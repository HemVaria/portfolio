"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Coffee, FileText, Github, Instagram, Linkedin, Mail } from "lucide-react"
import { CalBookingButton } from "@/components/cal-booking"
import { CAL_LINK } from "@/lib/site"
import { bodyL, book, dXL, focus, label, mono, Scramble, usePrefersMotion } from "./kit"
import { MegaNav, MenuList } from "./mega-menu"
import { WebButton } from "./web-button"
import OrbitBand from "./orbit-band"

gsap.registerPlugin(ScrollTrigger)

const ext = { target: "_blank", rel: "noopener noreferrer" }
// WhatsApp's mark isn't in lucide; this one is Tabler's (MIT), drawn on the same grid.
const WhatsApp = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
)
const write = [
  { text: "Email", Icon: Mail, detail: "hemvaria007@gmail.com", href: "mailto:hemvaria007@gmail.com" },
  { text: "WhatsApp", Icon: WhatsApp, detail: "+91 82004 87838", href: "https://wa.me/918200487838", ...ext },
]
const links = [
  { text: "LinkedIn", Icon: Linkedin, href: "https://linkedin.com/in/hem-varia" },
  { text: "Instagram", Icon: Instagram, href: "https://instagram.com/hehehem.exe" },
  { text: "GitHub", Icon: Github, href: "https://github.com/HemVaria" },
  { text: "Resume", Icon: FileText, href: "/resume.pdf" },
  { text: "Coffee", Icon: Coffee, href: "https://www.buymeacoffee.com/hehehem", before: "Buy me a " },
]
// Menu type scales with the shorter of width and height, so the panel never overflows.
const menuBig = "text-[clamp(1.75rem,min(4.4vw,5vh),3rem)] font-bold leading-[0.95] tracking-[-0.045em]"
const barLink = `${focus} inline-flex h-11 items-center px-2 underline-offset-4 hover:underline`

// Every way to reach me, in the menu and the footer: book first, then write, then the rest as icons.
function Contact() {
  const tile = `${focus} relative flex transition-colors duration-150 hover:bg-ink hover:text-paper focus-visible:z-10 active:opacity-70`
  return (
    <div className="@container flex flex-col gap-3">
      <CalBookingButton calLink={CAL_LINK} className={`${book} min-h-14! w-full justify-between! px-6! text-[13px]!`}>
        Book a 30-minute call <span aria-hidden>→</span>
      </CalBookingButton>
      <div data-row className="grid grid-cols-2 gap-3">
        {write.map(({ text, Icon, detail, ...a }) => (
          <a key={text} {...a} className={`${tile} min-h-14 items-center gap-3 rounded-full border border-ink px-5`}>
            <Icon aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
            <span className="text-lg font-medium tracking-[-0.02em]">{text}</span>
            <span className={`${label} ml-auto hidden opacity-60 @2xl:block`}>{detail}</span>
          </a>
        ))}
      </div>
      <ul data-row className="grid grid-cols-5 divide-x divide-ink rounded-[28px] border border-ink">
        {links.map(({ text, Icon, before, href }) => (
          <li key={text} className="group">
            <a href={href} {...ext} className={`${tile} group-first:rounded-l-[27px] group-last:rounded-r-[27px] min-h-[4.75rem] flex-col items-center justify-center gap-2.5 @min-[52rem]:min-h-14 @min-[52rem]:flex-row`}>
              <Icon aria-hidden className="size-[22px] shrink-0" strokeWidth={1.75} />
              <span className={`${mono} text-[min(11px,3vw)] font-medium uppercase @lg:tracking-[0.14em]`}>
                {before && <span className="sr-only @min-[52rem]:not-sr-only">{before}</span>}
                {text}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Navigation that opens into the same link rows as the footer.
export function Menu() {
  const [open, setOpen] = useState(false)
  const [mega, setMega] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const motion = usePrefersMotion()

  // Thin line under the bar: how far down the page you are.
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => gsap.set(progress.current, { scaleX: self.progress }),
    })
    return () => st.kill()
  }, [])

  useEffect(() => {
    if (!open) return
    const el = panel.current!
    document.documentElement.style.overflow = "hidden"
    window.lenis?.stop()
    el.querySelector<HTMLElement>("a,button")?.focus()
    if (motion) {
      gsap
        .timeline()
        .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "power4.inOut" })
        .from(el.querySelectorAll("[data-row]"), { y: 18, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.04, clearProps: "transform,opacity" }, 0.2)
    }
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    addEventListener("keydown", esc)
    return () => {
      document.documentElement.style.overflow = ""
      window.lenis?.start()
      removeEventListener("keydown", esc)
    }
  }, [open, motion])

  const close = () => setOpen(false)
  // A section on this page: close first (which unlocks page scroll), then glide to it.
  // "/#id" links scroll in place on the home page. Anything else (another page, or a home section from another page) navigates normally.
  const go = (e: React.MouseEvent, href: string) => {
    const hash = href.slice(href.indexOf("#"))
    const el = href.includes("#") && (href.startsWith("#") || location.pathname === "/") ? document.querySelector<HTMLElement>(hash) : null
    if (!el) return close()
    e.preventDefault()
    close()
    requestAnimationFrame(() => {
      if (window.lenis) window.lenis.scrollTo(el, { offset: -80 })
      else el.scrollIntoView({ behavior: motion ? "smooth" : "auto" })
    })
  }
  return (
    <>
      {/* Dims the page behind an open panel. */}
      <div aria-hidden className={`pointer-events-none fixed inset-0 z-30 hidden bg-ink/25 transition-opacity duration-200 ease-out lg:block ${mega ? "opacity-100" : "opacity-0"}`} />
      {/* Floating liquid-glass bar: no borders, just blur, a light rim and a sheen. */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 md:top-4">
        <div className="pointer-events-auto relative flex h-14 w-full max-w-[880px] items-center justify-between gap-3 rounded-full bg-white/80 px-2 lg:grid lg:max-w-[1080px] lg:grid-cols-[1fr_auto_1fr] shadow-[0_10px_40px_-10px_rgba(17,17,17,0.18),inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.3)] ring-1 ring-white/60 backdrop-blur-xl backdrop-saturate-150">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(115deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0)_38%,rgba(255,255,255,0)_62%,rgba(255,255,255,0.3)_100%)]"
          />
          <div className="relative flex items-center gap-3">
            <Link
              href="/"
              aria-label="Hem Varia, home"
              className={`${focus} relative block size-10 rounded-full transition-transform duration-300 hover:scale-105`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/avatar.webp"
                alt=""
                width={40}
                height={40}
                className="size-10 rounded-full object-cover ring-2 ring-white/80 transition-shadow hover:ring-ink"
              />
            </Link>
            <p className={`${label} hidden items-center gap-3 whitespace-nowrap md:flex`}>
              <span aria-hidden className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-ink opacity-40 motion-reduce:animate-none" />
                <span className="relative size-2 rounded-full bg-ink" />
              </span>
              <Status />
              <span aria-hidden className="text-ink/30 lg:hidden">/</span>
              <span className="text-soft lg:hidden">
                <Clock />
              </span>
            </p>
          </div>

          <MegaNav go={go} onOpenChange={setMega} />
          <CalBookingButton
            calLink={CAL_LINK}
            className={`${label} ${focus} relative hidden h-10 cursor-pointer items-center gap-2 justify-self-end rounded-full bg-signal px-5 text-white transition-[transform,background-color] duration-150 ease-out hover:bg-[#c2330a] active:scale-[0.97] lg:inline-flex`}
          >
            Book a call <span aria-hidden>→</span>
          </CalBookingButton>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(true)}
            className={`${label} ${focus} group relative flex h-10 items-center gap-3 rounded-full bg-ink pr-4 pl-5 text-paper lg:hidden transition-[transform,background-color] duration-150 ease-out hover:bg-ink/80 active:scale-[0.97]`}
          >
            Menu
            <span aria-hidden className="flex w-4 flex-col gap-[5px]">
              <span className="h-px w-full bg-current transition-transform duration-300 group-hover:translate-x-[3px]" />
              <span className="h-px w-full bg-current transition-transform duration-300 group-hover:-translate-x-[3px]" />
            </span>
          </button>
          <span ref={progress} aria-hidden className="absolute inset-x-8 bottom-0 h-0.5 origin-left scale-x-0 rounded-full bg-ink" />
        </div>
      </header>
      {open && (
        <div
          id="menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper px-5 pb-8 md:px-12"
        >
          <div className="flex h-14 shrink-0 items-center justify-between pt-3 md:pt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/avatar.webp" alt="" width={40} height={40} className="size-10 rounded-full object-cover ring-2 ring-white/80" />
            <button
              type="button"
              onClick={close}
              className={`${label} ${focus} flex h-10 items-center gap-3 rounded-full bg-ink px-5 text-paper transition-[transform,background-color] duration-150 ease-out hover:bg-ink/80 active:scale-[0.97]`}
            >
              Close <span aria-hidden className="text-sm leading-none">×</span>
            </button>
          </div>
          {/* Sized by viewport height too, so every row fits on short screens. */}
          <nav aria-label="Main" className="mt-6 grid flex-1 content-start gap-8 md:mt-[4vh] md:grid-cols-2 md:gap-16">
            <MenuList go={go} rowClass={menuBig} />
            <Contact />
          </nav>
        </div>
      )}
    </>
  )
}

// Local time in India, ticking (from the old footer).
// Agents report what they're doing here ("3 agents building…"); otherwise it shows availability.
// Layout effect so the listener is attached before the hero's agents start (they run in a layout effect too).
function Status() {
  const [msg, setMsg] = useState<string | null>(null)
  useLayoutEffect(() => {
    let t = 0
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ text: string | null; ttl?: number }>).detail
      clearTimeout(t)
      setMsg(d.text)
      if (d.ttl) t = window.setTimeout(() => setMsg(null), d.ttl)
    }
    addEventListener("agents:status", on)
    return () => {
      removeEventListener("agents:status", on)
      clearTimeout(t)
    }
  }, [])
  return <span aria-live="polite">{msg ?? "Available for projects"}</span>
}

export function Clock() {
  const [t, setT] = useState("")
  useEffect(() => {
    const f = () =>
      setT(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }) + " IST")
    f()
    const id = setInterval(f, 15000)
    return () => clearInterval(id)
  }, [])
  return <time suppressHydrationWarning>{t}</time>
}

export function Footer() {
  return (
    <footer
      id="talk"
      className="flex min-h-svh scroll-mt-20 flex-col justify-between border-t-2 border-ink px-5 pt-16 pb-8 md:px-12"
    >
      <div>
        <OrbitBand />
        <Scramble as="h2" text="Let's talk." className={dXL.replace(" uppercase", "")} />
        <p className={`${bodyL} mt-6 max-w-[38ch] text-balance text-soft`}>
          Got a task your team repeats every week? Tell me about it.
        </p>
        {usePathname() !== "/problems" && (
          <div className="mt-8">
            <WebButton href="/problems" label="Get started →" />
          </div>
        )}
        <div className="mt-10 md:mt-16 md:w-2/3">
          <Contact />
          <CalBookingButton
            calLink="hehehem-s8zjfl/15min"
            className={`${label} ${focus} mt-2 inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4 hover:no-underline`}
          >
            Or book a 15-minute call
          </CalBookingButton>
        </div>
      </div>
      <div className={`${label} flex flex-col items-start gap-2 pt-8 md:flex-row md:items-center md:justify-between`}>
        <p>
          Hem Varia / Vadodara, <Clock />
        </p>
        <nav aria-label="Footer" className="-mx-2 flex flex-wrap gap-x-2">
          <Link href="/work" className={barLink}>
            Case studies
          </Link>
          <Link href="/blog" className={barLink}>
            Blog
          </Link>
          <a href="#top" className={barLink}>
            Back to top
          </a>
        </nav>
      </div>
    </footer>
  )
}

// Every page: paper ground, the floating bar and menu, then the page, then the footer.
export default function PageShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <div
      id="top"
      className="min-h-screen bg-paper font-(family-name:--font-story-sans) text-ink [-webkit-tap-highlight-color:transparent] selection:bg-signal selection:text-white [&_a]:touch-manipulation [&_button]:touch-manipulation"
    >
      <Menu />
      {children}
      <Footer />
    </div>
  )
}
