import { useEffect, useRef } from 'react'
import { Camera, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three'
import gsap from 'gsap'
import type { UserRole } from '../state/auth.slice'

/*
 * Slow-moving gold satin, rendered as a single full-screen shader with three.js.
 * The fabric height comes from layered sine folds; the normal from its slope;
 * the sheen from a Blinn-Phong highlight. `uTone` shifts the gold slightly
 * deeper when the visitor picks "Sell".
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uPointer;
  uniform float uTone;
  varying vec2 vUv;

  float folds(vec2 p, float t) {
    float v = 0.0;
    v += sin(p.x * 1.15 + p.y * 0.55 + t * 0.30 + sin(p.y * 0.9 + t * 0.17) * 1.4) * 0.60;
    v += sin(p.x * -0.65 + p.y * 1.45 - t * 0.22 + sin(p.x * 1.2 - t * 0.13) * 1.1) * 0.38;
    v += sin(p.x * 2.4 + p.y * -1.1 + t * 0.35 + sin(p.y * 2.0) * 0.5) * 0.12;
    return v;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 4.2;
    p += (uPointer - 0.5) * 0.18;

    float t = uTime;
    float e = 0.004;
    float h = folds(p, t);
    vec2 slope = vec2(folds(p + vec2(e, 0.0), t) - h, folds(p + vec2(0.0, e), t) - h) / e;
    vec3 n = normalize(vec3(-slope * 0.8, 1.0));

    vec3 L = normalize(vec3(-0.45, 0.65, 0.62));
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float diffuse = clamp(dot(n, L), 0.0, 1.0);
    float sheen = pow(max(dot(n, H), 0.0), 48.0);
    float glow = pow(max(dot(n, H), 0.0), 8.0);

    vec3 deep = mix(vec3(0.20, 0.14, 0.06), vec3(0.18, 0.12, 0.05), uTone);
    vec3 mid  = mix(vec3(0.60, 0.44, 0.20), vec3(0.56, 0.39, 0.16), uTone);
    vec3 lite = mix(vec3(0.96, 0.86, 0.66), vec3(0.92, 0.76, 0.50), uTone);

    vec3 col = mix(deep, mid, smoothstep(0.05, 0.85, diffuse));
    col += lite * (sheen * 0.55 + glow * 0.12);
    col = min(col, vec3(0.97, 0.90, 0.76)); // never clip to flat yellow

    // Darken toward the bottom-left so the cream wordmark stays readable
    float shade = smoothstep(1.25, 0.15, length(vUv * vec2(1.0, 1.6)));
    col *= 1.0 - shade * 0.35;

    // Fine grain hides gradient banding
    col += (hash(vUv * uRes + t) - 0.5) * 0.018;

    gl_FragColor = vec4(col, 1.0);
  }
`

const toneFor = (role: UserRole) => (role === 'seller' ? 1 : 0)

interface SatinCanvasProps {
  role: UserRole
}

export default function SatinCanvas({ role }: SatinCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const initialRole = useRef(role)
  const toneRef = useRef<{ value: number } | null>(null)
  const renderOnceRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ antialias: false, powerPreference: 'low-power' })
    } catch {
      return // No WebGL: the CSS gradient behind the canvas stays visible
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    const canvas = renderer.domElement
    canvas.className = 'absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000'
    host.appendChild(canvas)

    const scene = new Scene()
    const camera = new Camera()
    const uniforms = {
      uTime: { value: 8 },
      uRes: { value: new Vector2(1, 1) },
      uPointer: { value: new Vector2(0.5, 0.5) },
      uTone: { value: toneFor(initialRole.current) },
    }
    toneRef.current = uniforms.uTone

    const geometry = new PlaneGeometry(2, 2)
    const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms })
    scene.add(new Mesh(geometry, material))

    const renderOnce = () => renderer.render(scene, camera)
    renderOnceRef.current = renderOnce

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host
      renderer.setSize(w, h, false)
      uniforms.uRes.value.set(w, h)
      if (reduceMotion) renderOnce()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    // Fabric drifts slightly toward the pointer (eased in the render loop, no React state)
    const target = new Vector2(0.5, 0.5)
    const onPointerMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
    }

    let frame = 0
    const start = performance.now()
    const tick = () => {
      uniforms.uTime.value = 8 + (performance.now() - start) / 1000
      uniforms.uPointer.value.lerp(target, 0.04)
      renderOnce()
      frame = requestAnimationFrame(tick)
    }

    if (reduceMotion) {
      renderOnce()
    } else {
      window.addEventListener('pointermove', onPointerMove)
      tick()
    }
    requestAnimationFrame(() => canvas.classList.replace('opacity-0', 'opacity-100'))

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      canvas.remove()
      toneRef.current = null
      renderOnceRef.current = null
    }
  }, [])

  // Ease the gold tone when the role changes
  useEffect(() => {
    const tone = toneRef.current
    if (!tone) return
    const value = toneFor(role)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tone.value = value
      renderOnceRef.current?.()
      return
    }
    const tween = gsap.to(tone, { value, duration: 1.2, ease: 'power2.inOut', overwrite: true })
    return () => {
      tween.kill()
    }
  }, [role])

  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />
}
