'use client'

import { useEffect, useRef } from 'react'

/**
 * Liquid chrome orb (Issue #238, round 16; material retuned in rounds
 * 17–18): the hero's metallic sphere rendered by a raw WebGL fragment
 * shader — a raymarched ball with only a whisper of animated fbm
 * displacement, shaded mainly as a mirror. Round 16's stronger
 * displacement read as a cratered moon / crumpled foil, so round 17
 * keeps the silhouette smooth; round 17's soft sky-gradient
 * environment still read as a glass planet, so round 18 gives the
 * reflected world hard edges — a step horizon, rectangular window
 * panels, a floor strip — for the normals to warp into distorted
 * chrome streaks. Round 18's bands still bent into ridge / lightning
 * shapes, so round 19 defines the environment as straight geometric
 * bands in azimuth / elevation space (crisp rectangular windows, one
 * ruler-straight horizon) and lets only the normals warp them; the
 * lower hemisphere also trades its saturated blue for a desaturated
 * silver-blue, closer to metal than to water. No library, one
 * fullscreen quad.
 *
 * Fallbacks, in order:
 *  - Coarse pointers and narrow screens keep the CSS orb (this canvas
 *    never starts there — the simplified edition).
 *  - WebGL missing or context creation failing leaves the CSS orb
 *    visible: the wrapper is only flagged `is-webgl-live` (which fades
 *    the CSS orb out) after the first successful frame.
 *  - prefers-reduced-motion renders a single static frame, no loop.
 * The loop pauses while the hero is off-screen or the tab is hidden,
 * and the drawing buffer is capped (<= 560px, DPR <= 1.75).
 */

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

const float RADIUS = 0.78;

float mapOrb(vec3 p) {
  vec3 d = normalize(p);
  // Round 17: displacement is now a gentle swell, not terrain — about
  // a quarter of round 16's amplitude and at lower frequencies, so the
  // ball stays a smooth mirror with a slow liquid breathing.
  vec3 flow = d * 1.7 + vec3(uPointer.x * 0.35, uPointer.y * 0.35, 0.0)
    + vec3(0.0, uTime * 0.05, uTime * 0.03);
  float w = fbm(flow);
  float w2 = fbm(d * 3.1 - vec3(uTime * 0.04, 0.0, uTime * 0.03));
  float deform = (w - 0.5) * 0.042 + (w2 - 0.5) * 0.014;
  return length(p) - (RADIUS + deform);
}

vec3 orbNormal(vec3 p) {
  float e = 0.012;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapOrb(p + k.xyy * e) + k.yyx * mapOrb(p + k.yyx * e)
    + k.yxy * mapOrb(p + k.yxy * e) + k.xxx * mapOrb(p + k.xxx * e));
}

float angDiff(float a, float b) {
  return mod(a - b + 3.14159265, 6.2831853) - 3.14159265;
}

// One crisp rectangular softbox in azimuth / elevation space: hard
// smoothstep edges on all four sides, so the panel itself stays
// geometric — only the sphere's normals bend it.
float windowPanel(vec3 d, float azC, float azHalf, float elLo, float elHi, float edge) {
  float az = atan(d.x, d.z);
  float inAz = 1.0 - smoothstep(azHalf - edge, azHalf, abs(angDiff(az, azC)));
  float inEl = smoothstep(elLo, elLo + edge, d.y) * (1.0 - smoothstep(elHi - edge, elHi, d.y));
  return inAz * inEl;
}

vec3 envColor(vec3 d) {
  // Round 19: the environment is drawn as straight geometric bands.
  // Round 18's panels were defined with wide soft falloffs, so once
  // the normals warped them they read as ridgelines / lightning
  // rather than windows. Now every feature is a rectangle or a
  // ruler-straight band in azimuth / elevation space with tight
  // edges; the warp lives only in the normals, so the reflection
  // reads as "windows and a horizon, distorted" — the chrome tell.
  float el = d.y;
  // Base sky / floor in near-neutral silver-blue (round 19 pulls the
  // lower hemisphere's saturated blue back toward metal).
  vec3 sky = mix(vec3(0.90, 0.94, 0.99), vec3(0.52, 0.66, 0.88), smoothstep(0.08, 0.95, el));
  vec3 floorTone = mix(vec3(0.34, 0.40, 0.49), vec3(0.13, 0.17, 0.24), smoothstep(-0.15, -0.95, el));
  vec3 col = el >= 0.0 ? sky : floorTone;
  // Horizon: one straight bright band with a thin dark seam directly
  // under it — the hard bright/dark boundary chrome always carries.
  col += vec3(0.98, 0.99, 1.0) * (1.0 - smoothstep(0.006, 0.02, abs(el - 0.015))) * 0.85;
  col -= vec3(0.30, 0.34, 0.40) * (1.0 - smoothstep(0.004, 0.014, abs(el + 0.028))) * 0.55;
  // Window panels: two large softboxes and one small one, all
  // rectangles with 0.03–0.05 edges.
  float win1 = windowPanel(d, -0.90, 0.36, 0.16, 0.64, 0.04);
  float win2 = windowPanel(d, 1.20, 0.23, 0.04, 0.40, 0.035);
  float win3 = windowPanel(d, 2.65, 0.14, 0.30, 0.56, 0.03);
  col += vec3(1.0, 0.99, 0.97) * win1 * 1.25 + vec3(0.90, 0.95, 1.0) * win2 * 0.9
    + vec3(0.95, 0.97, 1.0) * win3 * 0.7;
  // Floor strip: a straight horizontal light band below the horizon,
  // wide in azimuth, so the lower hemisphere reflects a hard-edged
  // source instead of fading into blue marble.
  float az = atan(d.x, d.z);
  float floorStrip = smoothstep(-0.58, -0.52, el) * (1.0 - smoothstep(-0.34, -0.28, el))
    * (1.0 - smoothstep(0.95, 1.25, abs(angDiff(az, 0.25))));
  col += vec3(0.72, 0.79, 0.90) * floorStrip * 0.5;
  // One thin moving razor band (kept from round 17, subtler now
  // that the windows do the heavy lifting).
  float sweep = sin(d.y * 4.2 + d.x * 1.4 - uTime * 0.28);
  float razor = pow(max(sweep, 0.0), 24.0) * smoothstep(-0.4, 0.3, d.y);
  col += vec3(1.0) * razor * 0.35;
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.0, 2.6);
  vec3 rd = normalize(vec3(uv, -1.6));
  float t = 0.0;
  float dmin = 10.0;
  vec3 p = ro;
  bool hit = false;
  for (int i = 0; i < 56; i++) {
    p = ro + rd * t;
    float d = mapOrb(p);
    dmin = min(dmin, d);
    if (d < 0.002) { hit = true; break; }
    t += d;
    if (t > 6.0) break;
  }
  if (!hit) {
    // Premultiplied halo only in a hairline rim around the sphere;
    // everywhere else the pixel is fully transparent black, so the
    // canvas can never flatten into a pale rectangle of its own.
    float a = clamp(1.0 - dmin / 0.035, 0.0, 1.0) * 0.32;
    gl_FragColor = vec4(vec3(0.50, 0.74, 1.0) * a, a);
    return;
  }
  vec3 n = orbNormal(p);
  vec3 v = -rd;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 r = reflect(rd, n);
  vec3 col = envColor(r);
  vec3 lightDir = normalize(vec3(-0.45 + uPointer.x * 0.9, 0.55 - uPointer.y * 0.6, 0.85));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 hv = normalize(lightDir + v);
  float ndh = max(dot(n, hv), 0.0);
  // Mirror first: the environment reflection keeps almost all of its
  // brightness (no diffuse terrain shading), with one tight specular
  // glint and a softer secondary sheen on top.
  col = col * (0.92 + 0.08 * diff) + pow(ndh, 260.0) * 2.4 + pow(ndh, 36.0) * 0.18;
  vec3 iri = mix(vec3(0.85, 0.60, 1.0), vec3(0.40, 0.95, 1.0), r.x * 0.5 + 0.5);
  col += iri * fres * 0.38;
  col = mix(col, vec3(1.0), fres * 0.10);
  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function LiquidOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // Mobile / touch: the CSS orb is the simplified edition.
    if (window.matchMedia('(hover: none), (max-width: 720px)').matches) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wrap = canvas.closest<HTMLElement>('.rd-liquid')

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    })
    if (!gl) return
    // Transparent clear: the canvas composites over the page wash, so
    // outside the sphere there is no backing rectangle at all.
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(program, 'uRes')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uPointer = gl.getUniformLocation(program, 'uPointer')

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      const size = Math.max(2, Math.min(560, Math.round(rect.width * dpr)))
      if (canvas.width !== size) {
        canvas.width = size
        canvas.height = size
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    // Pointer target (normalised -1..1 against the viewport centre);
    // eased toward in the loop so the surface and light trail behind.
    let targetX = 0
    let targetY = 0
    let pointerX = 0
    let pointerY = 0
    const onPointer = (event: MouseEvent) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 2
      targetY = (event.clientY / window.innerHeight - 0.5) * 2
    }

    let raf = 0
    let running = false
    let inView = true
    let flagged = false
    const started = performance.now()
    const draw = (now: number) => {
      resize()
      pointerX += (targetX - pointerX) * 0.06
      pointerY += (targetY - pointerY) * 0.06
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reduced ? 8.0 : (now - started) / 1000)
      gl.uniform2f(uPointer, pointerX, pointerY)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!flagged) {
        flagged = true
        wrap?.classList.add('is-webgl-live')
      }
    }
    const loop = (now: number) => {
      raf = 0
      if (!running) return
      draw(now)
      raf = window.requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduced) return
      running = true
      if (!raf) raf = window.requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      if (raf) window.cancelAnimationFrame(raf)
      raf = 0
    }
    const sync = () => {
      if (inView && !document.hidden) start()
      else stop()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
        sync()
      },
      { threshold: 0.02 },
    )
    observer.observe(canvas)
    const onVisibility = () => sync()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', resize)
    if (!reduced) {
      window.addEventListener('mousemove', onPointer, { passive: true })
      sync()
    } else {
      draw(performance.now())
    }

    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onPointer)
      wrap?.classList.remove('is-webgl-live')
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return <canvas ref={canvasRef} className="rd-liquid-canvas" aria-hidden="true" />
}
