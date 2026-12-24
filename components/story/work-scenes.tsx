"use client"

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { Check } from "lucide-react"
import { usePrefersMotion } from "./kit"
import { VoiceOrb } from "./voice-orb"

// Small product screens for "Things I built". Steps and tools follow lib/work.ts; every name, number and
// spoken line is made up, so each screen carries a "Sample data" or "Example call" label.

const DONE = 99

const HOLD = 3600 // how long a finished scene rests before it plays again

/** Which beat of the scene is showing, and how many times it has played. Finished on the server and for
    reduced motion; otherwise it loops from when half the card is visible until it leaves the screen. */
function useBeats(ref: RefObject<HTMLElement | null>, times: number[]) {
  const [beat, setBeat] = useState(DONE)
  const [round, setRound] = useState(0)
  const motion = usePrefersMotion()
  useEffect(() => {
    const el = ref.current
    if (!motion || !el) return
    let timers: number[] = []
    let playing = false
    const clear = () => timers.forEach(clearTimeout)
    const play = () => {
      timers = times.map((ms, i) => window.setTimeout(() => setBeat(i + 1), ms))
      timers.push(
        window.setTimeout(() => {
          setBeat(0)
          setRound((r) => r + 1)
          timers = [window.setTimeout(play, 350)]
        }, times[times.length - 1] + HOLD),
      )
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) {
          clear()
          playing = false
          setBeat(0)
        } else if (e.intersectionRatio >= 0.5 && !playing) {
          playing = true
          play()
        }
      },
      { threshold: [0, 0.5] },
    )
    io.observe(el)
    return () => {
      clear()
      io.disconnect()
      setBeat(DONE)
    }
  }, [motion, ref, times])
  return [beat, round] as const
}

/** A number that counts up when it appears. */
function Count({ to, before, on }: { to: number; before: string; on: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const motion = usePrefersMotion()
  const text = (v: number) => before + Math.round(v).toLocaleString("en-US")
  useEffect(() => {
    const el = ref.current!
    if (!motion || !on) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, now - t0) / 800)
      el.textContent = text(to * (1 - (1 - k) ** 4))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.textContent = text(to)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, motion, to])
  return <span ref={ref}>{text(to)}</span>
}

const appear = "transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]"
const show = (on: boolean) => `${appear} ${on ? "" : "translate-y-1.5 opacity-0"}`

function Screen({ box, title, children }: { box: RefObject<HTMLDivElement | null>; title: string; children: ReactNode }) {
  return (
    <div ref={box} aria-hidden className="flex flex-1 flex-col rounded-2xl bg-paper p-4 text-[14px] leading-snug tabular-nums sm:p-5">
      <div className="flex items-baseline justify-between gap-3 pb-3">
        <span className="font-semibold">{title}</span>
        <span className="text-[13px] text-soft">Sample data</span>
      </div>
      {children}
    </div>
  )
}

const ORDER = [
  ["Courier booked", "Shiprocket"],
  ["Invoice and label made", "SharePoint"],
  ["Tracking sent to your store", "Shopify"],
  ["Team updated", "Microsoft Teams"],
]
const ORDER_T = [900, 1800, 2700, 3600]

export function OrderScene() {
  const box = useRef<HTMLDivElement>(null)
  const [beat, round] = useBeats(box, ORDER_T)
  return (
    <Screen box={box} title={`Order #${1042 + round}`}>
      <ul className="flex flex-1 flex-col gap-2">
        {ORDER.map(([what, where], i) => {
          const on = beat > i
          return (
            <li key={what} className="flex min-h-14 flex-1 items-center gap-3 rounded-xl bg-surface px-4">
              <span className={`relative grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-200 ${on ? "bg-ink text-paper" : "bg-press text-transparent"}`}>
                {beat === i && <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-ink [animation-duration:700ms]" />}
                <Check className={`size-3.5 transition-transform duration-200 ease-out ${on ? "" : "scale-50"}`} strokeWidth={3} />
              </span>
              <span className={`font-medium transition-colors duration-200 ${on ? "" : "text-soft"}`}>{what}</span>
              <span className={`ml-auto text-right text-[13px] text-soft ${show(on)}`}>{where}</span>
            </li>
          )
        })}
      </ul>
    </Screen>
  )
}

const LINES = [
  { who: "Calling", say: "" },
  { who: "AI speaking", say: "“Hi, I’m an AI assistant. You just signed up. Is now a good time?”" },
  { who: "Lead speaking", say: "“Can you call me tomorrow at 4?”" },
  { who: "AI speaking", say: "“Of course. Talk to you then.”" },
]
const CALL_T = [400, 2800, 4300, 4700, 5100, 5400]

export function CallScene() {
  const box = useRef<HTMLDivElement>(null)
  const [beat] = useBeats(box, CALL_T)
  const line = LINES[Math.min(beat, 3)]
  const over = beat >= 6
  return (
    <div ref={box} aria-hidden className="flex flex-1 flex-col text-[14px] leading-snug tabular-nums">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <VoiceOrb talking={beat === 1 || (beat >= 3 && !over)} />
        <p className="mt-3 text-[13px] text-paper/65">Example call · {over ? "Finished" : line.who}</p>
        <p className="mt-1.5 grid min-h-[3.2rem] max-w-[32ch] text-[17px] leading-[1.4] tracking-[-0.01em] text-balance">
          {LINES.slice(1).map((l) => (
            <span key={l.say} className={`[grid-area:1/1] ${l === line ? "" : "opacity-0"}`}>
              {/* Words arrive as they are spoken. */}
              {l.say.split(" ").map((w, i) => (
                <span
                  key={i}
                  className={`transition-opacity duration-200 ${l === line ? "" : "opacity-0"}`}
                  style={{ transitionDelay: l === line ? `${i * 110}ms` : "0ms" }}
                >
                  {w}{" "}
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>
      <dl className="mt-4">
        {[
          ["Callback booked", "Tomorrow, 4:00 pm"],
          ["Follow-up emails", "Queued"],
        ].map(([k, v], i) => (
          <div key={k} className="border-t border-paper/15 py-2.5 last:pb-0">
            <div className={`flex justify-between gap-3 ${show(beat >= 4 + i)}`}>
              <dt className="font-medium">{k}</dt>
              <dd className="text-paper/65">{v}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}

const BARS = [38, 52, 45, 63, 58, 76, 100]
const ADS_T = [300, 900, 1900]

export function AdsScene() {
  const box = useRef<HTMLDivElement>(null)
  const [beat] = useBeats(box, ADS_T)
  return (
    <Screen box={box} title="Yesterday’s ads">
      <dl className={`grid grid-cols-3 gap-2 ${show(beat >= 1)}`}>
        {[
          ["Spent", "$", 1840],
          ["Sales", "", 46],
          ["Per sale", "$", 40],
        ].map(([k, before, to]) => (
          <div key={k} className="rounded-xl bg-surface px-3 py-2.5">
            <dt className="text-[13px] text-soft">{k}</dt>
            <dd className="text-lg font-semibold tracking-[-0.02em]">
              <Count before={before as string} to={to as number} on={beat >= 1} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 flex min-h-24 flex-1 items-end gap-1.5 rounded-xl bg-surface p-3">
        {BARS.map((v, i) => (
          <span
            key={i}
            className={`flex-1 origin-bottom rounded-md transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${i === BARS.length - 1 ? "bg-ink" : "bg-press"} ${beat >= 2 ? "" : "scale-y-0"}`}
            style={{ height: `${v}%`, transitionDelay: beat >= 2 ? `${i * 50}ms` : "0ms" }}
          />
        ))}
      </div>
      <div className={`mt-3 flex flex-wrap items-center justify-between gap-2 ${show(beat >= 3)}`}>
        <span className="font-medium">New campaign, $0 spent</span>
        <span className="rounded-full border border-dashed border-ink/50 px-3 py-1 text-[13px]">
          <span className="mr-2 inline-block size-1.5 rounded-full bg-ink align-middle motion-safe:animate-pulse" />
          Needs your approval</span>
      </div>
    </Screen>
  )
}

const BILL = [
  ["Taxable value", "₹12,000"],
  ["CGST 9%", "₹1,080"],
  ["SGST 9%", "₹1,080"],
]
const BILL_T = [300, 800, 1300, 2000, 2600]

export function BillScene() {
  const box = useRef<HTMLDivElement>(null)
  const [beat] = useBeats(box, BILL_T)
  return (
    <Screen box={box} title="Invoice INV-0217">
      <div className="flex flex-1 flex-col rounded-xl bg-surface px-4">
        {BILL.map(([k, v], i) => (
          <div key={k} className="flex min-h-11 flex-1 items-center border-b border-ink/10">
            <span className={`flex w-full justify-between gap-3 ${show(beat > i)}`}>
              <span className="text-soft">{k}</span>
              <span className="font-medium">{v}</span>
            </span>
          </div>
        ))}
        <div className="flex min-h-16 flex-1 items-center">
          <span className={`flex w-full items-baseline justify-between gap-3 ${show(beat >= 4)}`}>
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-semibold tracking-[-0.03em]">
              <Count before="₹" to={14160} on={beat >= 4} />
            </span>
          </span>
        </div>
      </div>
      <p className={`mt-3 flex items-center gap-2 font-medium ${show(beat >= 5)}`}>
        <span className="grid size-6 place-items-center rounded-full bg-ink text-paper">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
        Ready for your GST return
      </p>
    </Screen>
  )
}
