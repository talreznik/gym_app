/*
  Exercise motions: a simple jointed figure in the app's style, with the equipment drawn in line.
  Each motion is a function of t (0 = start pose, 1 = end pose) that returns what to draw.
  Joint positions come from forward kinematics (angles) or two-bone inverse kinematics
  (when a hand or foot must stay on a bar, a handle or a platform).
*/

export type P = [number, number]
export type Tone = 'body' | 'far' | 'work' | 'help'

export type Prim =
  | { k: 'limb'; a: P; b: P; w: number; tone: Tone }
  | { k: 'dot'; c: P; r: number; tone: Tone }
  | { k: 'shape'; d: string; tone: Tone }
  | { k: 'gear'; d: string; w?: number }
  | { k: 'pad'; d: string }
  /** a dumbbell seen end-on, in her hand */
  | { k: 'bell'; c: P }

export interface Motion {
  viewBox: string
  /** seconds for one full repetition */
  period?: number
  draw: (t: number) => Prim[]
}

/* ───────── geometry ───────── */

const rad = (deg: number) => (deg * Math.PI) / 180
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]]
const len = (a: P) => Math.hypot(a[0], a[1])
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const mix = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]

/** A point `l` away from `o`, at `deg` degrees from straight down; positive turns toward +x */
export const polar = (o: P, deg: number, l: number): P => [o[0] + Math.sin(rad(deg)) * l, o[1] + Math.cos(rad(deg)) * l]

/**
 * Two-bone IK: the middle joint between `a` and `c` for bones l1, l2.
 * `bend` picks the side: +1 bends to the right of a→c, -1 to the left.
 * When `c` is out of reach, the limb straightens toward it.
 */
export function ik(a: P, c: P, l1: number, l2: number, bend: 1 | -1): P {
  const d = sub(c, a)
  const dist = Math.min(len(d), l1 + l2 - 0.01)
  const u: P = [d[0] / (len(d) || 1), d[1] / (len(d) || 1)]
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

const f = (n: number) => Math.round(n * 10) / 10
export const pathOf = (pts: P[], close = false) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + (close ? ' Z' : '')

/* ───────── body proportions (one unit ≈ 1 cm at the figure's scale) ───────── */

export const B = {
  head: 9.5,
  neck: 7,
  torso: 50,
  shoulder: 18, // half-width, front view
  hip: 9.5, // half-width, front view
  upperArm: 29,
  forearm: 26,
  thigh: 42,
  shin: 41,
  foot: 13,
  w: { upperArm: 8.5, forearm: 7, thigh: 12.5, shin: 9.5, neck: 7 },
}

const limb = (a: P, b: P, w: number, tone: Tone = 'body'): Prim => ({ k: 'limb', a, b, w, tone })
const dot = (c: P, r: number, tone: Tone = 'body'): Prim => ({ k: 'dot', c, r, tone })
const shape = (d: string, tone: Tone): Prim => ({ k: 'shape', d, tone })
const gear = (d: string, w = 2.5): Prim => ({ k: 'gear', d, w })
const pad = (d: string): Prim => ({ k: 'pad', d })

/** A rounded pad: a thick capsule between two points, drawn as equipment */
const padLine = (a: P, b: P, thick: number): Prim[] => [
  { k: 'limb', a, b, w: thick + 2.5, tone: 'far' },
  { k: 'limb', a, b, w: thick, tone: 'body' },
]

/* ───────── front view, standing or seated ───────── */

interface Front {
  pelvis: P
  neckBase: P
  shoulders: [P, P] // [right side of image, left side of image]
  hips: [P, P]
}

function frontFrame(pelvis: P): Front {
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

/** Torso, neck and head from the front; `work`/`help` light up regions on it */
function frontTorso(fr: Front, hi: { chest?: Tone; abs?: Tone; lats?: Tone; traps?: Tone; obliques?: Tone } = {}): Prim[] {
  const [sR, sL] = fr.shoulders
  const [hR, hL] = fr.hips
  const top = fr.neckBase[1]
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
  const cx = fr.pelvis[0]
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
    for (const s of [1, -1])
      out.push(
        shape(
          pathOf(
            [
              [cx + s * 1.5, top + 6],
              [cx + s * 15, top + 6],
              [cx + s * 16, top + 18],
              [cx + s * 1.5, top + 20],
            ],
            true,
          ),
          hi.chest,
        ),
      )
  if (hi.lats)
    for (const s of [1, -1])
      out.push(
        shape(
          pathOf(
            [
              [cx + s * 15.5, top + 10],
              [cx + s * 13, top + 34],
              [cx + s * 9, top + 30],
              [cx + s * 10.5, top + 14],
            ],
            true,
          ),
          hi.lats,
        ),
      )
  if (hi.obliques)
    for (const s of [1, -1])
      out.push(
        shape(
          pathOf(
            [
              [cx + s * 13, top + 24],
              [cx + s * 12, top + 44],
              [cx + s * 7, top + 42],
              [cx + s * 8, top + 26],
            ],
            true,
          ),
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
  return out
}

/** One arm from the front: shoulder → elbow → hand */
function arm(s: P, e: P, h: P, tones: { upper?: Tone; fore?: Tone; delt?: Tone } = {}): Prim[] {
  const out = [limb(s, e, B.w.upperArm, tones.upper ?? 'body'), limb(e, h, B.w.forearm, tones.fore ?? 'body'), dot(h, 4)]
  if (tones.delt) out.push(limb(mix(s, e, 0.02), mix(s, e, 0.36), 11.5, tones.delt))
  return out
}

/** One leg: hip → knee → ankle, plus a foot */
function leg(hip: P, knee: P, ankle: P, foot: P, tones: { thigh?: Tone; shin?: Tone } = {}, far = false): Prim[] {
  const t = (x?: Tone): Tone => x ?? (far ? 'far' : 'body')
  return [
    limb(hip, knee, B.w.thigh, t(tones.thigh)),
    limb(knee, ankle, B.w.shin, t(tones.shin)),
    limb(ankle, foot, 6, far ? 'far' : 'body'),
  ]
}

/* ───────── easing shared by all motions ───────── */

/** Smooth start and stop, so the turnaround reads as a controlled rep */
export const ease = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2

/* ───────── the motions ───────── */

export const MOTIONS: Record<string, Motion> = {
  /* Standing, dumbbells by the sides; arms rise out to shoulder height and back */
  'db-lateral-raise': {
    viewBox: '40 10 140 196',
    period: 3.4,
    draw: (t) => {
      const fr = frontFrame([110, 116])
      const a = lerp(9, 84, t) // arm angle from straight down
      const out: Prim[] = []
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const e = polar(s, side * a, B.upperArm)
        const h = polar(e, side * (a - 12), B.forearm)
        out.push(...arm(s, e, h, { delt: 'work' }))
        out.push({ k: 'bell', c: h })
      }
      const legs = fr.hips.flatMap((hp, i) => {
        const side = i === 0 ? 1 : -1
        const k: P = [hp[0] + side * 1.5, hp[1] + B.thigh]
        const an: P = [hp[0] + side * 2, k[1] + B.shin]
        return leg(hp, k, an, [an[0] + side * 7, an[1] + 2])
      })
      return [...legs, ...frontTorso(fr, { traps: 'help' }), ...out]
    },
  },

  /* Seated, reclined; feet push the platform away along its rail, then let it come back */
  'leg-press': {
    viewBox: '20 40 190 140',
    period: 3.6,
    draw: (t) => {
      const hip: P = [84, 130]
      const back = [-0.46, -0.89] as const // up the backrest
      const shoulder: P = [hip[0] + back[0] * B.torso, hip[1] + back[1] * B.torso]
      const headC: P = [shoulder[0] + back[0] * 16 + 3, shoulder[1] + back[1] * 16]
      const rail = [Math.cos(rad(-24)), Math.sin(rad(-24))] as const
      const along = lerp(50, 80, t)
      const ankle: P = [hip[0] + rail[0] * along, hip[1] + rail[1] * along]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      const across = [rail[1], -rail[0]] as const // across the rail, pointing up
      const toe: P = [ankle[0] - across[0] * B.foot + rail[0] * 3, ankle[1] - across[1] * B.foot + rail[1] * 3]
      const plateC: P = [ankle[0] + rail[0] * 6, ankle[1] + rail[1] * 6]
      const plateTop: P = [plateC[0] - across[0] * 14, plateC[1] - across[1] * 14]
      const plateLow: P = [plateC[0] + across[0] * 18, plateC[1] + across[1] * 18]
      // the rail runs from the base up and away; the sled hangs the platform on it
      const railFrom: P = [106, 168]
      const railTo: P = [railFrom[0] + rail[0] * 104, railFrom[1] + rail[1] * 104]
      const onRail = (q: P): P => {
        const v: P = [q[0] - railFrom[0], q[1] - railFrom[1]]
        const k = v[0] * rail[0] + v[1] * rail[1]
        return [railFrom[0] + rail[0] * k, railFrom[1] + rail[1] * k]
      }
      const carriage = onRail(plateLow)
      // hands rest on the handles beside the seat
      const elbow: P = [shoulder[0] + 4, shoulder[1] + B.upperArm]
      const hand: P = [elbow[0] + B.forearm * 0.85, elbow[1] + 12]
      return [
        // frame: floor, rail with its support, seat
        gear('M26 170 H204'),
        gear(pathOf([railFrom, railTo]), 3.4),
        gear(`M${f(railTo[0] - 12)} 170 L${f(railTo[0] - 12)} ${f(railTo[1] + 6)}`),
        gear('M72 147 L84 170 M98 147 L98 170'),
        ...padLine([hip[0] - 16, 143], [hip[0] + 16, 143], 7),
        ...padLine([hip[0] - 12, 143], [hip[0] - 12 + back[0] * 68, 143 + back[1] * 68], 7),
        // the moving sled: carriage on the rail, arm up to the platform
        gear(pathOf([carriage, plateLow]), 3),
        {
          k: 'limb',
          a: [carriage[0] - rail[0] * 7, carriage[1] - rail[1] * 7],
          b: [carriage[0] + rail[0] * 7, carriage[1] + rail[1] * 7],
          w: 6,
          tone: 'far',
        },
        pad(pathOf([plateTop, plateLow])),
        // body
        dot([hip[0] - 5, hip[1] + 2], 9, 'help'),
        limb(hip, shoulder, 22, 'body'),
        limb(shoulder, [headC[0] - 1, headC[1] + 6], B.w.neck),
        dot(headC, B.head),
        ...leg(hip, knee, ankle, toe, { thigh: 'work' }),
        limb(shoulder, elbow, B.w.upperArm),
        limb(elbow, hand, B.w.forearm),
        dot(hand, 4),
      ]
    },
  },

  /* Seated facing the machine, knees under the pad; the bar comes down to the upper chest */
  'lat-pulldown': {
    viewBox: '40 0 140 204',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, 138])
      const barY = lerp(40, 94, t)
      const grip = 40
      const seated = fr.hips.flatMap((hp, i) => {
        const side = i === 0 ? 1 : -1
        const k: P = [hp[0] + side * 3, hp[1] + 8]
        const an: P = [hp[0] + side * 5, k[1] + B.shin + 2]
        return leg(hp, k, an, [an[0] + side * 6, an[1] + 2])
      })
      const out: Prim[] = [
        // the machine: top beam with the pulley, two posts, floor
        gear('M58 6 H162 M58 6 V196 M162 6 V196 M50 196 H170', 3),
        gear('M110 6 V' + f(barY)),
        { k: 'dot', c: [110, 10], r: 4, tone: 'far' },
        // the seat on its post
        gear('M110 146 V196'),
        ...padLine([88, 143], [132, 143], 6),
        ...seated,
        ...frontTorso(fr, { lats: 'work', traps: 'help' }),
        // the bar sits behind her hands
        { k: 'limb', a: [110 - grip - 10, barY], b: [110 + grip + 10, barY], w: 4, tone: 'far' },
      ]
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const target: P = [110 + side * grip, barY]
        const h = reach(s, target, B.upperArm + B.forearm - 0.5)
        const e = ik(s, h, B.upperArm, B.forearm, side === 1 ? 1 : -1)
        out.push(...arm(s, e, h, { upper: 'help' }))
      }
      // the knee pad, held from the posts, in front of her thighs
      out.push(gear('M58 136 H84 M136 136 H162'), ...padLine([86, 136], [134, 136], 7))
      return out
    },
  },
}

export const hasMotion = (id: string) => id in MOTIONS
