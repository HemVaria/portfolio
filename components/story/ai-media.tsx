import { CalBookingButton } from "@/components/cal-booking"
import { CAL_LINK } from "@/lib/site"
import { bodyL, book, dL, dM, focus, label } from "./tokens"
import ReelWall from "./reel-wall"
import VideoWall from "./video-wall"

// To add images: drop 4:5 files into public/media/ai and add a line here. The row scrolls once there are more than three.
// Client work stays unnamed on the site.
const IMAGES: { src: string; alt: string }[] = [
  { src: "highball-1.webp", alt: "Close-up of an iced highball topped with fanned apple slices" },
  { src: "highball-2.webp", alt: "The same highball on its own against a dusky pink backdrop" },
  { src: "highball-3.webp", alt: "Illustrated recipe card for a black apple highball" },
]

// The home page shows the wall of playing videos and places AiImages further down; the service page
// keeps the calmer row with the images right under it.
export default function AiMedia({ wall = false }: { wall?: boolean }) {
  const title = <h2 className={`${dL} max-w-[16ch] text-balance`}>AI video and images, made to post.</h2>
  return (
    <section id="ai-media" className={wall ? undefined : "pt-20 md:pt-40"}>
      {wall ? (
        <div className="overflow-x-clip bg-ink pt-16 pb-20 text-paper md:pt-24">
          <div className="mb-10 px-5 md:mb-14 md:px-12">
            {title}
            <p className={`${bodyL} mt-5 text-balance text-paper/70`}>Styles I can make for you. Tap one to play it with sound.</p>
          </div>
          <ReelWall />
        </div>
      ) : (
        <div className="px-5 md:px-12">
          {title}
          <VideoWall />
        </div>
      )}
      {!wall && <AiImages />}
    </section>
  )
}

export function AiImages() {
  return (
    <section className="grid gap-10 px-5 py-16 md:px-12 md:py-24 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-12">
      <div className="min-w-0">
        <h2 className={dM}>Images and carousels.</h2>
        <ul
          aria-label="AI images"
          tabIndex={0}
          className={`${focus} mt-6 flex snap-x gap-3 overflow-x-auto overscroll-x-contain pb-3 md:mt-8`}
        >
          {IMAGES.map(({ src, alt }) => (
            <li key={src} className="w-[62%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/3)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/ai/${src}`} alt={alt} width={720} height={900} loading="lazy" className="aspect-[4/5] w-full border border-ink object-cover" />
            </li>
          ))}
        </ul>
        <p className={`${label} mt-2 text-soft`}>From a client carousel</p>
      </div>

      <div className="md:self-center">
        <h3 className={`${dM} text-balance`}>Want one for your brand?</h3>
        <p className="mt-4 max-w-[40ch] text-[15px] leading-normal text-soft">
          Send me your product and the style you like. We can talk it through on a short call.
        </p>
        <CalBookingButton
          calLink={CAL_LINK}
          className={`${book} mt-6`}
        >
          Book a call
        </CalBookingButton>
      </div>
    </section>
  )
}
