import * as THREE from "three"

/*
 * Falling snow for the first screen of the home page.
 *
 * Every flake has its own depth in front of a perspective camera, so near flakes are larger, faster and carry six
 * arms, and far ones are small soft dots. The GPU works out every position from the flake's seed, the time and how far
 * the wind has blown; the CPU only advances those two numbers. Moving the pointer sideways pushes the air.
 *
 * Text keeps its contrast: flakes fade behind the "quiet" boxes the page passes in.
 */

export type SnowTone = "light" | "dark"
/** A box in CSS pixels from the canvas's top-left corner. */
export type QuietBox = { x: number; y: number; width: number; height: number }

export type SnowScene = {
  resize: (width: number, height: number) => void
  setTone: (tone: SnowTone) => void
  setQuiet: (boxes: QuietBox[]) => void
  setRunning: (running: boolean) => void
  dispose: () => void
}

/** CSS pixels per world unit at a depth of 1, so flakes keep their size whatever the canvas height. */
const FOCAL = 965
const NEAR = 4
const FAR = 16
const MAX_FLAKES = 420
const MAX_QUIET = 6

/** White does not show on the light page, so snow there is a cool shade of the background. */
const tones = {
  light: { color: "#86adc0", alpha: 0.9, quiet: 0.22 },
  dark: { color: "#e6f3ef", alpha: 0.9, quiet: 0.1 },
}

const vertexShader = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uBlown;
  uniform float uIntro;
  uniform float uPixelRatio;
  uniform float uQuietAlpha;
  uniform vec2 uSize;
  uniform vec4 uQuiet[${MAX_QUIET}];
  varying float vAlpha;
  varying float vArms;
  varying float vSoft;
  varying float vKind;
  varying mat2 vTurn;

  void main() {
    float depth = mix(${NEAR.toFixed(1)}, ${FAR.toFixed(1)}, pow(aSeed.z, 0.75));
    float perUnit = ${FOCAL.toFixed(1)} / depth;
    vec2 span = uSize / perUnit + 0.6;

    // Light flakes sway more and fall slower.
    float weight = fract(aSeed.w * 7.31);
    float sway = sin(uTime * (0.5 + 0.7 * aSeed.w) + aSeed.x * 40.0) * mix(0.22, 0.08, weight);
    float x = mod(aSeed.x * span.x + uBlown * mix(1.15, 0.8, weight) + sway, span.x) - span.x * 0.5;
    float y = span.y * 0.5 - mod(aSeed.y * span.y + uTime * mix(0.26, 0.5, weight), span.y);
    gl_Position = projectionMatrix * viewMatrix * vec4(x, y, -depth, 1.0);

    float size = mix(0.05, 0.15, pow(fract(aSeed.w * 3.77), 1.4)) * perUnit;
    gl_PointSize = max(size, 2.0) * uPixelRatio;

    // Arms only where there are enough pixels to draw them.
    vArms = smoothstep(11.0, 16.0, size);
    vSoft = clamp(2.0 / size, 0.04, 0.3);
    vKind = floor(fract(aSeed.w * 13.7) * 3.0);

    // Tumbling: spin in the plane, and a tilt that narrows the flake as it turns edge-on.
    float spin = aSeed.y * 6.283 + uTime * (aSeed.x - 0.5) * 0.9;
    float tilt = mix(0.45, 1.0, abs(cos(uTime * (0.3 + 0.5 * weight) + aSeed.z * 20.0)));
    float c = cos(spin);
    float s = sin(spin);
    vTurn = mat2(c, s, -s, c) * mat2(1.0, 0.0, 0.0, 1.0 / tilt);

    // Fade behind text: distance from the flake's edge to the nearest quiet box.
    vec2 px = vec2(x * perUnit + uSize.x * 0.5, uSize.y * 0.5 - y * perUnit);
    float clear = 1.0;
    for (int i = 0; i < ${MAX_QUIET}; i++) {
      vec2 gap = max(abs(px - uQuiet[i].xy) - uQuiet[i].zw, 0.0);
      float inside = step(0.5, uQuiet[i].z);
      clear = min(clear, mix(1.0, smoothstep(0.0, 28.0, length(gap) - size * 0.5), inside));
    }
    float far = mix(1.0, 0.5, (depth - ${NEAR.toFixed(1)}) / ${(FAR - NEAR).toFixed(1)});
    // Thin out towards the foot of the canvas, where the next section starts.
    float foot = 1.0 - smoothstep(uSize.y - 150.0, uSize.y - 10.0, px.y);
    vAlpha = far * foot * mix(uQuietAlpha, 1.0, clear) * uIntro;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vAlpha;
  varying float vArms;
  varying float vSoft;
  varying float vKind;
  varying mat2 vTurn;

  float line(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    return length(p - a - ab * clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0));
  }

  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float dot_ = 1.0 - smoothstep(0.25, 0.95, length(p));

    // One arm, mirrored and repeated every 60 degrees.
    vec2 q = vTurn * p;
    float r = length(q);
    float a = abs(mod(atan(q.y, q.x) + 0.5236, 1.0472) - 0.5236);
    vec2 k = r * vec2(cos(a), sin(a));
    float d = line(k, vec2(0.0), vec2(0.86, 0.0));
    if (vKind < 0.5) {
      d = min(d, line(k, vec2(0.5, 0.0), vec2(0.72, 0.2)));
      d = min(d, line(k, vec2(0.28, 0.0), vec2(0.42, 0.14)));
    } else if (vKind < 1.5) {
      d = min(d, line(k, vec2(0.58, 0.0), vec2(0.8, 0.2)));
    } else {
      d = min(d, line(k, vec2(0.4, 0.0), vec2(0.4, 0.23)));
      d = min(d, line(k, vec2(0.62, 0.0), vec2(0.8, 0.16)));
    }
    float crystal = 1.0 - smoothstep(0.03, 0.03 + vSoft, d);

    float shape = mix(dot_, crystal, vArms);
    float alpha = shape * vAlpha * uAlpha;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`

/** Throws when the browser has no WebGL; the page then simply has no snow. */
export function createSnow(canvas: HTMLCanvasElement, tone: SnowTone): SnowScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" })
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(pixelRatio)
  renderer.setClearAlpha(0)

  const seeds = new Float32Array(MAX_FLAKES * 4).map(() => Math.random())
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_FLAKES * 3), 3))
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4))

  const uniforms = {
    uTime: { value: 0 },
    uBlown: { value: 0 },
    uIntro: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uQuietAlpha: { value: tones[tone].quiet },
    uSize: { value: new THREE.Vector2(1, 1) },
    uQuiet: { value: Array.from({ length: MAX_QUIET }, () => new THREE.Vector4()) },
    uColor: { value: new THREE.Color() },
    uAlpha: { value: tones[tone].alpha },
  }
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  const scene = new THREE.Scene()
  scene.add(points)
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, FAR + 4)

  let frame = 0
  let last = 0
  let push = 0
  let pointerX: number | null = null

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    uniforms.uTime.value += dt
    uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 1.4)
    const t = uniforms.uTime.value
    // A light breeze that comes and goes, plus whatever the pointer stirred up.
    const breeze = 0.12 + 0.12 * Math.sin(t * 0.21) + 0.06 * Math.sin(t * 0.57 + 1.3)
    push *= Math.exp(-dt * 1.4)
    uniforms.uBlown.value += (breeze + push) * dt
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    if (pointerX !== null) push = THREE.MathUtils.clamp(push + (e.clientX - pointerX) * 0.0016, -1.3, 1.3)
    pointerX = e.clientX
  }

  const setTone = (next: SnowTone) => {
    // The shader writes the colour as it is, so skip three's conversion to linear.
    uniforms.uColor.value.setStyle(tones[next].color, THREE.LinearSRGBColorSpace)
    uniforms.uAlpha.value = tones[next].alpha
    uniforms.uQuietAlpha.value = tones[next].quiet
  }
  setTone(tone)

  const setRunning = (running: boolean) => {
    if (running === (frame !== 0)) return
    if (running) {
      last = performance.now()
      window.addEventListener("pointermove", onPointer, { passive: true })
      frame = requestAnimationFrame(draw)
    } else {
      cancelAnimationFrame(frame)
      frame = 0
      pointerX = null
      window.removeEventListener("pointermove", onPointer)
    }
  }

  return {
    setTone,
    setRunning,
    resize(width, height) {
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 2 / FOCAL))
      camera.updateProjectionMatrix()
      uniforms.uSize.value.set(width, height)
      geometry.setDrawRange(0, Math.round(THREE.MathUtils.clamp((width * height) / 3600, 110, MAX_FLAKES)))
    },
    setQuiet(boxes) {
      uniforms.uQuiet.value.forEach((v, i) => {
        const b = boxes[i]
        if (b) v.set(b.x + b.width / 2, b.y + b.height / 2, b.width / 2, b.height / 2)
        else v.set(0, 0, 0, 0)
      })
    },
    dispose() {
      setRunning(false)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      // Browsers allow only a few WebGL contexts, so give this one back at once.
      renderer.forceContextLoss()
    },
  }
}
