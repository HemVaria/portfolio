import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import JsonLd from "@/components/json-ld"
import { posts, getPost } from "@/lib/posts"
import { getCaseStudy } from "@/lib/work"
import { SITE_URL, breadcrumbs } from "@/lib/site"
import { focus, label } from "@/components/story/tokens"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPost((await params).slug)
  if (!p) return {}
  return {
    title: { absolute: p.metaTitle },
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.metaTitle,
      description: p.description,
      url: `/blog/${p.slug}`,
      publishedTime: p.date,
      authors: ["Hem Varia"],
    },
    twitter: { card: "summary_large_image", title: p.metaTitle, description: p.description },
  }
}

// Typography for the post body (no typography plugin installed).
const prose =
  "text-ink/80 leading-relaxed text-base sm:text-lg " +
  "[&_p]:mt-5 [&_h2]:mt-14 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:font-bold [&_h2]:tracking-[-0.03em] [&_h2]:text-ink " +
  "[&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-ink " +
  "[&_ul]:mt-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:mt-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 " +
  "[&_strong]:text-ink [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 " +
  "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-ink/[0.06] [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:text-[0.9em] " +
  "[&_pre]:mt-6 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-ink [&_pre]:p-5 [&_pre]:text-sm [&_pre]:leading-6 [&_pre]:text-paper"

export default async function PostPage({ params }: Props) {
  const p = getPost((await params).slug)
  if (!p) notFound()
  const study = getCaseStudy(p.caseStudy)!
  const others = posts.filter((o) => o.slug !== p.slug)

  return (
    <main className="px-5 pt-28 pb-24 md:px-12 md:pt-36">
      <article className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className={`${label} mb-10 text-soft`}>
          <Link href="/" className="hover:underline">Home</Link> <span aria-hidden>/</span>{" "}
          <Link href="/blog" className="hover:underline">Blog</Link> <span aria-hidden>/</span>{" "}
          <span className="text-ink">Post</span>
        </nav>
        <h1 className="text-[clamp(2rem,5.5vw,3.5rem)] leading-[1.02] font-bold tracking-[-0.045em]">{p.title}</h1>
        <p className={`${label} mt-5 text-soft`}>
          Hem Varia / <time dateTime={p.date}>{p.date}</time>
        </p>

        <div className={`mt-10 ${prose}`}>{p.body}</div>

        <aside className="mt-16 rounded-3xl bg-ink p-7 text-paper sm:p-9">
          <p className={`${label} text-paper/60`}>Case study</p>
          <Link
            href={`/work/${study.slug}`}
            className={`${focus} mt-2 block text-xl font-semibold tracking-[-0.02em] hover:underline sm:text-2xl`}
          >
            Read the full {study.title} case study →
          </Link>
        </aside>

        <nav aria-label="More posts" className="mt-14">
          <h2 className={`${label} mb-2 text-soft`}>More build notes</h2>
          <ul className="border-t border-ink">
            {others.map((o) => (
              <li key={o.slug} className="border-b border-ink">
                <Link href={`/blog/${o.slug}`} className={`${focus} group flex items-center justify-between gap-6 py-5 font-semibold`}>
                  <span className="transition-colors group-hover:underline">{o.title}</span>
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: p.title,
            description: p.description,
            datePublished: p.date,
            dateModified: p.date,
            keywords: p.keywords.join(", "),
            mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
            image: `${SITE_URL}/blog/${p.slug}/opengraph-image`,
            author: { "@type": "Person", name: "Hem Varia", url: SITE_URL },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: p.title, path: `/blog/${p.slug}` },
          ]),
        ]}
      />
    </main>
  )
}
