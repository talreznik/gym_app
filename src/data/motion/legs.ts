import {
  add,
  angleOf,
  arm,
  B,
  bell,
  cable,
  db,
  dot,
  f,
  footOf,
  frontFrame,
  frontOf,
  frontTorso,
  gear,
  ik,
  leg,
  lerp,
  limb,
  mix,
  nudge,
  pad,
  padLine,
  pathOf,
  polar,
  rad,
  rrect,
  scale,
  shoulderOf,
  side,
  TORSO,
  type Motion,
  type P,
  type Prim,
} from './rig'

export const LEGS: Record<string, Motion> = {
  /* Seated, reclined; feet push the platform away along its rail, then let it come back */
  'leg-press': {
    viewBox: '20 40 190 140',
    period: 3.6,
    draw: (t) => {
      const hip: P = [84, 130]
      const back = [-0.46, -0.89] as const // up the backrest
      const shoulder: P = [hip[0] + back[0] * B.torso, hip[1] + back[1] * B.torso]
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
        ...side({
          hip,
          top: [hip[0] + back[0] * TORSO, hip[1] + back[1] * TORSO],
          arm: [elbow, hand],
          leg: [knee, ankle, toe],
          hi: { quads: 'work', glutes: 'help' },
        }),
      ]
    },
  },

  /* Seated, knees spread against the pads on their inner side: the legs squeeze together */
  'hip-adduction': {
    viewBox: '40 26 140 166',
    period: 3.6,
    draw: (t) => hipMachine(lerp(46, 6, t), 'inner'),
  },

  /* Seated, pads on the outer side of the knees: the legs push apart */
  'hip-abduction': {
    viewBox: '40 26 140 166',
    period: 3.6,
    draw: (t) => hipMachine(lerp(6, 46, t), 'outer'),
  },

  /* Seated, the roller in front of the ankles: the lower legs straighten up to level */
  'leg-extension': {
    viewBox: '18 38 168 160',
    period: 3.4,
    draw: (t) => kneeMachine(t, lerp(-6, 82, t), 'front'),
  },

  /* Seated, legs out over the roller, thighs held by the pad: the lower legs bend down and back under the seat */
  'leg-curl': {
    viewBox: '18 38 168 160',
    period: 3.4,
    draw: (t) => kneeMachine(t, lerp(82, -14, t), 'back'),
  },

  /* Lying face down, knees at the end of the bench: the heels curl up toward the seat */
  'lying-leg-curl': {
    viewBox: '10 58 182 140',
    period: 3.4,
    draw: (t) => {
      const hip: P = [104, 121]
      const top: P = [150, 121]
      const s = shoulderOf(hip, top)
      const knee: P = [62, 122]
      const ankle = polar(knee, lerp(-92, -198, t), B.shin)
      const n = frontOf(knee, ankle)
      const roller = add(ankle, add(scale(n, -9), scale(frontOf(ankle, knee, -1), 0)))
      const hand: P = [s[0] + 32, 148]
      return [
        gear('M10 192 H192'),
        gear('M68 136 V192 M162 136 V192 M162 150 H180 V192'),
        ...padLine([58, 132], [172, 132], 8),
        gear(pathOf([knee, roller]), 3),
        dot(knee, 3, 'far'),
        ...side({
          hip,
          top,
          arm: [ik(s, hand, B.upperArm, B.forearm, 1), hand],
          leg: [knee, ankle, footOf(knee, ankle)],
          hi: { hamstrings: 'work', calves: 'help' },
        }),
        ...padLine(roller, roller, 7),
      ]
    },
  },

  /* Holding one dumbbell upright at the chest: hips sit back and down, chest stays up */
  'goblet-squat': {
    viewBox: '40 28 136 172',
    period: 3.6,
    draw: (t) => {
      const ankle: P = [106, 190]
      const hip = mix([103, 108], [76, 148], t)
      const top = polar(hip, 180 - lerp(4, 32, t), TORSO)
      const s = shoulderOf(hip, top)
      const fr = frontOf(top, hip)
      const down: P = [(hip[0] - top[0]) / TORSO, (hip[1] - top[1]) / TORSO]
      const c = add(s, add(scale(fr, 15), scale(down, 9)))
      const h = add(c, scale(down, -5))
      const e = ik(s, h, B.upperArm, B.forearm, 1)
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      const legs: [P, P, P] = [knee, ankle, [ankle[0] + 13, 191]]
      return [
        gear('M40 194 H176'),
        ...side({
          hip,
          top,
          arm: [e, h],
          leg: legs,
          farLeg: nudge(legs, [-5, 0]),
          hi: { quads: 'work', glutes: 'work' },
          beforeArm: [db(c, angleOf(top, hip), 16)],
        }),
      ]
    },
  },

  /* The bar rides straight up and down on the rails; she sits back under it, feet a little forward */
  'smith-squat': {
    viewBox: '36 10 140 190',
    period: 3.6,
    draw: (t) => {
      const BX = 96
      const th = lerp(4, 28, t)
      const hipY = lerp(108, 146, t)
      const hip: P = [BX - TORSO * Math.sin(rad(th)) + 9 * Math.cos(rad(th)), hipY]
      const top = polar(hip, 180 - th, TORSO)
      const fr = frontOf(top, hip)
      const bar = add(top, scale(fr, -9))
      const s = shoulderOf(hip, top)
      const h = add(bar, [1, 3])
      const e = ik(s, h, B.upperArm, B.forearm, -1)
      const ankle: P = [BX + 12, 190]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      const legs: [P, P, P] = [knee, ankle, [ankle[0] + 13, 191]]
      return [
        gear('M36 194 H176'),
        gear(`M${BX} 14 V194 M${BX + 52} 14 V194 M${BX - 8} 14 H${BX + 60}`, 3),
        ...side({
          hip,
          top,
          arm: [e, h],
          leg: legs,
          farLeg: nudge(legs, [-5, 0]),
          hi: { quads: 'work', glutes: 'work', hamstrings: 'help' },
          beforeArm: [bell(bar, 5)],
        }),
      ]
    },
  },

  /* A long stride, dumbbells at the sides: the hips drop straight down until the back knee nears the floor */
  lunge: {
    viewBox: '30 28 150 172',
    period: 3.6,
    draw: (t) => {
      const hip: P = [90, lerp(112, 142, t)]
      const top = polar(hip, 178, TORSO)
      const s = shoulderOf(hip, top)
      const fa: P = [130, 190]
      const ba: P = [52, 183]
      const fk = ik(hip, fa, B.thigh, B.shin, -1)
      const bk = ik(hip, ba, B.thigh, B.shin, -1)
      const e = polar(s, 2, B.upperArm)
      const h = polar(e, 2, B.forearm)
      return [
        gear('M30 194 H180'),
        ...side({
          hip,
          top,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-5, -1]),
          leg: [fk, fa, [fa[0] + 13, 191]],
          farLeg: [bk, ba, [44, 191]],
          hi: { quads: 'work', glutes: 'work', hamstrings: 'help' },
        }),
        db(h, 90, 14),
      ]
    },
  },

  /* Balls of the feet on the step's edge, a hand on the rail: the heels drop below the step, then rise as high as they go */
  'calf-raise': {
    viewBox: '44 0 140 198',
    period: 3,
    draw: (t) => {
      const ball: P = [117, 175]
      const ankle = polar(ball, lerp(-100, -166, t), 13.6)
      const knee = add(ankle, [0.8, -B.shin])
      const hip = add(knee, [-0.8, -B.thigh])
      const top = polar(hip, 180, TORSO)
      const s = shoulderOf(hip, top)
      const hand: P = [158, 96]
      const e = ik(s, hand, B.upperArm, B.forearm, 1)
      const legs: [P, P, P] = [knee, ankle, add(ball, [8, 0])]
      return [
        gear('M48 194 H184'),
        gear('M112 194 V180 Q112 178 114 178 H168 V194 M164 178 V88', 3),
        ...side({ hip, top, arm: [e, hand], leg: legs, farLeg: nudge(legs, [-4, 0]), hi: { calves: 'work' } }),
      ]
    },
  },

  /* Upper back on the bench, feet planted, a dumbbell on the hips: the hips drive up until the body is level */
  'hip-thrust': {
    viewBox: '14 66 172 132',
    period: 3.4,
    draw: (t) => {
      const top: P = [56, 124]
      const hip = polar(top, lerp(54, 90, t), TORSO)
      const s = shoulderOf(hip, top)
      const fr = frontOf(top, hip)
      const w = add(hip, add(scale(fr, 15), [2, 0]))
      const ankle: P = [150, 188]
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      const e = ik(s, w, B.upperArm, B.forearm, 1)
      return [
        gear('M14 194 H186'),
        gear('M24 140 V194 M60 140 V194'),
        ...padLine([20, 135], [64, 135], 8),
        ...side({
          hip,
          top,
          arm: [e, w],
          leg: [knee, ankle, [163, 191]],
          hi: { glutes: 'work', hamstrings: 'help' },
          beforeArm: [bell(w, 7)],
        }),
      ]
    },
  },

  /* Leaning on the column, the cuff on one ankle: that leg pushes straight back, the hips stay square */
  'glute-kickback': {
    viewBox: '22 24 162 176',
    period: 3.2,
    draw: (t) => {
      const hip: P = [88, 112]
      const top = polar(hip, 156, TORSO)
      const s = shoulderOf(hip, top)
      const sk = polar(hip, 2, B.thigh)
      const sa = polar(sk, -1, B.shin)
      const a = lerp(6, -44, t)
      const knee = polar(hip, a, B.thigh)
      const ankle = polar(knee, a - lerp(18, 6, t), B.shin)
      const hand: P = [152, s[1] + 14]
      const e = ik(s, hand, B.upperArm, B.forearm, 1)
      return [
        gear('M22 194 H184'),
        gear('M160 28 V194', 3),
        ...cable(ankle, [154, 188]),
        ...side({
          hip,
          top,
          arm: [e, hand],
          leg: [knee, ankle, footOf(knee, ankle, 1, -30)],
          farLeg: [sk, sa, add(sa, [13, 1])],
          hi: { glutes: 'work', hamstrings: 'help' },
        }),
        dot(ankle, 3, 'far'),
      ]
    },
  },

  /* Dumbbells in front of the thighs: the hips push back and the back stays flat while the weights slide down the legs */
  rdl: {
    viewBox: '40 28 136 172',
    period: 3.6,
    draw: (t) => {
      const ankle: P = [100, 190]
      const hip = mix([98, 108], [74, 114], t)
      const top = polar(hip, 180 - lerp(3, 70, t), TORSO)
      const s = shoulderOf(hip, top)
      const e = polar(s, 0, B.upperArm)
      const h = polar(e, 0, B.forearm)
      const knee = ik(hip, ankle, B.thigh, B.shin, -1)
      const legs: [P, P, P] = [knee, ankle, [113, 191]]
      return [
        gear('M40 194 H176'),
        ...side({
          hip,
          top,
          arm: [e, h],
          farArm: nudge([e, h] as [P, P], [-4, 0]),
          leg: legs,
          farLeg: nudge(legs, [-5, 0]),
          hi: { hamstrings: 'work', glutes: 'work', lowerBack: 'help' },
        }),
        bell(h),
      ]
    },
  },
}

/** Seated adduction / abduction, from the front: the thighs swing apart and together on the pads */
function hipMachine(spread: number, pads: 'inner' | 'outer'): Prim[] {
  const fr = frontFrame([110, 128])
  const cx = fr.pelvis[0]
  const out: Prim[] = [
    gear('M40 188 H180'),
    rrect(cx - 25, fr.neckBase[1] - 8, 50, 62, 9),
    gear(`M${cx} ${fr.pelvis[1] + 10} V188`),
    ...padLine([cx - 24, fr.pelvis[1] + 6], [cx + 24, fr.pelvis[1] + 6], 7),
  ]
  const legs: Prim[] = []
  for (const [i, side] of [1, -1].entries()) {
    const hp = fr.hips[i]
    const knee: P = [hp[0] + side * (3 + B.thigh * 0.85 * Math.sin(rad(spread))), hp[1] + 8]
    const ankle: P = [knee[0] + side * 2, knee[1] + B.shin + 2]
    // the pad presses on the inner or outer side of the knee; its arm swings from under the seat
    const padX = knee[0] + side * (pads === 'outer' ? 10 : -9.5)
    out.push(gear(`M${f(padX)} ${f(knee[1] + 8)} L${cx + side * 8} 176`, 3))
    legs.push(
      ...leg(hp, knee, ankle, [ankle[0] + side * 6, ankle[1] + 2], { [pads]: 'work' }),
      ...padLine([padX, knee[1] - 7], [padX, knee[1] + 11], 7),
    )
    // her hands hold the handles beside the seat
    const s = fr.shoulders[i]
    const h: P = [cx + side * 31, fr.pelvis[1] - 2]
    out.push(limb([h[0], h[1] - 6], [h[0], h[1] + 6], 4, 'far'))
    legs.push(...arm(s, ik(s, h, B.upperArm, B.forearm, side === 1 ? -1 : 1), h))
  }
  return [...out, ...frontTorso(fr), ...legs]
}

/** Seated leg extension / curl, side on: the knee lines up with the machine's pivot and the roller moves the lower leg */
function kneeMachine(_t: number, shinDeg: number, roll: 'front' | 'back'): Prim[] {
  const hip: P = [70, 128]
  const top = polar(hip, 190, TORSO)
  const s = shoulderOf(hip, top)
  const back = scale(frontOf(top, hip), -13)
  const knee: P = [hip[0] + B.thigh, hip[1] + 2]
  const ankle = polar(knee, shinDeg, B.shin)
  const n = frontOf(knee, ankle)
  const roller = add(ankle, scale(n, roll === 'front' ? 9.5 : -9.5))
  const hand: P = [hip[0] + 10, hip[1] + 6]
  const e = ik(s, hand, B.upperArm, B.forearm, 1)
  const out: Prim[] = [
    gear('M18 192 H186'),
    gear(`M${hip[0]} ${hip[1] + 16} V192 M${knee[0] - 4} ${hip[1] + 16} L${knee[0] + 4} 192`),
    ...padLine([hip[0] - 14, hip[1] + 12], [knee[0] - 6, hip[1] + 12], 7),
    ...padLine(add(hip, add(back, [0, -4])), add(top, add(back, [0, -6])), 7),
    gear(pathOf([knee, roller]), 3),
    dot(knee, 3, 'far'),
    ...side({
      hip,
      top,
      arm: [e, hand],
      leg: [knee, ankle, footOf(knee, ankle)],
      hi: roll === 'front' ? { quads: 'work' } : { hamstrings: 'work', calves: 'help' },
    }),
    ...padLine(roller, roller, 7),
  ]
  // the leg curl holds the thighs down with a pad across them, on an arm from the pivot
  if (roll === 'back')
    out.push(gear(pathOf([knee, [knee[0] - 4, knee[1] - 13]]), 3), ...padLine([knee[0] - 24, knee[1] - 13], [knee[0] - 4, knee[1] - 13], 7))
  return out
}
