// Runs for /media/* only (wrangler.jsonc). Cloudflare's static files ignore "send me bytes 0-1" requests,
// and iPhones and Safari won't play a video without them, so this cuts the piece out.
export default {
  async fetch(request, env) {
    const file = await env.ASSETS.fetch(request)
    const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "") ?? []
    if (request.method !== "GET" || file.status !== 200 || !(from || to)) return file

    // shortcut: holds the whole file in memory, fine for clips of a few MB; stream it if one ever passes 50 MB.
    const all = await file.arrayBuffer()
    const size = all.byteLength
    const start = from ? Number(from) : Math.max(0, size - Number(to))
    const end = from && to ? Math.min(Number(to), size - 1) : size - 1
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } })

    const headers = new Headers(file.headers)
    headers.set("accept-ranges", "bytes")
    headers.set("content-range", `bytes ${start}-${end}/${size}`)
    headers.set("content-length", String(end - start + 1))
    return new Response(all.slice(start, end + 1), { status: 206, headers })
  },
}
