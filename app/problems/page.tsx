import type { Metadata } from "next"
import Link from "next/link"
import { CalBookingButton } from "@/components/cal-booking"
import JsonLd from "@/components/json-ld"
import PageShell from "@/components/story/shell"
import { bodyL, dL, dM, focus, label } from "@/components/story/tokens"
import { problems } from "@/lib/problems"
import { breadcrumbs, CAL_LINK } from "@/lib/site"

const title = "What's Slowing Your Business Down? | Hem Varia"
const description =
  "Missed calls, copying data by hand, slow order handling, not enough video ads or an old website. Pick your problem and see what I'd build to fix it."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/problems" },
  openGraph: { title, description, url: "/problems" },
  twitter: { card: "summary_large_image", title, description },
}

const pill = `${label} ${focus} inline-flex min-h-11 items-center gap-2 rounded-full px-5 transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97]`

export default function ProblemsPage() {
  return (
    <PageShell>
      <main className="px-5 pt-28 pb-24 md:px-12 md:pt-36">
        <nav aria-label="Breadcrumb" className={`${label} mb-10 text-soft`}>
          <Link href="/" className="hover:underline">Home</Link> <span aria-hidden>/</span> <span className="text-ink">Your problem</span>
        </nav>
        <h1 className={`${dL} max-w-[14ch]`}>What&apos;s slowing you down?</h1>
        <p className={`${bodyL} mt-5 max-w-[46ch] text-soft`}>Pick the one that sounds like your week. See what I&apos;d build to fix it.</p>

        <ul className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-2">
          {problems.map(({ id, t, now, fix, service, proof, Icon }) => (
            <li
              key={id}
              id={id}
              className="flex scroll-mt-24 flex-col rounded-[28px] border border-ink/10 bg-surface p-6 transition-colors target:border-ink md:p-9"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-paper">
                <Icon aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
              <h2 className={`${dM} mt-6 text-balance`}>{t}</h2>
              <p className="mt-4 max-w-[52ch] text-base leading-normal text-soft">{now}</p>
              <div className="mt-6 mb-8 border-t border-ink/10 pt-6">
                <h3 className={`${label} text-soft`}>What I&apos;d build</h3>
                <p className="mt-2 max-w-[52ch] text-lg leading-snug">{fix}</p>
              </div>
              <div className="mt-auto flex flex-wrap gap-3">
                <Link href={`/services/${service}`} className={`${pill} bg-ink text-paper hover:bg-ink/80`}>
                  How it works<span className="sr-only">: {t}</span> <span aria-hidden>→</span>
                </Link>
                {proof && (
                  <Link href={proof.href} className={`${pill} border border-ink/20 hover:border-ink`}>
                    See: {proof.t}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-4 flex flex-col gap-6 rounded-[28px] bg-ink p-6 text-paper md:flex-row md:items-center md:justify-between md:p-9">
          <div>
            <h2 className={dM}>Something else?</h2>
            <p className="mt-3 max-w-[46ch] text-base leading-normal text-paper/75">Tell me what slows you down. You get a written plan and a fixed price before any work starts.</p>
          </div>
          <CalBookingButton calLink={CAL_LINK} className={`${pill} shrink-0 cursor-pointer justify-center bg-signal text-white hover:bg-[#c2330a]`}>
            Book a call <span aria-hidden>→</span>
          </CalBookingButton>
        </section>
      </main>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Your problem", path: "/problems" }])} />
    </PageShell>
  )
}
