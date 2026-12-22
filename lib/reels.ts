// Tabs on /reels, in order. Link straight to one with /reels#product-ads, or to a video with /reels#ugc-presenter.
export const CATEGORIES = [
  { id: "talking-reels", t: "Talking reels" },
  { id: "product-ads", t: "Product ads" },
  { id: "explainers", t: "Explainers" },
  { id: "story-animation", t: "Story and animation" },
]

// Style samples, files in public/media/ai/wall (name.mp4 + name.webp cover).
// The service page row uses this order, the home page wall mixes them (reel-wall.tsx), /reels groups them by cat. Each also needs a short silent loop/name.mp4 for the wall. Only the ASMR reel is client work; the rest are described by style only.
export const VIDEOS: { file: string; cat: string; t: string; d: string; w: number; h: number }[] = [
  { file: "design-tips", cat: "talking-reels", t: "Advice reel", d: "An expert explains, with graphics", w: 576, h: 1024 },
  { file: "creator-talk", cat: "talking-reels", t: "Creator reel", d: "A story to camera, dark and close", w: 576, h: 1024 },
  { file: "fashion-talk", cat: "talking-reels", t: "Fashion reel", d: "Talking head with style cutaways", w: 576, h: 1024 },
  { file: "ugc-presenter", cat: "product-ads", t: "UGC presenter", d: "A person talks through your product", w: 576, h: 1024 },
  { file: "explainer-3d", cat: "explainers", t: "3D explainer", d: "Shows how something works", w: 576, h: 1024 },
  { file: "animated-titles", cat: "explainers", t: "Animated titles", d: "Quick tips with playful type", w: 576, h: 1024 },
  { file: "asmr-reel", cat: "product-ads", t: "ASMR reel", d: "Slow, close drink-making for a client", w: 576, h: 1024 },
  { file: "scene-relight", cat: "explainers", t: "Scene change", d: "One street, day to night", w: 576, h: 1024 },
  { file: "retro-tv-ad", cat: "product-ads", t: "Retro TV ad", d: "A 90s shopping channel parody", w: 768, h: 576 },
  { file: "paper-stop-motion", cat: "story-animation", t: "Paper stop-motion", d: "A handmade story world", w: 576, h: 1024 },
  { file: "art-film", cat: "story-animation", t: "Art film", d: "Mood first, for launches and teasers", w: 576, h: 1024 },
  { file: "anime", cat: "story-animation", t: "Anime", d: "Hand-drawn action look", w: 1024, h: 576 },
]
