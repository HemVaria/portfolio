"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { dL, focus, label, Scramble, usePrefersMotion } from "./kit"

// Three real jobs, each step named after the tool that does it. Steps come from the case study
// flows and stacks in lib/work.ts; keep them true when editing.
type Node = { tool: string; icon?: string; step: string; detail: string; person?: true }
type Flow = { id: string; t: string; nodes: Node[]; link: [string, string] }

const FLOWS: Flow[] = [
  {
    id: "orders",
    t: "E-commerce orders",
    nodes: [
      { tool: "Shopify", icon: "shopify", step: "Order comes in", detail: "From Shopify or Amazon" },
      { tool: "Cloudflare Workers", icon: "cloudflareworkers", step: "Sorts it", detail: "Standard orders go straight through" },
      { tool: "Shiprocket", step: "Books the courier", detail: "Shipment, label and tracking" },
      { tool: "SharePoint", step: "Files the paperwork", detail: "Invoice and label saved" },
      { tool: "Microsoft Teams", step: "Tells the team", detail: "Or the platform you already use" },
    ],
    link: ["/work/ecommerce-order-automation", "Order and shipping automation"],
  },
  {
    id: "leads",
    t: "Lead follow-up",
    nodes: [
      { tool: "Your funnel", step: "Lead signs up", detail: "A hot lead fills the form" },
      { tool: "Vapi", step: "Calls in seconds", detail: "An AI voice agent rings them" },
      { tool: "PayPal", icon: "paypal", step: "Takes payment", detail: "Payment link sent during the call" },
      { tool: "Cloudflare D1", icon: "cloudflare", step: "Logs the call", detail: "Every outcome stored" },
      { tool: "Loops", icon: "loops", step: "Starts the emails", detail: "The sequence that matches the call" },
    ],
    link: ["/work/ai-voice-sales-agent", "AI sales voice agent"],
  },
  {
    id: "ads",
    t: "Ads reporting",
    nodes: [
      { tool: "Claude Code", icon: "claude", step: "Starts the report", detail: "One skill runs the routine" },
      { tool: "Meta Marketing API", icon: "meta", step: "Pulls the numbers", detail: "Across every ad account" },
      { tool: "Google Sheets", icon: "googlesheets", step: "Writes the report", detail: "With ideas for a person to read" },
      { tool: "Meta Marketing API", icon: "meta", step: "Builds the campaign", detail: "Paused, zero spend" },
      { tool: "You", step: "Turns it on", detail: "Money moves only after approval", person: true },
    ],
    link: ["/work/meta-ads-automation", "Performance marketing automation"],
  },
]

// How the AI videos are made is left off the site on purpose.

// The rest of the kit, so the full stack stays on record.
const REST = [
  "Next.js", "React", "Node.js", "PostgreSQL", "Prisma", "Supabase", "n8n", "MCP", "GitHub Actions", "DataForSEO",
  "Microsoft Graph", "Whisper", "OpenRouter", "Python", "Astro", "Strapi", "Firebase", "Hugging Face", "OpenCV", "Remotion",
  "Figma", "Photoshop", "Premiere Pro", "CapCut", "Canva",
]

const STEP_MS = 1100

function Person() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-[0.95em]" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="8" cy="5" r="2.75" />
      <path d="M2.75 14.5c.6-2.9 2.7-4.5 5.25-4.5s4.65 1.6 5.25 4.5" strokeLinecap="round" />
    </svg>
  )
}

export default function Tools() {
  const motion = usePrefersMotion()
  const [flow, setFlow] = useState(0)
  const [at, setAt] = useState(0) // index of the node the pulse has reached
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const f = FLOWS[flow]
  const n = f.nodes.length

  // Run the pulse only while the canvas is on screen.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    setAt(0)
    if (!motion || !seen) return
    // one extra beat at the end so the finished job holds before it restarts
    const id = setInterval(() => setAt((a) => (a + 1) % (n + 1)), STEP_MS)
    return () => clearInterval(id)
  }, [flow, motion, seen, n])

  const lit = (i: number) => !motion || i <= at

  return (
    <section id="tools" className="scroll-mt-20 px-5 py-20 md:px-12 md:py-40">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Scramble as="h2" text="The tools I reach for." className={`${dL} max-w-[14ch]`} />
        <p className="max-w-[36ch] text-[15px] leading-normal text-soft md:text-right">
          Three real jobs, step by step, with the tool that does each step. A person stays in charge of the risky ones.
        </p>
      </div>

      <div className="mt-12 flex flex-wrap gap-2 md:mt-16" role="group" aria-label="Pick a job">
        {FLOWS.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={flow === i}
            onClick={() => setFlow(i)}
            className={`${label} ${focus} min-h-11 border px-4 transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${flow === i ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink"}`}
          >
            {x.t}
          </button>
        ))}
      </div>

      <div ref={box} className="mt-6 border border-ink bg-surface bg-[radial-gradient(#111_0.6px,transparent_0.6px)] bg-size-[18px_18px] p-5 md:p-10">
        <ol key={f.id} aria-label={`${f.t}, step by step`} className="relative flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
          {f.nodes.map((node, i) => (
            <li key={i} className="flex flex-col lg:flex-1 lg:flex-row lg:items-stretch">
              {i > 0 && (
                // the wire into this node; fills in once the pulse passes
                <span aria-hidden className="relative ml-6 h-5 w-px bg-ink/20 lg:ml-0 lg:h-px lg:w-auto lg:min-w-5 lg:flex-1 lg:self-center">
                  <span
                    className={`absolute inset-0 origin-top bg-ink transition-transform duration-500 ease-out lg:origin-left ${lit(i) ? "scale-100" : "scale-y-0 lg:scale-x-0 lg:scale-y-100"}`}
                  />
                </span>
              )}
              <div
                className={`relative flex min-w-0 flex-col gap-2 border bg-paper p-4 transition-[border-color,box-shadow,opacity] duration-300 ease-out lg:w-[clamp(9.5rem,13vw,12rem)] ${node.person ? "border-dashed" : ""} ${lit(i) ? "border-ink opacity-100" : "border-ink/25 opacity-60"} ${motion && i === at ? "shadow-[0_8px_24px_-12px_rgba(17,17,17,0.45)]" : ""}`}
              >
                <span className="flex items-center gap-2 font-semibold">
                  {node.person ? (
                    <Person />
                  ) : (
                    node.icon && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`https://cdn.simpleicons.org/${node.icon}/111111`} alt="" width={16} height={16} loading="lazy" className="size-[0.95em]" />
                    )
                  )}
                  {node.tool}
                </span>
                <span className="min-w-0">
                  <span className={`${label} block`}>{node.step}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-soft">{node.detail}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-2 border-t border-ink/15 pt-5 md:flex-row md:items-center md:justify-between">
          <p className={`text-[14px] text-soft ${f.nodes.some((x) => x.person) ? "" : "invisible max-md:hidden"}`}>
            <span className="mr-2 inline-block w-5 border-t border-dashed border-ink align-middle" aria-hidden />
            Dashed: a person decides
          </p>
          <Link href={f.link[0]} className={`${focus} inline-flex min-h-11 items-center gap-2 font-semibold hover:underline`}>
            How it was built: {f.link[1]} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      <p className="mt-8 max-w-[75ch] text-[15px] leading-relaxed text-soft">
        <span className="font-semibold text-ink">Also in the kit:</span> {REST.join(", ")}.
      </p>
    </section>
  )
}
