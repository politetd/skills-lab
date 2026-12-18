// Stunt: a two-foot load to prep, press to extension, and a cradle dismount, with two bases and a back spot.
// The flyer is the main athlete; the bases and the back spot are partners whose hands hold on to her.
// Frame: the flyer faces +Z at x = 0. Base L stands on the flyer's left (+X) facing her, base R on her right,
// the back spot behind her.
import { K, P, STAND, squatY, arcY } from './kit.js';
import { FLOOR } from './toe-touch.js';

// ---- timeline ----
const T_JUMP = 0.84, T_LOAD = 1.02, T_PREP = 1.62, T_DIP = 2.42, T_EXT = 2.86, T_CDIP = 3.92, T_POP = 4.12;
const SOLE = { load: 0.62, prep: 1.32, dip: 1.18, ext: 2.06, cdip: 1.82, pop: 1.98 };
const y = arcY(T_POP, 2.92, T_POP + 0.86, 1.18); // release to catch: gravity only
const T_APEX = T_POP + 0.22, T_CATCH = +(T_POP + 0.85).toFixed(2), END = 6.0;
const FZ = -0.02;                                   // where the flyer's feet sit, front to back

// ---- the flyer ----
const tight = P(STAND, { hipL: [0, 2, 0], hipR: [0, 2, 0], ankleL: [-6, 0, 0], ankleR: [-6, 0, 0] });
const fArms = (sh, el = 0) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const onShoulders = fArms([76, 30, 0], 34), highV = fArms([18, 138, 0]), T = fArms([6, 92, 0]);
const pike = P(tight, { pelvis: [-42, 0, 0], spine: [8, 0, 0], chest: [10, 0, 0], neck: [14, 0, 0], hipL: [72, 4, 0], hipR: [72, 4, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] });
const sole2root = s => s + 0.94;
const flyerKeys = [
  K(0, [0, 0.95, -0.2], P(tight, onShoulders)),
  K(0.56, [0, 0.95, -0.2], P(tight, onShoulders)),
  K(0.74, [0, squatY(54), -0.18], P(tight, { pelvis: [14, 0, 0], hipL: [44, 2, 0], hipR: [44, 2, 0], kneeL: [54, 0, 0], kneeR: [54, 0, 0], ankleL: [20, 0, 0], ankleR: [20, 0, 0] }, fArms([66, 34, 0], 60))),
  K(T_JUMP, [0, 1.12, -0.12], P(tight, fArms([80, 32, 0], 16))),
  K(T_LOAD, [0, sole2root(SOLE.load) - 0.06, FZ], P(tight, { hipL: [10, 2, 0], hipR: [10, 2, 0], kneeL: [16, 0, 0], kneeR: [16, 0, 0] }, fArms([70, 34, 0], 30))),
  K(1.14, [0, sole2root(SOLE.load), FZ], P(tight, fArms([60, 36, 0], 16))),
  K(1.42, [0, sole2root(1.04), FZ], P(tight, fArms([30, 70, 0], 10))),
  K(T_PREP, [0, sole2root(SOLE.prep), FZ], P(tight, highV)),
  K(T_DIP - 0.14, [0, sole2root(SOLE.prep), FZ], P(tight, highV)),
  K(T_DIP, [0, sole2root(SOLE.dip), FZ], P(tight, highV)),
  K(T_EXT, [0, sole2root(SOLE.ext), FZ], P(tight, highV)),
  K(T_CDIP - 0.18, [0, sole2root(SOLE.ext), FZ], P(tight, highV)),
  K(T_CDIP, [0, sole2root(SOLE.cdip), FZ], P(tight, fArms([10, 96, 0]))),
  K(T_POP, [0, y(T_POP), FZ], P(tight, T)),
  K(T_APEX, [0, y(T_APEX), FZ + 0.01], P(tight, T)),
  // after the top: the flyer stays tight and pikes into a V just before the catch, arms ready to wrap the bases
  K(T_APEX + 0.3, [0, y(T_APEX + 0.3), FZ + 0.02], P(tight, { pelvis: [-12, 0, 0], hipL: [40, 4, 0], hipR: [40, 4, 0], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, T)),
  K(T_CATCH - 0.06, [0, y(T_CATCH - 0.06), FZ + 0.03], P(pike, fArms([60, 70, 0], 20))),
  K(T_CATCH, [0, 1.18, FZ + 0.03], P(pike, fArms([62, 74, 0], 24))),
  K(T_CATCH + 0.22, [0, 1.02, FZ + 0.03], P(pike, { pelvis: [-40, 0, 0] }, fArms([64, 76, 0], 30))),
  K(END, [0, 1.04, FZ + 0.03], P(pike, { pelvis: [-40, 0, 0] }, fArms([64, 76, 0], 30))),
];
// her feet: on the floor, then in the bases' hands until the pop
const fpath = (side, x) => ({ foot: side, keys: [
  { t: T_JUMP, pos: [x, 0.02, -0.16], heel: 0.16 },
  { t: 0.94, pos: [x, SOLE.load + 0.1, FZ - 0.04], heel: 0.02 },
  { t: T_LOAD, pos: [x, SOLE.load, FZ], heel: 0 },
  { t: 1.14, pos: [x, SOLE.load, FZ], heel: 0 },
  { t: 1.42, pos: [x, 1.04, FZ], heel: 0 },
  { t: T_PREP, pos: [x, SOLE.prep, FZ], heel: 0 },
  { t: T_DIP - 0.14, pos: [x, SOLE.prep, FZ], heel: 0 },
  { t: T_DIP, pos: [x, SOLE.dip, FZ], heel: 0 },
  { t: T_EXT, pos: [x, SOLE.ext, FZ], heel: 0 },
  { t: T_CDIP - 0.18, pos: [x, SOLE.ext, FZ], heel: 0 },
  { t: T_CDIP, pos: [x, SOLE.cdip, FZ], heel: 0 },
  { t: T_POP, pos: [x, SOLE.pop, FZ], heel: 0.06 },
] });

// ---- the bases and the back spot ----
const bArms = (sh, el, shR = sh, elR = el) => ({ shoulderL: sh, shoulderR: shR, elbowL: [el, 0, 0], elbowR: [elR, 0, 0] });
const bLegs = (knee, lean = 8) => ({ pelvis: [lean, 0, 0], hipL: [knee * 0.8, 6, 0], hipR: [knee * 0.8, 6, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0] });
// [t, knee bend, arms]: the same rhythm for both bases
const BASE = [
  [0, 86, bArms([40, 20, 0], 70)],
  [0.56, 86, bArms([40, 20, 0], 70)],
  [0.74, 92, bArms([36, 20, 0], 70)],
  [T_LOAD, 96, bArms([34, 22, 0], 72)],
  [1.14, 92, bArms([36, 22, 0], 76)],
  [1.42, 30, bArms([40, 24, 0], 110)],
  [T_PREP, 8, bArms([52, 26, 0], 128)],
  [T_DIP - 0.14, 8, bArms([52, 26, 0], 128)],
  [T_DIP, 46, bArms([48, 26, 0], 126)],
  [T_EXT, 4, bArms([168, 12, 0], 4)],
  [T_CDIP - 0.18, 4, bArms([168, 12, 0], 4)],
  [T_CDIP, 40, bArms([150, 14, 0], 50)],
  [T_POP, 2, bArms([172, 12, 0], 2)],
  [T_APEX + 0.2, 10, bArms([70, 30, 0], 20)],
  [T_CATCH, 26, bArms([50, 30, 0], 40)],
  [T_CATCH + 0.22, 48, bArms([40, 30, 0], 50)],
  [END, 30, bArms([42, 30, 0], 48)],
];
function base(side) {
  const x = side === 'L' ? 0.45 : -0.45, yaw = side === 'L' ? -90 : 90, foot = side === 'L' ? 'ankleL' : 'ankleR';
  const keyframes = BASE.map(([t, knee, arms]) => K(t, [x + (side === 'L' ? 0.06 : -0.06) * Math.sin(knee * Math.PI / 360), squatY(knee) + 0.02, 0], P(STAND, bLegs(knee), arms, { neck: [-10, 0, 0] }), { yaw }));
  // which hand is toward the flyer's front (+Z) and which toward her back
  const front = side === 'L' ? 'handL' : 'handR', back = side === 'L' ? 'handR' : 'handL';
  return {
    role: side === 'L' ? 'Base (left)' : 'Base (right)',
    figure: { shirt: '#14233f', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: side === 'L' ? '#1f1510' : '#6b4527', bowColor: '#39ff6a' },
    keyframes,
    plants: [{ foot: 'L', pos: [x, 0.22], from: 0, to: END, yaw }, { foot: 'R', pos: [x, -0.22], from: 0, to: END, yaw }].map(p => ({ ...p, pos: [x + (side === 'L' ? 0.04 : -0.04), side === 'L' ? (p.foot === 'L' ? 0.22 : -0.22) : (p.foot === 'L' ? -0.22 : 0.22)] })),
    contacts: [
      // load to the pop: one hand under the heel, one under the ball of the flyer's foot
      { hand: back, on: 'lead', joint: foot, off: [0, -0.11, -0.07], from: T_LOAD - 0.04, to: T_POP },
      { hand: front, on: 'lead', joint: foot, off: [0, -0.11, 0.09], from: T_LOAD - 0.04, to: T_POP },
      // the cradle: one arm under her back, the other under her thighs
      { hand: back, on: 'lead', joint: 'spine', off: [side === 'L' ? 0.05 : -0.05, -0.12, -0.06], from: T_CATCH - 0.12, to: END },
      { hand: front, on: 'lead', joint: side === 'L' ? 'kneeL' : 'kneeR', off: [0, -0.1, -0.14], from: T_CATCH - 0.12, to: END },
    ],
  };
}
const SPOT = [
  [0, 20, bArms([60, 22, 0], 50)], [0.56, 20, bArms([60, 22, 0], 50)], [0.74, 40, bArms([50, 22, 0], 70)], [T_LOAD, 30, bArms([60, 22, 0], 60)],
  [1.42, 12, bArms([90, 18, 0], 60)], [T_PREP, 4, bArms([110, 16, 0], 50)], [T_DIP, 30, bArms([100, 16, 0], 60)], [T_EXT, 2, bArms([170, 10, 0], 4)],
  [T_CDIP, 26, bArms([150, 12, 0], 40)], [T_POP, 2, bArms([168, 10, 0], 6)], [T_APEX + 0.2, 10, bArms([110, 20, 0], 30)], [T_CATCH, 24, bArms([90, 24, 0], 40)],
  [T_CATCH + 0.22, 40, bArms([80, 24, 0], 50)], [END, 26, bArms([82, 24, 0], 48)],
];
const spot = {
  role: 'Back spot',
  figure: { shirt: '#39ff6a', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#2a1d14', bowColor: '#14233f' },
  keyframes: SPOT.map(([t, knee, arms]) => K(t, [0, squatY(knee) + 0.02, -0.56], P(STAND, bLegs(knee, 6), arms, { neck: [-16, 0, 0] }))),
  plants: [{ foot: 'L', pos: [0.17, -0.58], from: 0, to: END, yaw: 6 }, { foot: 'R', pos: [-0.17, -0.58], from: 0, to: END, yaw: -6 }],
  contacts: [
    { hand: 'handL', on: 'lead', joint: 'pelvis', off: [0.13, 0.02, -0.1], from: 0, to: 1.36 },
    { hand: 'handR', on: 'lead', joint: 'pelvis', off: [-0.13, 0.02, -0.1], from: 0, to: 1.36 },
    { hand: 'handL', on: 'lead', joint: 'ankleL', off: [0.02, -0.02, -0.08], from: 1.46, to: T_POP },
    { hand: 'handR', on: 'lead', joint: 'ankleR', off: [-0.02, -0.02, -0.08], from: 1.46, to: T_POP },
    { hand: 'handL', on: 'lead', joint: 'shoulderL', off: [0.02, -0.08, -0.06], from: T_CATCH - 0.12, to: END },
    { hand: 'handR', on: 'lead', joint: 'shoulderR', off: [-0.02, -0.08, -0.06], from: T_CATCH - 0.12, to: END },
  ],
};

export const EXTENSION = {
  title: 'Stunt: extension to cradle', sport: 'Cheer',
  summary: 'A two-foot load, a drive to prep, a press to extension and a cradle, with two bases and a back spot. Everything moves on counts: bases dip together and drive with their legs, not their arms. The flyer locks her legs, holds her own weight up through a tight body and never sits into the bases\' hands. In the cradle the flyer is popped straight up, pikes into a V, and is caught with arms under her back and thighs.',
  duration: END,
  environment: FLOOR,
  figure: { shirt: '#f4f4f0', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#c79a5b', bowColor: '#39ff6a', fists: false },
  keyframes: flyerKeys,
  plants: [{ foot: 'L', pos: [0.1, -0.2], from: 0, to: 0.62, yaw: 0 }, { foot: 'R', pos: [-0.1, -0.2], from: 0, to: 0.62, yaw: 0 },
    { foot: 'L', pos: [0.1, -0.2], from: 0.62, to: T_JUMP - 0.04, yaw: 0, heel: 0, heelTo: 0.12 }, { foot: 'R', pos: [-0.1, -0.2], from: 0.62, to: T_JUMP - 0.04, yaw: 0, heel: 0, heelTo: 0.12 }],
  steps: [fpath('L', 0.1), fpath('R', -0.1)],
  contacts: [{ hand: 'handL', at: [0.36, 1.2, -0.02], from: 0, to: 0.98 }, { hand: 'handR', at: [-0.36, 1.2, -0.02], from: 0, to: 0.98 }],
  partners: [base('L'), base('R'), spot],
  moments: [
    { t: 0.3, label: 'Load set', note: 'Bases squat with backs straight, hands cupped at waist height. The flyer puts her hands on the bases\' shoulders; the back spot holds her waist.' },
    { t: T_LOAD, label: 'Load in', note: 'On the count the flyer jumps both feet into the bases\' hands, weight up through her arms, legs already locked. Bases catch the feet at waist height: one hand under the heel, one under the ball of the foot.', key: true },
    { t: T_PREP, label: 'Prep', note: `All three drive with their legs and the flyer rides up to prep: her feet at the bases' chest height, about ${SOLE.prep.toFixed(1)} m. She hits a high V and stays tight.`, key: true },
    { t: T_DIP, label: 'Dip', note: 'Bases and back spot dip together with their legs, arms still. The flyer stays locked and lets them carry her down a few centimetres.' },
    { t: T_EXT, label: 'Extension', note: `Bases press with legs and arms until their elbows lock overhead. The flyer's feet are about ${SOLE.ext.toFixed(1)} m up; the back spot holds her ankles. Squeeze, pull up through the chest, eyes forward.`, key: true },
    { t: T_POP, label: 'Cradle pop', note: 'Bases dip and pop straight up together; the flyer stays straight and rides it, arms to a T. Nobody throws her forward or back.', key: true },
    { t: T_CATCH, label: 'Catch', note: 'The flyer pikes into a V just before the catch. Bases catch with one arm under her back and one under her thighs, bending their knees to absorb; the back spot catches under her arms.', key: true },
  ],
  camera: { target: [0, 1.9, 0], distance: 7.4, view: 'front', best: [4.6, 2.5, 5.6], bestTarget: [0, 1.85, 0], follow: false },
  sources: ['USASF Cheer Safety Rules', 'AACCA Cheerleading Safety Manual']
};
export const EXT_TIMES = { T_LOAD, T_PREP, T_DIP, T_EXT, T_POP, T_CATCH, SOLE };
