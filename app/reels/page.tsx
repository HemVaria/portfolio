import type { Metadata } from "next"
import ReelsFeed from "@/components/story/reels-feed"

const title = "AI Video Styles to Scroll Through | Hem Varia"
const description = "Scroll through AI video styles by type: talking reels, product ads, explainers, and story and animation. Pick one and book a call."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/reels" },
  openGraph: { title, description, url: "/reels" },
  twitter: { card: "summary_large_image", title, description },
}

export default function ReelsPage() {
  return <ReelsFeed />
}
