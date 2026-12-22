import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import PageShell from "@/components/story/shell"
import JsonLd from "@/components/json-ld"
import AiMedia from "@/components/story/ai-media"
import { CalBookingButton } from "@/components/cal-booking"
import { bodyL, book, focus, label } from "@/components/story/tokens"
import { services, getService } from "@/lib/services"
import { getCaseStudy } from "@/lib/work"
import { SITE_URL, CAL_LINK, breadcrumbs } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug)
  if (!s) return {}
  return {
    title: { absolute: s.metaTitle },
    description: s.description,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: s.metaTitle, description: s.description, url: `/services/${s.slug}` },
    twitter: { card: "summary_large_image", title: s.metaTitle, description: s.description },
  }
}

const h2 = "mt-16 mb-5 text-2xl font-bold tracking-[-0.03em] sm:text-3xl"

function Bullets({ items, dot }: { items: string[]; dot: string }) {
  return (
    <ul className="space-y-3">
      {items.map((b) => (
        <li key={b} className="flex gap-3 leading-relaxed text-ink/80">
          <span aria-hidden className={`mt-2.5 size-1.5 shrink-0 ${dot}`} />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  )
}

function BookCall({ className = "" }: { className?: string }) {
  return (
    <CalBookingButton
      calLink={CAL_LINK}
      className={`${book} rounded-full ${className}`}
    >
      Book a 30-minute call →
    </CalBookingButton>
  )
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).slug)
  if (!s) notFound()
  const work = s.work.map(getCaseStudy).filter((c) => c !== undefined)
  const others = services.filter((o) => o.slug !== s.slug)

  return (
    <PageShell>
      <main className="pt-28 pb-24 md:pt-36">
        <article className="mx-auto max-w-3xl px-5 md:px-0">
          <nav aria-label="Breadcrumb" className={`${label} mb-10 text-soft`}>
            <Link href="/" className="hover:underline">Home</Link> <span aria-hidden>/</span>{" "}
            <Link href="/services" className="hover:underline">Services</Link> <span aria-hidden>/</span>{" "}
            <span className="text-ink">{s.title}</span>
          </nav>

          <h1 className="text-[clamp(2.1rem,5.5vw,4rem)] leading-[0.98] font-bold tracking-[-0.045em]">{s.h1}</h1>
          <p className={`${bodyL} mt-6 text-soft`}>{s.intro}</p>
          <BookCall className="mt-8" />

          <section>
            <h2 className={h2}>Is this for you?</h2>
            <Bullets items={s.forWho} dot="bg-ink/40" />
          </section>

          <section>
            <h2 className={h2}>What you get</h2>
            <Bullets items={s.get} dot="bg-ink" />
          </section>
        </article>

        {s.showcase === "ai-media" && <AiMedia />}

        <article className="mx-auto max-w-3xl px-5 md:px-0">
          <section>
            <h2 className={h2}>How it works</h2>
            <ol className="grid gap-px border border-ink bg-ink sm:grid-cols-2">
              {s.process.map(([t, d], i) => (
                <li key={t} className="bg-paper p-5">
                  <p className={`${label} text-soft`}>0{i + 1} · {t}</p>
                  <p className="mt-2 leading-relaxed">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          {work.length > 0 && (
            <section>
              <h2 className={h2}>Work like this</h2>
              <ul className="border-t border-ink">
                {work.map((c) => (
                  <li key={c.slug} className="border-b border-ink">
                    <Link href={`/work/${c.slug}`} className={`${focus} group flex items-center justify-between gap-6 py-5`}>
                      <span>
                        <span className={`${label} block text-soft`}>Case study · {c.status}</span>
                        <span className="mt-1 block font-semibold transition-colors group-hover:underline">{c.h1}</span>
                      </span>
                      <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className={h2}>Questions</h2>
            <div className="border-t border-ink">
              {s.faq.map(([q, a]) => (
                <details key={q} className="group border-b border-ink">
                  <summary className={`${focus} flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 font-semibold`}>
                    {q}
                    <span aria-hidden className="transition-transform duration-200 group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 leading-relaxed text-ink/80">{a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-20 rounded-3xl bg-ink p-8 text-center text-paper sm:p-12">
            <h2 className="text-2xl font-bold tracking-[-0.03em] sm:text-4xl">Tell me what you need.</h2>
            <p className="mt-3 text-paper/70">A 30-minute call, then a written plan and a fixed quote.</p>
            <BookCall className="mt-7" />
          </section>

          <section>
            <h2 className={h2}>Other services</h2>
            <ul className="flex flex-wrap gap-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/services/${o.slug}`} className={`${label} ${focus} inline-flex min-h-11 items-center rounded-full px-4 ring-1 ring-ink/20 hover:bg-ink hover:text-paper`}>
                    {o.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.title,
            description: s.description,
            url: `${SITE_URL}/services/${s.slug}`,
            areaServed: ["IN", "Worldwide"],
            provider: { "@type": "Person", name: "Hem Varia", url: SITE_URL, address: { "@type": "PostalAddress", addressLocality: "Vadodara", addressRegion: "Gujarat", addressCountry: "IN" } },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: s.title, path: `/services/${s.slug}` },
          ]),
        ]}
      />
    </PageShell>
  )
}
