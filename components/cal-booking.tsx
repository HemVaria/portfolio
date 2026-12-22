"use client"

import { getCalApi } from "@calcom/embed-react"

interface CalBookingButtonProps {
  calLink: string
  children: React.ReactNode
  className?: string
  notes?: string // prefills the notes box on the booking form
  onOpen?: () => void
}

// Cal.com's script loads on first intent (hover, focus or tap), not on every visit, and only once per page.
let calReady: ReturnType<typeof getCalApi> | null = null
function loadCal() {
  calReady ??= getCalApi({ namespace: "booking" }).then((cal) => {
    cal("ui", {
      theme: "light",
      styles: { branding: { brandColor: "#fa4616" } },
      hideEventTypeDetails: false,
    })
    return cal
  })
  return calReady
}

export function CalBookingButton({ calLink, children, className, notes, onOpen }: CalBookingButtonProps) {
  return (
    <button
      type="button"
      onPointerEnter={loadCal}
      onFocus={loadCal}
      onClick={async () => {
        onOpen?.()
        ;(await loadCal())("modal", { calLink, config: { layout: "month_view", ...(notes && { notes }) } })
      }}
      className={className}
    >
      {children}
    </button>
  )
}
