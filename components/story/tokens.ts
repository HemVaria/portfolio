// Type, button and focus styles, importable from server and client components alike. Colours live in app/globals.css.
export const dXL = "text-[clamp(4.5rem,15vw,15rem)] font-extrabold leading-[0.82] tracking-[-0.055em] uppercase"
export const dL = "text-[clamp(2.5rem,6.5vw,6rem)] font-bold leading-[0.9] tracking-[-0.045em]"
export const dM = "text-[clamp(1.75rem,3.6vw,3.25rem)] font-semibold leading-none tracking-[-0.03em]"
export const bodyL = "text-[clamp(1.125rem,1.6vw,1.375rem)] leading-[1.4] tracking-[-0.01em]"
export const body = "text-base leading-normal"
export const mono = "font-(family-name:--font-story-mono)"
export const label = `${mono} text-[11px] uppercase tracking-[0.14em] font-medium`

// Two rings, white then ink, so the focus mark shows on light, dark and orange alike.
export const focus = "focus-visible:outline-2 focus-visible:outline-white focus-visible:shadow-[0_0_0_4px_var(--color-ink)]"
const btn = `${label} ${focus} inline-flex min-h-12 cursor-pointer items-center justify-center gap-4 rounded-full px-6 py-3 transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97]`
export const book = `${btn} bg-signal text-white hover:bg-[#c2330a]` // booking a call, and only that
export const solid = `${btn} bg-ink text-paper hover:bg-ink/80`
export const outline = `${btn} border border-ink hover:bg-ink hover:text-paper`
