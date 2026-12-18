// Standing tuck in 5 drills: arm-swing jump to a panel stack, tuck rocks (candlesticks),
// backward roll down a cheese mat, standing tuck off a panel mat, standing tuck.
import { K, P, arcY } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { CHEER_FIG, MAT, MAT2, arms, legs, base, feet, hands } from './drills-bhs.js';

// the tuck itself: dip, swing, jump straight up, tuck, rotate back, open, land. y0 = floor under the start,
// y1 = floor under the landing, z1 = landing spot. Returns keyframes from t0.
export function tuck(t0, { y0 = 0, y1 = 0, z1 = -0.35, rise = 0.46, layout = false } = {}) {
  const T_OFF = t0 + 0.72, yOff = y0 + 1.02, yLand = y1 + 0.88, top = yOff + rise;
  const up = Math.sqrt(2 * rise / 9.81), down = Math.sqrt(2 * (top - yLand) / 9.81), T_LAND = T_OFF + up + down;
  const y = arcY(T_OFF, yOff, T_LAND, yLand), z = u => -0.05 + (z1 + 0.05) * u, A = T_LAND - T_OFF, at = u => T_OFF + A * u;
  const tight = (p) => P(base, { pelvis: [p, 0, 0], spine: [10, 0, 0], chest: [8, 0, 0], neck: [10, 0, 0] }, legs(128, 140, -30, 8), arms([70, 14, 0], 70));
  // a layout keeps the body straight (a slight arch) instead of tucking; the arms stay by the ears or come to the sides
  const shape = layout ? (p) => P(base, { pelvis: [p, 0, 0], spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [-6, 0, 0] }, legs(-4, 2, -40, 3), arms([20, 10, 0], 6)) : tight;
  return { T_OFF, T_LAND, top, keys: [
    K(t0, [0, y0 + 0.95, 0], P(base, arms([176, 4, 0]))),
    K(t0 + 0.25, [0, y0 + 0.95, 0], P(base, arms([176, 4, 0]))),
    K(t0 + 0.42, [0, y0 + 0.8, -0.06], P(base, { pelvis: [24, 0, 0] }, legs(46, 56, 16), arms([30, 6, 0], 4))),
    K(t0 + 0.56, [0, y0 + 0.66, -0.1], P(base, { pelvis: [32, 0, 0], neck: [-12, 0, 0] }, legs(76, 92, 24), arms([-50, 8, 0], 4))),
    K(t0 + 0.66, [0, y0 + 0.84, -0.06], P(base, { pelvis: [14, 0, 0] }, legs(30, 44, 10), arms([140, 6, 0]))),
    K(T_OFF, [0, yOff, -0.05], P(base, { pelvis: [-8, 0, 0], chest: [-4, 0, 0] }, legs(-2, 2, -40), arms([180, 4, 0]))),
    // the knees come up to the chest at the top of the jump; the rotation goes on in the tuck
    K(at(0.25), [0, y(at(0.25)), z(0.2)], layout ? P(base, { pelvis: [-34, 0, 0], spine: [-8, 0, 0], chest: [-8, 0, 0] }, legs(-4, 2, -40), arms([176, 6, 0])) : P(base, { pelvis: [-22, 0, 0] }, legs(86, 104, -36, 6), arms([150, 10, 0], 30))),
    K(at(0.42), [0, y(at(0.42)), z(0.4)], shape(-120)),
    K(at(0.62), [0, y(at(0.62)), z(0.62)], shape(-230)),
    // open: legs shoot down to the floor, chest comes up
    K(at(0.82), [0, y(at(0.82)), z(0.85)], P(base, { pelvis: [-310, 0, 0] }, legs(60, 50, -10), arms([90, 14, 0], 10))),
    K(T_LAND, [0, yLand, z1 + 0.04], P(base, { pelvis: [-340, 0, 0] }, legs(30, 34, 10), arms([150, 8, 0], 4))),
    K(T_LAND + 0.14, [0, y1 + 0.74, z1 + 0.08], P(base, { pelvis: [-336, 0, 0] }, legs(60, 70, 22), arms([160, 6, 0], 4))),
    K(T_LAND + 0.6, [0, y1 + 0.95, z1], P(base, { pelvis: [-360, 0, 0] }, arms([176, 4, 0]))),
    K(T_LAND + 1.0, [0, y1 + 0.95, z1], P(base, { pelvis: [-360, 0, 0] }, arms([176, 4, 0]))),
  ] };
}
const tuckMoments = (T, extra) => [
  { t: 0.56, label: 'Dip', note: 'Arms swing down and back as the knees bend: a quick dip, not a deep squat.' },
  { t: T.T_OFF, label: 'Jump up', note: 'Arms finish by the ears as the legs straighten. The jump goes straight UP: a tuck needs height, not distance.', key: true },
  { t: T.T_OFF + (T.T_LAND - T.T_OFF) * 0.42, label: 'Tuck', note: 'At the top, pull the knees to the chest and grab the shins. A tight tuck spins fast.', key: true },
  { t: T.T_OFF + (T.T_LAND - T.T_OFF) * 0.82, label: 'Open', note: 'Spot the floor and shoot the legs down under the hips.' },
  { t: T.T_LAND + 0.14, label: 'Land', note: 'Feet together, knees soft, chest up, arms up.' }, ...(extra || []),
];

// ---- 1. arm-swing jump up onto a panel stack ----
const STACK1 = { type: 'box', pos: [0, 0, -0.8], size: [1.4, 0.4, 0.8], color: MAT };
const T1 = 0.72, y1 = arcY(T1, 1.02, T1 + 0.5, 0.4 + 0.9);
const jumpUp = {
  title: 'Arm-swing jump to a panel stack', sport: 'Cheer drill', duration: 2.0, environment: { ...FLOOR, fixtures: [STACK1] }, figure: CHEER_FIG,
  summary: 'Swing, jump straight up as high as possible and land on your feet on a stack just behind you. It trains the tall, straight-up jump with the arms finishing by the ears that every standing tuck is built on.',
  keyframes: [...tuck(0).keys.slice(0, 6),
    K(T1 + 0.25, [0, y1(T1 + 0.25), -0.4], P(base, legs(6, 8, -36), arms([180, 4, 0]))),
    K(T1 + 0.42, [0, y1(T1 + 0.42), -0.68], P(base, legs(24, 30, -14), arms([170, 4, 0]))),
    K(T1 + 0.5, [0, 1.3, -0.72], P(base, { pelvis: [8, 0, 0] }, legs(30, 36, 8), arms([160, 4, 0]))),
    K(T1 + 0.66, [0, 1.12, -0.74], P(base, { pelvis: [24, 0, 0] }, legs(62, 74, 22), arms([150, 6, 0]))),
    K(2.0, [0, 1.35, -0.72], P(base, arms([176, 4, 0]))),
  ],
  plants: [...feet(0, 0, 0.6), ...feet(0, 0.6, 0.7, { heel: 0, heelTo: 0.15 }), ...feet(-0.72, T1 + 0.5, 2.0, { y: 0.4 })],
  moments: [
    { t: 0.56, label: 'Dip', note: 'Arms swing back as the knees bend.' },
    { t: T1, label: 'Jump', note: 'Arms finish by the ears as the feet leave. Straight up, eyes forward.', key: true },
    { t: T1 + 0.25, label: 'Top', note: 'Tall and tight at the top, arms still by the ears.', key: true },
    { t: T1 + 0.66, label: 'Land', note: 'Land on the stack with the feet together and knees soft.' },
  ],
  camera: { target: [0, 1.0, -0.3], distance: 4.6, view: 'side', best: [3.8, 1.6, 1.8], bestTarget: [0, 1.0, -0.3], follow: false },
};

// ---- 2. tuck rocks (candlesticks): rock back to the shoulders in a tight tuck, rock up to the feet ----
const sitTuck = P(base, { pelvis: [-20, 0, 0], spine: [16, 0, 0], chest: [10, 0, 0], neck: [12, 0, 0] }, legs(128, 140, -20, 6), arms([62, 16, 0], 80));
const backTuck = P(base, { pelvis: [-128, 0, 0], spine: [16, 0, 0], chest: [12, 0, 0], neck: [16, 0, 0] }, legs(130, 140, -30, 6), arms([62, 16, 0], 80));
const crouch = P(base, { pelvis: [30, 0, 0], spine: [6, 0, 0] }, legs(110, 128, 30), arms([150, 8, 0], 4));
const rocks = {
  title: 'Tuck rocks (candlesticks)', sport: 'Cheer drill', duration: 5.0, environment: FLOOR, figure: CHEER_FIG,
  summary: 'From a squat, sit and rock back to the shoulders in a tight tuck, knees to the chest, then rock forward to stand up with the arms up. It teaches the tuck shape and the backward rotation with zero height.',
  keyframes: [
    K(0, [0, 0.95, 0], P(base, arms([176, 4, 0]))), K(0.3, [0, 0.95, 0], P(base, arms([176, 4, 0]))),
    ...[0, 2.1].flatMap(t0 => [
      K(t0 + 0.65, [0, 0.5, -0.05], crouch),
      K(t0 + 0.9, [0, 0.14, -0.15], sitTuck),
      K(t0 + 1.2, [0, 0.22, -0.32], backTuck),
      K(t0 + 1.32, [0, 0.22, -0.32], backTuck),
      K(t0 + 1.6, [0, 0.14, -0.15], sitTuck),
      K(t0 + 1.82, [0, 0.5, -0.05], crouch),
      K(t0 + 2.1, [0, 0.95, 0], P(base, arms([176, 4, 0]))),
    ]),
    K(5.0, [0, 0.95, 0], P(base, arms([176, 4, 0]))),
  ],
  plants: [...feet(0.08, 0, 0.78), ...feet(0.08, 1.75, 2.88), ...feet(0.08, 3.85, 5.0)],
  moments: [
    { t: 0.65, label: 'Squat', note: 'Squat down with the arms up.' },
    { t: 1.25, label: 'Rock back', note: 'Round the back and rock onto the shoulders with the knees to the chest, hands on the shins. Chin tucked.', key: true },
    { t: 1.82, label: 'Rock up', note: 'Rock forward with the knees tight and stand straight up without using the hands.', key: true },
  ],
  camera: { target: [0, 0.45, -0.1], distance: 3.6, view: 'side', best: [3.0, 1.2, 1.6], bestTarget: [0, 0.4, -0.1] },
};

// ---- 3. backward roll down a cheese mat ----
const WL = 1.6, WH = 0.5, h = z => Math.max(0, WH * (z + WL / 2) / WL); // the wedge rises toward +Z
const roll = {
  title: 'Backward roll down a cheese mat', sport: 'Cheer drill', duration: 2.6, environment: { ...FLOOR, fixtures: [{ type: 'wedge', pos: [0, 0, 0], size: [1.2, WH, WL], color: MAT2 }] }, figure: CHEER_FIG,
  summary: 'Sit at the top of an incline mat and roll backward down it, hands by the ears pushing the mat away, and land on the feet. The slope gives free rotation, so the athlete feels going all the way over backward in a tuck.',
  keyframes: [
    K(0, [0, h(0.58) + 0.5, 0.46], P(base, { pelvis: [30, 0, 0] }, legs(110, 128, 26), arms([90, 10, 0], 10))),
    K(0.3, [0, h(0.58) + 0.5, 0.46], P(base, { pelvis: [30, 0, 0] }, legs(110, 128, 26), arms([160, 10, 0], 136))),
    K(0.55, [0, h(0.3) + 0.13, 0.3], P(base, { pelvis: [-18, 0, 0], spine: [16, 0, 0], neck: [14, 0, 0] }, legs(128, 140, -20), arms([160, 12, 0], 136))),
    K(0.8, [0, h(0.0) + 0.18, 0.02], P(base, { pelvis: [-120, 0, 0], spine: [16, 0, 0], chest: [12, 0, 0], neck: [18, 0, 0] }, legs(130, 140, -30), arms([170, 12, 0], 130))),
    K(1.02, [0, h(-0.35) + 0.36, -0.33], P(base, { pelvis: [-205, 0, 0], spine: [14, 0, 0], chest: [10, 0, 0], neck: [18, 0, 0] }, legs(126, 136, -30), arms([176, 10, 0], 60))),
    K(1.2, [0, 0.42, -0.72], P(base, { pelvis: [-280, 0, 0], spine: [8, 0, 0] }, legs(110, 128, 10), arms([178, 8, 0], 10))),
    K(1.36, [0, 0.5, -0.9], P(base, { pelvis: [-330, 0, 0] }, legs(110, 128, 26), arms([170, 8, 0], 4))),
    K(1.85, [0, 0.95, -0.95], P(base, { pelvis: [-360, 0, 0] }, arms([176, 4, 0]))),
    K(2.6, [0, 0.95, -0.95], P(base, { pelvis: [-360, 0, 0] }, arms([176, 4, 0]))),
  ],
  plants: [...feet(0.62, 0, 0.42, { y: h(0.62) }), ...feet(-1.0, 1.26, 2.6)],
  contacts: hands(-0.5, 0.9, 1.12, h(-0.5) + 0.02),
  moments: [
    { t: 0.3, label: 'Hands ready', note: 'Squat at the top facing up the mat, hands by the ears with the palms up, fingers back.' },
    { t: 0.8, label: 'Roll', note: 'Sit and roll straight back in a tight tuck, chin to the chest.', key: true },
    { t: 1.02, label: 'Push', note: 'Hands hit the mat by the ears and push it away so the head clears.', key: true },
    { t: 1.36, label: 'Feet', note: 'Land on the feet at the bottom and stand with the arms up.' },
  ],
  camera: { target: [0, 0.45, -0.2], distance: 4.0, view: 'side', best: [3.4, 1.4, 1.2], bestTarget: [0, 0.4, -0.2], follow: false },
};

// ---- 4. standing tuck off a panel mat ----
const PANEL = { type: 'box', pos: [0, 0, 0], size: [1.4, 0.4, 0.9], color: MAT };
const T4 = tuck(0, { y0: 0.4, y1: 0, z1: -0.75, rise: 0.4 });
const offPanel = {
  title: 'Standing tuck off a panel mat', sport: 'Cheer drill', duration: +(T4.T_LAND + 1.0).toFixed(2), environment: { ...FLOOR, fixtures: [PANEL] }, figure: CHEER_FIG,
  summary: 'The full tuck from the edge of a raised panel mat. The extra height buys more time in the air to finish the rotation, so it is the step between the drills and the tuck on the floor. Spotted.',
  keyframes: T4.keys,
  plants: [...feet(0.1, 0, 0.6, { y: 0.4 }), ...feet(0.1, 0.6, T4.T_OFF - 0.02, { y: 0.4, heel: 0, heelTo: 0.15 }), ...feet(-0.75, T4.T_LAND, T4.T_LAND + 1.0)],
  moments: tuckMoments(T4),
  camera: { target: [0, 1.1, -0.3], distance: 4.8, view: 'side', best: [4.0, 1.6, 1.6], bestTarget: [0, 1.0, -0.3], follow: false },
};

// ---- 5. standing tuck ----
const T5 = tuck(0);
const standing = {
  title: 'Standing tuck', sport: 'Cheer', duration: +(T5.T_LAND + 1.0).toFixed(2), environment: FLOOR, figure: CHEER_FIG,
  summary: 'A standing back tuck on the floor: dip and swing, jump straight up with the arms by the ears, pull the knees to the chest at the top, spot the floor and open to land just behind the start.',
  keyframes: T5.keys,
  plants: [...feet(0, 0, 0.6), ...feet(0, 0.6, T5.T_OFF - 0.02, { heel: 0, heelTo: 0.15 }), ...feet(-0.35, T5.T_LAND, T5.T_LAND + 1.0)],
  moments: tuckMoments(T5),
  camera: { target: [0, 1.1, -0.15], distance: 4.6, view: 'side', best: [3.8, 1.6, 1.8], bestTarget: [0, 1.0, -0.15], follow: false },
};

export const TUCK_DRILLS = [
  { id: 'tuck-1', stepTitle: 'Arm-swing jump to a panel stack', spec: jumpUp, cues: ['Arms finish by the ears', 'Jump straight up, not back', 'Land soft on the stack'] },
  { id: 'tuck-2', stepTitle: 'Tuck rocks (candlesticks)', spec: rocks, cues: ['Knees to the chest', 'Chin tucked', 'Rock up without the hands'] },
  { id: 'tuck-3', stepTitle: 'Backward roll down a cheese mat', spec: roll, cues: ['Hands by the ears, palms up', 'Push the mat away', 'Stay round and tight'] },
  { id: 'tuck-4', stepTitle: 'Standing tuck off a panel mat', spec: offPanel, cues: ['Jump up before you tuck', 'Pull the knees to the chest', 'Spot the floor and open'] },
  { id: 'tuck-5', stepTitle: 'Standing tuck', spec: standing, cues: ['Height first', 'Tight tuck at the top', 'Land feet together'] },
];
