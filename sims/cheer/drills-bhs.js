// Back handspring in 5 steps: back jumps to a mat stack, bridge hip drive, shoulder blocks,
// handstand snap-down rebound, then the handspring itself (back-handspring.js).
import { K, P, STAND } from './kit.js';
import { FLOOR } from './toe-touch.js';

export const CHEER_FIG = { shirt: '#0f1a2e', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#4a2f1d', bowColor: '#39ff6a' };
export const MAT = '#2f6bff', MAT2 = '#d7dce6';
const arms = (sh, el = 0) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const legs = (hip, knee, ankle = 0, abd = 3) => ({ hipL: [hip, abd, 0], hipR: [hip, abd, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });
const base = P(STAND, { hipL: [0, 3, 0], hipR: [0, 3, 0] });
export const feet = (z, from, to, extra = {}, w = 0.08) => [{ foot: 'L', pos: [w, z], from, to, yaw: 2, ...extra }, { foot: 'R', pos: [-w, z], from, to, yaw: -2, ...extra }];
export const hands = (z, from, to, y = 0, w = 0.17) => [{ hand: 'handL', at: [w, y, z], from, to }, { hand: 'handR', at: [-w, y, z], from, to }];
export { arms, legs, base };

// the shared opening of every back skill: set, arms swing down, sit, swing up
export const SIT = [
  K(0.0, [0, 0.95, 0], P(base, arms([176, 4, 0]))),
  K(0.22, [0, 0.95, 0], P(base, arms([176, 4, 0]))),
  K(0.4, [0, 0.82, -0.12], P(base, { pelvis: [20, 0, 0] }, legs(40, 48, 12), arms([40, 6, 0], 4))),
  K(0.56, [0, 0.66, -0.26], P(base, { pelvis: [26, 0, 0], spine: [4, 0, 0], neck: [-12, 0, 0] }, legs(66, 84, 22), arms([-48, 8, 0], 4))),
];

// ---- 1. back jump to a mat stack: sit, swing and jump back to land flat on the back ----
const STACK = { type: 'box', pos: [0, 0, -1.62], size: [1.4, 0.6, 2.0], color: MAT };
const backJump = {
  title: 'Back jump to a mat stack', sport: 'Cheer drill', duration: 2.0, environment: { ...FLOOR, fixtures: [STACK] }, figure: CHEER_FIG,
  summary: 'Sit back until balance tips behind the heels, swing the arms past the ears and jump back, landing flat on the back on a soft stack. It teaches the one thing a handspring needs first: the jump goes back, not up.',
  keyframes: [...SIT,
    K(0.66, [0, 0.76, -0.38], P(base, { pelvis: [6, 0, 0], chest: [-6, 0, 0] }, legs(34, 58, 12), arms([150, 6, 0]))),
    K(0.74, [0, 0.96, -0.5], P(base, { pelvis: [-30, 0, 0], spine: [-6, 0, 0], chest: [-6, 0, 0] }, legs(-4, 2, -30), arms([180, 4, 0]))),
    K(0.88, [0, 1.12, -0.98], P(base, { pelvis: [-66, 0, 0], spine: [-4, 0, 0] }, legs(-2, 2, -34), arms([180, 4, 0]))),
    K(1.02, [0, 0.74, -1.5], P(base, { pelvis: [-90, 0, 0] }, legs(0, 2, -30), arms([178, 4, 0]))),
    K(1.12, [0, 0.72, -1.5], P(base, { pelvis: [-90, 0, 0] }, legs(0, 2, -26), arms([176, 4, 0]))),
    K(2.0, [0, 0.72, -1.5], P(base, { pelvis: [-90, 0, 0] }, legs(0, 2, -20), arms([176, 4, 0]))),
  ],
  plants: [...feet(0, 0, 0.6), ...feet(0, 0.6, 0.72, { heel: 0, heelTo: 0.15 })],
  moments: [
    { t: 0.56, label: 'Sit', note: 'Hips back as if sitting into a chair; knees stay over the ankles, arms swing back.', key: true },
    { t: 0.74, label: 'Jump back', note: 'Arms by the ears as the legs drive. The hips go back toward the stack.', key: true },
    { t: 1.05, label: 'Flat on the back', note: 'Land flat and tight, arms by the ears. Landing on the bottom only means the jump went up instead of back.' },
  ],
  camera: { target: [0, 0.8, -0.7], distance: 4.8, view: 'side', best: [4.0, 1.5, 0.8], bestTarget: [0, 0.7, -0.7], follow: false },
};

// ---- 2. bridge hip drive: from lying on the back, push up into a bridge and drive the hips up ----
export const lieRoot = [0, 0.12, 0], lie = P(base, { pelvis: [-90, 0, 0] }, legs(70, 110, 10), arms([170, 6, 0], 118));
export const bridge = (h, extra = {}) => P(base, { pelvis: [-112, 0, 0], spine: [-16, 0, 0], chest: [-18, 0, 0], neck: [-24, 0, 0] }, legs(10, 80, 10), arms([178, 4, 0], 6), extra);
export const BRIDGE_HANDS = -0.66, BRIDGE_FEET = 0.5;
const hipDrive = {
  title: 'Bridge hip drive', sport: 'Cheer drill', duration: 4.2, environment: FLOOR, figure: CHEER_FIG,
  summary: 'Lying on the back with hands by the ears and feet flat, push up into a bridge and drive the hips high, shoulders open over the hands. Three reps. Strong hips and open shoulders are what carry a handspring over.',
  keyframes: [
    K(0, lieRoot, lie), K(0.4, lieRoot, lie),
    ...[0, 1.2, 2.4].flatMap(t0 => [
      K(t0 + 0.75, [0, 0.74, 0.02], bridge()), K(t0 + 1.05, [0, 0.78, -0.02], bridge({ pelvis: [-116, 0, 0] })),
      K(t0 + 1.45, [0, 0.14, 0], lie), K(t0 + 1.6, lieRoot, lie)]).filter(k => k.t <= 4.2),
  ],
  plants: [...feet(BRIDGE_FEET, 0, 4.2, {}, 0.12)],
  contacts: hands(BRIDGE_HANDS, 0, 4.2),
  moments: [
    { t: 0.3, label: 'Set', note: 'Lie on the back, feet flat near the hips, hands flat by the ears with the fingers pointing toward the feet.' },
    { t: 1.05, label: 'Drive', note: 'Push through hands and feet at once and drive the hips to the ceiling. Arms straight, shoulders pushed over the hands.', key: true },
    { t: 1.5, label: 'Lower', note: 'Tuck the chin and lower with control, back of the head never landing first.' },
  ],
  camera: { target: [0, 0.4, 0], distance: 3.8, view: 'side', best: [3.0, 1.4, 1.6], bestTarget: [0, 0.35, 0] },
};

// ---- 3. shoulder blocks: from a kneel, fall forward to straight arms and block back up ----
const kneel = (a, armsUp) => { // a = forward lean of the thighs; the knees stay on the floor and the shins flat
  const r = a * Math.PI / 180;
  return K(0, [0, 0.06 + 0.45 * Math.cos(r), 0.45 * Math.sin(r)], P(base, { pelvis: [a, 0, 0] }, legs(0, 90 - a, -60, 4), armsUp));
};
const at = (k, t) => ({ ...k, t });
const blocks = {
  title: 'Shoulder blocks', sport: 'Cheer drill', duration: 4.0, environment: FLOOR, figure: CHEER_FIG,
  summary: 'From a tall kneel, fall forward with the arms by the ears, catch on straight arms and push off the floor from the shoulders to spring back up. The block is the pop that turns a handspring into a fast snap-down.',
  keyframes: [
    at(kneel(0, arms([178, 4, 0])), 0), at(kneel(0, arms([178, 4, 0])), 0.3),
    ...[0, 1.25, 2.5].flatMap(t0 => [
      at(kneel(46, arms([180, 4, 0])), t0 + 0.6), at(kneel(70, arms([182, 4, 0])), t0 + 0.78),
      at(kneel(70, arms([186, 4, 0])), t0 + 0.86), at(kneel(26, arms([176, 4, 0])), t0 + 1.1), at(kneel(0, arms([176, 4, 0])), t0 + 1.25)]).filter(k => k.t <= 4.0),
  ],
  contacts: [0, 1.25, 2.5].flatMap(t0 => hands(1.02, t0 + 0.72, t0 + 0.9)),
  moments: [
    { t: 0.2, label: 'Tall kneel', note: 'Knees under the hips, body straight from knees to fingertips, arms by the ears.' },
    { t: 0.8, label: 'Catch', note: 'Fall as one straight piece and catch on locked arms, hands shoulder width.', key: true },
    { t: 0.95, label: 'Block', note: 'Push the floor away from the shoulders (not by bending the elbows) and spring back to the kneel.', key: true },
  ],
  camera: { target: [0, 0.4, 0.5], distance: 3.8, view: 'side', best: [3.0, 1.2, 2.2], bestTarget: [0, 0.35, 0.5] },
};

// ---- 4. handstand snap-down rebound ----
// kick up facing +Z, hands at +Z; the hips snap the legs back down to the start side, then rebound straight up
const HZ = 0.82;
const snap = {
  title: 'Handstand snap-down rebound', sport: 'Cheer drill', duration: 2.9, environment: FLOOR, figure: CHEER_FIG,
  summary: 'Kick to a tight handstand, then snap the legs down fast from the hips while the shoulders push off the floor, land with the feet together and rebound straight up. This is the second half of a back handspring, done the right way up.',
  keyframes: [
    K(0, [0, 0.95, 0], P(base, arms([178, 4, 0]))), K(0.3, [0, 0.95, 0], P(base, arms([178, 4, 0]))),
    // lunge: left foot forward
    K(0.6, [0, 0.86, 0.22], P(base, { pelvis: [8, 0, 0], hipL: [50, 2, 0], kneeL: [56, 0, 0], hipR: [-24, 2, 0], kneeR: [4, 0, 0] }, arms([178, 4, 0]))),
    K(0.82, [0, 0.92, 0.42], P(base, { pelvis: [78, 0, 0], hipL: [26, 2, 0], kneeL: [10, 0, 0], hipR: [-36, 2, 0], kneeR: [0, 0, 0] }, arms([180, 4, 0]))),
    K(1.0, [0, 1.1, 0.68], P(base, { pelvis: [150, 0, 0], hipL: [20, 2, 0], hipR: [-16, 2, 0] }, legs(0, 0, -40), { hipL: [20, 2, 0], hipR: [-16, 2, 0] }, arms([182, 4, 0]))),
    K(1.18, [0, 1.15, HZ - 0.04], P(base, { pelvis: [180, 0, 0] }, legs(0, 0, -40), arms([180, 4, 0]))),
    K(1.4, [0, 1.15, HZ - 0.04], P(base, { pelvis: [182, 0, 0] }, legs(0, 0, -40), arms([180, 4, 0]))),
    // snap: hips flex hard, legs whip down toward the start, shoulders block
    K(1.56, [0, 1.06, HZ - 0.26], P(base, { pelvis: [128, 0, 0], spine: [8, 0, 0] }, legs(58, 4, -24), arms([176, 4, 0]))),
    K(1.66, [0, 0.88, 0.42], P(base, { pelvis: [56, 0, 0], spine: [4, 0, 0] }, legs(40, 26, 0), arms([170, 4, 0]))),
    K(1.78, [0, 0.8, 0.36], P(base, { pelvis: [26, 0, 0] }, legs(40, 52, 16), arms([168, 4, 0]))),
    // rebound
    K(1.96, [0, 1.04, 0.32], P(base, legs(-2, 2, -40), arms([178, 4, 0]))),
    K(2.17, [0, 1.25, 0.3], P(base, legs(2, 4, -40), arms([178, 4, 0]))),
    K(2.38, [0, 1.02, 0.28], P(base, legs(8, 12, -20), arms([176, 4, 0]))),
    K(2.52, [0, 0.82, 0.28], P(base, { pelvis: [18, 0, 0] }, legs(40, 52, 16), arms([170, 4, 0]))),
    K(2.9, [0, 0.95, 0.28], P(base, arms([176, 4, 0]))),
  ],
  plants: [
    ...feet(0, 0, 0.42),
    { foot: 'L', pos: [0.08, 0.5], from: 0.5, to: 0.86, yaw: 2 }, { foot: 'R', pos: [-0.08, 0], from: 0.42, to: 0.74, yaw: -2, heel: 0, heelTo: 0.15 },
    ...feet(0.3, 1.68, 1.92), ...feet(0.3, 1.92, 1.98, { heel: 0, heelTo: 0.15 }), ...feet(0.28, 2.38, 2.9),
  ],
  contacts: hands(HZ, 0.96, 1.6),
  moments: [
    { t: 0.6, label: 'Lunge', note: 'Arms by the ears, step into a long lunge.' },
    { t: 1.3, label: 'Handstand', note: 'Stacked and tight: hands, shoulders, hips and feet in one line, shoulders pushed tall.', key: true },
    { t: 1.56, label: 'Snap', note: 'Hips flex hard and the legs whip down while the shoulders push off the floor.', key: true },
    { t: 1.8, label: 'Land', note: 'Feet together, chest up, arms still by the ears.' },
    { t: 2.17, label: 'Rebound', note: 'Bounce straight back up off the toes: the same pop that links a handspring to the next skill.', key: true },
  ],
  camera: { target: [0, 0.9, 0.4], distance: 4.4, view: 'side', best: [3.6, 1.5, 2.4], bestTarget: [0, 0.8, 0.4], follow: false },
};

export const BHS_DRILLS = [
  { id: 'bhs-1', stepTitle: 'Back jump to a mat stack', spec: backJump, cues: ['Sit until you tip back', 'Arms by the ears before the feet leave', 'Hips travel back, not up'] },
  { id: 'bhs-2', stepTitle: 'Bridge hip drive', spec: hipDrive, cues: ['Hands by the ears, fingers to the feet', 'Straight arms at the top', 'Shoulders open over the hands'] },
  { id: 'bhs-3', stepTitle: 'Shoulder blocks', spec: blocks, cues: ['Fall in one straight line', 'Locked elbows on the catch', 'Push from the shoulders, not the elbows'] },
  { id: 'bhs-4', stepTitle: 'Handstand snap-down rebound', spec: snap, cues: ['Tight, stacked handstand', 'Snap from the hips', 'Land and rebound straight up'] },
];
