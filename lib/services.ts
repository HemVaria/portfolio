// One entry per service page (/services/[slug]). Each targets one main search phrase from the
// OpenSEO research (Dec 2026): keep that phrase in h1, metaTitle and description when editing.
// Keep every claim true: no prices or timelines here until they are real.

export type Service = {
  slug: string
  title: string // short name for lists and breadcrumbs
  h1: string
  metaTitle: string
  description: string
  intro: string
  forWho: string[]
  get: string[]
  process: [string, string][]
  faq: [string, string][]
  work: string[] // case study slugs from lib/work.ts
  showcase?: "ai-media"
}

const PROCESS: [string, string][] = [
  ["Call", "A 30-minute call about the business, the goal and what exists today."],
  ["Plan", "A written scope with what gets built, in what order, and a fixed quote."],
  ["Build", "Work in small steps you can see and try on a private link."],
  ["Launch", "Go live, check speed and tracking, and hand over everything."],
]

export const services: Service[] = [
  {
    slug: "white-label-agencies",
    title: "White label for agencies",
    h1: "White label AI automation and web development for agencies",
    metaTitle: "White Label AI Agency Partner: Automation, Voice Agents, Web | Hem Varia",
    description:
      "White label partner for agencies: AI automation, AI voice agents, AI video and websites built under your name. Fixed price per project, NDA, no contact with your clients.",
    intro:
      "Your clients are asking for AI. Sell them automation, voice agents, AI video and websites, and I build them under your name. You keep the client and set the price.",
    forWho: [
      "Marketing, design or dev agencies whose clients now ask for AI",
      "Agencies turning down automation or AI agent work today",
      "Teams that need a reliable builder for overflow projects",
      "Agencies that want to add AI video and content to retainers",
    ],
    get: [
      "Your name on everything: NDA, and no contact with your clients",
      "A fixed price per project, agreed before any work starts, so you can set your margin",
      "A written scope, so nothing changes without a new quote",
      "Progress updates without you having to chase",
      "Code, accounts and documentation handed over to you or your client",
    ],
    process: [
      ["Brief", "You send what your client needs, or we take a 30-minute call."],
      ["Quote", "A written scope and a fixed price you can mark up and resell."],
      ["Build", "I build it under your name, with regular updates to you only."],
      ["Handover", "Delivered in your name, with docs your team can present."],
    ],
    faq: [
      ["Will you ever contact my client?", "No. I work only with you, under NDA. Your client sees your agency, not me."],
      ["Can I mark up your price?", "Yes. You get a fixed price and set your own price to the client. What you charge is your business."],
      ["What can I resell?", "AI automation, AI voice and lead follow-up agents, AI product reels and carousels, websites, Shopify stores and MVPs. I've already built an all-in-one order automation, an AI voice agent and RevTrack, my team's own SaaS. See their case studies on this page."],
      ["What if the client changes the scope?", "Changes get a new fixed quote before any extra work, so your margin never quietly disappears."],
    ],
    work: ["ai-voice-sales-agent", "ecommerce-order-automation", "revtrack-gst-invoicing"],
  },
  {
    slug: "website-redesign",
    title: "Website redesign",
    h1: "Website redesign services for businesses that sell online",
    metaTitle: "Website Redesign Services | Hem Varia",
    description:
      "Website redesign services: a faster, clearer site that turns visitors into enquiries and orders, rebuilt without losing your Google rankings.",
    intro:
      "If your site looks dated, loads slowly or doesn't bring in enquiries, a redesign fixes the parts customers actually feel: speed, clarity and one obvious next step.",
    forWho: ["Your site looks older than your business", "Visitors arrive but don't enquire or buy", "Pages are slow on phones", "Updating the site needs a developer every time"],
    get: [
      "A new design built around what your customers need to decide",
      "Fast pages on phones, checked with Core Web Vitals before launch",
      "Old page addresses redirected so Google rankings carry over",
      "Contact, booking or checkout made the obvious next step",
      "Tracking set up so you can see what brings enquiries",
    ],
    process: PROCESS,
    faq: [
      ["Will I lose my Google rankings?", "No, if the move is planned. Every old address is mapped to its new page and redirected, and titles and content that rank are kept."],
      ["Can you keep my current content?", "Yes. Content that works is kept and rewritten where it's unclear. Only what doesn't help a customer decide is cut."],
      ["Do I need to change hosting?", "Not unless you want to. Sites can also move to Cloudflare, which is fast and usually cheaper."],
    ],
    work: ["revtrack-gst-invoicing", "ecommerce-order-automation"],
  },
  {
    slug: "web-development",
    title: "Web development",
    h1: "Web development services, from landing page to full web app",
    metaTitle: "Web Development Services | Custom Web Apps | Hem Varia",
    description:
      "Web development services for online businesses: fast websites, custom web applications, dashboards and internal tools, built with Next.js and Cloudflare.",
    intro:
      "Websites and web applications built as one piece, from the database to the last pixel, so they're fast, easy to change and ready to grow.",
    forWho: ["You need a custom web application, not a template", "You need a dashboard or internal tool for your team", "Your current site can't do what the business needs", "You want one person who handles design and code"],
    get: [
      "Database, API and interface built together",
      "User roles and permissions from day one",
      "Fast pages on Cloudflare's edge",
      "Code you own, documented and handed over",
      "Built to connect with the tools you already use",
    ],
    process: PROCESS,
    faq: [
      ["What do you build with?", "Mostly Next.js, Node.js and PostgreSQL, hosted on Cloudflare or Vercel. The choice follows what the project needs."],
      ["Do I own the code?", "Yes. The code, accounts and data are yours, and everything is handed over at the end."],
      ["Can you work with my existing system?", "Usually, yes. New parts can connect to what you have through its API or database instead of replacing it."],
    ],
    work: ["revtrack-gst-invoicing", "hr-automation-platform"],
  },
  {
    slug: "shopify-ecommerce",
    title: "Shopify and e-commerce",
    h1: "Shopify and e-commerce development for D2C brands",
    metaTitle: "Shopify Development and E-commerce Websites | Hem Varia",
    description:
      "Shopify and e-commerce website development for D2C brands in India and abroad: store setup, custom features and full order automation, from invoice to delivery.",
    intro:
      "A store that looks like your brand and runs without daily busywork: invoices, shipping, tracking and order updates, all handled in one place.",
    forWho: ["You're launching a D2C brand online", "Your store works but daily order work eats hours", "You need a feature your theme or apps can't do", "You ship with Shiprocket or a similar courier service"],
    get: [
      "Shopify store setup or a custom e-commerce site",
      "Full order automation, all in one: invoices, shipping labels, courier booking and tracking",
      "Order updates on the platform you already use, like email, WhatsApp or Slack",
      "Custom features through the Shopify API",
      "Fast product pages that work well on phones",
      "Stock updates without manual copying",
    ],
    process: PROCESS,
    faq: [
      ["Shopify or a custom store?", "Shopify for most brands: it's reliable and easy to run. Custom only when the business needs something Shopify can't do well."],
      ["Can you connect Shopify to Shiprocket?", "Yes. I've built it for a brand selling on Shopify and Amazon: orders ship themselves, invoices and labels are made, and tracking goes back to the store. See the case study on this page."],
      ["Can you fix my existing store?", "Yes. Speed, design, checkout and automation can be improved without starting over."],
    ],
    work: ["ecommerce-order-automation", "meta-ads-automation"],
  },
  {
    slug: "ai-automation",
    title: "AI automation",
    h1: "AI automation services for small businesses",
    metaTitle: "AI Automation Services and Consulting | Hem Varia",
    description:
      "AI automation services and consulting: the repeated work in your business mapped, automated and running on its own, with a person approving anything risky.",
    intro:
      "Most businesses repeat the same tasks every day: copying orders, chasing leads, writing reports. AI automation takes that work off your team and runs it on a schedule.",
    forWho: ["Your team copies data between tools by hand", "Leads wait hours for a reply", "Reports take a day to put together", "You want AI to help, but don't know where to start"],
    get: [
      "The repeated work mapped before anything is built",
      "Automations that run on a schedule or a trigger",
      "Full e-commerce order automation if you sell online: invoices, shipping, tracking and updates in one place",
      "A person approves anything risky, like money or messages to customers",
      "Alerts when something needs a human",
      "Runs on your own accounts and data",
    ],
    process: PROCESS,
    faq: [
      ["What can be automated?", "Anything repeated and rule-based: order handling, lead follow-up, reports, content, invoicing, onboarding. The call starts by finding which ones save the most time."],
      ["Is it safe to let AI act on its own?", "Risky steps, like spending money or messaging customers, wait for a person to approve. Everything is logged."],
      ["What tools do you use?", "Cloudflare Workers, n8n, GitHub Actions and Claude, chosen per job. The tools you already use stay."],
    ],
    work: ["ecommerce-order-automation", "content-seo-automation", "meta-ads-automation"],
  },
  {
    slug: "ai-agents",
    title: "AI agents and voice agents",
    h1: "AI agent development services, including AI voice agents",
    metaTitle: "AI Agent Development Services and AI Voice Agents | Hem Varia",
    description:
      "AI agent development services: AI voice calling agents that call new leads within seconds, and agents that work inside your tools, built for India and abroad.",
    intro:
      "AI agents that do real work inside your business: call new leads within seconds, answer common questions, and update your CRM, with a person in charge.",
    forWho: ["New leads go cold before anyone calls", "Your team answers the same questions all day", "You want an AI calling agent in English or Hindi", "You want agents inside your tools, not a chat box"],
    get: [
      "AI voice agents that call or answer, and log every call",
      "Agents connected to your CRM, sheets and calendar",
      "Clear rules on what the agent may and may not do",
      "A person approves anything risky",
      "Call recordings and summaries you can review",
    ],
    process: PROCESS,
    faq: [
      ["How fast can an AI agent call a new lead?", "Within seconds of the signup. I've built one that also texts a payment link or books a callback. See the case study on this page."],
      ["Can it speak Hindi or Hinglish?", "Yes, voice agents can be set up for English, Hindi and mixed speech, and tested with real calls before launch."],
      ["What does it cost to run?", "You pay the voice and AI providers per minute of calls, on your own accounts. The cost is estimated in the plan."],
    ],
    work: ["ai-voice-sales-agent", "meta-ads-automation"],
  },
  {
    slug: "ai-video-images",
    title: "AI video and images",
    h1: "AI video and image generation for brands",
    metaTitle: "AI Video and AI Image Generation for Brands | Hem Varia",
    description:
      "AI product videos, reels, carousels and ad creatives for brands, made from your own product photos without a shoot.",
    intro:
      "Product reels, carousels and ad creatives made with AI from your own product photos. No studio, no shoot, and fresh pieces whenever you need them.",
    forWho: ["You need fresh content every week", "Photo and video shoots are slow and expensive", "You want reels and carousels that look like your brand", "You want to test many ad creatives quickly"],
    get: [
      "Short product reels made with AI video",
      "Instagram carousels and ad images in your brand style",
      "Your real product kept accurate, checked against product photos",
      "New pieces every week if you need them",
      "Files sized for Instagram, YouTube Shorts and ads",
    ],
    process: [
      ["Tell me", "Your product, your audience and a style you like."],
      ["Agree", "The idea, the look and a fixed quote, before anything starts."],
      ["Review", "You see the video or images and ask for changes."],
      ["Post", "You get final files, sized for where you post them."],
    ],
    faq: [
      ["Will my product look right?", "Every scene is checked against real product photos, and labels and shapes are fixed before anything is posted."],
      ["How many pieces can you make?", "Once your brand look is agreed, new reels and carousels are much faster to make than the first."],
      ["Who owns the content?", "You do. Files are delivered for you to post, and generated on accounts agreed in the plan."],
    ],
    work: ["content-seo-automation"],
    showcase: "ai-media",
  },
  {
    slug: "website-maintenance",
    title: "Website maintenance",
    h1: "Website maintenance services, so your site stays fast and safe",
    metaTitle: "Website Maintenance Services | Hem Varia",
    description:
      "Monthly website maintenance services: updates, backups, speed checks, fixes and small changes, so your site keeps working without you thinking about it.",
    intro:
      "A monthly plan that keeps your site updated, backed up and fast, with small changes done when you ask.",
    forWho: ["Nobody looks after your site after launch", "Small changes wait weeks", "You worry about the site breaking or being hacked", "Speed has dropped over time"],
    get: [
      "Updates and security fixes",
      "Backups you can restore",
      "Uptime and speed checks",
      "Small content and design changes each month",
      "A short monthly report on what was done",
    ],
    process: [
      ["Check", "A first review of speed, security and what needs fixing."],
      ["Fix", "The urgent issues fixed first."],
      ["Monthly", "Updates, backups and checks every month."],
      ["Report", "A short note on what changed and what's next."],
    ],
    faq: [
      ["Do you maintain sites you didn't build?", "Yes, after a first review of how the site is built and hosted."],
      ["What counts as a small change?", "Text, images, a new section or a fix. Bigger features are quoted separately."],
      ["Can I cancel?", "The plan is month to month."],
    ],
    work: ["revtrack-gst-invoicing"],
  },
  {
    slug: "mvp-development",
    title: "MVP development",
    h1: "MVP development services for founders",
    metaTitle: "MVP and SaaS Development Services | Hem Varia",
    description:
      "MVP and SaaS development services for founders: the smallest product that proves the idea, built properly so it can grow into the real thing.",
    intro:
      "The smallest version of your product that real users can try and pay for, built on solid foundations so you don't have to start over later.",
    forWho: ["You have an idea and need a working product", "You want to test with real users quickly", "You need a SaaS with logins, roles and payments", "You don't have a technical co-founder"],
    get: [
      "Scope cut to what proves the idea",
      "Logins, roles and payments when needed",
      "Hosting set up and ready to grow",
      "Analytics to see what users actually do",
      "Code you own, documented",
    ],
    process: PROCESS,
    faq: [
      ["How small should an MVP be?", "Small enough to launch soon, complete enough that a user can get the main result. The plan names what's left out on purpose."],
      ["Can it grow into the full product?", "Yes. It's built on the same stack a full product would use, so it grows instead of being rewritten."],
      ["Have you built a SaaS before?", "Yes. RevTrack, a GST invoicing SaaS for small businesses, is my team's own product, and it is live. See the case study on this page."],
    ],
    work: ["revtrack-gst-invoicing", "hr-automation-platform"],
  },
  {
    slug: "web-design-vadodara",
    title: "Web design in Vadodara",
    h1: "Website design and development in Vadodara",
    metaTitle: "Website Designer and Developer in Vadodara | Hem Varia",
    description:
      "Website design, development and AI automation in Vadodara, Gujarat. Meet in person, build locally, launch for customers across India and abroad.",
    intro:
      "Based in Vadodara: websites, Shopify stores and AI automation for local businesses, with the option to meet in person.",
    forWho: ["Vadodara businesses that need a new or better website", "Local shops moving online", "Manufacturers and exporters who want enquiries from abroad", "Teams who prefer to meet in person"],
    get: [
      "Website design and development",
      "Shopify and e-commerce stores",
      "AI automation for repeated work",
      "Google Business Profile and local search basics",
      "Meetings in Vadodara or online",
    ],
    process: PROCESS,
    faq: [
      ["Can we meet in person?", "Yes, in Vadodara. Everything can also be done online."],
      ["Do you only work with Vadodara businesses?", "No. I work with clients anywhere, in India or abroad. Being local just makes meeting easy."],
      ["What does a website cost?", "It depends on what the site needs to do. You get a fixed quote after the first call."],
    ],
    work: ["ecommerce-order-automation", "revtrack-gst-invoicing"],
  },
]

export const getService = (slug: string) => services.find((s) => s.slug === slug)
