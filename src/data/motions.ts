/*
  Exercise motions: one looping animation per built-in exercise.
  Each motion is a function of t (0 = start pose, 1 = end pose) that returns what to draw;
  the drawing kit (figure, equipment, geometry) lives in ./motion/rig.
*/
import { ARMS } from './motion/arms'
import { BACK } from './motion/back'
import { CHEST } from './motion/chest'
import { CORE } from './motion/core'
import { LEGS } from './motion/legs'
import { SHOULDERS } from './motion/shoulders'
import type { Motion } from './motion/rig'

export { ease, type Motion, type P, type Prim, type Tone } from './motion/rig'

export const MOTIONS: Record<string, Motion> = { ...ARMS, ...SHOULDERS, ...BACK, ...CHEST, ...LEGS, ...CORE }

export const hasMotion = (id: string) => id in MOTIONS
