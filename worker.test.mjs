// node --test worker.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import worker from "./worker.js"

const env = { ASSETS: { fetch: async () => new Response("0123456789", { headers: { "content-type": "video/mp4", etag: '"a"' } }) } }
const get = async (range, init) => {
  const r = await worker.fetch(new Request("https://x.test/media/a.mp4", { headers: range ? { range } : {}, ...init }), env)
  return [r.status, r.headers.get("content-range"), await r.text()]
}

test("sends the piece a player asks for", async () => {
  assert.deepEqual(await get("bytes=0-1"), [206, "bytes 0-1/10", "01"]) // the first thing Safari asks
  assert.deepEqual(await get("bytes=4-"), [206, "bytes 4-9/10", "456789"])
  assert.deepEqual(await get("bytes=8-99"), [206, "bytes 8-9/10", "89"])
  assert.deepEqual(await get("bytes=-3"), [206, "bytes 7-9/10", "789"])
})

test("anything else gets the whole file or a clear no", async () => {
  assert.deepEqual(await get(), [200, null, "0123456789"])
  assert.deepEqual(await get("bytes=-"), [200, null, "0123456789"])
  assert.deepEqual(await get("bytes=0-1,4-5"), [200, null, "0123456789"])
  assert.deepEqual(await get("bytes=10-"), [416, "bytes */10", ""])
})
