// Toe touch drills (straddle sit lifts, lying toe-touch snaps, tuck jump with the whip, toe touch off a panel mat)
// and back walkover drills (bridge rocks, bridge kickover, standing backbend to bridge, walkover over a barrel,
// back walkover). The full toe touch (toe-touch.js) finishes its progression.
import { K, P, arcY } from './kit.js';
import { FLOOR, TOE_TOUCH, TOE_TIMES as TT } from './toe-touch.js';
import { CHEER_FIG, MAT, MAT2, arms, legs, base, feet, hands, lie, lieRoot, bridge, BRIDGE_HANDS, BRIDGE_FEET } from './drills-bhs.js';

const FIG = { ...CHEER_FIG, fists: true };
const hold = (k, t) => ({ ...k, t: +t.toFixed(3) });
const reps = (n, t0, every, make) => Array.from({ length: n }, (_, i) => make(t0 + i * every)).flat();

// ---------------- toe touch ----------------
// 1. straddle sit leg lifts: hands on the floor in front, lift both straddled legs off the floor
const sitDown = P(base, { pelvis: [10, 0, 0], spine: [4, 0, 0] }, { hipL: [46, 98, 90], hipR: [46, 98, 90], kneeL: [0, 0, 0], kneeR: [0, 0, 0], ankleL: [-45, 0, 0], ankleR: [-45, 0, 0] }, arms([46, 12, 0], 10));
const sitUp = P(sitDown, { hipL: [38, 118, 90], hipR: [38, 118, 90] });
const straddleLifts = {
  title: 'Straddle sit leg lifts', sport: 'Cheer drill', duration: 4.4, environment: FLOOR, figure: FIG,
  summary: 'Sit tall in a wide straddle with the hands on the floor in front of the hips, then lift both straight legs off the floor and hold. It builds the hip-flexor strength that lifts the legs up to the arms in a toe touch.',
  keyframes: [K(0, [0, 0.12, 0], sitDown), K(0.4, [0, 0.12, 0], sitDown), ...reps(3, 0.4, 1.3, t => [K(t + 0.3, [0, 0.12, -0.01], sitUp), K(t + 0.85, [0, 0.12, -0.01], sitUp), K(t + 1.15, [0, 0.12, 0], sitDown)]), K(4.4, [0, 0.12, 0], sitDown)],
  contacts: hands(0.3, 0, 4.4, 0, 0.11),
  moments: [{ t: 0.3, label: 'Straddle sit', note: 'Sit tall, legs wide and straight, knees and toes up to the ceiling, hands flat in front of the hips.' },
    { t: 0.9, label: 'Lift', note: 'Lift both legs off the floor without leaning back. Hold for two counts, lower with control.', key: true }],
  camera: { target: [0, 0.3, 0.3], distance: 3.4, view: 'front', best: [2.2, 1.4, 2.4], bestTarget: [0, 0.25, 0.3] },
};

// 2. lying toe-touch snaps: on the back, arms in a T, snap the legs into the toe-touch straddle and back
const flat = P(base, { pelvis: [-90, 0, 0] }, legs(0, 0, -40), arms([0, 90, 0]));
const snapUp = P(flat, { hipL: [26, 58, 48], hipR: [26, 58, 48] });
const lyingSnaps = {
  title: 'Lying toe-touch snaps', sport: 'Cheer drill', duration: 4.2, environment: FLOOR, figure: FIG,
  summary: 'Lie on the back with the arms in a T and snap both legs into the toe-touch straddle, knees turned up toward the head, then snap them back together. On the floor you can feel the hip roll that puts the legs beside the body instead of in front of it.',
  keyframes: [K(0, lieRoot, flat), K(0.4, lieRoot, flat), ...reps(3, 0.4, 1.2, t => [K(t + 0.12, lieRoot, snapUp), K(t + 0.62, lieRoot, snapUp), K(t + 0.74, lieRoot, flat), K(t + 1.2, lieRoot, flat)])],
  moments: [{ t: 0.3, label: 'Set', note: 'Flat on the back, legs together, toes pointed, arms in a T.' },
    { t: 0.6, label: 'Snap', note: 'Snap the legs wide and up, rolling the hips so the knees face your head. Legs stay straight.', key: true },
    { t: 1.18, label: 'Together', note: 'Snap back together just as fast: the same snap-down that finishes a jump.' }],
  camera: { target: [0, 0.2, 0], distance: 3.6, view: 'overhead', best: [2.4, 2.2, 1.6], bestTarget: [0, 0.15, -0.1] },
};

// 3. tuck jump with the arm whip: the toe-touch prep, but the knees come to the chest
const tuckAir = { pelvis: [8, 0, 0], hipL: [118, 10, 0], hipR: [118, 10, 0], kneeL: [140, 0, 0], kneeR: [140, 0, 0], ankleL: [-45, 0, 0], ankleR: [-45, 0, 0], shoulderL: [18, 138, 0], shoulderR: [18, 138, 0], elbowL: [0, 0, 0], elbowR: [0, 0, 0] };
const tuckJump = {
  ...TOE_TOUCH, title: 'Tuck jump with the arm whip', sport: 'Cheer drill',
  summary: 'The full jump prep (high V, clasp, whip, dip) into a tuck jump: knees to the chest at the top, arms in a high V. It drills the timing of the whip and the height of the jump without the straddle.',
  keyframes: TOE_TOUCH.keyframes.map(k => k.t > TT.T_OFF + 0.05 && k.t < TT.T_LAND - 0.12 ? { ...k, joints: { ...k.joints, ...tuckAir } } : k),
  moments: TOE_TOUCH.moments.map(m => m.label === 'Hit' ? { ...m, note: 'Knees snap up to the chest at the top, toes pointed, arms in a high V, chest up.' } : m),
};

// 4. toe touch off a panel mat: the same jump from 40 cm up, landing on the floor in front: more time in the air
const PANEL = { type: 'box', pos: [0, 0, 0], size: [1.4, 0.4, 0.8], color: MAT };
const UP = 0.4, upT = Math.sqrt(2 * TT.RISE / 9.81), downT = Math.sqrt(2 * (TT.RISE + UP) / 9.81), AIR2 = upT + downT, dT = AIR2 - TT.AIR, FWD = 0.62;
const yOff = TOE_TOUCH.keyframes.find(k => Math.abs(k.t - TT.T_OFF) < 1e-3).root[1];
const y2 = arcY(TT.T_OFF, yOff + UP, TT.T_OFF + AIR2, yOff - 0.02);
const offPanel = {
  ...TOE_TOUCH, title: 'Toe touch off a panel mat', sport: 'Cheer drill', duration: +(TOE_TOUCH.duration + dT).toFixed(2),
  summary: 'The toe touch from the edge of a 40 cm panel mat, landing on the floor in front. The extra fall time lets the athlete feel the full hit and the snap-down before the feet arrive.',
  environment: { ...FLOOR, fixtures: [PANEL] },
  keyframes: TOE_TOUCH.keyframes.map(k => {
    if (k.t <= TT.T_OFF + 1e-3) return { ...k, root: [k.root[0], k.root[1] + UP, k.root[2]] };
    if (k.t < TT.T_LAND - 1e-3) { const u = (k.t - TT.T_OFF) / TT.AIR, t = TT.T_OFF + (u <= 0.5 ? u * 2 * upT : upT + (u - 0.5) * 2 * downT); return { ...k, t: +t.toFixed(3), root: [k.root[0], y2(t), k.root[2] + FWD * (t - TT.T_OFF) / AIR2] }; }
    return { ...k, t: +(k.t + dT).toFixed(3), root: [k.root[0], k.root[1], k.root[2] + FWD] };
  }),
  plants: TOE_TOUCH.plants.map(p => p.from >= TT.T_LAND - 1e-3 ? { ...p, from: +(p.from + dT).toFixed(3), to: +(p.to + dT).toFixed(3), pos: [p.pos[0], p.pos[1] + FWD] } : { ...p, y: UP }),
  moments: TOE_TOUCH.moments.map(m => m.t <= TT.T_OFF ? m : { ...m, t: +(m.t < TT.T_LAND - 0.12 ? TT.T_OFF + upT : m.t + dT).toFixed(3) }),
  camera: { ...TOE_TOUCH.camera, target: [0, 1.4, 0.3], bestTarget: [0, 1.4, 0.3] },
};

export const TOE_DRILLS = [
  { id: 'toe-1', stepTitle: 'Straddle sit leg lifts', spec: straddleLifts, cues: ['Sit tall, do not lean back', 'Knees and toes to the ceiling', 'Lift and hold two counts'] },
  { id: 'toe-2', stepTitle: 'Lying toe-touch snaps', spec: lyingSnaps, cues: ['Roll the hips so the knees face your head', 'Straight legs, pointed toes', 'Snap back together fast'] },
  { id: 'toe-3', stepTitle: 'Tuck jump with the arm whip', spec: tuckJump, cues: ['Whip on the count', 'Arms still rising at takeoff', 'Knees to the chest, chest up'] },
  { id: 'toe-4', stepTitle: 'Toe touch off a panel mat', spec: offPanel, cues: ['Same prep as on the floor', 'Hit at the top, then snap down', 'Land feet together'] },
];

// ---------------- back walkover ----------------
const BR = [0, 0.76, -0.02];
// 1. bridge rocks
const bridgeRocks = {
  title: 'Bridge rocks', sport: 'Cheer drill', duration: 5.2, environment: FLOOR, figure: CHEER_FIG,
  summary: 'Push up into a bridge, then rock the shoulders forward over the hands and back again with straight arms. A walkover needs the shoulders open past the hands; this is where that flexibility and strength come from.',
  keyframes: [K(0, lieRoot, lie), K(0.4, lieRoot, lie), K(1.1, BR, bridge()), K(1.5, BR, bridge()),
    ...reps(2, 1.5, 1.4, t => [K(t + 0.45, [0, 0.88, -0.16], bridge(0, { pelvis: [-116, 0, 0], neck: [-30, 0, 0] })), K(t + 0.75, [0, 0.88, -0.16], bridge(0, { pelvis: [-116, 0, 0], neck: [-30, 0, 0] })), K(t + 1.2, [0, 0.72, 0.08], bridge(0, { pelvis: [-104, 0, 0] })), K(t + 1.4, BR, bridge())]),
    K(4.7, [0, 0.14, 0], lie), K(5.2, lieRoot, lie)],
  plants: feet(BRIDGE_FEET, 0, 5.2, {}, 0.12), contacts: hands(BRIDGE_HANDS, 0, 5.2),
  moments: [{ t: 1.4, label: 'Bridge', note: 'Arms and legs straight-ish, hips high.' },
    { t: 2.1, label: 'Rock over', note: 'Push the shoulders past the hands, arms locked, eyes on the floor between the hands.', key: true },
    { t: 2.7, label: 'Rock back', note: 'Shift back over the feet without bending the arms. Two counts each way.' }],
  camera: { target: [0, 0.4, 0], distance: 3.8, view: 'side', best: [3.0, 1.4, 1.6], bestTarget: [0, 0.35, 0] },
};

// 2. bridge kickover: from a bridge, shoulders over the hands, one leg kicks over to a lunge
const kickover = {
  title: 'Bridge kickover', sport: 'Cheer drill', duration: 4.4, environment: FLOOR, figure: CHEER_FIG,
  summary: 'From a bridge, push the shoulders over the hands, lift one leg to the ceiling and kick it over the top while the other pushes off, landing in a lunge. It is the second half of a back walkover, from the floor up.',
  keyframes: [K(0, lieRoot, lie), K(0.3, lieRoot, lie), K(1.0, BR, bridge()), K(1.3, BR, bridge()),
    K(1.65, [0, 0.88, -0.16], bridge(0, { pelvis: [-118, 0, 0], neck: [-30, 0, 0] })),
    K(1.95, [0, 0.92, -0.26], bridge(0, { pelvis: [-124, 0, 0], neck: [-30, 0, 0], hipR: [40, 4, 0], kneeR: [0, 0, 0], ankleR: [-40, 0, 0] })),
    K(2.25, [0, 1.0, -0.5], P(base, { pelvis: [-168, 0, 0], spine: [-12, 0, 0], chest: [-12, 0, 0], neck: [-24, 0, 0] }, { hipR: [70, 4, 0], hipL: [-24, 4, 0], kneeL: [10, 0, 0], ankleL: [-30, 0, 0], ankleR: [-40, 0, 0] }, arms([180, 4, 0]))),
    K(2.45, [0, 1.06, -0.66], P(base, { pelvis: [-196, 0, 0], spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [-16, 0, 0] }, { hipR: [86, 4, 0], hipL: [-30, 4, 0], ankleL: [-40, 0, 0], ankleR: [-30, 0, 0] }, arms([180, 4, 0]))),
    K(2.75, [0, 0.97, -0.9], P(base, { pelvis: [-240, 0, 0], spine: [-4, 0, 0] }, { hipR: [64, 4, 0], kneeR: [6, 0, 0], hipL: [-28, 4, 0], ankleL: [-40, 0, 0] }, arms([182, 4, 0]))),
    K(2.9, [0, 0.93, -1.02], P(base, { pelvis: [-292, 0, 0] }, { hipR: [56, 4, 0], kneeR: [12, 0, 0], hipL: [-22, 4, 0], ankleL: [-40, 0, 0] }, arms([176, 4, 0]))),
    K(3.05, [0, 0.9, -1.08], P(base, { pelvis: [-332, 0, 0] }, { hipR: [30, 4, 0], kneeR: [20, 0, 0], hipL: [-20, 4, 0], ankleL: [-30, 0, 0] }, arms([174, 4, 0]))),
    K(3.4, [0, 0.9, -1.05], P(base, { pelvis: [-360, 0, 0], hipR: [-18, 4, 0], hipL: [34, 4, 0], kneeL: [20, 0, 0] }, arms([176, 4, 0]))),
    K(4.4, [0, 0.9, -1.05], P(base, { pelvis: [-360, 0, 0], hipR: [-18, 4, 0], hipL: [34, 4, 0], kneeL: [20, 0, 0] }, arms([176, 4, 0]))),
  ],
  plants: [{ foot: 'L', pos: [0.12, BRIDGE_FEET], from: 0, to: 2.3, yaw: 2 }, { foot: 'R', pos: [-0.12, BRIDGE_FEET], from: 0, to: 1.78, yaw: -2 },
    { foot: 'R', pos: [-0.1, -1.3], from: 2.72, to: 4.4, yaw: -2 }, { foot: 'L', pos: [0.1, -0.68], from: 3.3, to: 4.4, yaw: 2 }],
  contacts: hands(BRIDGE_HANDS, 0, 2.8),
  moments: [{ t: 1.3, label: 'Bridge', note: 'Push up to a strong bridge.' },
    { t: 1.65, label: 'Shoulders over', note: 'Rock the shoulders past the hands before anything else moves.', key: true },
    { t: 2.25, label: 'Kick', note: 'Lift one straight leg to the ceiling and kick it over the top while the other foot pushes off.', key: true },
    { t: 2.75, label: 'Land', note: 'The kicking foot lands first; the second leg comes down in front.' },
    { t: 3.5, label: 'Lunge', note: 'Finish in a lunge with the arms by the ears.' }],
  camera: { target: [0, 0.6, -0.3], distance: 4.4, view: 'side', best: [3.6, 1.4, 1.0], bestTarget: [0, 0.6, -0.3], follow: false },
};

// 3. standing backbend to a bridge
const backbend = {
  title: 'Standing backbend to bridge', sport: 'Cheer drill', duration: 3.8, environment: FLOOR, figure: CHEER_FIG,
  summary: 'From standing with the arms by the ears, push the hips forward and arch back slowly, eyes finding the floor, until the hands land in a bridge. Learn it with a spotter\'s hand under the back or walking the hands down a wall.',
  keyframes: [
    K(0, [0, 0.95, BRIDGE_FEET], P(base, arms([178, 4, 0]))), K(0.3, [0, 0.95, BRIDGE_FEET], P(base, arms([178, 4, 0]))),
    K(0.8, [0, 0.92, BRIDGE_FEET + 0.1], P(base, { pelvis: [-14, 0, 0], spine: [-18, 0, 0], chest: [-22, 0, 0], neck: [-26, 0, 0] }, legs(-14, 18, 10), arms([182, 4, 0]))),
    K(1.3, [0, 0.86, BRIDGE_FEET + 0.08], P(base, { pelvis: [-46, 0, 0], spine: [-24, 0, 0], chest: [-26, 0, 0], neck: [-30, 0, 0] }, legs(-16, 40, 14), arms([186, 4, 0]))),
    K(1.7, [0, 0.8, 0.22], P(base, { pelvis: [-88, 0, 0], spine: [-22, 0, 0], chest: [-24, 0, 0], neck: [-30, 0, 0] }, legs(-6, 66, 12), arms([186, 4, 0]))),
    K(2.0, BR, bridge()), K(3.8, BR, bridge()),
  ],
  plants: feet(BRIDGE_FEET, 0, 3.8, {}, 0.12), contacts: hands(BRIDGE_HANDS, 1.88, 3.8),
  moments: [{ t: 0.3, label: 'Tall', note: 'Feet hip width, arms by the ears.' },
    { t: 1.3, label: 'Arch', note: 'Hips push forward over the feet as the upper back arches; the head goes back last, eyes looking for the floor.', key: true },
    { t: 2.1, label: 'Bridge', note: 'Hands land flat, fingers toward the feet, and push to straight arms.', key: true }],
  camera: { target: [0, 0.6, 0], distance: 4.0, view: 'side', best: [3.2, 1.4, 1.6], bestTarget: [0, 0.55, 0] },
};

// 4 and 5. back walkover (over a barrel, then on the floor)
function walkover({ barrel = false } = {}) {
  const HZ = barrel ? -1.0 : -0.78, k = barrel ? 0.12 : 0; // the barrel moves the hands further back
  const arch = (p, extra) => P(base, { pelvis: [p, 0, 0], spine: [-22, 0, 0], chest: [-26, 0, 0], neck: [-28, 0, 0] }, extra, arms([186, 4, 0]));
  return [
    K(0, [0, 0.95, 0], P(base, arms([178, 4, 0]))), K(0.3, [0, 0.95, 0], P(base, arms([178, 4, 0]))),
    // the right leg lifts in front as the chest lifts and the arms reach back
    K(0.7, [0, 0.95, 0.03], P(base, { pelvis: [-6, 0, 0], chest: [-12, 0, 0], neck: [-8, 0, 0], hipR: [70, 2, 0], ankleR: [-40, 0, 0] }, arms([182, 4, 0]))),
    // the hips push forward and the back arches in a smooth curve, head going back last, eyes finding the floor
    K(0.95, [0, 0.94, 0.12], P(base, { pelvis: [-22, 0, 0], spine: [-14, 0, 0], chest: [-18, 0, 0], neck: [-14, 0, 0], hipL: [-18, 2, 0], hipR: [78, 2, 0], ankleR: [-40, 0, 0] }, arms([184, 4, 0]))),
    K(1.15, [0, 0.9, 0.12], arch(-56, { hipL: [-28, 2, 0], kneeL: [8, 0, 0], hipR: [82, 2, 0], ankleR: [-40, 0, 0] })),
    K(1.32, [0, 0.84, -0.02 - k], arch(-96, { hipL: [-24, 2, 0], kneeL: [14, 0, 0], hipR: [86, 2, 0], ankleR: [-40, 0, 0] })),
    K(1.46, [0, 0.84, -0.16 - k], arch(-126, { hipL: [-20, 2, 0], kneeL: [16, 0, 0], hipR: [90, 2, 0], ankleR: [-40, 0, 0] })),
    // through the split handstand, shoulders over the hands
    K(1.72, [0, 1.0, HZ + 0.08], P(base, { pelvis: [-186, 0, 0], spine: [-14, 0, 0], chest: [-14, 0, 0], neck: [-22, 0, 0] }, { hipR: [92, 2, 0], hipL: [-36, 2, 0], ankleL: [-40, 0, 0], ankleR: [-30, 0, 0] }, arms([182, 4, 0]))),
    // the lead leg reaches for the floor while the hands stay down and the back stays arched
    K(1.96, [0, 0.95, HZ - 0.18], P(base, { pelvis: [-226, 0, 0], spine: [-16, 0, 0], chest: [-18, 0, 0], neck: [-18, 0, 0] }, { hipR: [80, 2, 0], kneeR: [4, 0, 0], hipL: [-34, 2, 0], ankleL: [-40, 0, 0], ankleR: [-20, 0, 0] }, arms([184, 4, 0]))),
    K(2.14, [0, 0.9, HZ - 0.28], P(base, { pelvis: [-244, 0, 0], spine: [-20, 0, 0], chest: [-24, 0, 0], neck: [-20, 0, 0] }, { hipR: [72, 2, 0], kneeR: [8, 0, 0], hipL: [-26, 2, 0], ankleL: [-40, 0, 0] }, arms([184, 4, 0]))),
    // hands push off; the chest comes up last, through the arch, as the second leg comes down in front
    K(2.4, [0, 0.9, HZ - 0.36], P(base, { pelvis: [-282, 0, 0], spine: [-18, 0, 0], chest: [-20, 0, 0], neck: [-12, 0, 0] }, { hipR: [58, 2, 0], kneeR: [14, 0, 0], hipL: [-20, 2, 0], ankleL: [-36, 0, 0] }, arms([180, 4, 0]))),
    K(2.66, [0, 0.9, HZ - 0.4], P(base, { pelvis: [-322, 0, 0], spine: [-8, 0, 0], chest: [-8, 0, 0] }, { hipR: [34, 2, 0], kneeR: [20, 0, 0], hipL: [-16, 2, 0], ankleL: [-30, 0, 0] }, arms([176, 4, 0]))),
    K(2.95, [0, 0.9, HZ - 0.38], P(base, { pelvis: [-356, 0, 0], hipR: [-10, 2, 0], hipL: [30, 2, 0], kneeL: [18, 0, 0] }, arms([176, 4, 0]))),
    K(3.6, [0, 0.9, HZ - 0.38], P(base, { pelvis: [-360, 0, 0], hipR: [-18, 2, 0], hipL: [34, 2, 0], kneeL: [20, 0, 0] }, arms([176, 4, 0]))),
  ].map(x => x);
}
const woPlants = HZ => [{ foot: 'L', pos: [0.08, 0], from: 0, to: 1.58, yaw: 2 }, { foot: 'R', pos: [-0.08, 0], from: 0, to: 0.5, yaw: -2 },
  { foot: 'R', pos: [-0.09, HZ - 0.62], from: 2.08, to: 3.6, yaw: -2 }, { foot: 'L', pos: [0.09, HZ - 0.1], from: 2.85, to: 3.6, yaw: 2 }];
const woMoments = [
  { t: 0.7, label: 'Leg up', note: 'Arms by the ears, one straight leg lifts in front.' },
  { t: 1.1, label: 'Arch', note: 'Push the hips forward over the standing foot and arch through the upper back, eyes finding the floor.', key: true },
  { t: 1.45, label: 'Hands', note: 'Hands reach the floor with straight arms while the front leg keeps rising.', key: true },
  { t: 1.75, label: 'Split', note: 'Pass through a split handstand, shoulders over the hands.' },
  { t: 2.14, label: 'Step down', note: 'The lead foot lands first while the hands are still down; push off the floor and the chest comes up last, through the arch.' },
  { t: 2.8, label: 'Lunge', note: 'Finish in a lunge with the arms by the ears.' },
];
const BARREL = { type: 'barrel', pos: [0, 0, -0.5], height: 0.6, width: 1.2, color: MAT2 };
const overBarrel = {
  title: 'Back walkover over a barrel', sport: 'Cheer drill', duration: 3.6, environment: { ...FLOOR, fixtures: [BARREL] }, figure: CHEER_FIG,
  summary: 'The full walkover with a barrel behind the back. The barrel supports the arch and shows the athlete how far back the hands go, so the shape can be learned before the strength is all there.',
  keyframes: walkover({ barrel: true }), plants: woPlants(-1.0), contacts: hands(-1.0, 1.38, 2.34), moments: woMoments,
  camera: { target: [0, 0.7, -0.6], distance: 4.6, view: 'side', best: [3.8, 1.5, 0.6], bestTarget: [0, 0.7, -0.6], follow: false },
};
const walkoverSpec = {
  title: 'Back walkover', sport: 'Cheer', duration: 3.6, environment: FLOOR, figure: CHEER_FIG,
  summary: 'A back walkover: one leg lifts, the hips push forward as the back arches, the hands reach the floor, and the legs pass over one at a time through a split handstand to land in a lunge. Slow and controlled the whole way.',
  keyframes: walkover(), plants: woPlants(-0.78), contacts: hands(-0.78, 1.38, 2.34), moments: woMoments,
  camera: { target: [0, 0.7, -0.5], distance: 4.6, view: 'side', best: [3.8, 1.5, 0.6], bestTarget: [0, 0.7, -0.5], follow: false },
};

export const WALKOVER_DRILLS = [
  { id: 'wo-1', stepTitle: 'Bridge rocks', spec: bridgeRocks, cues: ['Straight arms', 'Shoulders past the hands', 'Eyes between the hands'] },
  { id: 'wo-2', stepTitle: 'Bridge kickover', spec: kickover, cues: ['Shoulders over first', 'Kick a straight leg', 'Land in a lunge'] },
  { id: 'wo-3', stepTitle: 'Standing backbend to bridge', spec: backbend, cues: ['Hips forward over the feet', 'Arch the upper back', 'Head goes back last'] },
  { id: 'wo-4', stepTitle: 'Back walkover over a barrel', spec: overBarrel, cues: ['Lift the leg first', 'Let the barrel take the arch', 'Lead foot lands first'] },
  { id: 'wo-5', stepTitle: 'Back walkover', spec: walkoverSpec, cues: ['Slow and controlled', 'Straight arms on the floor', 'Finish in a lunge'] },
];
