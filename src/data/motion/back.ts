import {
  add,
  angleOf,
  arm,
  B,
  cable,
  db,
  f,
  frontFrame,
  frontTorso,
  gear,
  ik,
  leg,
  lerp,
  limb,
  mix,
  nudge,
  padLine,
  polar,
  reach,
  shoulderOf,
  side,
  TORSO,
  type Motion,
  type P,
  type Prim,
} from './rig'

export const BACK: Record<string, Motion> = {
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

  /* Seated, chest against the pad: the handles row back until the elbows pass the body */
  'seated-row': {
    viewBox: '30 8 156 194',
    period: 3.6,
    draw: (t) => {
      const hip: P = [78, 134]
      const top = polar(hip, 176, TORSO)
      const s = shoulderOf(hip, top)
      // the handles hang from a lever pivoting high in front, so they travel on an arc
      const start = add(s, [50, 12])
      const end = add(s, [5, 16])
      const pivot: P = [100, 14]
      const r = Math.hypot(start[0] - pivot[0], start[1] - pivot[1])
      const h = polar(pivot, lerp(angleOf(pivot, start), angleOf(pivot, end), t), r)
      const e = ik(s, h, B.upperArm, B.forearm, 1)
      const knee = polar(hip, 80, B.thigh)
      const ankle = polar(knee, 10, B.shin)
      const pad0: P = [s[0] + 17, s[1] - 2]
      return [
        gear('M30 198 H186'),
        // the frame with the lever's pivot, the lever and its handle
        gear(`M${pivot[0] - 6} ${pivot[1]} H${pivot[0] + 64} V198`, 3),
        gear(pathOf2(pivot, h), 3),
        limb([h[0], h[1] - 6], [h[0], h[1] + 6], 4, 'far'),
        // seat and chest pad on their posts
        gear(`M${hip[0]} ${hip[1] + 16} V198 M${pad0[0] + 3} ${pad0[1] + 30} L${pad0[0] + 10} 198`),
        ...padLine([hip[0] - 16, hip[1] + 12], [hip[0] + 18, hip[1] + 12], 7),
        ...side({
          hip,
          top,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-4, -1]),
          leg: [knee, ankle, add(ankle, [12, -3])],
          hi: { upperBack: 'work', lats: 'work', biceps: 'help', delt: 'help' },
          beforeArm: padLine(pad0, [pad0[0] + 2, pad0[1] + 30], 7),
        }),
      ]
    },
  },

  /* Seated on the low bench, feet on the plate: the handle comes in to the belly, shoulders drawn back */
  'cable-row': {
    viewBox: '30 54 156 146',
    period: 3.6,
    draw: (t) => {
      const hip: P = [64, 150]
      const top = polar(hip, 180 - lerp(16, -6, t), TORSO)
      const s = shoulderOf(hip, top)
      const h = mix(add(s, [52, 16]), [hip[0] + 22, hip[1] - 22], t)
      const e = ik(s, h, B.upperArm, B.forearm, 1)
      const ankle: P = [144, 160]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      const pulley: P = [174, 160]
      return [
        gear('M30 192 H186'),
        gear('M182 60 V192', 3),
        ...cable(h, pulley),
        gear('M48 168 V192 M132 168 V192'),
        ...padLine([40, 164], [140, 164], 7),
        gear('M154 142 L150 176', 4),
        ...side({
          hip,
          top,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-4, -1]),
          leg: [knee, ankle, add(ankle, [3, -12])],
          hi: { upperBack: 'work', lats: 'work', biceps: 'help' },
        }),
      ]
    },
  },

  /* One knee and one hand on the bench, back flat: the free arm rows the dumbbell up to the hip */
  'db-row': {
    viewBox: '22 40 164 160',
    period: 3.4,
    draw: (t) => {
      const hip: P = [78, 106]
      const top: P = [124, 102]
      const s = shoulderOf(hip, top)
      const h = mix(add(s, [2, 52]), add(s, [-18, 14]), t)
      const e = ik(s, h, B.upperArm, B.forearm, 1)
      // the far side rests on the bench: hand under the shoulder, knee under the hip
      const fh: P = [s[0] + 6, 141]
      const fe = ik(s, fh, B.upperArm, B.forearm, -1)
      const fk: P = [82, 140]
      const fa: P = [44, 140]
      const ankle: P = [86, 190]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      return [
        gear('M22 196 H186'),
        gear('M44 150 V196 M140 150 V196'),
        ...padLine([38, 146], [146, 146], 8),
        ...side({
          hip,
          top,
          arm: [e, h],
          farArm: [fe, fh],
          leg: [knee, ankle, add(ankle, [13, 1])],
          farLeg: [fk, fa, add(fa, [-8, 3])],
          hi: { lats: 'work', upperBack: 'work', biceps: 'help' },
        }),
        db(h, 90, 15),
      ]
    },
  },

  /* Kneeling on the assist pad, hands on the bar: the body rises until the chin passes the bar */
  'assisted-pullup': {
    viewBox: '50 4 120 196',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, lerp(122, 92, t)])
      const cx = fr.pelvis[0]
      const knees = fr.hips.map((hp, i): P => [hp[0] + (i === 0 ? 2 : -2), hp[1] + 40])
      const padY = knees[0][1] + 8
      const out: Prim[] = [
        gear('M50 197 H170'),
        gear('M60 24 V197 M160 24 V197', 3),
        gear(`M${cx} ${f(padY + 4)} V197`, 3),
        ...fr.hips.flatMap((hp, i) => leg(hp, knees[i], add(knees[i], [0, 4]), add(knees[i], [0, 4]))),
        ...padLine([cx - 22, padY], [cx + 22, padY], 6),
        ...frontTorso(fr, { lats: 'work' }),
        gear('M56 24 H164', 3.5),
      ]
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const target: P = [cx + side * 34, 24]
        const h = reach(s, target, B.upperArm + B.forearm - 0.5)
        const e = ik(s, h, B.upperArm, B.forearm, side === 1 ? 1 : -1)
        out.push(...arm(s, e, h, { upper: 'help' }))
      }
      return out
    },
  },
}

const pathOf2 = (a: P, b: P) => `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`
