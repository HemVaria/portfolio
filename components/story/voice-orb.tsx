"use client"

import { useEffect, useRef } from "react"
import { usePrefersMotion } from "./kit"

const PX = 352 // drawn at 2x for a 176px orb

const SHADE = `precision highp float;uniform float t,a;uniform vec2 m;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  vec2 u=gl_FragCoord.xy/${PX}.*2.-1.;
  float th=atan(u.y,u.x),R=.80+.07*a+(.008+.034*a)*sin(th*3.+t*1.7)+(.006+.024*a)*sin(th*2.-t*1.3); // the outline swells with the voice
  float r=length(u)/R,k=1.-smoothstep(.988,1.,r);
  float halo=(1.-k)*exp(-max(r-1.,0.)*22.)*(.10+.3*a);
  if(k<=0.){gl_FragColor=vec4(halo);return;}
  vec3 q=vec3(u/R,sqrt(max(0.,1.-r*r)));
  vec3 p=q*.62+vec3(m*.2,t*.12);
  vec3 w=vec3(n(p*1.3+t*.2),n(p.yzx*1.3+4.-t*.2),n(p.zxy*1.3+9.));
  float v=smoothstep(0.,1.,1.-abs(n(p*1.2+w*1.25)*2.-1.));v*=v;
  vec3 l=normalize(vec3(-.4,.65,.7));
  vec3 c=mix(vec3(.60,.61,.64),vec3(1.),smoothstep(.1,.85,.5+.5*dot(q,l)));
  c-=v*(.17+.14*a)*vec3(1.,.97,.92);
  c+=pow(max(0.,dot(reflect(-l,q),vec3(0,0,1))),18.)*.12;
  c=mix(c,vec3(.9,.91,.94),pow(1.-q.z,4.)*.5);
  gl_FragColor=vec4(min(c,1.),1.)*k+vec4(halo)*(1.-k);
}`

function painter(cv: HTMLCanvasElement) {
  const g = cv.getContext("webgl")
  if (!g) return null
  const p = g.createProgram()!
  for (const [kind, src] of [
    [g.VERTEX_SHADER, "attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}"],
    [g.FRAGMENT_SHADER, SHADE],
  ] as const) {
    const s = g.createShader(kind)!
    g.shaderSource(s, src)
    g.compileShader(s)
    g.attachShader(p, s)
  }
  g.bindAttribLocation(p, 0, "v")
  g.linkProgram(p)
  if (!g.getProgramParameter(p, g.LINK_STATUS)) return null
  g.useProgram(p)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
  g.enableVertexAttribArray(0)
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
  const [t, a, m] = ["t", "a", "m"].map((n) => g.getUniformLocation(p, n))
  return (time: number, level: number, x: number, y: number) => {
    g.uniform1f(t, time)
    g.uniform1f(a, level)
    g.uniform2f(m, x, y)
    g.drawArrays(g.TRIANGLES, 0, 3)
  }
}

/** The AI's face: always breathing, and it swells and sends out rings while it talks. Draws only on screen. */
export function VoiceOrb({ talking }: { talking: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const voice = useRef(talking)
  const motion = usePrefersMotion()

  useEffect(() => {
    voice.current = talking
  }, [talking])

  useEffect(() => {
    const cv = canvas.current!
    const paint = painter(cv)
    if (!paint) return // the plain white ball underneath stays
    cv.style.background = "none"
    let phase = 4
    let level = 0
    let raf = 0
    let last = 0
    const at = { x: 0, y: 0 }
    const to = { x: 0, y: 0 }
    paint(phase, 0, 0, 0)
    if (!motion) return

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      // Speech comes in syllables, so the level flutters while the AI talks.
      const want = voice.current ? 0.55 + 0.3 * Math.sin(now / 95) * Math.sin(now / 370) + 0.15 * Math.sin(now / 53) : 0
      level += (want - level) * (1 - Math.exp(-dt * (want > level ? 14 : 5)))
      phase += dt * (1.1 + 2.6 * level)
      const k = 1 - Math.exp(-dt * 5)
      at.x += (to.x - at.x) * k
      at.y += (to.y - at.y) * k
      paint(phase, level, at.x, at.y)
      cv.style.transform = `scale(${1 + 0.015 * Math.sin(now / 900) + 0.09 * level}) translate(${at.x * 5}px, ${-at.y * 5}px)`
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (!e.isIntersecting) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    })
    io.observe(cv)

    const card = cv.closest("li") ?? cv
    const stop = new AbortController()
    const move = (e: Event) => {
      const { clientX, clientY, pointerType } = e as PointerEvent
      if (pointerType !== "mouse") return
      const r = card.getBoundingClientRect()
      to.x = ((clientX - r.left) / r.width) * 2 - 1
      to.y = 1 - ((clientY - r.top) / r.height) * 2
    }
    const leave = () => {
      to.x = to.y = 0
    }
    card.addEventListener("pointermove", move, { passive: true, signal: stop.signal })
    card.addEventListener("pointerleave", leave, { signal: stop.signal })
    return () => {
      stop.abort()
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [motion])

  return (
    <div className="relative size-44 shrink-0">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`absolute inset-[9%] rounded-full transition-opacity duration-300 ${talking && motion ? "opacity-100" : "opacity-0"}`}
        >
          <span
            className="absolute -inset-px animate-[orb-ring_2.1s_cubic-bezier(0.23,1,0.32,1)_infinite] rounded-full border border-paper"
            style={{ animationDelay: `${i * -700}ms` }}
          />
        </span>
      ))}
      <canvas
        ref={canvas}
        width={PX}
        height={PX}
        className="relative block size-full bg-[radial-gradient(circle_at_40%_30%,#fff,#d9dadd_58%,transparent_60%)]"
      />
    </div>
  )
}
