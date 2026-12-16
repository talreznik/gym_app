import {
  add,
  arm,
  B,
  dot,
  footOf,
  frontFrame,
  frontOf,
  frontTorso,
  gear,
  ik,
  lerp,
  limb,
  mix,
  norm,
  padLine,
  pathOf,
  polar,
  rad,
  scale,
  seatedLegs,
  shoulderOf,
  side,
  sub,
  type Motion,
  type P,
} from './rig'

/** Arms folded across the chest, for a torso hip/mid → top */
function folded(from: P, top: P) {
  const s = shoulderOf(from, top)
  const u = norm(sub(top, from))
  const n = frontOf(top, from)
  const e = add(s, add(scale(n, 6), scale(u, -17)))
  const h = add(s, add(scale(n, 10), scale(u, -2)))
  return [e, h] as [P, P]
}

export const CORE: Record<string, Motion> = {
  /* Seated, hips held still, hands on the pad in front of the chest: the upper body turns from one side to the other */
  'ab-rotation': {
    viewBox: '46 12 128 186',
    period: 4.4,
    draw: (t) => {
      const base = frontFrame([110, 136])
      const cx = base.pelvis[0]
      const th = rad(lerp(-46, 46, t))
      const sx = B.shoulder * Math.cos(th)
      // the shoulders turn about the spine, so from the front they come closer together; the head turns with them
      const fr = {
        ...base,
        neckBase: [cx + 3 * Math.sin(th), base.neckBase[1]] as P,
        shoulders: [
          [cx + sx, base.shoulders[0][1]],
          [cx - sx, base.shoulders[1][1]],
        ] as [P, P],
      }
      const sy = fr.shoulders[0][1]
      // body coordinates (across, forward) turned by th and seen from the front
      const turn = (x: number, z: number) => cx + x * Math.cos(th) + z * Math.sin(th)
      const arms = [1, -1].map((side, i) => ({
        s: fr.shoulders[i],
        e: [turn(side * 20, 10), sy + 22] as P,
        h: [turn(side * 10, 26), sy + 13] as P,
        depth: -side * Math.sin(th), // toward the viewer
      }))
      arms.sort((a, b) => a.depth - b.depth)
      const padA: P = [turn(-13, 29), sy + 11]
      const padB: P = [turn(13, 29), sy + 11]
      return [
        gear('M46 194 H174'),
        gear(`M${cx} ${base.pelvis[1] + 10} V194`),
        ...padLine([cx - 22, base.pelvis[1] + 6], [cx + 22, base.pelvis[1] + 6], 7),
        ...seatedLegs(base),
        ...frontTorso(fr, { obliques: 'work', abs: 'help' }),
        ...arms.flatMap((a, i) => [...(i === 1 ? padLine(padA, padB, 8) : []), ...arm(a.s, a.e, a.h, {}, true)]),
      ]
    },
  },

  /* Seated, hands on the handles in front of the chin (as on her machine's sign): the chest curls down toward the hips, the hips stay put */
  'ab-crunch-machine': {
    viewBox: '24 28 160 172',
    period: 3.6,
    draw: (t) => {
      const hip: P = [80, 134]
      const mid = polar(hip, 180 - lerp(2, 16, t), 23)
      const top = polar(mid, 180 - lerp(2, 58, t), 23)
      const s = shoulderOf(mid, top)
      const u = norm(sub(top, mid))
      const n = frontOf(top, mid)
      const h = add(s, add(scale(n, 10), scale(u, 11)))
      const e = ik(s, h, B.upperArm, B.forearm, 1)
      const pivot = add(mid, scale(n, -17))
      const knee = polar(hip, 84, B.thigh)
      const ankle = polar(knee, 6, B.shin)
      return [
        gear('M24 196 H184'),
        gear(`M${hip[0]} ${hip[1] + 16} V196 M${pivot[0]} ${pivot[1]} V196`, 3),
        gear(pathOf([pivot, add(h, scale(n, -2))]), 3),
        dot(pivot, 3.5, 'far'),
        ...padLine([hip[0] - 16, hip[1] + 12], [hip[0] + 18, hip[1] + 12], 7),
        ...side({
          hip,
          mid,
          top,
          nod: lerp(4, 24, t),
          arm: [e, h],
          leg: [knee, ankle, add(ankle, [13, 0])],
          hi: { abs: 'work', obliques: 'help' },
        }),
        ...padLine(add(ankle, [9, -4]), add(ankle, [9, -4]), 6),
      ]
    },
  },

  /* On the floor, knees bent, arms folded: the shoulders curl up off the floor and lower again */
  crunch: {
    viewBox: '24 96 160 100',
    period: 3.2,
    draw: (t) => {
      const hip: P = [104, 178]
      const mid = polar(hip, -90, 23)
      const top = polar(mid, lerp(-90, -126, t), 23)
      const ankle: P = [150, 186]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      return [
        gear('M24 191 H184'),
        ...side({ hip, mid, top, nod: lerp(0, 18, t), arm: folded(mid, top), leg: [knee, ankle, [163, 188]], hi: { abs: 'work' } }),
      ]
    },
  },

  /* Back on the pad, forearms on the rests: bent knees lift to hip height, then lower slowly */
  'leg-raise': {
    viewBox: '34 24 144 176',
    period: 3.6,
    draw: (t) => {
      const hip: P = [88, 104]
      const top: P = [88, 58]
      const s = shoulderOf(hip, top)
      const e = add(s, [2, B.upperArm])
      const h = add(e, [25, -1])
      const a = lerp(4, 92, t)
      const knee = polar(hip, a, B.thigh)
      const ankle = polar(knee, lerp(-2, 4, t), B.shin)
      return [
        gear('M34 198 H178'),
        // frame: back pad on its post, the arm rests with their handles
        gear(`M${hip[0] - 22} 50 V198 M${hip[0] - 22} ${e[1] + 8} H${h[0] + 8} M${h[0] + 4} ${e[1] + 8} V198`, 3),
        ...padLine([hip[0] - 14, hip[1] + 4], [top[0] - 14, top[1] + 2], 7),
        ...padLine([e[0] - 4, e[1] + 6], [h[0] + 2, e[1] + 6], 6),
        limb([h[0] + 2, h[1] - 6], [h[0] + 2, h[1] + 4], 4, 'far'),
        ...side({ hip, top, arm: [e, h], leg: [knee, ankle, footOf(knee, ankle)], hi: { abs: 'work', obliques: 'help' } }),
      ]
    },
  },

  /* On the 45° bench, hips over the pad, heels under the roller: the upper body lowers toward the floor and rises back into a straight line */
  'back-extension': {
    viewBox: '28 52 164 148',
    period: 3.8,
    draw: (t) => {
      const up: P = [Math.SQRT1_2, -Math.SQRT1_2]
      const ankle: P = [58, 170]
      const knee = add(ankle, scale(up, B.shin))
      const hip = add(knee, scale(up, B.thigh))
      const top = polar(hip, lerp(14, 135, t), 46)
      const nt = frontOf(hip, knee)
      const ns = frontOf(knee, ankle)
      const toe = footOf(knee, ankle)
      const roller = add(mix(knee, ankle, 0.78), scale(ns, -9))
      const padA = add(mix(hip, knee, 0.02), scale(nt, 11))
      const padB = add(mix(hip, knee, 0.5), scale(nt, 11))
      const plate = add(toe, scale(nt, 3))
      return [
        gear('M28 196 H192'),
        // the frame: a beam under the legs from the foot plate to the pad, on two feet
        gear(pathOf([add(plate, [-6, 6]), add(padB, scale(nt, 8)), add(padA, scale(nt, 8))]), 3),
        gear(`M${padA[0] + 6} ${padA[1] + 12} V196 M${plate[0] - 2} ${plate[1] + 8} V196`, 3),
        gear(pathOf([add(toe, scale(up, -6)), add(toe, scale(up, 8))].map((p) => add(p, scale(nt, 4)))), 3.5),
        ...padLine(padA, padB, 8),
        ...side({
          hip,
          top,
          arm: folded(hip, top),
          leg: [knee, ankle, toe],
          hi: { lowerBack: 'work', glutes: 'help', hamstrings: 'help' },
        }),
        ...padLine(roller, roller, 6),
      ]
    },
  },
}
