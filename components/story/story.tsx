"use client"

import PageShell from "./shell"
import Hero from "./hero"
import Marquee from "./marquee"
import Services from "./services"
import WorkIndex from "./work-index"
import AiMedia, { AiImages } from "./ai-media"
import BeforeAfter from "./before-after"
import Tools from "./tools"
import Portrait from "./portrait"

// The home page.
export default function Story() {
  return (
    <PageShell>
      <main>
        <Hero />
        <Marquee />
        <AiMedia wall />
        <WorkIndex />
        <AiImages />
        <Services />
        <Tools />
        <BeforeAfter />
        <Portrait />
      </main>
    </PageShell>
  )
}
