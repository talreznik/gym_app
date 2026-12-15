/*
  The drawing kit for exercise motions: a simple jointed figure in the app's style, with the equipment drawn in line.
  Joint positions come from forward kinematics (angles) or two-bone inverse kinematics
  (when a hand or foot must stay on a bar, a handle, the floor or a platform).
*/

export type P = [number, number]
/** `gap` is the page colour: a thin outline that separates a near limb from the body behind it */
export type Tone = 'body' | 'far' | 'work' | 'help' | 'gap'

export type Prim =
  | { k: 'limb'; a: P; b: P; w: number; tone: Tone }
  | { k: 'dot'; c: P; r: number; tone: Tone }
  | { k: 'shape'; d: string; tone: Tone }
  | { k: 'gear'; d: string; w?: number }
  | { k: 'pad'; d: string }
  /** a dumbbell seen end-on, in her hand */
  | { k: 'bell'; c: P; r?: number }
  /** a dumbbell seen from the side: handle a→b with a plate at each end */
  | { k: 'db'; a: P; b: P }

export interface Motion {
  viewBox: string
  /** seconds for one full repetition */
  period?: number
  draw: (t: number) => Prim[]
}

/* ───────── geometry ───────── */

export const rad = (deg: number) => (deg * Math.PI) / 180
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]]
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]]
export const scale = (v: P, k: number): P => [v[0] * k, v[1] * k]
export const len = (a: P) => Math.hypot(a[0], a[1])
export const norm = (v: P): P => scale(v, 1 / (len(v) || 1))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const mix = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]

/** A point `l` away from `o`, at `deg` degrees from straight down; positive turns toward +x */
export const polar = (o: P, deg: number, l: number): P => [o[0] + Math.sin(rad(deg)) * l, o[1] + Math.cos(rad(deg)) * l]

/** The angle of a→b in the same convention as `polar` */
export const angleOf = (a: P, b: P) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI

/**
 * Two-bone IK: the middle joint between `a` and `c` for bones l1, l2.
 * `bend` picks the side: +1 bends to the right of a→c, -1 to the left.
 * When `c` is out of reach, the limb straightens toward it.
 */
export function ik(a: P, c: P, l1: number, l2: number, bend: 1 | -1): P {
  const d = sub(c, a)
  const dist = Math.min(len(d), l1 + l2 - 0.01)
  const u = norm(d)
  const x = (dist * dist + l1 * l1 - l2 * l2) / (2 * dist)
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const n: P = [-u[1] * bend, u[0] * bend]
  return [a[0] + u[0] * x + n[0] * h, a[1] + u[1] * x + n[1] * h]
}

/** Where a limb of length l from a toward c actually ends (stops at full reach) */
export const reach = (a: P, c: P, l: number): P => {
  const d = sub(c, a)
  const k = Math.min(1, l / (len(d) || 1))
  return [a[0] + d[0] * k, a[1] + d[1] * k]
}

export const f = (n: number) => Math.round(n * 10) / 10
export const pathOf = (pts: P[], close = false) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + (close ? ' Z' : '')

/** Smooth start and stop, so the turnaround reads as a controlled rep */
export const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2

/* ───────── body proportions (one unit ≈ 1 cm at the figure's scale) ───────── */

export const B = {
  head: 9.5,
  neck: 7,
  torso: 50,
  shoulder: 18, // half-width, front view
  hip: 9.5, // half-width, front view
  upperArm: 29,
  forearm: 26,
  arm: 54.5, // shoulder to hand, nearly straight
  thigh: 42,
  shin: 41,
  foot: 13,
  w: { torso: 22, upperArm: 8.5, forearm: 7, thigh: 12.5, shin: 9.5, neck: 7 },
}

/* ───────── primitives ───────── */

export const limb = (a: P, b: P, w: number, tone: Tone = 'body'): Prim => ({ k: 'limb', a, b, w, tone })
export const dot = (c: P, r: number, tone: Tone = 'body'): Prim => ({ k: 'dot', c, r, tone })
export const shape = (d: string, tone: Tone): Prim => ({ k: 'shape', d, tone })
export const gear = (d: string, w = 2.5): Prim => ({ k: 'gear', d, w })
export const pad = (d: string): Prim => ({ k: 'pad', d })
export const bell = (c: P, r?: number): Prim => ({ k: 'bell', c, r })
/** A dumbbell seen from the side, centred on c, its handle along `deg` (polar convention) */
export const db = (c: P, deg: number, l = 13): Prim => ({ k: 'db', a: polar(c, deg, l / 2), b: polar(c, deg + 180, l / 2) })

/** A rounded pad: a thick capsule between two points, drawn as equipment */
export const padLine = (a: P, b: P, thick: number): Prim[] => [limb(a, b, thick + 2.5, 'far'), limb(a, b, thick, 'body')]

/** An outlined rounded rectangle (a backrest seen from the front, a frame) */
export const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  gear(
    `M${f(x + r)} ${f(y)} H${f(x + w - r)} Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)} V${f(y + h - r)} Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)} H${f(x + r)} Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)} V${f(y + r)} Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Z`,
    2.5,
  )

/** A cable from a hand (or ankle) to its pulley */
export const cable = (from: P, pulley: P): Prim[] => [gear(pathOf([from, pulley]), 1.6), dot(pulley, 4, 'far')]

/** A narrow strip down one side of a limb: a muscle belly on the front or back of it */
export function strip(a: P, b: P, w: number, n: P, s: 1 | -1, from: number, to: number, tone: Tone): Prim {
  const off = scale(n, s * w * 0.24)
  return limb(add(mix(a, b, from), off), add(mix(a, b, to), off), w * 0.52, tone)
}

/* ───────── front (or back) view, standing or seated ───────── */

export interface Front {
  pelvis: P
  neckBase: P
  shoulders: [P, P] // [right side of image, left side of image]
  hips: [P, P]
}

export function frontFrame(pelvis: P): Front {
  const neckBase: P = [pelvis[0], pelvis[1] - B.torso]
  return {
    pelvis,
    neckBase,
    shoulders: [
      [pelvis[0] + B.shoulder, neckBase[1] + 4],
      [pelvis[0] - B.shoulder, neckBase[1] + 4],
    ],
    hips: [
      [pelvis[0] + B.hip, pelvis[1]],
      [pelvis[0] - B.hip, pelvis[1]],
    ],
  }
}

type FrontHi = { chest?: Tone; abs?: Tone; lats?: Tone; traps?: Tone; obliques?: Tone; upperBack?: Tone; lowerBack?: Tone }

/** Torso, neck and head from the front (or the back); the highlights light up regions on it */
export function frontTorso(fr: Front, hi: FrontHi = {}): Prim[] {
  const [sR, sL] = fr.shoulders
  const [hR, hL] = fr.hips
  const top = fr.neckBase[1]
  const cx = fr.pelvis[0]
  const both = (pts: (s: number) => P[], tone: Tone) => [1, -1].map((s) => shape(pathOf(pts(s), true), tone))
  const out: Prim[] = [
    limb(fr.neckBase, [fr.neckBase[0], top - B.neck], B.w.neck),
    dot([fr.neckBase[0], top - B.neck - B.head + 1], B.head),
    shape(
      pathOf(
        [
          [sR[0] - 1, sR[1] - 3],
          [hR[0] + 2.5, hR[1] - 6],
          [hR[0] + 1, hR[1] + 3],
          [hL[0] - 1, hL[1] + 3],
          [hL[0] - 2.5, hL[1] - 6],
          [sL[0] + 1, sL[1] - 3],
        ],
        true,
      ),
      'body',
    ),
  ]
  if (hi.lats)
    out.push(
      ...both(
        (s) => [
          [cx + s * 15.5, top + 10],
          [cx + s * 13, top + 34],
          [cx + s * 9, top + 30],
          [cx + s * 10.5, top + 14],
        ],
        hi.lats,
      ),
    )
  if (hi.upperBack)
    out.push(
      shape(
        pathOf(
          [
            [cx, top + 2],
            [cx + 14, top + 8],
            [cx + 9, top + 22],
            [cx, top + 28],
            [cx - 9, top + 22],
            [cx - 14, top + 8],
          ],
          true,
        ),
        hi.upperBack,
      ),
    )
  if (hi.traps)
    out.push(
      shape(
        pathOf(
          [
            [cx, top - 2],
            [sR[0] - 3, sR[1] - 2],
            [cx, top + 7],
            [sL[0] + 3, sL[1] - 2],
          ],
          true,
        ),
        hi.traps,
      ),
    )
  if (hi.chest)
    out.push(
      ...both(
        (s) => [
          [cx + s * 1.5, top + 6],
          [cx + s * 15, top + 6],
          [cx + s * 16, top + 18],
          [cx + s * 1.5, top + 20],
        ],
        hi.chest,
      ),
    )
  // a torso turned away from the viewer looks narrower: keep the side patches inside it
  const k = (1 + (sR[0] - sL[0]) / (2 * B.shoulder)) / 2
  if (hi.obliques)
    out.push(
      ...both(
        (s) => [
          [cx + s * 12.5 * k, top + 24],
          [cx + s * 11.5 * k, top + 44],
          [cx + s * 6.5 * k, top + 42],
          [cx + s * 7.5 * k, top + 26],
        ],
        hi.obliques,
      ),
    )
  if (hi.abs)
    out.push(
      shape(
        pathOf(
          [
            [cx - 5.5, top + 22],
            [cx + 5.5, top + 22],
            [cx + 5, top + 46],
            [cx - 5, top + 46],
          ],
          true,
        ),
        hi.abs,
      ),
    )
  if (hi.lowerBack)
    out.push(
      ...both(
        (s) => [
          [cx + s * 2, top + 30],
          [cx + s * 8, top + 32],
          [cx + s * 8, top + 47],
          [cx + s * 2, top + 47],
        ],
        hi.lowerBack,
      ),
    )
  return out
}

/** One arm from the front: shoulder → elbow → hand. `outline` separates it from the torso when it crosses in front. */
export function arm(s: P, e: P, h: P, tones: { upper?: Tone; fore?: Tone; delt?: Tone } = {}, outline = false): Prim[] {
  const out = [
    ...(outline ? [limb(mix(s, e, 0.3), e, B.w.upperArm + 3, 'gap'), limb(e, h, B.w.forearm + 3, 'gap'), dot(h, 5.5, 'gap')] : []),
    limb(s, e, B.w.upperArm, tones.upper ?? 'body'),
    limb(e, h, B.w.forearm, tones.fore ?? 'body'),
    dot(h, 4),
  ]
  if (tones.delt) out.push(limb(mix(s, e, 0.02), mix(s, e, 0.36), 11.5, tones.delt))
  return out
}

/** One leg from the front: hip → knee → ankle, plus a foot. `inner`/`outer` light a strip down the thigh. */
export function leg(
  hip: P,
  knee: P,
  ankle: P,
  foot: P,
  tones: { thigh?: Tone; shin?: Tone; inner?: Tone; outer?: Tone } = {},
  far = false,
): Prim[] {
  const t = (x?: Tone): Tone => x ?? (far ? 'far' : 'body')
  const out = [
    limb(hip, knee, B.w.thigh, t(tones.thigh)),
    limb(knee, ankle, B.w.shin, t(tones.shin)),
    limb(ankle, foot, 6, far ? 'far' : 'body'),
  ]
  // "outside" is across the thigh, on the side away from the body's midline
  const d = norm(sub(knee, hip))
  const outward = Math.sign(knee[0] - hip[0]) || Math.sign(foot[0] - ankle[0]) || 1
  const n: P = Math.sign(-d[1]) === outward ? [-d[1], d[0]] : [d[1], -d[0]]
  if (tones.inner) out.push(strip(hip, knee, B.w.thigh, n, -1, 0.1, 0.92, tones.inner))
  if (tones.outer) out.push(strip(hip, knee, B.w.thigh, n, 1, 0.1, 0.92, tones.outer))
  return out
}

/** Both legs, standing, seen from the front or the back */
export const standingLegs = (fr: Front) =>
  fr.hips.flatMap((hp, i) => {
    const side = i === 0 ? 1 : -1
    const k: P = [hp[0] + side * 1.5, hp[1] + B.thigh]
    const an: P = [hp[0] + side * 2, k[1] + B.shin]
    return leg(hp, k, an, [an[0] + side * 7, an[1] + 2])
  })

/** Both legs, seated, seen from the front or the back: thighs come toward the viewer, shins hang to the floor */
export const seatedLegs = (fr: Front) =>
  fr.hips.flatMap((hp, i) => {
    const side = i === 0 ? 1 : -1
    const k: P = [hp[0] + side * 3, hp[1] + 8]
    const an: P = [hp[0] + side * 5, k[1] + B.shin + 2]
    return leg(hp, k, an, [an[0] + side * 6, an[1] + 2])
  })

/* ───────── side view ───────── */

type SideMuscle =
  | 'chest'
  | 'abs'
  | 'obliques'
  | 'upperBack'
  | 'lats'
  | 'lowerBack'
  | 'glutes'
  | 'delt'
  | 'biceps'
  | 'triceps'
  | 'forearm'
  | 'quads'
  | 'hamstrings'
  | 'calves'

export type SideHi = Partial<Record<SideMuscle, Tone>>

export interface SideFig {
  /** hip joint */
  hip: P
  /** base of the neck; the shoulder joint sits just below it */
  top: P
  /** a mid-spine joint, for a torso that curls (crunches) */
  mid?: P
  /** which side the chest is on, relative to the head-to-feet direction: 1 = the figure faces +x when upright */
  facing?: 1 | -1
  /** head tilt toward the chest, degrees */
  nod?: number
  /** the near arm: elbow, hand */
  arm: [P, P]
  farArm?: [P, P]
  /** the near leg: knee, ankle, toe */
  leg: [P, P, P]
  farLeg?: [P, P, P]
  hi?: SideHi
  /** draw the head over the near arm (an arm raised overhead, a forearm behind the head) */
  armBehindHead?: boolean
  /** equipment between the body and the near arm (a chest pad the arm reaches past) */
  beforeArm?: Prim[]
}

const rot = (v: P, deg: number): P => {
  const c = Math.cos(rad(deg))
  const s = Math.sin(rad(deg))
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]
}

/** The front of a body segment running a→b in the head-to-feet direction */
export const frontOf = (a: P, b: P, facing: 1 | -1 = 1): P => {
  const d = norm(sub(b, a))
  return [facing * d[1], -facing * d[0]]
}

/** The shoulder joint for a torso hip→top */
export const shoulderOf = (hip: P, top: P): P => add(top, scale(norm(sub(hip, top)), 4))

/** A default foot for an ankle: pointing to the front, roughly square to the shin */
export const footOf = (knee: P, ankle: P, facing: 1 | -1 = 1, lift = 0): P => {
  const n = frontOf(knee, ankle, facing)
  const d = norm(sub(ankle, knee))
  return add(ankle, add(scale(rot(n, facing * lift), B.foot), scale(d, 2)))
}

/** A point along the spine, hip (0) to top (1), and the front direction there */
function spine(g: SideFig, at: number, fc: 1 | -1): { p: P; n: P } {
  const pts = g.mid ? [g.hip, g.mid, g.top] : [g.hip, g.top]
  const segs = pts.slice(1).map((p, i) => len(sub(p, pts[i])))
  const total = segs.reduce((a, b) => a + b, 0)
  let d = at * total
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const a = pts[i]
      const b = pts[i + 1]
      return { p: mix(a, b, Math.min(1, d / segs[i])), n: frontOf(b, a, fc) }
    }
    d -= segs[i]
  }
  return { p: g.top, n: [1, 0] }
}

/** A region on the torso between two heights, between two depths (positive = toward the chest) */
function torsoPatch(g: SideFig, fc: 1 | -1, from: number, to: number, o1: number, o2: number, tone: Tone): Prim {
  const n = 6
  const a: P[] = []
  const b: P[] = []
  for (let i = 0; i <= n; i++) {
    const s = spine(g, lerp(from, to, i / n), fc)
    a.push(add(s.p, scale(s.n, o1)))
    b.push(add(s.p, scale(s.n, o2)))
  }
  return shape(pathOf([...a, ...b.reverse()], true), tone)
}

function sideLeg(hip: P, [knee, ankle, toe]: [P, P, P], fc: 1 | -1, hi: SideHi, far: boolean): Prim[] {
  const tone: Tone = far ? 'far' : 'body'
  if (far) return [limb(hip, knee, B.w.thigh, tone), limb(knee, ankle, B.w.shin, tone), limb(ankle, toe, 6, tone)]
  const out: Prim[] = [
    limb(hip, knee, B.w.thigh + 3, 'gap'),
    limb(knee, ankle, B.w.shin + 3, 'gap'),
    limb(ankle, toe, 9, 'gap'),
    limb(hip, knee, B.w.thigh, tone),
    limb(knee, ankle, B.w.shin, tone),
    limb(ankle, toe, 6, tone),
  ]
  const nt = frontOf(hip, knee, fc)
  const ns = frontOf(knee, ankle, fc)
  if (hi.quads) out.push(strip(hip, knee, B.w.thigh, nt, 1, 0.14, 0.86, hi.quads))
  if (hi.hamstrings) out.push(strip(hip, knee, B.w.thigh, nt, -1, 0.16, 0.88, hi.hamstrings))
  if (hi.calves) out.push(strip(knee, ankle, B.w.shin, ns, -1, 0.14, 0.55, hi.calves))
  return out
}

function sideArm(s: P, [e, h]: [P, P], fc: 1 | -1, hi: SideHi, far: boolean): Prim[] {
  const tone: Tone = far ? 'far' : 'body'
  if (far) return [limb(s, e, B.w.upperArm, tone), limb(e, h, B.w.forearm, tone), dot(h, 4, tone)]
  const out: Prim[] = [
    limb(mix(s, e, 0.25), e, B.w.upperArm + 3, 'gap'),
    limb(e, h, B.w.forearm + 3, 'gap'),
    dot(h, 5.5, 'gap'),
    limb(s, e, B.w.upperArm, tone),
    limb(e, h, B.w.forearm, hi.forearm ?? tone),
    dot(h, 4, tone),
  ]
  const n = frontOf(s, e, fc)
  if (hi.biceps) out.push(strip(s, e, B.w.upperArm, n, 1, 0.3, 0.86, hi.biceps))
  if (hi.triceps) out.push(strip(s, e, B.w.upperArm, n, -1, 0.3, 0.88, hi.triceps))
  if (hi.delt) out.push(limb(mix(s, e, 0.02), mix(s, e, 0.3), 11.5, hi.delt))
  return out
}

/** The whole figure from the side: far limbs, torso, head, near leg, near arm */
export function side(g: SideFig): Prim[] {
  const fc = g.facing ?? 1
  const hi = g.hi ?? {}
  const s = shoulderOf(g.mid ?? g.hip, g.top)
  const out: Prim[] = []
  if (g.farLeg) out.push(...sideLeg(g.hip, g.farLeg, fc, hi, true))
  if (g.farArm) out.push(...sideArm(s, g.farArm, fc, hi, true))

  // the seat of the hips, behind the hip joint
  const low = spine(g, 0, fc)
  const up = norm(sub(g.mid ?? g.top, g.hip))
  out.push(dot(add(g.hip, add(scale(low.n, -5), scale(up, -1.5))), 9.5, hi.glutes ?? 'body'))

  // torso: the capsule stops short of the neck base so the neck shows
  const upper = norm(sub(g.top, g.mid ?? g.hip))
  const capTop = add(g.top, scale(upper, -7))
  out.push(limb(add(g.hip, scale(up, 2)), g.mid ?? capTop, B.w.torso))
  if (g.mid) out.push(limb(g.mid, capTop, B.w.torso))
  if (hi.lats) out.push(torsoPatch(g, fc, 0.3, 0.68, -4, -9.6, hi.lats))
  if (hi.lowerBack) out.push(torsoPatch(g, fc, 0.04, 0.4, -3.5, -9.6, hi.lowerBack))
  if (hi.upperBack) out.push(torsoPatch(g, fc, 0.6, 0.98, -3, -9.6, hi.upperBack))
  if (hi.obliques) out.push(torsoPatch(g, fc, 0.1, 0.56, -4.5, 3.5, hi.obliques))
  if (hi.abs) out.push(torsoPatch(g, fc, 0.1, 0.58, 4, 9.6, hi.abs))
  if (hi.chest) out.push(torsoPatch(g, fc, 0.62, 0.95, 3, 9.6, hi.chest))

  out.push(...sideLeg(g.hip, g.leg, fc, hi, false))
  if (g.beforeArm) out.push(...g.beforeArm)
  if (g.armBehindHead) out.push(...sideArm(s, g.arm, fc, hi, false))

  // neck and head, carried on from the upper torso
  const topN = spine(g, 1, fc).n
  const u = rot(upper, fc * (g.nod ?? 0))
  const n2 = rot(topN, fc * (g.nod ?? 0))
  const neckEnd = add(g.top, scale(u, B.neck + 2))
  out.push(limb(g.top, neckEnd, B.w.neck), dot(add(g.top, add(scale(u, B.neck + B.head + 1), scale(n2, 2))), B.head))

  if (!g.armBehindHead) out.push(...sideArm(s, g.arm, fc, hi, false))
  return out
}

/** Nudge a far-side limb so it peeks out behind the near one */
export const nudge = <T extends P[]>(pts: T, d: P): T => pts.map((p) => add(p, d)) as T

/* ───────── common poses ───────── */

/** Hip joint to the base of the neck, side view */
export const TORSO = B.torso - 4

/** Standing upright, facing +x, feet under the hips: hip, top, a straight leg and foot */
export function standing(hip: P, lean = 0) {
  const top = polar(hip, 180 - lean, TORSO)
  const knee = polar(hip, -1.5, B.thigh)
  const ankle = polar(knee, 1.5, B.shin)
  const toe = add(ankle, [B.foot, 1])
  return { hip, top, leg: [knee, ankle, toe] as [P, P, P] }
}
