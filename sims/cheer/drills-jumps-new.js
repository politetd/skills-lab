// Jump drills added from coaching reels theo saved (12/31): T-kicks, cowboy jump, plank toe touch, kneeling jump-ups.
// Hand-keyed like every other drill; the reels were a reference for the shapes and the rhythm only.
import { K, P, squatY } from './kit.js';
import { FLOOR, TOE_TOUCH, TOE_TIMES as TT } from './toe-touch.js';
import { CHEER_FIG, arms, legs, base, feet, hands } from './drills-bhs.js';
import { EXERCISES } from '../perf/exercises.js';

const FIG = { ...CHEER_FIG, fists: true };
const T_ARMS = arms([4, 92, 0]);

// 1. T-kicks: arms locked in a T, kick one straight leg up to the hand, alternate. Fast up, controlled down.
const stand = P(base, T_ARMS, { chest: [-3, 0, 0] });
const kick = s => P(stand, { pelvis: [0, 0, s === 'L' ? -5 : 5], ['hip' + s]: [14, 116, 62], ['knee' + s]: [2, 0, 0], ['ankle' + s]: [-50, 0, 0] });
const KN = 4, KE = 1.0, K0 = 0.6, kT = i => K0 + i * KE;
const tKicks = {
  title: 'T-kicks', sport: 'Cheer drill', duration: +(K0 + KN * KE + 0.5).toFixed(2), environment: FLOOR, figure: FIG,
  summary: 'Stand tall with the arms locked in a T and kick one straight leg up toward the hand, then the other. The leg goes up fast and comes down under control. It builds the speed and flexibility that put the legs level with the arms in a toe touch.',
  keyframes: [K(0, [0, 0.95, 0], stand), K(K0, [0, 0.95, 0], stand),
    ...Array.from({ length: KN }, (_, i) => { const s = i % 2 ? 'R' : 'L', t = kT(i), x = s === 'L' ? -0.03 : 0.03; return [K(t + 0.24, [x, 0.955, 0], kick(s)), K(t + 0.34, [x, 0.955, 0], kick(s)), K(t + 0.62, [0, 0.95, 0], stand), K(t + KE, [0, 0.95, 0], stand)]; }).flat()],
  plants: ['L', 'R'].flatMap(s => { const x = s === 'L' ? 0.08 : -0.08, out = []; let from = 0;
    for (let i = 0; i < KN; i++) if ((i % 2 ? 'R' : 'L') === s) { out.push({ foot: s, pos: [x, 0], from, to: kT(i) + 0.04, yaw: s === 'L' ? 3 : -3 }); from = kT(i) + 0.6; }
    out.push({ foot: s, pos: [x, 0], from, to: K0 + KN * KE + 0.5, yaw: s === 'L' ? 3 : -3 }); return out; }),
  moments: [{ t: 0.4, label: 'T', note: 'Feet together, arms in a sharp T, chest up. The arms do not move for the whole drill.' },
    { t: +(K0 + 0.26).toFixed(2), label: 'Kick', note: 'Kick a straight leg up to the hand: knee and toe turned up to the ceiling, standing leg straight, chest stays tall.', key: true },
    { t: +(K0 + 0.62).toFixed(2), label: 'Down', note: 'Bring the leg down with control and close the feet before the next kick. Fast up, controlled down.' }],
  camera: { target: [0, 1.0, 0], distance: 4.2, view: 'front', best: [1.4, 1.3, 4.0], bestTarget: [0, 1.0, 0] },
};

// 2. cowboy jump: the full jump prep into a wide tuck, knees out to the sides and up toward the armpits
const cowboyAir = { pelvis: [6, 0, 0], chest: [-4, 0, 0], hipL: [46, 98, 85], hipR: [46, 98, 85], kneeL: [128, 0, 0], kneeR: [128, 0, 0], ankleL: [-45, 0, 0], ankleR: [-45, 0, 0], ...T_ARMS };
const cowboy = {
  ...TOE_TOUCH, title: 'Cowboy jump', sport: 'Cheer drill',
  summary: 'The full jump prep (high V, clasp, whip, dip) into a cowboy jump: a tuck with the knees pulled wide and up toward the armpits, arms in a T. It teaches the hips to open wide at the top of the jump, the step between a tuck jump and a toe touch.',
  keyframes: TOE_TOUCH.keyframes.map(k => k.t > TT.T_OFF + 0.05 && k.t < TT.T_LAND - 0.12 ? { ...k, joints: { ...k.joints, ...Object.fromEntries(Object.entries(cowboyAir).map(([n, v]) => [n, v.slice()])) } } : k),
  moments: TOE_TOUCH.moments.map(m => m.label === 'Hit' ? { ...m, note: 'Knees snap wide and up toward the armpits, feet under the hips, arms in a T, chest up.' } : m),
};

// 3. plank toe touch: from a straight-arm plank, hop both feet wide up outside the hands, then back
const PL = EXERCISES.find(e => e.id === 'push-up').spec.keyframes[0];
const plank = P(PL.joints), PR = PL.root, HZ = 0.46, FZ = -0.9;
const wide = P(plank, { pelvis: [98, 0, 0], spine: [6, 0, 0], neck: [-30, 0, 0], hipL: [78, 48, 20], hipR: [78, 48, 20], kneeL: [10, 0, 0], kneeR: [10, 0, 0], ankleL: [20, 0, 0], ankleR: [20, 0, 0], shoulderL: [118, 8, 0], shoulderR: [118, 8, 0] });
const WR = [0, 0.66, 0.02], PN = 4, PE = 1.05, P0 = 0.5, pT = i => P0 + i * PE, PEND = +(P0 + PN * PE + 0.3).toFixed(2);
const fpl = (x, z, from, to) => [{ foot: 'L', pos: [x, z], from, to, yaw: x > 0.3 ? 30 : 0, heel: 0.1 }, { foot: 'R', pos: [-x, z], from, to, yaw: x > 0.3 ? -30 : 0, heel: 0.1 }];
const plankToe = {
  title: 'Plank toe touch', sport: 'Cheer drill', duration: PEND, environment: FLOOR, figure: FIG,
  summary: 'From a straight-arm plank, hop both feet wide and forward to land outside the hands in a straddle, then hop back to the plank. It trains the fast hip snap and the wide, straight legs of a toe touch with the hands on the floor.',
  keyframes: [K(0, PR, plank), K(P0, PR, plank),
    ...Array.from({ length: PN }, (_, i) => { const t = pT(i); return [K(t + 0.1, [0, 0.52, 0], P(plank, { pelvis: [78, 0, 0], hipL: [30, 16, 0], hipR: [30, 16, 0], kneeL: [24, 0, 0], kneeR: [24, 0, 0] })), K(t + 0.26, WR, wide), K(t + 0.56, WR, wide), K(t + 0.7, [0, 0.54, 0], P(plank, { pelvis: [80, 0, 0], hipL: [34, 18, 0], hipR: [34, 18, 0], kneeL: [20, 0, 0], kneeR: [20, 0, 0] })), K(t + 0.84, PR, plank), K(t + PE, PR, plank)]; }).flat()],
  plants: [...fpl(0.1, FZ, 0, pT(0) + 0.04), ...Array.from({ length: PN }, (_, i) => { const t = pT(i); return [...fpl(0.66, 0.2, t + 0.24, t + 0.58), ...fpl(0.1, FZ, t + 0.82, i === PN - 1 ? PEND : pT(i + 1) + 0.04)]; }).flat()],
  contacts: hands(HZ, 0, PEND, 0, 0.22),
  moments: [{ t: 0.3, label: 'Plank', note: 'Straight arms, shoulders over the hands, one line from head to heels.' },
    { t: +(P0 + 0.3).toFixed(2), label: 'Hop wide', note: 'Hop both feet wide and forward to land outside the hands. Legs as straight as you can, hips high, chest up between the arms.', key: true },
    { t: +(P0 + 0.86).toFixed(2), label: 'Back', note: 'Hop straight back to a tight plank. Quick off the floor both ways.' }],
  camera: { target: [0, 0.4, -0.1], distance: 3.8, view: 'side', best: [2.6, 1.5, 1.8], bestTarget: [0, 0.35, -0.1] },
};

// 4. kneeling jump-ups: from tall kneeling, swing the arms and jump to the feet, then stand
const kneel = P(base, legs(0, 92, -52), arms([10, 6, 0], 10));
const KR = [0, 0.5, 0], LAND_Z = 0.1, SQ = squatY(100);
const rep = t => [
  K(t, KR, kneel),
  // sit back and swing the arms behind
  K(t + 0.34, [0, 0.45, -0.07], P(base, { pelvis: [18, 0, 0], spine: [4, 0, 0] }, legs(34, 116, -52), arms([-46, 8, 0], 6))),
  // throw the arms up and drive the hips forward and up
  K(t + 0.5, [0, 0.58, 0.02], P(base, { pelvis: [-4, 0, 0], chest: [-6, 0, 0] }, legs(-6, 88, -40), arms([150, 6, 0], 0))),
  // in the air: knees pull through, feet come under the hips
  K(t + 0.62, [0, 0.7, 0.07], P(base, { pelvis: [12, 0, 0] }, legs(96, 128, 10), arms([150, 6, 0], 6))),
  // land in a deep squat, arms in front for balance
  K(t + 0.76, [0, SQ + 0.02, 0.08], P(base, { pelvis: [22, 0, 0], spine: [6, 0, 0], neck: [-12, 0, 0] }, legs(88, 104, 22), arms([84, 6, 0], 10))),
  K(t + 0.94, [0, SQ - 0.03, 0.08], P(base, { pelvis: [26, 0, 0], spine: [6, 0, 0], neck: [-14, 0, 0] }, legs(94, 112, 24), arms([80, 6, 0], 12))),
  K(t + 1.5, [0, 0.95, 0.1], P(base, arms([4, 5, 0], 6))),
];
// back down to the knees, one at a time
const down = t => [K(t, [0, 0.95, 0.1], P(base, arms([4, 5, 0], 6))),
  K(t + 0.5, [0, 0.62, 0.04], P(base, { pelvis: [8, 0, 0], hipL: [8, 3, 0], kneeL: [96, 0, 0], ankleL: [-40, 0, 0], hipR: [70, 3, 0], kneeR: [100, 0, 0] }, arms([10, 6, 0], 10))),
  K(t + 0.95, KR, kneel)];
const kneelUps = {
  title: 'Kneeling jump-ups', sport: 'Cheer drill', duration: 5.6, environment: FLOOR, figure: FIG,
  summary: 'Start tall on the knees. Swing the arms back, then throw them up and jump from the knees to the feet, landing in a squat before standing tall. With no bounce to help, it builds the fast hip drive and arm swing that lift a jump off the floor.',
  keyframes: [K(0, KR, kneel), ...rep(0.5), ...down(2.3), ...rep(3.45), K(5.6, [0, 0.95, 0.1], P(base, arms([4, 5, 0], 6)))],
  plants: [...feet(LAND_Z, 1.24, 2.34), { foot: 'R', pos: [-0.08, LAND_Z], from: 2.34, to: 3.1, yaw: -2 }, ...feet(LAND_Z, 4.19, 5.6)],
  moments: [{ t: 0.4, label: 'Tall kneel', note: 'Tall on the knees, hips over the knees, toes pointed behind you, chest up.' },
    { t: 0.84, label: 'Swing back', note: 'Sit the hips back a little and swing straight arms behind you.' },
    { t: 1.02, label: 'Jump', note: 'Throw the arms up hard and snap the hips forward. The feet come through under the hips.', key: true },
    { t: 1.28, label: 'Land', note: 'Land on both feet at once in a squat, chest up, then stand tall. Use a soft mat until the landing is easy.' }],
  camera: { target: [0, 0.7, 0], distance: 4.0, view: 'side', best: [3.0, 1.3, 2.2], bestTarget: [0, 0.65, 0] },
};

export const NEW_JUMP_DRILLS = [
  { id: 'toe-tkick', stepTitle: 'T-kicks', spec: tKicks, cues: ['Arms stay locked in a T', 'Straight leg up to the hand', 'Fast up, controlled down'] },
  { id: 'toe-kneelup', stepTitle: 'Kneeling jump-ups', spec: kneelUps, cues: ['Swing the arms back, then throw them up', 'Snap the hips forward', 'Land both feet together in a squat'] },
  { id: 'toe-plank', stepTitle: 'Plank toe touch', spec: plankToe, cues: ['Shoulders stay over the hands', 'Hop the feet wide outside the hands', 'Straight legs, quick off the floor'] },
  { id: 'toe-cowboy', stepTitle: 'Cowboy jump', spec: cowboy, cues: ['Same prep as a toe touch', 'Knees wide and up to the armpits', 'Snap the legs together to land'] },
];
