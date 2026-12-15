import {
  add,
  angleOf,
  arm,
  B,
  bell,
  cable,
  frontFrame,
  frontOf,
  frontTorso,
  gear,
  ik,
  lerp,
  limb,
  mix,
  nudge,
  padLine,
  pathOf,
  polar,
  rrect,
  scale,
  seatedLegs,
  shoulderOf,
  side,
  standingLegs,
  TORSO,
  type Motion,
  type P,
  type Prim,
} from './rig'

/** Dumbbells pressed straight up from beside the chest; the upper arm points out to the side, so it looks short from here */
function press(s: P, t: number) {
  const e = mix(add(s, [7, 13]), add(s, [2, -27]), t)
  const h = mix(add(s, [5, -13]), add(s, [3, -53]), t)
  return { e, h }
}

export const CHEST: Record<string, Motion> = {
  /* Seated, back on the pad: the handles push forward until the arms are straight */
  'chest-press-machine': {
    viewBox: '22 18 164 182',
    period: 3.6,
    draw: (t) => {
      const hip: P = [74, 136]
      const top = polar(hip, 188, TORSO)
      const s = shoulderOf(hip, top)
      const back = scale(frontOf(top, hip), -13)
      // the handles hang from a lever pivoting high in front, so they travel on a shallow arc
      const start = add(s, [12, 10])
      const end = add(s, [50, 5])
      const pivot = add(s, [24, -72])
      const r = Math.hypot(start[0] - pivot[0], start[1] - pivot[1])
      const h = polar(pivot, lerp(angleOf(pivot, start), angleOf(pivot, end), t), r)
      const e = ik(s, h, B.upperArm, B.forearm, 1)
      const knee = polar(hip, 82, B.thigh)
      const ankle = polar(knee, 4, B.shin)
      return [
        gear('M22 198 H186'),
        gear(`M${pivot[0]} ${pivot[1]} H${hip[0] - 34} V198`, 3),
        gear(pathOf([pivot, h]), 3),
        limb([h[0], h[1] - 6], [h[0], h[1] + 6], 4, 'far'),
        gear(`M${hip[0]} ${hip[1] + 16} V198`),
        ...padLine([hip[0] - 16, hip[1] + 12], [hip[0] + 18, hip[1] + 12], 7),
        ...padLine(add(hip, add(back, [0, -4])), add(top, add(back, [0, -6])), 7),
        ...side({
          hip,
          top,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-4, -1]),
          leg: [knee, ankle, add(ankle, [13, 0])],
          hi: { chest: 'work', delt: 'help', triceps: 'help' },
        }),
      ]
    },
  },

  /* Seated, forearms against the pads: the elbows sweep in until the pads meet in front of the chest */
  'pec-deck': {
    viewBox: '44 4 132 196',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, 140])
      const cx = fr.pelvis[0]
      const out: Prim[] = [
        gear('M44 197 H176'),
        gear('M52 14 H168 M56 14 V197 M164 14 V197', 3),
        rrect(cx - 25, fr.neckBase[1] - 8, 50, 62, 9),
        gear(`M${cx} ${fr.pelvis[1] + 10} V197`),
        ...padLine([cx - 22, fr.pelvis[1] + 6], [cx + 22, fr.pelvis[1] + 6], 7),
        ...seatedLegs(fr),
        ...frontTorso(fr, { chest: 'work' }),
      ]
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const e: P = [cx + side * lerp(48, 10, t), s[1] + 1]
        const h: P = [e[0], e[1] - 25]
        out.push(
          gear(`M${s[0]} 14 L${h[0]} 14 V${h[1] - 4}`, 3),
          ...padLine(add(e, [0, 3]), add(h, [0, -2]), 8),
          ...arm(s, e, h, { delt: 'help' }, true),
        )
      }
      return out
    },
  },

  /* Lying on a flat bench, feet on the floor: dumbbells press up from beside the chest */
  'db-bench-press': {
    viewBox: '26 52 160 144',
    period: 3.6,
    draw: (t) => {
      const top: P = [64, 125]
      const hip: P = [110, 125]
      const s = shoulderOf(hip, top)
      const { e, h } = press(s, t)
      const ankle: P = [152, 186]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      return [
        gear('M26 192 H186'),
        gear('M52 140 V192 M118 140 V192'),
        ...padLine([38, 136], [128, 136], 8),
        ...side({ hip, top, arm: [e, h], leg: [knee, ankle, add(ankle, [13, 1])], hi: { chest: 'work', triceps: 'help', delt: 'help' } }),
        bell(h),
      ]
    },
  },

  /* On a bench inclined to about 35°: dumbbells press straight up over the upper chest */
  'incline-db-press': {
    viewBox: '22 36 164 164',
    period: 3.6,
    draw: (t) => {
      const hip: P = [98, 146]
      const top = polar(hip, 235, TORSO)
      const s = shoulderOf(hip, top)
      const back = scale(frontOf(top, hip), -13)
      const { e, h } = press(s, t)
      const knee = polar(hip, 76, B.thigh)
      const ankle = polar(knee, 6, B.shin)
      return [
        gear('M22 200 H186'),
        gear(`M${hip[0] - 4} ${hip[1] + 16} V200 M${hip[0] - 50} ${hip[1] - 14} L${hip[0] - 40} 200`),
        ...padLine([hip[0] - 14, hip[1] + 12], [hip[0] + 18, hip[1] + 12], 7),
        ...padLine(add(hip, add(back, [4, 2])), add(top, add(back, [-2, -4])), 7),
        ...side({ hip, top, arm: [e, h], leg: [knee, ankle, add(ankle, [13, 0])], hi: { chest: 'work', delt: 'work', triceps: 'help' } }),
        bell(h),
      ]
    },
  },

  /* A straight line from heels to head: the chest lowers toward the floor and pushes back up */
  'push-up': {
    viewBox: '22 92 174 104',
    period: 3.2,
    draw: (t) => {
      const ankle: P = [38, 178]
      const th = lerp(21, 6, t)
      const dir = polar([0, 0], 180 - (90 - th), 1) // up and toward +x, th above horizontal
      const knee = add(ankle, scale(dir, B.shin))
      const hip = add(knee, scale(dir, B.thigh))
      const top = add(hip, scale(dir, TORSO))
      const s = shoulderOf(hip, top)
      const hand: P = [154, 186]
      const e = ik(s, hand, B.upperArm, B.forearm, 1)
      return [
        gear('M26 191 H190'),
        ...side({
          hip,
          top,
          arm: [e, hand],
          leg: [knee, ankle, [33, 187]],
          hi: { chest: 'work', triceps: 'help', delt: 'help', abs: 'help' },
        }),
      ]
    },
  },

  /* Standing between two high pulleys: the hands sweep down and in until they meet in front */
  'cable-fly': {
    viewBox: '34 2 152 200',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, 114])
      const cx = fr.pelvis[0]
      const out: Prim[] = [
        gear('M34 199 H186'),
        gear('M40 8 V199 M180 8 V199', 3),
        ...standingLegs(fr),
        ...frontTorso(fr, { chest: 'work' }),
      ]
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const h: P = [cx + side * lerp(58, 7, t), lerp(s[1] - 4, s[1] + 26, t)]
        const e = add(mix(s, h, 0.52), [0, 4])
        out.push(...cable(h, [cx + side * 66, 16]), ...arm(s, e, h, { delt: 'help' }, true))
      }
      return out
    },
  },
}
