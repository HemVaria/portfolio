import type { Metadata } from "next"
import Link from "next/link"
import PageShell from "@/components/story/shell"
import JsonLd from "@/components/json-ld"
import { bodyL, dL, dM, focus, label } from "@/components/story/tokens"
import { services } from "@/lib/services"
import { breadcrumbs } from "@/lib/site"

const title = "Services: Websites, Shopify, AI Automation and AI Video | Hem Varia"
const description =
  "Website design and redesign, web development, Shopify stores, AI automation, AI agents, AI video and image generation, and website maintenance for online businesses."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/services" },
  openGraph: { title, description, url: "/services" },
  twitter: { card: "summary_large_image", title, description },
}

export default function ServicesPage() {
  return (
    <PageShell>
      <main className="px-5 pt-28 pb-24 md:px-12 md:pt-36">
        <nav aria-label="Breadcrumb" className={`${label} mb-10 text-soft`}>
          <Link href="/" className="hover:underline">Home</Link> <span aria-hidden>/</span> <span className="text-ink">Services</span>
        </nav>
        <h1 className={dL}>Services.</h1>
        <p className={`${bodyL} mt-5 max-w-[46ch] text-soft`}>
          Everything an online business needs from technology: the website, the store, the automation behind it and the content in front of it.
        </p>

        <ul className="mt-14 border-t border-ink md:mt-20">
          {services.map((s) => (
            <li key={s.slug} className="border-b border-ink">
              <Link
                href={`/services/${s.slug}`}
                className={`${focus} group flex flex-col gap-3 py-7 transition-colors active:bg-press md:grid md:grid-cols-12 md:items-center md:gap-6 md:py-9`}
              >
                <span className={`${dM} transition-transform duration-300 group-hover:translate-x-3 group-hover:underline md:col-span-5`}>{s.title}</span>
                <span className="text-[15px] leading-normal text-soft md:col-span-6">{s.intro}</span>
                <span aria-hidden className="hidden transition-transform group-hover:translate-x-1 md:col-span-1 md:block md:text-right">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />
    </PageShell>
  )
}
