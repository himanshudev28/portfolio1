import portraitUrl from '../assets/portrait.bin?url'

/* A portrait photo turned into dots: evenly spaced by tone, with real depth from the phone's
   portrait-mode depth map. Seven bytes a dot: x and y (12 bits each), depth, tone, luminance, spacing. */

const HEIGHT = 2.5            // world units
const WIDTH  = HEIGHT * 920 / 970
const RELIEF = 0.7            // front-to-back depth in world units

export interface Portrait {
  count: number
  x: Float32Array; y: Float32Array; z: Float32Array
  tone: Float32Array; lum: Float32Array
  /** Distance to neighbouring dots, in world units. */
  gap: Float32Array
  /** 0 on the person, rising to 1 where the photo was cropped, so the cut dissolves instead of ending in a line. */
  loose: Float32Array
}

const ramp = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

let bytes: Promise<Uint8Array> | undefined

/** Downloads the dots once; the loading intro starts it early and the hero reuses it. */
export function fetchPortrait(): Promise<Uint8Array> {
  return (bytes ??= fetch(portraitUrl).then(async (res) => {
    if (!res.ok) throw new Error(`portrait: HTTP ${res.status}`)
    return new Uint8Array(await res.arrayBuffer())
  }))
}

export async function loadPortrait(camDist: number): Promise<Portrait> {
  const b = await fetchPortrait()
  const count = Math.floor(b.length / 7)
  const p: Portrait = {
    count,
    x: new Float32Array(count), y: new Float32Array(count), z: new Float32Array(count),
    tone: new Float32Array(count), lum: new Float32Array(count), gap: new Float32Array(count),
    loose: new Float32Array(count),
  }
  for (let i = 0; i < count; i++) {
    const o = i * 7
    const z = (b[o + 3] / 255 - 0.6) * RELIEF
    // Undo perspective, so that seen straight on the dots land exactly where they were in the photo
    const flat = 1 - z / camDist
    const u = ((b[o] << 4) | (b[o + 1] >> 4)) / 4095
    const v = (((b[o + 1] & 15) << 8) | b[o + 2]) / 4095
    p.x[i] = (u - 0.5) * WIDTH * flat
    p.y[i] = (0.5 - v) * HEIGHT * flat
    p.loose[i] = Math.max(ramp(0.72, 1, v), ramp(0.16, 0, u), ramp(0.9, 1, u) * 0.7)
    p.z[i] = z
    p.tone[i] = b[o + 4] / 255
    p.lum[i] = b[o + 5] / 255
    p.gap[i] = Math.min(0.036, b[o + 6] / 4096 * WIDTH) * (1 - 0.72 * p.loose[i])
  }
  return p
}

type Rgb = readonly [number, number, number]
const rgb = (r: number, g: number, b: number): Rgb => [r / 255, g / 255, b / 255]
const DARK:  Rgb[] = [rgb(244, 63, 94), rgb(251, 113, 133), rgb(253, 164, 175)]
const LIGHT: Rgb[] = [rgb(225, 29, 72), rgb(196, 24, 60), rgb(150, 16, 44)]

/** On dark the dots are the light in the photo; on light they are the ink, so the tones flip. */
export function dotLook(tone: number, lum: number, gap: number, light: boolean) {
  if (!light) {
    return { color: DARK[tone > 0.72 ? 2 : tone > 0.4 ? 1 : 0], alpha: 0.4 + tone * 0.6, size: gap * (0.52 + tone * 0.42) }
  }
  const t = Math.min(1, Math.max(0, (lum - 0.12) / 0.78))
  const ink = 1 - t * t * (3 - 2 * t)
  return { color: LIGHT[ink > 0.7 ? 2 : ink > 0.35 ? 1 : 0], alpha: 0.4 + ink * 0.6, size: gap * (0.36 + ink * 0.66) }
}
