// A trefoil with six alternating over/under spans. Sample the centreline
// and its transverse frame once, then project the edges as the view changes.
export const size = 600
const steps = 44
const { sin, cos, hypot } = Math

function sample(t: number) {
  const x = 71 * (sin(t) + 2 * sin(2 * t))
  const y = 71 * (cos(t) - 2 * cos(2 * t))
  const z = 88 * sin(3 * t)
  const dx = cos(t) + 4 * cos(2 * t)
  const dy = -sin(t) + 4 * sin(2 * t)
  const dz = 264 / 71 * cos(3 * t)
  const speed = hypot(dx, dy)
  const nx = -dy / speed
  const ny = dx / speed
  const length = hypot(speed, dz)
  const twist = .98 * sin(3 * t + 1.2) + .35
  // Taper at the three tight turns to keep the inner contours from folding back.
  const w = 55 + 10 * cos(3 * t)
  return {
    x, y, z,
    u: w * (nx * cos(twist) - ny * dz / length * sin(twist)),
    v: w * (ny * cos(twist) + nx * dz / length * sin(twist)),
    w: w * speed / length * sin(twist),
  }
}

const spans = [1, 3, 5, 0, 2, 4].map(index =>
  Array.from({ length: steps + 1 }, (_, i) => sample((index + i / steps) * Math.PI / 3)))

type Point = { x: number; y: number; u: number; v: number }
export type Span = Point[]

export function project(yaw: number, pitch: number, output: Span[] = []) {
  const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch)
  const e = cos(.45), f = sin(.45)
  for (const [index, span] of spans.entries()) {
    const row = output[index] ??= []
    for (let i = 0; i < span.length; i++) {
      const { x, y, z, u, v, w } = span[i]!
      const px = a * x + b * z
      const py = c * y - d * (a * z - b * x)
      const ux = a * u + b * w
      const uy = c * v - d * (a * w - b * u)
      const point = row[i] ??= { x: 0, y: 0, u: 0, v: 0 }
      point.x = 300 + e * px - f * py
      point.y = 287 + f * px + e * py
      point.u = e * ux - f * uy
      point.v = f * ux + e * uy
    }
  }
  return output
}

export function trace(span: Span, offset: number, reverse: boolean,
  point: (x: number, y: number, start: boolean) => void) {
  for (let i = 0; i <= steps; i++) {
    const p = span[reverse ? steps - i : i]!
    point(p.x + offset * p.u, p.y + offset * p.v, i === 0)
  }
}
