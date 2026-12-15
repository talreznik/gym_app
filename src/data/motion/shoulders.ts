import {
  add,
  arm,
  B,
  bell,
  cable,
  db,
  frontFrame,
  frontTorso,
  gear,
  ik,
  seatedLegs,
  standingLegs,
  lerp,
  limb,
  mix,
  nudge,
  padLine,
  polar,
  rrect,
  shoulderOf,
  side,
  standing,
  type Motion,
  type P,
  type Prim,
} from './rig'

export const SHOULDERS: Record<string, Motion> = {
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
      const legs = standingLegs(fr)
      return [...legs, ...frontTorso(fr, { traps: 'help' }), ...out]
    },
  },

  /* Seated, back on the pad: the handles press from shoulder height to overhead, sliding on the machine's two posts */
  'shoulder-press-machine': {
    viewBox: '48 0 124 200',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, 140])
      const cx = fr.pelvis[0]
      const out: Prim[] = [
        gear('M48 197 H172'),
        gear('M64 8 V197 M156 8 V197 M64 8 H156', 3),
        rrect(cx - 25, fr.neckBase[1] - 8, 50, 62, 9),
        gear(`M${cx} ${fr.pelvis[1] + 10} V197`),
        ...padLine([cx - 22, fr.pelvis[1] + 6], [cx + 22, fr.pelvis[1] + 6], 7),
        ...seatedLegs(fr),
        ...frontTorso(fr, { traps: 'help' }),
      ]
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const h: P = [cx + side * lerp(32, 24, t), lerp(s[1] - 2, s[1] - 50, t)]
        const e = ik(s, h, B.upperArm, B.forearm, side === 1 ? 1 : -1)
        const post: P = [cx + side * 46, h[1]]
        out.push(
          gear(`M${h[0]} ${h[1]} H${post[0]}`, 3),
          limb([post[0], post[1] - 7], [post[0], post[1] + 7], 6, 'far'),
          limb([h[0] - 5, h[1]], [h[0] + 5, h[1]], 4, 'far'),
          ...arm(s, e, h, { delt: 'work', upper: 'help' }),
        )
      }
      return out
    },
  },

  /* Seated on an upright bench: dumbbells press from beside the ears to overhead */
  'db-shoulder-press': {
    viewBox: '48 0 124 200',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, 140])
      const cx = fr.pelvis[0]
      const out: Prim[] = [
        gear('M48 197 H172'),
        rrect(cx - 25, fr.neckBase[1] - 8, 50, 62, 9),
        gear(`M${cx} ${fr.pelvis[1] + 10} V197`),
        ...padLine([cx - 22, fr.pelvis[1] + 6], [cx + 22, fr.pelvis[1] + 6], 7),
        ...seatedLegs(fr),
        ...frontTorso(fr),
      ]
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const h: P = [cx + side * lerp(34, 23, t), lerp(s[1] - 6, s[1] - 52, t)]
        const e = ik(s, h, B.upperArm, B.forearm, side === 1 ? 1 : -1)
        out.push(...arm(s, e, h, { delt: 'work', upper: 'help' }), db(h, 90, 17))
      }
      return out
    },
  },

  /* Standing, side on: straight arms raise the dumbbells forward to shoulder height */
  'front-raise': {
    viewBox: '44 30 128 174',
    period: 3.4,
    draw: (t) => {
      const st = standing([96, 112])
      const s = shoulderOf(st.hip, st.top)
      const a = lerp(4, 90, t)
      const e = polar(s, a, B.upperArm)
      const h = polar(e, a - 4, B.forearm)
      return [
        gear('M40 199 H176'),
        ...side({
          ...st,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-5, -1.5]),
          farLeg: nudge(st.leg, [-5, 0]),
          hi: { delt: 'work', chest: 'help' },
        }),
        bell(h),
      ]
    },
  },

  /* Seen from behind, seated facing the machine: straight arms open from in front to out to the sides */
  'reverse-fly': {
    viewBox: '44 0 132 200',
    period: 3.6,
    draw: (t) => {
      const fr = frontFrame([110, 140])
      const cx = fr.pelvis[0]
      const out: Prim[] = [
        gear('M44 197 H176'),
        // the column the arms swing on, and the seat
        gear(`M${cx} 8 V197 M${cx - 12} 8 H${cx + 12}`, 3),
        ...padLine([cx - 22, fr.pelvis[1] + 6], [cx + 22, fr.pelvis[1] + 6], 7),
        ...seatedLegs(fr),
      ]
      const caps: Prim[] = []
      for (const [i, side] of [1, -1].entries()) {
        const s = fr.shoulders[i]
        const h: P = [cx + side * lerp(8, 58, t), s[1] + 3]
        const e = add(mix(s, h, 0.53), [0, 2])
        // the lever runs out from the column at hand height, behind her
        out.push(gear(`M${cx} ${h[1]} H${h[0]}`, 3), limb([h[0], h[1] - 6], [h[0], h[1] + 6], 4, 'far'), ...arm(s, e, h))
        caps.push(limb(mix(s, e, 0.02), mix(s, e, 0.36), 11.5, 'work'))
      }
      return [...out, ...frontTorso(fr, { upperBack: 'work' }), ...caps]
    },
  },

  /* Facing the cable column, rope at face height: pull toward the face, elbows high and wide */
  'face-pull': {
    viewBox: '40 24 136 180',
    period: 3.4,
    draw: (t) => {
      const st = standing([86, 112], 2)
      const s = shoulderOf(st.hip, st.top)
      // the elbow swings out toward the viewer and up, so from the side the arm looks shorter as it bends
      const h0 = add(s, [50, -10])
      const h = mix(h0, add(s, [10, -21]), t)
      const e = mix(mix(s, h0, 0.53), add(s, [-9, -11]), t)
      const pulley: P = [154, s[1] - 16]
      return [
        gear('M40 199 H176'),
        gear('M162 28 V199', 3),
        ...cable(h, pulley),
        ...side({
          ...st,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-5, 1]),
          farLeg: nudge(st.leg, [-5, 0]),
          hi: { delt: 'work', upperBack: 'work', biceps: 'help' },
        }),
      ]
    },
  },
}
