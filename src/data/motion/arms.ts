import {
  add,
  B,
  bell,
  cable,
  db,
  dot,
  frontFrame,
  frontTorso,
  gear,
  ik,
  standingLegs,
  lerp,
  limb,
  mix,
  nudge,
  padLine,
  polar,
  rad,
  shoulderOf,
  side,
  standing,
  TORSO,
  type Motion,
  type P,
} from './rig'

const FLOOR = 'M40 199 H176'

/** Standing, side on, facing +x; the near arm curls from the elbow and the far arm follows behind */
function curl(t: number, hip: P, lean = 0) {
  const st = standing(hip, lean)
  const s = shoulderOf(st.hip, st.top)
  const fa = lerp(6, 148, t) // forearm, from hanging to curled up
  const e = polar(s, lerp(2, 9, t), B.upperArm)
  const h = polar(e, fa, B.forearm)
  const far = nudge([e, h] as [P, P], [-5, -1.5])
  return { st, s, e, h, far, fa }
}

export const ARMS: Record<string, Motion> = {
  /* Standing, palms forward: the forearms curl up, the elbows stay by the sides */
  'db-bicep-curl': {
    viewBox: '46 30 120 174',
    period: 3.2,
    draw: (t) => {
      const c = curl(t, [100, 112])
      return [
        gear(FLOOR),
        ...side({ ...c.st, arm: [c.e, c.h], farArm: c.far, farLeg: nudge(c.st.leg, [-5, 0]), hi: { biceps: 'work', forearm: 'help' } }),
        bell(c.h),
      ]
    },
  },

  /* Same curl with the thumbs up: the dumbbell is seen side on */
  'hammer-curl': {
    viewBox: '46 30 120 174',
    period: 3.2,
    draw: (t) => {
      const c = curl(t, [100, 112])
      return [
        gear(FLOOR),
        ...side({ ...c.st, arm: [c.e, c.h], farArm: c.far, farLeg: nudge(c.st.leg, [-5, 0]), hi: { biceps: 'work', forearm: 'work' } }),
        db(c.h, c.fa + 90),
      ]
    },
  },

  /* Facing the cable column, the bar on the low pulley curls up */
  'cable-curl': {
    viewBox: '40 30 136 174',
    period: 3.2,
    draw: (t) => {
      const c = curl(t, [90, 112])
      const pulley: P = [152, 190]
      return [
        gear(FLOOR),
        gear('M160 34 V199 M160 34 H148', 3),
        ...cable(c.h, pulley),
        ...side({ ...c.st, arm: [c.e, c.h], farArm: c.far, farLeg: nudge(c.st.leg, [-5, 0]), hi: { biceps: 'work', forearm: 'help' } }),
      ]
    },
  },

  /* Facing the column, elbows pinned to the sides: the forearms push the bar down until the arms are straight */
  'tricep-pushdown': {
    viewBox: '40 26 136 178',
    period: 3.2,
    draw: (t) => {
      const st = standing([88, 112], 8)
      const s = shoulderOf(st.hip, st.top)
      const e = polar(s, 4, B.upperArm)
      const h = polar(e, lerp(112, 8, t), B.forearm)
      const far = nudge([e, h] as [P, P], [-5, -1.5])
      const pulley: P = [150, 36]
      return [
        gear(FLOOR),
        gear('M160 30 V199 M160 32 H146', 3),
        ...cable(h, pulley),
        ...side({ ...st, arm: [e, h], farArm: far, farLeg: nudge(st.leg, [-5, 0]), hi: { triceps: 'work', forearm: 'help' } }),
      ]
    },
  },

  /* Seen from behind: both hands hold one dumbbell overhead; it lowers behind the head and presses back up */
  'overhead-tricep': {
    viewBox: '50 0 120 204',
    period: 3.4,
    draw: (t) => {
      const fr = frontFrame([110, 118])
      const cx = fr.pelvis[0]
      const phi = rad(lerp(150, 0, t)) // forearm, from down behind the head to straight up
      const arms = [1, -1].map((side, i) => {
        const s = fr.shoulders[i]
        const e: P = [cx + side * 16, s[1] - 28]
        const h: P = [cx + side * 4.5, e[1] - 25 * Math.cos(phi)]
        return { s, e, h }
      })
      const mid = mix(arms[0].h, arms[1].h, 0.5)
      return [
        gear('M50 203 H170'),
        ...standingLegs(fr),
        ...frontTorso(fr),
        ...arms.flatMap(({ s, e }) => [limb(s, e, B.w.upperArm + 3, 'gap'), limb(s, e, B.w.upperArm, 'work')]),
        db(add(mid, [0, 10]), 0, 16),
        ...arms.flatMap(({ e, h }) => [limb(e, h, B.w.forearm + 3, 'gap'), limb(e, h, B.w.forearm), dot(h, 4)]),
      ]
    },
  },

  /* Seen from behind: a dumbbell in each hand overhead (seen end on); both lower behind the head and press back up */
  'db-overhead-tricep': {
    viewBox: '50 0 120 204',
    period: 3.4,
    draw: (t) => {
      const fr = frontFrame([110, 118])
      const cx = fr.pelvis[0]
      const phi = rad(lerp(150, 0, t)) // forearm, from down behind the head to straight up
      const arms = [1, -1].map((side, i) => {
        const s = fr.shoulders[i]
        const e: P = [cx + side * 18, s[1] - 28]
        // lowered, the hands come in behind the head; pressed up, they sit over the elbows
        const h: P = [cx + side * lerp(10, 16, t), e[1] - 25 * Math.cos(phi)]
        return { s, e, h }
      })
      return [
        gear('M50 203 H170'),
        ...standingLegs(fr),
        ...frontTorso(fr),
        ...arms.flatMap(({ s, e }) => [limb(s, e, B.w.upperArm + 3, 'gap'), limb(s, e, B.w.upperArm, 'work')]),
        ...arms.flatMap(({ e, h }) => [limb(e, h, B.w.forearm + 3, 'gap'), limb(e, h, B.w.forearm), bell(h)]),
      ]
    },
  },

  /* Kneeling on the assist pad, hands on the bars: the body lowers as the elbows bend back, then presses up */
  'assisted-dip': {
    viewBox: '20 14 164 186',
    period: 3.6,
    draw: (t) => {
      // the assist pad rides on a lever; the body kneels on it, so it sets where the hips are
      const pivot: P = [30, 150]
      const pose = (u: number) => {
        const padC = polar(pivot, lerp(96, 62, u), 52)
        const knee = add(padC, [16, -9])
        const hip = add(knee, [-5.8, -41.6])
        const top = polar(hip, 180 - lerp(4, 16, u), TORSO)
        return { padC, knee, hip, top, s: shoulderOf(hip, top) }
      }
      const p = pose(t)
      const hand = add(pose(0).s, [2, 53.5])
      const e = ik(p.s, hand, B.upperArm, B.forearm, 1)
      const ankle = polar(p.knee, -90, B.shin)
      const toe = add(ankle, [-3, 9])
      return [
        gear('M24 197 H180'),
        // the bars, a post down to the floor, and the assist lever
        gear(`M${hand[0] - 34} ${hand[1] + 3} H${hand[0] + 16} M${hand[0] + 12} ${hand[1] + 3} V197`, 3),
        gear(`M${pivot[0]} ${pivot[1]} L${p.padC[0]} ${p.padC[1]} M${pivot[0]} ${pivot[1]} V197`, 3),
        ...padLine(add(p.knee, [3, 9.5]), add(ankle, [10, 9.5]), 6),
        ...side({
          hip: p.hip,
          top: p.top,
          arm: [e, hand],
          leg: [p.knee, ankle, toe],
          hi: { triceps: 'work', chest: 'help', delt: 'help' },
        }),
      ]
    },
  },
}
