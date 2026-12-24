import { ClipboardCopy, Clapperboard, Handshake, LayoutTemplate, Package, PhoneMissed, type LucideIcon } from "lucide-react"

// The "Your problem" menu panel and the /problems page both read this list. Link to one with /problems#id.
export type Problem = {
  id: string
  t: string // in the client's own words
  line: string // short answer, for the menu
  now: string // what it looks like today
  fix: string // what gets built
  service: string // slug from lib/services.ts
  proof?: { t: string; href: string }
  Icon: LucideIcon
}

export const problems: Problem[] = [
  {
    id: "missed-calls",
    t: "I miss calls",
    line: "An AI agent picks up or calls back",
    now: "You're on a job or asleep when the phone rings. The caller tries the next name on the list.",
    fix: "An AI voice agent that answers or calls back, asks the right questions, books a time and sends you a summary.",
    service: "ai-agents",
    proof: { t: "AI voice agent", href: "/work/ai-voice-sales-agent" },
    Icon: PhoneMissed,
  },
  {
    id: "copying-data",
    t: "My team copies data by hand",
    line: "Let the tools talk to each other",
    now: "The same details get typed into a sheet, then a tool, then a report. It takes hours, and mistakes slip in.",
    fix: "Your tools connected, so data moves on its own. Anything risky waits for a person to approve it.",
    service: "ai-automation",
    proof: { t: "Content and SEO engine", href: "/work/content-seo-automation" },
    Icon: ClipboardCopy,
  },
  {
    id: "orders",
    t: "Orders eat up our day",
    line: "Invoices and shipping, done for you",
    now: "Every order means an invoice, a label, a courier booking and someone asking where it is.",
    fix: "One system that takes each order from payment to delivery: invoice, label, courier, tracking and team updates.",
    service: "shopify-ecommerce",
    proof: { t: "Full e-commerce automation", href: "/work/ecommerce-order-automation" },
    Icon: Package,
  },
  {
    id: "video-ads",
    t: "I need more video ads",
    line: "Fresh ads without a film shoot",
    now: "Shoots are slow and expensive, so the same few ads keep running.",
    fix: "Product ads, presenter videos and explainers made with AI from your own product photos, sized for each platform.",
    service: "ai-video-images",
    proof: { t: "12 AI videos", href: "/reels" },
    Icon: Clapperboard,
  },
  {
    id: "old-website",
    t: "My website looks old",
    line: "Clear, fast and easy to contact you",
    now: "It loads slowly, looks dated on phones, and visitors can't tell what to do next.",
    fix: "A redesign that says what you do in seconds, loads fast and makes it easy to call, book or buy.",
    service: "website-redesign",
    Icon: LayoutTemplate,
  },
  {
    id: "agency",
    t: "I run an agency, I need hands",
    line: "White label, fixed price per project",
    now: "Clients ask for AI and automation, and you're turning the work down or stretching your team.",
    fix: "I build it under your name, for a fixed price per project. I never contact your clients.",
    service: "white-label-agencies",
    proof: { t: "All case studies", href: "/work" },
    Icon: Handshake,
  },
]
