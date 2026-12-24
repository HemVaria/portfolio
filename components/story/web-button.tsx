"use client"

import { useEffect, useRef } from "react"
import { FINE, focus, MOTION, useMedia } from "./kit"

const PAD = 220 // canvas room around the button: strands snap before they reach the edge

// A black pill that comes alive as goo when a mouse is around (./venom.js). Touch, reduced motion and
// browsers without WebGL2 keep the plain pill.
export function WebButton({ href, label }: { href: string; label: string }) {
  const box = useRef<HTMLSpanElement>(null)
  const link = useRef<HTMLAnchorElement>(null)
  const fine = useMedia(FINE)
  const motion = useMedia(MOTION)
  const live = fine && motion

  useEffect(() => {
    const el = link.current
    const parent = box.current
    if (!live || !el || !parent) return
    const cv = document.createElement("canvas")
    cv.ariaHidden = "true"
    cv.style.cssText = `position:absolute;z-index:-1;pointer-events:none;max-width:none;inset:-${PAD}px;width:calc(100% + ${PAD * 2}px);height:calc(100% + ${PAD * 2}px)`
    let gone = false
    let stop: (() => void) | null = null
    const plain = () => {
      stop?.()
      stop = null
      cv.remove()
      el.style.background = el.style.color = ""
    }

    const near = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        try {
          const [{ mountVenom }] = await Promise.all([
            import("./venom"),
            document.fonts.load(`700 20px ${getComputedStyle(el).fontFamily}`, label),
          ])
          if (gone) return
          parent.prepend(cv)
          stop = mountVenom(cv, el, label, PAD)
        } catch (err) {
          console.warn("Goo button fell back to the plain one", err)
        }
        if (!stop) return plain()
        cv.addEventListener("webglcontextlost", plain, { once: true })
        el.style.background = el.style.color = "transparent" // the canvas draws both; the text stays for screen readers
      },
      { rootMargin: "600px" },
    )
    near.observe(el)
    return () => {
      gone = true
      near.disconnect()
      plain()
    }
  }, [live, label])

  return (
    <span ref={box} className="relative isolate inline-flex">
      <a
        ref={link}
        href={href}
        className={`${focus} inline-flex min-h-[60px] items-center rounded-full bg-ink px-[30px] text-xl font-bold text-paper`}
      >
        {label}
      </a>
    </span>
  )
}
