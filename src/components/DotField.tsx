import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { dotLook, loadPortrait, type Portrait } from './portrait'

type ThemeMode = 'dark' | 'light'

const CAM_DIST = 3.2
const HALO = 380
/** What a dot turns into once it leaves the face. 16 characters: a 4 x 4 atlas. */
const GLYPHS = '<>/{}();=[]&|?01'

interface ParticleField {
  count: number
  tx: Float32Array
  ty: Float32Array
  tz: Float32Array
  dx: Float32Array
  dy: Float32Array
  dz: Float32Array
  px: Float32Array
  py: Float32Array
  pz: Float32Array
  vx: Float32Array
  vy: Float32Array
  vz: Float32Array
  baseAlpha: Float32Array
  baseSize: Float32Array
  kSpring: Float32Array
  phase: Float32Array
  isHalo: Uint8Array
  colorIdx: Uint8Array
  /** 1 for the few dots along the dissolving edge that stay code even at rest. */
  restCode: Uint8Array
  staticAttr: Float32Array // r, g, b, baseSize, glyph
  dynAttr: Float32Array // x, y, z, alpha, code (0 = dot, 1 = character)
}

const VERT_SRC = `
attribute vec3 a_pos;
attribute float a_alpha;
attribute vec3 a_color;
attribute float a_size;
attribute float a_glyph;
attribute float a_code;

uniform mat3 u_rot;
uniform float u_camDist;
uniform float u_zoom;
uniform float u_aspect;
uniform float u_dpr;
uniform float u_scaleRef;
uniform float u_alphaBoost;

varying vec3 vColor;
varying float vAlpha;
varying float vCode;
varying vec2 vCell;

void main() {
  vec3 world = u_rot * a_pos;
  float dist = max(u_camDist - world.z, 0.6);
  float invD = u_zoom / dist;

  gl_Position = vec4(
    (world.x * invD) / u_aspect,
    world.y * invD,
    clamp(-world.z * 0.1, -0.95, 0.95),
    1.0
  );

  // Characters need more room than dots to be readable
  float size = mix(a_size, max(a_size, 0.026) * 2.3, a_code);
  gl_PointSize = clamp(size * u_dpr * u_scaleRef * (u_camDist / dist), 1.0, 24.0 * u_dpr);

  // Subtle depth attenuation so front z-layers read brighter than rear layers
  float depthFade = mix(0.72, 1.05, clamp((world.z + 0.42) / 0.70, 0.0, 1.0));
  vColor = a_color;
  vCode = a_code;
  vCell = vec2(mod(a_glyph, 4.0), floor(a_glyph / 4.0));
  vAlpha = clamp(a_alpha * depthFade * u_alphaBoost, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision mediump float;

varying vec3 vColor;
varying float vAlpha;
varying float vCode;
varying vec2 vCell;
uniform sampler2D u_glyphs;

void main() {
  float d = length(gl_PointCoord - vec2(0.5));
  float dot = 1.0 - smoothstep(0.34, 0.5, d);
  float glyph = texture2D(u_glyphs, (vCell + gl_PointCoord) * 0.25).r;
  float a = vAlpha * mix(dot, glyph, vCode);
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, a);
}
`

const DARK_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [244 / 255, 63 / 255, 94 / 255],   // #F43F5E
  [251 / 255, 113 / 255, 133 / 255], // #FB7185
  [253 / 255, 164 / 255, 175 / 255], // #FDA4AF
  [245 / 255, 158 / 255, 11 / 255],  // #F59E0B
]

const LIGHT_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [225 / 255, 29 / 255, 72 / 255],   // #E11D48
  [196 / 255, 24 / 255, 60 / 255],   // #C4183C
  [196 / 255, 24 / 255, 60 / 255],   // #C4183C (extra weight for deep rose legibility)
  [180 / 255, 83 / 255, 9 / 255],    // #B45309
]

function makeRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function createField(portrait: Portrait, theme: ThemeMode, startAssembled: boolean): ParticleField {
  const count = portrait.count + HALO
  const rng = makeRng(0x5f3759df + count)
  const tx = new Float32Array(count)
  const ty = new Float32Array(count)
  const tz = new Float32Array(count)
  const dx = new Float32Array(count)
  const dy = new Float32Array(count)
  const dz = new Float32Array(count)
  const px = new Float32Array(count)
  const py = new Float32Array(count)
  const pz = new Float32Array(count)
  const vx = new Float32Array(count)
  const vy = new Float32Array(count)
  const vz = new Float32Array(count)
  const baseAlpha = new Float32Array(count)
  const baseSize = new Float32Array(count)
  const kSpring = new Float32Array(count)
  const phase = new Float32Array(count)
  const isHalo = new Uint8Array(count)
  const colorIdx = new Uint8Array(count)
  const restCode = new Uint8Array(count)
  const staticAttr = new Float32Array(count * 5)
  const dynAttr = new Float32Array(count * 5)

  let idx = 0
  for (; idx < portrait.count; idx++) {
    const drift = portrait.loose[idx] ** 1.5 * 0.2
    tx[idx] = portrait.x[idx] + (rng() - 0.5) * drift
    ty[idx] = portrait.y[idx] + (rng() - 0.6) * drift
    tz[idx] = portrait.z[idx] + (rng() - 0.5) * drift
    kSpring[idx] = 24 + rng() * 10
    phase[idx] = rng() * Math.PI * 2
    restCode[idx] = portrait.loose[idx] > 0.35 && rng() < 0.4 ? 1 : 0
  }

  for (; idx < count; idx++) {
    const theta = rng() * Math.PI * 2
    const cosPhi = rng() * 2 - 1
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
    const r = 0.78 + Math.pow(rng(), 0.7) * 0.82

    let hx = Math.cos(theta) * sinPhi * 1.48 * r
    let hy = Math.sin(theta) * sinPhi * 0.98 * r
    let hz = cosPhi * 0.68 * r

    // Keep halo dots off the face
    const near = Math.hypot(hx / 0.95, hy / 1.25)
    if (near < 1) {
      hx /= Math.max(near, 0.2)
      hy /= Math.max(near, 0.2)
      hz -= 0.3
    }

    tx[idx] = hx
    ty[idx] = hy
    tz[idx] = hz

    baseAlpha[idx] = 0.24 + rng() * 0.32
    baseSize[idx] = 0.009 + rng() * 0.01
    kSpring[idx] = 14 + rng() * 8
    phase[idx] = rng() * Math.PI * 2
    isHalo[idx] = 1

    const cr = rng()
    colorIdx[idx] = cr < 0.35 ? 0 : cr < 0.65 ? 1 : cr < 0.88 ? 2 : 3
  }

  for (let i = 0; i < count; i++) {
    // Outward 3D dispersion direction for scroll-out
    const theta = rng() * Math.PI * 2
    const cosPhi = rng() * 2 - 1
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
    const rx = Math.cos(theta) * sinPhi
    const ry = Math.sin(theta) * sinPhi
    const rz = cosPhi

    const len = Math.hypot(tx[i], ty[i], tz[i]) || 1
    const mag = 1.35 + rng() * 1.45
    dx[i] = ((tx[i] / len) * 0.6 + rx * 0.4) * mag
    dy[i] = ((ty[i] / len) * 0.6 + ry * 0.4) * mag
    dz[i] = ((tz[i] / len) * 0.5 + rz * 0.5) * mag

    if (startAssembled) {
      px[i] = tx[i]
      py[i] = ty[i]
      pz[i] = tz[i]
    } else {
      const scatterR = 1.4 + rng() * 1.7
      px[i] = rx * scatterR * 1.25
      py[i] = ry * scatterR
      pz[i] = rz * scatterR * 1.1
    }

    staticAttr[i * 5 + 4] = Math.floor(rng() * 16)
    dynAttr[i * 5] = px[i]
    dynAttr[i * 5 + 1] = py[i]
    dynAttr[i * 5 + 2] = pz[i]
    dynAttr[i * 5 + 3] = baseAlpha[i]
    dynAttr[i * 5 + 4] = startAssembled ? restCode[i] : 1
  }

  const field: ParticleField = {
    count,
    tx, ty, tz,
    dx, dy, dz,
    px, py, pz,
    vx, vy, vz,
    baseAlpha,
    baseSize,
    kSpring,
    phase,
    isHalo,
    colorIdx,
    restCode,
    staticAttr,
    dynAttr,
  }

  applyThemeToField(field, portrait, theme)
  return field
}

function applyThemeToField(field: ParticleField, portrait: Portrait, theme: ThemeMode): void {
  const palette = theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE
  const { count, colorIdx, baseSize, baseAlpha, staticAttr } = field
  for (let i = 0; i < count; i++) {
    const off = i * 5
    if (i < portrait.count) {
      const look = dotLook(portrait.tone[i], portrait.lum[i], portrait.gap[i], theme === 'light')
      staticAttr.set(look.color, off)
      staticAttr[off + 3] = look.size
      baseAlpha[i] = look.alpha
    } else {
      staticAttr.set(palette[colorIdx[i]], off)
      staticAttr[off + 3] = baseSize[i]
    }
  }
}

/** White characters on black, 4 x 4, sampled by the fragment shader. */
function drawGlyphs(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const g = canvas.getContext('2d')
  if (!g) return canvas
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#fff'
  g.font = '700 50px "JetBrains Mono", ui-monospace, Menlo, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let i = 0; i < 16; i++) g.fillText(GLYPHS[i], (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34)
  return canvas
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/** Plain 2D drawing of the same dots, for browsers without WebGL. */
function DotFieldFallback({ portrait, theme }: { portrait: Portrait; theme: ThemeMode }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g) return
    const px = canvas.width / 2.5
    g.clearRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < portrait.count; i++) {
      const { color, alpha, size } = dotLook(portrait.tone[i], portrait.lum[i], portrait.gap[i], theme === 'light')
      const persp = CAM_DIST / (CAM_DIST - portrait.z[i])
      g.fillStyle = `rgba(${color.map((c) => Math.round(c * 255)).join()},${alpha})`
      g.beginPath()
      g.arc((portrait.x[i] * persp + 1.25) * px, (1.25 - portrait.y[i] * persp) * px, (size * px) / 2, 0, Math.PI * 2)
      g.fill()
    }
  }, [portrait, theme])
  return <canvas ref={ref} width={1100} height={1100} className="w-full h-full object-contain" />
}

// Fades dots out before the canvas edge, so a scattered cloud is never cut off in a straight line.
const EDGE_FADE = {
  maskImage:
    'linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), ' +
    'linear-gradient(to bottom, transparent, #000 7%, #000 93%, transparent)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
} as const

export default function DotField() {
  const { theme } = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const themeRef = useRef<ThemeMode>(theme)
  themeRef.current = theme

  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [contextLost, setContextLost] = useState(false)
  const [portrait, setPortrait] = useState<Portrait | null>(null)

  useEffect(() => {
    let live = true
    loadPortrait(CAM_DIST).then((p) => { if (live) setPortrait(p) }, () => { /* decorative: leave the space empty */ })
    return () => { live = false }
  }, [])

  // Imperative redraw/theme sync callback populated by the WebGL effect
  const onThemeChangeRef = useRef<((next: ThemeMode) => void) | null>(null)

  useEffect(() => {
    onThemeChangeRef.current?.(theme)
  }, [theme])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas || !portrait) return

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = mql.matches

    const field = createField(portrait, themeRef.current, reducedMotion)

    let gl: WebGLRenderingContext | null = null
    let program: WebGLProgram | null = null
    let staticBuf: WebGLBuffer | null = null
    let dynBuf: WebGLBuffer | null = null
    let glyphTex: WebGLTexture | null = null

    let aPos = -1
    let aAlpha = -1
    let aColor = -1
    let aSize = -1
    let aGlyph = -1
    let aCode = -1
    let uRot: WebGLUniformLocation | null = null
    let uCamDist: WebGLUniformLocation | null = null
    let uZoom: WebGLUniformLocation | null = null
    let uAspect: WebGLUniformLocation | null = null
    let uDpr: WebGLUniformLocation | null = null
    let uScaleRef: WebGLUniformLocation | null = null
    let uAlphaBoost: WebGLUniformLocation | null = null

    const rotMat = new Float32Array(9)
    const camDist = CAM_DIST
    let cssW = 1
    let cssH = 1
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let aspect = 1
    let zoom = 2.2
    let scaleRef = 1

    let isIntersecting = true
    let isDocHidden = document.hidden
    let isContextLost = false
    let rafId = 0
    let lastTime = performance.now()
    let simTime = 0

    // Pointer / touch tracking (never stored in React state)
    let pointerActive = false
    let stir = 0 // how briskly the pointer is moving, 0 to 1; a resting cursor lets the dots settle back
    let pointerNdcX = 0
    let pointerNdcY = 0
    let tiltActive = false
    let tiltTargetX = 0
    let tiltTargetY = 0
    let tiltYaw = 0
    let tiltPitch = 0

    // Pending one-shot tap burst in NDC
    let pendingBurst = false
    let burstNdcX = 0
    let burstNdcY = 0

    // Active finger tracking for tap detection
    let activeTouchId: number | null = null
    let touchStartX = 0
    let touchStartY = 0
    let touchStartTime = 0
    let touchMovedDist = 0

    const cleanupGL = () => {
      if (!gl) return
      if (staticBuf) gl.deleteBuffer(staticBuf)
      if (dynBuf) gl.deleteBuffer(dynBuf)
      if (glyphTex) gl.deleteTexture(glyphTex)
      if (program) gl.deleteProgram(program)
      glyphTex = null
      staticBuf = null
      dynBuf = null
      program = null
    }

    const initGL = (): boolean => {
      const ctx =
        canvas.getContext('webgl', {
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }) ||
        (canvas.getContext('experimental-webgl', {
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
        }) as WebGLRenderingContext | null)

      if (!ctx || ctx.isContextLost()) {
        return false
      }
      gl = ctx

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs)
        if (fs) gl.deleteShader(fs)
        return false
      }

      const prog = gl.createProgram()
      if (!prog) {
        gl.deleteShader(vs)
        gl.deleteShader(fs)
        return false
      }
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)

      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog)
        return false
      }
      program = prog
      gl.useProgram(program)

      aPos = gl.getAttribLocation(program, 'a_pos')
      aAlpha = gl.getAttribLocation(program, 'a_alpha')
      aColor = gl.getAttribLocation(program, 'a_color')
      aSize = gl.getAttribLocation(program, 'a_size')
      aGlyph = gl.getAttribLocation(program, 'a_glyph')
      aCode = gl.getAttribLocation(program, 'a_code')

      uRot = gl.getUniformLocation(program, 'u_rot')
      uCamDist = gl.getUniformLocation(program, 'u_camDist')
      uZoom = gl.getUniformLocation(program, 'u_zoom')
      uAspect = gl.getUniformLocation(program, 'u_aspect')
      uDpr = gl.getUniformLocation(program, 'u_dpr')
      uScaleRef = gl.getUniformLocation(program, 'u_scaleRef')
      uAlphaBoost = gl.getUniformLocation(program, 'u_alphaBoost')

      staticBuf = gl.createBuffer()
      dynBuf = gl.createBuffer()
      if (!staticBuf || !dynBuf) {
        cleanupGL()
        return false
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf)
      gl.bufferData(gl.ARRAY_BUFFER, field.staticAttr, gl.STATIC_DRAW)

      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf)
      gl.bufferData(gl.ARRAY_BUFFER, field.dynAttr, gl.DYNAMIC_DRAW)

      // The only texture, so it stays bound to unit 0, which is what u_glyphs points at by default
      glyphTex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, glyphTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, drawGlyphs())
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.disable(gl.DEPTH_TEST)
      gl.clearColor(0, 0, 0, 0)

      return true
    }

    const updateRotationMatrix = (yaw: number, pitch: number) => {
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      rotMat[0] = cy
      rotMat[1] = sp * sy
      rotMat[2] = -cp * sy
      rotMat[3] = 0
      rotMat[4] = cp
      rotMat[5] = sp
      rotMat[6] = sy
      rotMat[7] = -sp * cy
      rotMat[8] = cp * cy
    }

    const drawGL = (alphaMultiplier: number) => {
      if (!gl || !program || !staticBuf || !dynBuf || isContextLost) return
      if (canvas.width <= 0 || canvas.height <= 0) return

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)

      gl.uniformMatrix3fv(uRot, false, rotMat)
      gl.uniform1f(uCamDist, camDist)
      gl.uniform1f(uZoom, zoom)
      gl.uniform1f(uAspect, aspect)
      gl.uniform1f(uDpr, dpr)
      gl.uniform1f(uScaleRef, scaleRef)
      const themeBoost = themeRef.current === 'light' ? 1.12 : 1.0
      gl.uniform1f(uAlphaBoost, themeBoost * alphaMultiplier)

      gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf)
      if (aColor >= 0) {
        gl.enableVertexAttribArray(aColor)
        gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, 20, 0)
      }
      if (aSize >= 0) {
        gl.enableVertexAttribArray(aSize)
        gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 20, 12)
      }
      if (aGlyph >= 0) {
        gl.enableVertexAttribArray(aGlyph)
        gl.vertexAttribPointer(aGlyph, 1, gl.FLOAT, false, 20, 16)
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, field.dynAttr)
      if (aPos >= 0) {
        gl.enableVertexAttribArray(aPos)
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0)
      }
      if (aAlpha >= 0) {
        gl.enableVertexAttribArray(aAlpha)
        gl.vertexAttribPointer(aAlpha, 1, gl.FLOAT, false, 20, 12)
      }
      if (aCode >= 0) {
        gl.enableVertexAttribArray(aCode)
        gl.vertexAttribPointer(aCode, 1, gl.FLOAT, false, 20, 16)
      }

      gl.drawArrays(gl.POINTS, 0, field.count)
    }

    const uploadStaticBuffer = () => {
      if (!gl || !staticBuf || isContextLost) return
      gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf)
      gl.bufferData(gl.ARRAY_BUFFER, field.staticAttr, gl.STATIC_DRAW)
    }

    const renderReducedFrame = () => {
      const { count, tx, ty, tz, px, py, pz, vx, vy, vz, baseAlpha, restCode, dynAttr } = field
      for (let i = 0; i < count; i++) {
        px[i] = tx[i]
        py[i] = ty[i]
        pz[i] = tz[i]
        vx[i] = 0
        vy[i] = 0
        vz[i] = 0
        const off = i * 5
        dynAttr[off] = tx[i]
        dynAttr[off + 1] = ty[i]
        dynAttr[off + 2] = tz[i]
        dynAttr[off + 3] = baseAlpha[i]
        dynAttr[off + 4] = restCode[i]
      }
      updateRotationMatrix(0, 0)
      drawGL(1.0)
    }

    const syncSize = () => {
      const rect = container.getBoundingClientRect()
      cssW = Math.max(1, rect.width)
      cssH = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const pw = Math.round(cssW * dpr)
      const ph = Math.round(cssH * dpr)
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
      }
      aspect = cssW / cssH
      zoom = camDist * Math.min(0.77 * aspect, 0.71)
      scaleRef = (zoom / camDist) * cssH * 0.5 * 1.15 // CSS pixels per world unit, plus the soft rim

      if (reducedMotion) {
        renderReducedFrame()
      }
    }

    const applyRayImpulse = (
      ndcX: number,
      ndcY: number,
      radius: number,
      impulseStrength: number,
      zBoost: number
    ) => {
      const wx = (ndcX * camDist * aspect) / zoom
      const wy = (ndcY * camDist) / zoom
      const rayLen = Math.hypot(wx, wy, -camDist)
      const rdx = wx / rayLen
      const rdy = wy / rayLen
      const rdz = -camDist / rayLen

      // Transform camera origin (0, 0, camDist) and ray dir into local space via R^T
      const ox = rotMat[2] * camDist
      const oy = rotMat[5] * camDist
      const oz = rotMat[8] * camDist

      const ldx = rotMat[0] * rdx + rotMat[1] * rdy + rotMat[2] * rdz
      const ldy = rotMat[3] * rdx + rotMat[4] * rdy + rotMat[5] * rdz
      const ldz = rotMat[6] * rdx + rotMat[7] * rdy + rotMat[8] * rdz

      const { count, px, py, pz, vx, vy, vz, phase } = field
      const rSq = radius * radius

      for (let i = 0; i < count; i++) {
        const toX = px[i] - ox
        const toY = py[i] - oy
        const toZ = pz[i] - oz
        const proj = toX * ldx + toY * ldy + toZ * ldz

        let diffX = toX - proj * ldx
        let diffY = toY - proj * ldy
        let diffZ = toZ - proj * ldz
        const distSq = diffX * diffX + diffY * diffY + diffZ * diffZ

        if (distSq < rSq) {
          const dist = Math.sqrt(distSq)
          const falloff = 1 - dist / radius
          const mag = falloff * falloff * impulseStrength

          if (dist > 1e-4) {
            const inv = 1 / dist
            diffX *= inv
            diffY *= inv
            diffZ *= inv
          } else {
            diffX = Math.cos(i * 1.7)
            diffY = Math.sin(i * 1.7)
            diffZ = 0.25
          }

          // Each dot gets its own push and drift, so the cloud breaks up instead of bending as a sheet
          const own = phase[i]
          const m = mag * (0.08 + (own / 6.283) ** 2 * 1.9)
          vx[i] += (diffX + Math.cos(own * 7) * 0.55) * m
          vy[i] += (diffY + Math.sin(own * 7) * 0.55) * m
          vz[i] += (diffZ + Math.sin(own * 3) * zBoost * 2) * m
        }
      }
    }

    const stepAndRender = (now: number) => {
      rafId = 0
      if (reducedMotion || !isIntersecting || isDocHidden || isContextLost) return

      const rawDt = (now - lastTime) * 0.001
      lastTime = now
      const dt = Math.min(Math.max(rawDt, 0.001), 1 / 30)
      simTime += dt

      // Scroll dispersion as the dot field scrolls off the top of the viewport (no React state)
      const rect = container.getBoundingClientRect()
      const ch = Math.max(1, rect.height)
      const rawScroll = (-rect.top - ch * 0.05) / (ch * 0.85)
      const scrollP = clamp(rawScroll, 0, 1)
      const scrollEase = scrollP * scrollP * (3 - 2 * scrollP)
      const scrollFade = 1 - smoothstep(0.18, 0.98, scrollP)

      // Smooth cursor tilt toward pointer
      const targetYaw = tiltActive ? tiltTargetX * 0.22 : 0
      const targetPitch = tiltActive ? -tiltTargetY * 0.16 : 0
      const tiltLerp = 1 - Math.exp(-7 * dt)
      tiltYaw += (targetYaw - tiltYaw) * tiltLerp
      tiltPitch += (targetPitch - tiltPitch) * tiltLerp

      const idleYaw = Math.sin(simTime * 0.55) * 0.17 + Math.sin(simTime * 0.23) * 0.05
      const idlePitch = Math.sin(simTime * 0.41 + 0.7) * 0.05
      updateRotationMatrix(idleYaw + tiltYaw, idlePitch + tiltPitch)

      // A finger only touches on purpose, so it always scatters; a mouse has to move
      if (activeTouchId !== null) stir = 1
      if (pointerActive && stir > 0.01) {
        applyRayImpulse(pointerNdcX, pointerNdcY, 0.36, 90 * stir * dt, 0.5)
      }
      stir *= Math.exp(-2.6 * dt)
      if (pendingBurst) {
        applyRayImpulse(burstNdcX, burstNdcY, 0.95, 8, 0.6)
        pendingBurst = false
      }

      const {
        count, tx, ty, tz, dx, dy, dz,
        px, py, pz, vx, vy, vz,
        baseAlpha, kSpring, phase, isHalo, restCode, dynAttr,
      } = field

      const damping = 7.6
      const dispScale = scrollEase * 1.45

      for (let i = 0; i < count; i++) {
        let targetX = tx[i] + dx[i] * dispScale
        let targetY = ty[i] + dy[i] * dispScale
        let targetZ = tz[i] + dz[i] * dispScale

        if (isHalo[i]) {
          const ph = phase[i]
          targetX += Math.sin(simTime * 0.7 + ph) * 0.035
          targetY += Math.cos(simTime * 0.55 + ph * 1.3) * 0.035
          targetZ += Math.sin(simTime * 0.45 + ph * 0.8) * 0.03
        }

        const k = kSpring[i]
        const ax = (targetX - px[i]) * k - vx[i] * damping
        const ay = (targetY - py[i]) * k - vy[i] * damping
        const az = (targetZ - pz[i]) * k - vz[i] * damping

        vx[i] += ax * dt
        vy[i] += ay * dt
        vz[i] += az * dt

        px[i] += vx[i] * dt
        py[i] += vy[i] * dt
        pz[i] += vz[i] * dt

        const off = i * 5
        dynAttr[off] = px[i]
        dynAttr[off + 1] = py[i]
        dynAttr[off + 2] = pz[i]
        dynAttr[off + 3] = baseAlpha[i]
        // Measured from the dot's place on the face, so a push, the fly-in and scrolling away all show code
        const away = Math.abs(px[i] - tx[i]) + Math.abs(py[i] - ty[i]) + Math.abs(pz[i] - tz[i])
        dynAttr[off + 4] = restCode[i] || clamp((away - 0.06) * 9, 0, 1)
      }

      drawGL(scrollFade)
      rafId = requestAnimationFrame(stepAndRender)
    }

    const startLoopIfNeeded = () => {
      if (reducedMotion || !isIntersecting || isDocHidden || isContextLost || !gl) return
      if (!rafId) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(stepAndRender)
      }
    }

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const clientToNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return { ndcX: 0, ndcY: 0, inside: false }
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1)
      return {
        ndcX: nx,
        ndcY: ny,
        inside: Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.05,
      }
    }

    const isInteractiveTarget = (target: EventTarget | null) =>
      target instanceof Element && target.closest('a, button, input, select, textarea') !== null

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion) return
      const { ndcX, ndcY, inside } = clientToNdc(e.clientX, e.clientY)
      const nearTilt = Math.abs(ndcX) <= 1.6 && Math.abs(ndcY) <= 1.4

      tiltActive = nearTilt
      if (nearTilt) {
        tiltTargetX = clamp(ndcX, -1, 1)
        tiltTargetY = clamp(ndcY, -1, 1)
      }

      if (inside) {
        if (pointerActive) stir = Math.min(1, stir + Math.hypot(ndcX - pointerNdcX, ndcY - pointerNdcY) * 3)
        pointerNdcX = ndcX
        pointerNdcY = ndcY
      }
      pointerActive = inside
    }

    // Scrolling moves the canvas under a still mouse, and no pointermove follows
    const onScroll = () => {
      if (activeTouchId === null) pointerActive = false
    }

    const onMouseLeaveDoc = () => {
      pointerActive = false
      tiltActive = false
    }

    const findTouch = (list: TouchList, id: number): Touch | null => {
      for (let i = 0; i < list.length; i++) {
        if (list[i].identifier === id) return list[i]
      }
      return null
    }

    const onTouchStart = (e: TouchEvent) => {
      if (reducedMotion || activeTouchId !== null || e.changedTouches.length === 0) return
      const t = e.changedTouches[0]
      const { ndcX, ndcY, inside } = clientToNdc(t.clientX, t.clientY)
      if (!inside || isInteractiveTarget(e.target)) return

      activeTouchId = t.identifier
      touchStartX = t.clientX
      touchStartY = t.clientY
      touchStartTime = performance.now()
      touchMovedDist = 0

      pointerActive = true
      pointerNdcX = ndcX
      pointerNdcY = ndcY
      tiltActive = true
      tiltTargetX = clamp(ndcX, -1, 1)
      tiltTargetY = clamp(ndcY, -1, 1)
    }

    const onTouchMove = (e: TouchEvent) => {
      if (activeTouchId === null || reducedMotion) return
      const t = findTouch(e.touches, activeTouchId)
      if (!t) return
      const dist = Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY)
      if (dist > touchMovedDist) touchMovedDist = dist

      const { ndcX, ndcY, inside } = clientToNdc(t.clientX, t.clientY)
      pointerActive = inside
      if (inside) {
        pointerNdcX = ndcX
        pointerNdcY = ndcY
        tiltTargetX = clamp(ndcX, -1, 1)
        tiltTargetY = clamp(ndcY, -1, 1)
      }
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (activeTouchId === null) return
      const t = findTouch(e.changedTouches, activeTouchId)
      if (!t) return

      const elapsed = performance.now() - touchStartTime
      const { ndcX, ndcY, inside } = clientToNdc(t.clientX, t.clientY)
      if (!reducedMotion && elapsed < 260 && touchMovedDist < 12 && inside) {
        pendingBurst = true
        burstNdcX = ndcX
        burstNdcY = ndcY
      }

      activeTouchId = null
      pointerActive = false
      tiltActive = false
    }

    const onTouchCancel = () => {
      activeTouchId = null
      pointerActive = false
      tiltActive = false
    }

    const onVisibilityChange = () => {
      isDocHidden = document.hidden
      if (isDocHidden) {
        stopLoop()
      } else {
        startLoopIfNeeded()
      }
    }

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches
      pointerActive = false
      tiltActive = false
      pendingBurst = false
      if (reducedMotion) {
        stopLoop()
        renderReducedFrame()
      } else {
        startLoopIfNeeded()
      }
    }

    const onContextLost = (e: Event) => {
      e.preventDefault()
      isContextLost = true
      stopLoop()
      setContextLost(true)
    }

    const onContextRestored = () => {
      isContextLost = false
      applyThemeToField(field, portrait, themeRef.current)
      if (!initGL()) {
        setWebglUnavailable(true)
        return
      }
      syncSize()
      setContextLost(false)
      if (reducedMotion) {
        renderReducedFrame()
      } else {
        startLoopIfNeeded()
      }
    }

    onThemeChangeRef.current = (nextTheme: ThemeMode) => {
      applyThemeToField(field, portrait, nextTheme)
      uploadStaticBuffer()
      if (reducedMotion && !isContextLost) {
        renderReducedFrame()
      }
    }

    if (!initGL()) {
      setWebglUnavailable(true)
      return () => {
        onThemeChangeRef.current = null
      }
    }

    syncSize()

    const ro = new ResizeObserver(() => {
      syncSize()
    })
    ro.observe(container)

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        isIntersecting = entry.isIntersecting
        if (isIntersecting) {
          startLoopIfNeeded()
        } else {
          stopLoop()
        }
      },
      { threshold: 0, rootMargin: '60px' }
    )
    io.observe(container)

    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('mouseleave', onMouseLeaveDoc)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchCancel, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    mql.addEventListener('change', onMotionChange)

    if (reducedMotion) {
      renderReducedFrame()
    } else {
      startLoopIfNeeded()
    }

    return () => {
      stopLoop()
      onThemeChangeRef.current = null
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onMouseLeaveDoc)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchCancel)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      mql.removeEventListener('change', onMotionChange)
      // Clean up GPU objects without calling loseContext so StrictMode remount reuses canvas cleanly
      cleanupGL()
      gl = null
    }
  }, [portrait])

  const showFallback = webglUnavailable || contextLost

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute -inset-5 sm:-inset-8 lg:-inset-14"
    >
      {!webglUnavailable && (
        <canvas
          ref={canvasRef}
          style={EDGE_FADE}
          className={`block w-full h-full pointer-events-none transition-opacity duration-200 ${
            contextLost ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}
      {showFallback && portrait && (
        <div className="absolute inset-5 sm:inset-8 lg:inset-14 pointer-events-none">
          <DotFieldFallback portrait={portrait} theme={theme} />
        </div>
      )}
    </div>
  )
}
