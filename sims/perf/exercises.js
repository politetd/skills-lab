// Cheer Society performance exercises: each one a short 3D demo (a few reps) plus what the program builder needs:
// focus areas, the equipment it uses, how it is dosed (reps, a timed hold or power reps) and coaching cues.
// Frame as in every spec: the athlete faces +Z, their left is +X, metres, Y up.
import { K, P, STAND, squatY } from '../cheer/kit.js';
import { PERF_FIGURE, GYM } from '../cheer/vertical-jump.js';

const FIG = { ...PERF_FIGURE, fists: true };
const arms = (sh, el = 8, shR = sh, elR = el) => ({ shoulderL: sh, shoulderR: shR, elbowL: [el, 0, 0], elbowR: [elR, 0, 0] });
const legs = (hip, knee, ankle = 0, abd = 6) => ({ hipL: [hip, abd, 0], hipR: [hip, abd, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });
const base = P(STAND, { hipL: [0, 6, 0], hipR: [0, 6, 0] });
const feet = (from, to, w = 0.14, z = 0, extra = {}) => [{ foot: 'L', pos: [w, z], from, to, yaw: 8, ...extra }, { foot: 'R', pos: [-w, z], from, to, yaw: -8, ...extra }];
const hands = (z, from, to, y = 0, w = 0.2) => [{ hand: 'handL', at: [w, y, z], from, to }, { hand: 'handR', at: [-w, y, z], from, to }];
/** n reps of A -> B -> A: `down` seconds to B, `hold` there, `up` back, `rest` at A. Starts with a short hold at A. */
function reps(n, A, B, { down = 0.9, hold = 0.15, up = 0.7, rest = 0.35, lead = 0.4 } = {}) {
  const out = [{ ...A, t: 0 }, { ...A, t: lead }]; let t = lead;
  for (let i = 0; i < n; i++) { t += down; out.push({ ...B, t }); if (hold) { t += hold; out.push({ ...B, t }); } t += up; out.push({ ...A, t }); if (rest) { t += rest; out.push({ ...A, t }); } }
  return { keys: out.map(k => ({ ...k, t: +k.t.toFixed(3) })), end: t };
}
const kp = (root, joints, more) => ({ root, joints, ...more }); // a pose without a time; reps() adds it
const spec = (o) => ({ sport: 'Performance', environment: GYM, figure: FIG, camera: { target: [0, 0.9, 0], distance: 4.0, view: 'side', best: [3.0, 1.5, 2.6], bestTarget: [0, 0.8, 0] }, ...o });

// ---------------- legs ----------------
const SQ_TOP = kp([0, 0.95, 0], P(base, arms([0, 8, 0])));
const SQ_BOT = kp([0, squatY(105) + 0.02, -0.16], P(base, { pelvis: [38, 0, 0], spine: [4, 0, 0], neck: [-18, 0, 0] }, legs(100, 105, 26, 10), arms([86, 10, 0], 4)));
const sq = reps(3, SQ_TOP, SQ_BOT);
const bwSquat = spec({ title: 'Bodyweight squat', duration: sq.end, keyframes: sq.keys, plants: feet(0, sq.end, 0.15),
  summary: 'Feet about shoulder width, sit the hips back and down until the thighs are level with the floor, arms reaching forward for balance, then stand tall.',
  moments: [{ t: 1.3, label: 'Bottom', note: 'Thighs level with the floor, knees out over the toes, chest up, heels down.', key: true }] });

const GOB = arms([30, 18, -30], 138);
const gq = reps(3, kp([0, 0.95, 0], P(base, GOB)), kp([0, squatY(110) + 0.02, -0.14], P(base, { pelvis: [30, 0, 0], neck: [-12, 0, 0] }, legs(104, 110, 28, 12), GOB)));
const goblet = spec({ title: 'Goblet squat', duration: gq.end, keyframes: gq.keys, plants: feet(0, gq.end, 0.16),
  gear: [{ type: 'kettlebell', hand: 'handR', weight: 0.8 }], contacts: [{ hand: 'handL', on: 'handR', from: 0, to: gq.end }],
  summary: 'Hold a kettlebell or dumbbell at the chest with both hands. The weight in front lets you sit deep with a tall chest: elbows track inside the knees at the bottom.',
  moments: [{ t: 1.3, label: 'Bottom', note: 'Elbows inside the knees, chest tall, heels flat. Drive up through the whole foot.', key: true }] });

const RACK = arms([-26, 62, 92], 118);
const bs = reps(3, kp([0, 0.95, 0], P(base, RACK)), kp([0, squatY(108) + 0.02, -0.17], P(base, { pelvis: [40, 0, 0], neck: [-20, 0, 0] }, legs(100, 108, 26, 12), RACK)), { down: 1.1, up: 0.8 });
const backSquat = spec({ title: 'Barbell back squat', duration: bs.end, keyframes: bs.keys, plants: feet(0, bs.end, 0.17),
  gear: [{ type: 'barbell', weight: 1, rack: [{ at: 'back', from: 0, to: 60 }] }],
  summary: 'The bar sits on the upper back, hands just wider than the shoulders. Brace, sit down between the heels to at least thigh-level, then drive up with the chest and hips rising together.',
  moments: [{ t: 1.5, label: 'Bottom', note: 'Thighs at least level, knees out, back flat, bar over the middle of the foot.', key: true }] });

const LG = arms([4, 10, 0], 6);
const lungeKeys = (() => { const out = [K(0, [0, 0.95, 0], P(base, LG)), K(0.4, [0, 0.95, 0], P(base, LG))]; let t = 0.4;
  for (let i = 0; i < 3; i++) { out.push(K(t + 0.5, [0, 0.82, -0.12], P(base, { pelvis: [8, 0, 0], hipL: [30, 4, 0], kneeL: [40, 0, 0], hipR: [-14, 4, 0], kneeR: [40, 0, 0], ankleR: [-20, 0, 0] }, LG)),
    K(t + 1.0, [0, 0.56, -0.2], P(base, { pelvis: [10, 0, 0], hipL: [84, 4, 0], kneeL: [90, 0, 0], hipR: [-6, 4, 0], kneeR: [94, 0, 0], ankleR: [-30, 0, 0] }, LG)),
    K(t + 1.15, [0, 0.56, -0.2], P(base, { pelvis: [10, 0, 0], hipL: [84, 4, 0], kneeL: [90, 0, 0], hipR: [-6, 4, 0], kneeR: [94, 0, 0], ankleR: [-30, 0, 0] }, LG)),
    K(t + 1.8, [0, 0.95, 0], P(base, LG)), K(t + 2.1, [0, 0.95, 0], P(base, LG))); t += 2.1; }
  return { keys: out, end: t }; })();
const lunge = spec({ title: 'Reverse lunge', duration: lungeKeys.end, keyframes: lungeKeys.keys,
  plants: [{ foot: 'L', pos: [0.12, 0], from: 0, to: lungeKeys.end, yaw: 6 }],
  steps: [{ foot: 'R', keys: [0, 2.1, 4.2].flatMap(t0 => [{ t: t0 + 0.4, pos: [-0.12, 0, 0], heel: 0 }, { t: t0 + 0.75, pos: [-0.12, 0.1, -0.42], heel: 0.1 }, { t: t0 + 1.0, pos: [-0.12, 0, -0.78], heel: 0.19 }, { t: t0 + 1.15, pos: [-0.12, 0, -0.78], heel: 0.19 }, { t: t0 + 1.45, pos: [-0.12, 0.1, -0.4], heel: 0.1 }, { t: t0 + 1.8, pos: [-0.12, 0, 0], heel: 0 }]).concat([{ t: 6.3, pos: [-0.12, 0, 0], heel: 0 }]) }],
  gear: [{ type: 'dumbbell', hand: 'handL', weight: 0.6 }, { type: 'dumbbell', hand: 'handR', weight: 0.6 }],
  summary: 'Dumbbells at the sides, step one foot back and lower until both knees are bent to about 90 degrees, back knee just above the floor, then drive through the front foot to stand. Repeat on the same side, then switch.',
  moments: [{ t: 1.45, label: 'Bottom', note: 'Front shin near vertical, back knee just above the floor, trunk tall, weight in the front heel.', key: true }] });

const bxT = 0.95, BOXZ = 0.62, BOXH = 0.5;
const boxJumpKeys = (() => { const out = []; let t = 0;
  for (let i = 0; i < 2; i++) { if (!i) out.push(K(t, [0, 0.95, 0], P(base, arms([0, 8, 0])))); out.push(
    K(t + 0.35, [0, 0.95, 0], P(base, arms([4, 8, 0]))),
    K(t + 0.6, [0, squatY(90) + 0.01, -0.1], P(base, { pelvis: [34, 0, 0], neck: [-14, 0, 0] }, legs(76, 90, 24), arms([-60, 14, 0]))),
    K(t + 0.72, [0, 0.9, -0.02], P(base, { pelvis: [10, 0, 0] }, legs(16, 30, 0), arms([110, 10, 0]))),
    K(t + 0.8, [0, 1.06, 0.08], P(base, legs(-2, 4, -40), arms([160, 8, 0]))),
    K(t + 1.0, [0, 1.38, 0.38], P(base, { pelvis: [14, 0, 0] }, legs(70, 96, -20), arms([100, 10, 0]))),
    K(t + 1.14, [0, BOXH + 0.82, BOXZ], P(base, { pelvis: [24, 0, 0] }, legs(54, 64, 14), arms([60, 10, 0]))),
    K(t + 1.3, [0, BOXH + squatY(70), BOXZ - 0.04], P(base, { pelvis: [28, 0, 0] }, legs(66, 72, 20), arms([50, 10, 0]))),
    K(t + 1.75, [0, BOXH + 0.95, BOXZ], P(base, arms([0, 8, 0]))),
    // step down, one foot at a time, never jump down
    K(t + 2.2, [0, BOXH + 0.86, BOXZ - 0.12], P(base, { hipR: [-20, 4, 0], kneeR: [6, 0, 0], hipL: [10, 4, 0], kneeL: [26, 0, 0] }, arms([0, 8, 0]))),
    K(t + 2.6, [0, 0.95, BOXZ - 0.45], P(base, arms([0, 8, 0]))), K(t + 2.9, [0, 0.95, 0], P(base, arms([0, 8, 0])))); t += 2.9; }
  return { keys: out, end: t }; })();
const boxJump = spec({ title: 'Box jump', duration: boxJumpKeys.end, keyframes: boxJumpKeys.keys,
  environment: { ...GYM, fixtures: [{ type: 'box', pos: [0, 0, BOXZ + 0.05], size: [0.6, BOXH, 0.45], color: '#3d4450' }] },
  plants: [0, 2.9].flatMap(t => [...feet(t, t + 0.66, 0.13), ...feet(t + 1.14, t + 1.95, 0.13, BOXZ, { y: BOXH }), ...feet(t + 2.62, t + 2.9, 0.13)]),
  summary: 'Swing and jump up onto a box, landing softly in a quarter squat with the feet flat, stand tall, then step down one foot at a time. The jump is the power; stepping down saves the legs and the Achilles.',
  moments: [{ t: 0.6, label: 'Load', note: 'Quick dip, arms back.' }, { t: 1.3, label: 'Land soft', note: 'Land with the whole foot on the box, knees over the toes, quiet. If you land in a deep squat the box is too high.', key: true }, { t: 2.2, label: 'Step down', note: 'Step down, do not jump down.' }],
  camera: { target: [0, 1.1, 0.3], distance: 4.6, view: 'side', best: [3.2, 1.6, 3.0], bestTarget: [0, 1.0, 0.3], follow: false } });

const latWalkKeys = (() => { const out = [K(0, [0, 0.95, 0], P(base, arms([0, 10, 0])))]; const q = P(base, { pelvis: [28, 0, 0], neck: [-10, 0, 0] }, legs(56, 64, 18, 10), arms([40, 10, 0], 60)); out.push(K(0.5, [0, squatY(64) + 0.03, -0.06], q));
  let x = 0; for (let i = 0; i < 4; i++) { out.push(K(0.9 + i * 0.8, [x + 0.12, squatY(64) + 0.04, -0.06], q), K(1.3 + i * 0.8, [x + 0.24, squatY(64) + 0.03, -0.06], q)); x += 0.24; }
  out.push(K(4.4, [x, 0.95, 0], P(base, arms([0, 10, 0])))); return { keys: out, end: 4.4 }; })();
const latWalkSteps = (() => { const L = [{ t: 0, pos: [0.15, 0, 0], heel: 0 }], R = [{ t: 0, pos: [-0.15, 0, 0], heel: 0 }]; let x = 0;
  for (let i = 0; i < 4; i++) { const t0 = 0.5 + i * 0.8; L.push({ t: t0, pos: [x + 0.15, 0, 0], heel: 0 }, { t: t0 + 0.2, pos: [x + 0.27, 0.06, 0], heel: 0 }, { t: t0 + 0.4, pos: [x + 0.39, 0, 0], heel: 0 }); R.push({ t: t0 + 0.4, pos: [x - 0.15, 0, 0], heel: 0 }, { t: t0 + 0.6, pos: [x - 0.03, 0.05, 0], heel: 0 }, { t: t0 + 0.8, pos: [x + 0.09, 0, 0], heel: 0 }); x += 0.24; }
  L.push({ t: 4.4, pos: [x + 0.15, 0, 0], heel: 0 }); R.push({ t: 4.4, pos: [x - 0.15, 0, 0], heel: 0 }); return [{ foot: 'L', keys: L }, { foot: 'R', keys: R }]; })();
const latWalk = spec({ title: 'Banded lateral walk', duration: 4.4, keyframes: latWalkKeys.keys, steps: latWalkSteps,
  gear: [{ type: 'band', ends: ['footL', 'footR'] }],
  summary: 'A mini band around the ankles, sit into a quarter squat and step sideways, keeping tension on the band the whole time. It wakes up the side hip muscles that keep the knees from caving in on landings.',
  moments: [{ t: 1.3, label: 'Step', note: 'Push the knees out against the band, toes forward, hips level. Small, controlled steps; the band never goes slack.', key: true }],
  camera: { target: [0.5, 0.6, 0], distance: 3.8, view: 'front', best: [1.6, 1.3, 3.4], bestTarget: [0.5, 0.5, 0] } });

const calfKeys = (() => { const out = [K(0, [0, 0.95, 0], P(base, { hipL: [30, 2, 0], kneeL: [70, 0, 0], ankleL: [-30, 0, 0] }, arms([20, 30, 0], 60)))]; let t = 0.4; out.push({ ...out[0], t });
  for (let i = 0; i < 3; i++) { out.push({ ...out[0], t: t + 0.6, root: [0, 1.02, 0.02] }, { ...out[0], t: t + 0.9, root: [0, 1.02, 0.02] }, { ...out[0], t: t + 1.6 }); t += 1.6; } return { keys: out, end: t }; })();
const calfRaise = spec({ title: 'Single-leg calf raise', duration: calfKeys.end, keyframes: calfKeys.keys,
  plants: [{ foot: 'R', pos: [-0.1, 0], from: 0, to: 0.4, yaw: -4 }].concat([0, 1, 2].flatMap(i => { const t = 0.4 + i * 1.6; return [{ foot: 'R', pos: [-0.1, 0], from: t, to: t + 0.6, yaw: -4, heel: 0, heelTo: 0.1 }, { foot: 'R', pos: [-0.1, 0], from: t + 0.6, to: t + 0.9, yaw: -4, heel: 0.1 }, { foot: 'R', pos: [-0.1, 0], from: t + 0.9, to: t + 1.6, yaw: -4, heel: 0.1, heelTo: 0 }]; })),
  summary: 'Stand on one foot and rise as high as possible onto the ball of the foot, pause, then lower slowly. Strong calves and Achilles tendons absorb tumbling landings and power every takeoff.',
  moments: [{ t: 1.1, label: 'Top', note: 'All the way up onto the big toe, pause, then lower for a slow count of three.', key: true }] });

// ---------------- arms and shoulders ----------------
const PU_TOP = kp([0, 0.41, 0.0], P(base, { pelvis: [66, 0, 0], neck: [-40, 0, 0] }, legs(0, 0, 54, 4), arms([84, 8, 0], 4)));
const PU_BOT = kp([0, 0.15, 0.07], P(base, { pelvis: [84, 0, 0], neck: [-60, 0, 0] }, legs(0, 0, 70, 4), arms([44, 30, 0], 90)));
const pu = reps(3, PU_TOP, PU_BOT, { down: 0.9, up: 0.6 });
const pushUp = spec({ title: 'Push-up', duration: pu.end, keyframes: pu.keys, contacts: hands(0.46, 0, pu.end, 0, 0.22),
  summary: 'Hands under the shoulders, body straight from head to heels. Lower the chest to just above the floor with the elbows about 45 degrees from the body, then push the floor away. Drop to the knees to make it easier.',
  moments: [{ t: 1.3, label: 'Bottom', note: 'Chest a fist from the floor, elbows at about 45 degrees, hips level with the shoulders: no sagging, no piking.', key: true }],
  camera: { target: [0, 0.35, 0], distance: 3.4, view: 'side', best: [2.6, 1.2, 2.0], bestTarget: [0, 0.3, 0] } });

const PR_DOWN = arms([0, 82, 92], 100), PR_UP = arms([6, 166, 0], 6);
const pr = reps(3, kp([0, 0.95, 0], P(base, PR_DOWN)), kp([0, 0.95, 0], P(base, PR_UP)), { down: 0.7, up: 0.9, hold: 0.2 });
const dbPress = spec({ title: 'Dumbbell overhead press', duration: pr.end, keyframes: pr.keys, plants: feet(0, pr.end, 0.14),
  gear: [{ type: 'dumbbell', hand: 'handL', weight: 0.5 }, { type: 'dumbbell', hand: 'handR', weight: 0.5 }],
  summary: 'Dumbbells at the shoulders, press straight up until the arms are locked by the ears, then lower with control. Ribs down and glutes squeezed so the lower back does not arch. This is the lockout every base and handspring needs.',
  moments: [{ t: 1.3, label: 'Lockout', note: 'Arms straight by the ears, biceps beside the head, ribs down. Push the shoulders up into the weights.', key: true }],
  camera: { target: [0, 1.3, 0], distance: 3.8, view: 'front', best: [2.4, 1.6, 3.0], bestTarget: [0, 1.3, 0] } });

const pa = reps(4, kp([0, 0.95, 0], P(base, arms([88, 8, 0], 4))), kp([0, 0.95, 0], P(base, arms([8, 88, 0], 4))), { down: 0.6, hold: 0.3, up: 0.7, rest: 0.2 });
const pullApart = spec({ title: 'Band pull-apart', duration: pa.end, keyframes: pa.keys, plants: feet(0, pa.end, 0.14),
  gear: [{ type: 'band', ends: ['handL', 'handR'] }],
  summary: 'Hold a band in front at shoulder height with straight arms and pull it apart until it touches the chest, squeezing the shoulder blades together. It strengthens the upper back that keeps shoulders healthy under all the overhead work in cheer.',
  moments: [{ t: 1.1, label: 'Squeeze', note: 'Arms straight, shoulders down away from the ears, squeeze the shoulder blades together for a count.', key: true }],
  camera: { target: [0, 1.3, 0], distance: 3.4, view: 'front', best: [2.2, 2.2, 2.6], bestTarget: [0, 1.3, 0] } });

const HZ = 0.8, WALLZ = 1.12;
const hsKeys = [
  K(0, [0, 0.95, 0], P(base, arms([178, 4, 0]))), K(0.3, [0, 0.95, 0], P(base, arms([178, 4, 0]))),
  K(0.6, [0, 0.86, 0.22], P(base, { pelvis: [8, 0, 0], hipL: [50, 2, 0], kneeL: [56, 0, 0], hipR: [-24, 2, 0], kneeR: [4, 0, 0] }, arms([178, 4, 0]))),
  K(0.82, [0, 0.92, 0.42], P(base, { pelvis: [78, 0, 0], hipL: [26, 2, 0], kneeL: [10, 0, 0], hipR: [-36, 2, 0] }, arms([180, 4, 0]))),
  K(1.0, [0, 1.1, 0.68], P(base, { pelvis: [150, 0, 0], hipL: [20, 2, 0], hipR: [-16, 2, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([182, 4, 0]))),
  K(1.2, [0, 1.15, HZ - 0.02], P(base, { pelvis: [184, 0, 0] }, legs(0, 0, -40, 3), arms([180, 4, 0]))),
  K(4.6, [0, 1.15, HZ - 0.02], P(base, { pelvis: [184, 0, 0] }, legs(0, 0, -40, 3), arms([180, 4, 0]))),
  K(4.85, [0, 1.06, 0.62], P(base, { pelvis: [140, 0, 0], hipL: [-30, 2, 0], hipR: [40, 2, 0], ankleL: [-40, 0, 0] }, arms([180, 4, 0]))),
  K(5.15, [0, 0.86, 0.34], P(base, { pelvis: [30, 0, 0], hipL: [-20, 2, 0], hipR: [50, 2, 0], kneeR: [30, 0, 0] }, arms([176, 4, 0]))),
  K(5.6, [0, 0.95, 0.3], P(base, arms([176, 4, 0]))),
];
const handstand = spec({ title: 'Wall handstand hold', duration: 5.6, keyframes: hsKeys,
  environment: { ...GYM, fixtures: [{ type: 'wall', from: [-1, WALLZ], to: [1, WALLZ], height: 2.4, color: '#2a2f38' }] },
  plants: [{ foot: 'L', pos: [0.08, 0.48], from: 0.5, to: 0.86, yaw: 2 }, { foot: 'R', pos: [-0.08, 0], from: 0, to: 0.74, yaw: -2 }, { foot: 'L', pos: [0.08, 0], from: 0, to: 0.42, yaw: 2 }, { foot: 'R', pos: [-0.08, 0.32], from: 5.1, to: 5.6, yaw: -2 }, { foot: 'L', pos: [0.08, 0.3], from: 5.3, to: 5.6, yaw: 2 }],
  contacts: hands(HZ, 0.96, 4.9, 0, 0.17),
  summary: 'Kick up with the hands a hand-length from a wall and rest the heels on it. Push tall through the shoulders, squeeze everything and hold, then step down one leg at a time. The cheer-specific shoulder strength for handsprings and walkovers.',
  moments: [{ t: 2.5, label: 'Hold', note: 'Push the floor away so the shoulders are by the ears, ribs in, glutes tight, a straight line from hands to heels. Build up to 30 to 45 seconds.', key: true }],
  camera: { target: [0, 1.0, 0.6], distance: 4.4, view: 'side', best: [3.6, 1.3, 0.3], bestTarget: [0, 1.0, 0.6], follow: false } });

const BARY = 2.28, HANG = kp([0, BARY - 1.17, 0], P(base, { hipL: [6, 2, 0], hipR: [6, 2, 0], kneeL: [40, 0, 0], kneeR: [40, 0, 0], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, arms([172, 20, 0], 4)));
const TOP = kp([0, BARY - 0.68, 0.04], P(base, { chest: [-6, 0, 0], neck: [-14, 0, 0], hipL: [10, 2, 0], hipR: [10, 2, 0], kneeL: [44, 0, 0], kneeR: [44, 0, 0], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, arms([60, 40, 0], 120)));
const pl = reps(3, HANG, TOP, { down: 0.9, hold: 0.2, up: 1.0, rest: 0.25 });
const pullUp = spec({ title: 'Pull-up', duration: pl.end, keyframes: pl.keys,
  environment: { ...GYM, fixtures: [{ type: 'bar', from: [-0.8, BARY, 0.06], to: [0.8, BARY, 0.06], color: '#c0c4cc' }, { type: 'bar', from: [-0.8, 0, 0.06], to: [-0.8, BARY, 0.06], color: '#c0c4cc' }, { type: 'bar', from: [0.8, 0, 0.06], to: [0.8, BARY, 0.06], color: '#c0c4cc' }] },
  contacts: hands(0.06, 0, pl.end, BARY + 0.02, 0.28),
  summary: 'Hang with straight arms, hands a little wider than the shoulders, then pull the chest toward the bar until the chin clears it and lower all the way. Loop a band under the knees, or jump up and lower slowly, until full reps come.',
  moments: [{ t: 1.4, label: 'Top', note: 'Chin over the bar, chest up, shoulders pulled down and back. Lower to straight arms every rep.', key: true }],
  camera: { target: [0, 1.6, 0], distance: 4.4, view: 'side', best: [2.8, 1.8, 3.0], bestTarget: [0, 1.6, 0] } });

const FRONT = arms([84, 26, -70], 150), OVER = arms([172, 14, 0], 4);
const ppKeys = (() => { const out = [K(0, [0, 0.95, 0], P(base, FRONT)), K(0.4, [0, 0.95, 0], P(base, FRONT))]; let t = 0.4;
  for (let i = 0; i < 3; i++) { out.push(K(t + 0.3, [0, 0.86, -0.02], P(base, legs(22, 28, 8), FRONT)), K(t + 0.5, [0, 1.0, 0], P(base, legs(-2, 2, -24), arms([130, 20, -30], 60))), K(t + 0.75, [0, 0.95, 0], P(base, OVER)), K(t + 1.05, [0, 0.95, 0], P(base, OVER)), K(t + 1.85, [0, 0.95, 0], P(base, FRONT)), K(t + 2.15, [0, 0.95, 0], P(base, FRONT))); t += 2.15; }
  return { keys: out, end: t }; })();
const pushPress = spec({ title: 'Barbell push press', duration: ppKeys.end, keyframes: ppKeys.keys, plants: feet(0, ppKeys.end, 0.15),
  gear: [{ type: 'barbell', weight: 0.8, rack: [0, 1, 2].map(i => ({ at: 'front', from: i ? 0.4 + i * 2.15 - 0.3 : 0, to: 0.4 + i * 2.15 + 0.4 })).concat([{ at: 'front', from: 6.55, to: 7 }]) }],
  summary: 'Bar on the front of the shoulders. A short, straight dip of the knees, then drive up with the legs and press the bar overhead to locked arms, head through the window. Legs and arms working together, like a base driving a stunt to extension.',
  moments: [{ t: 0.7, label: 'Dip', note: 'A short, straight-down dip: knees forward over the toes, chest tall, heels down.' }, { t: 1.3, label: 'Lockout', note: 'Bar over the middle of the foot, arms locked, ears between the arms.', key: true }],
  camera: { target: [0, 1.3, 0], distance: 4.2, view: 'side', best: [3.0, 1.6, 2.6], bestTarget: [0, 1.3, 0] } });

// ---------------- back and core ----------------
const HANGARMS = a => arms([a, 8, 0], 4);
const rdl = reps(3, kp([0, 0.95, 0], P(base, HANGARMS(0))), kp([0, 0.88, -0.2], P(base, { pelvis: [72, 0, 0], neck: [-26, 0, 0], kneeL: [18, 0, 0], kneeR: [18, 0, 0], hipL: [8, 6, 0], hipR: [8, 6, 0] }, HANGARMS(70))), { down: 1.2, hold: 0.2, up: 0.8 });
const dbRdl = spec({ title: 'Dumbbell Romanian deadlift', duration: rdl.end, keyframes: rdl.keys, plants: feet(0, rdl.end, 0.13),
  gear: [{ type: 'dumbbell', hand: 'handL', weight: 0.7 }, { type: 'dumbbell', hand: 'handR', weight: 0.7 }],
  summary: 'Soft knees, push the hips straight back and let the weights slide down the thighs with a flat back until you feel the hamstrings stretch, then drive the hips forward to stand. This is the back technique for every lift off the floor.',
  moments: [{ t: 1.6, label: 'Hinge', note: 'Back flat from head to hips, weights close to the legs, hips pushed back, shins nearly vertical.', key: true }] });

const DL_BOT = kp([0, 0.66, -0.16], P(base, { pelvis: [54, 0, 0], neck: [-30, 0, 0] }, legs(74, 80, 22, 8), HANGARMS(54)));
const dl = reps(3, DL_BOT, kp([0, 0.95, 0], P(base, HANGARMS(0))), { down: 1.0, hold: 0.3, up: 1.1, rest: 0.45, lead: 0.6 });
const deadlift = spec({ title: 'Barbell deadlift', duration: dl.end, keyframes: dl.keys, plants: feet(0, dl.end, 0.14, 0.1),
  gear: [{ type: 'barbell', weight: 1 }],
  summary: 'Bar over the middle of the foot, hips back, flat back, arms long. Push the floor away and keep the bar close as it slides up the legs, then stand tall with the hips through. Lower it the same way.',
  moments: [{ t: 0.5, label: 'Set', note: 'Shoulders slightly ahead of the bar, back flat and braced, bar touching the shins.', key: true }, { t: 1.7, label: 'Stand', note: 'Hips and knees lock out together; squeeze the glutes, no leaning back.' }],
  camera: { target: [0, 0.8, 0], distance: 4.2, view: 'side', best: [3.0, 1.4, 2.6], bestTarget: [0, 0.7, 0] } });

const ROWB = { pelvis: [62, 0, 0], neck: [-24, 0, 0], kneeL: [22, 0, 0], kneeR: [22, 0, 0], hipL: [10, 6, 0], hipR: [10, 6, 0] };
const rw = reps(3, kp([0, 0.86, -0.18], P(base, ROWB, HANGARMS(62))), kp([0, 0.86, -0.18], P(base, ROWB, arms([4, 16, 0], 96))), { down: 0.6, hold: 0.3, up: 0.9, rest: 0.2 });
const row = spec({ title: 'Dumbbell bent-over row', duration: rw.end, keyframes: rw.keys, plants: feet(0, rw.end, 0.14),
  gear: [{ type: 'dumbbell', hand: 'handL', weight: 0.6 }, { type: 'dumbbell', hand: 'handR', weight: 0.6 }],
  summary: 'Hinge forward with a flat back, arms hanging, then row the dumbbells to the hips, squeezing the shoulder blades together, and lower with control. Back strength balances all the pressing in cheer.',
  moments: [{ t: 1.0, label: 'Squeeze', note: 'Elbows drive back past the ribs, shoulder blades squeeze, back stays flat and still.', key: true }] });

const hollowLie = P(base, { pelvis: [-90, 0, 0] }, legs(0, 0, -30, 2), arms([170, 6, 0], 4));
const hollow = P(base, { pelvis: [-90, 0, 0], spine: [8, 0, 0], chest: [6, 0, 0], neck: [12, 0, 0] }, legs(14, 0, -40, 2), arms([170, 6, 0], 4));
const hollowSpec = spec({ title: 'Hollow hold', duration: 6.0, keyframes: [K(0, [0, 0.11, 0], hollowLie), K(0.5, [0, 0.11, 0], hollowLie), K(1.1, [0, 0.1, 0], hollow), K(5.0, [0, 0.1, 0], hollow), K(5.6, [0, 0.11, 0], hollowLie), K(6.0, [0, 0.11, 0], hollowLie)],
  summary: 'Lie on the back, press the lower back into the floor, and lift the shoulders and straight legs a few inches with the arms by the ears. This is the tight body shape for every flip, jump and stunt.',
  moments: [{ t: 2.5, label: 'Hold', note: 'Lower back glued to the floor, legs and shoulders just off it, arms by the ears. If the back lifts, raise the legs higher or bend the knees.', key: true }],
  camera: { target: [0, 0.2, 0], distance: 3.4, view: 'side', best: [2.4, 1.2, 1.8], bestTarget: [0, 0.15, 0] } });

const supLie = P(base, { pelvis: [90, 0, 0] }, legs(0, 0, 40, 2), arms([170, 6, 0], 4));
const sup = P(base, { pelvis: [90, 0, 0], spine: [-12, 0, 0], chest: [-14, 0, 0], neck: [-10, 0, 0] }, legs(-20, 0, 40, 2), arms([176, 6, 0], 4));
const archSpec = spec({ title: 'Arch hold (superman)', duration: 6.0, keyframes: [K(0, [0, 0.12, 0], supLie), K(0.5, [0, 0.12, 0], supLie), K(1.1, [0, 0.11, 0], sup), K(5.0, [0, 0.11, 0], sup), K(5.6, [0, 0.12, 0], supLie), K(6.0, [0, 0.12, 0], supLie)],
  summary: 'Lie face down and lift the arms, chest and straight legs off the floor together, squeezing the glutes. The opposite of the hollow: back and glute strength for arches, walkovers and tall stunt positions.',
  moments: [{ t: 2.5, label: 'Hold', note: 'Squeeze the glutes first, then lift; eyes down at the floor so the neck stays long.', key: true }],
  camera: { target: [0, 0.2, 0], distance: 3.4, view: 'side', best: [2.4, 1.2, 1.8], bestTarget: [0, 0.15, 0] } });

const slamKeys = (() => { const out = []; const ball = []; let t = 0; const OVERB = arms([176, 14, 0], 20), LOW = arms([60, 14, 0], 20);
  for (let i = 0; i < 3; i++) { if (!i) out.push(K(t, [0, 0.95, 0], P(base, arms([50, 14, 0], 30)))); out.push(K(t + 0.5, [0, 1.0, 0], P(base, legs(-2, 2, -20), OVERB)), K(t + 0.72, [0, 0.9, 0.02], P(base, { pelvis: [30, 0, 0], neck: [-14, 0, 0] }, legs(20, 26, 8), arms([40, 14, 0], 10))),
    K(t + 0.95, [0, squatY(80), -0.06], P(base, { pelvis: [40, 0, 0], neck: [-20, 0, 0] }, legs(70, 80, 22), LOW)), K(t + 1.2, [0, squatY(84), -0.08], P(base, { pelvis: [44, 0, 0], neck: [-20, 0, 0] }, legs(74, 84, 24), arms([62, 14, 0], 30))), K(t + 1.6, [0, 0.95, 0], P(base, arms([50, 14, 0], 30))));
    ball.push({ t, held: 'both' }, { t: t + 0.72, held: 'both' }, { t: t + 0.82, pos: [0, 0.14, 0.52] }, { t: t + 0.95, pos: [0, 0.2, 0.46] }, { t: t + 1.1, pos: [0, 0.14, 0.42] }, { t: t + 1.18, held: 'both' }); t += 1.6; }
  return { keys: out, ball, end: t }; })();
const slam = spec({ title: 'Med ball slam', duration: slamKeys.end, keyframes: slamKeys.keys, plants: feet(0, slamKeys.end, 0.16),
  ball: { radius: 0.13, color: '#2f6bff', keys: slamKeys.ball },
  contacts: [0, 1.6, 3.2].flatMap(t => [{ hand: 'handL', on: 'ball', from: t, to: t + 0.74 }, { hand: 'handR', on: 'ball', from: t, to: t + 0.74 }, { hand: 'handL', on: 'ball', from: t + 1.16, to: t + 1.6 }, { hand: 'handR', on: 'ball', from: t + 1.16, to: t + 1.6 }]),
  summary: 'Reach the ball overhead on the toes, then slam it into the floor as hard as possible by snapping the core and hips down, catch it on the bounce and repeat. Fast, explosive and full-body: the snap-down of a handspring with a ball.',
  moments: [{ t: 0.5, label: 'Reach', note: 'Up on the toes, arms long, ribs up.' }, { t: 0.78, label: 'Slam', note: 'Snap the abs and hips down hard; follow the ball down with the arms, back flat as you squat to pick it up.', key: true }],
  camera: { target: [0, 1.0, 0.2], distance: 4.0, view: 'side', best: [3.0, 1.5, 2.6], bestTarget: [0, 0.9, 0.2] } });

// ---------------- flexibility and mobility ----------------
const BR_LIE = P(base, { pelvis: [-90, 0, 0] }, legs(70, 110, 10), arms([170, 6, 0], 118));
const BR_UP = P(base, { pelvis: [-112, 0, 0], spine: [-16, 0, 0], chest: [-18, 0, 0], neck: [-24, 0, 0] }, legs(10, 80, 10), arms([178, 4, 0], 6));
const bridgeSpec = spec({ title: 'Bridge hold', duration: 6.0, keyframes: [K(0, [0, 0.12, 0], BR_LIE), K(0.5, [0, 0.12, 0], BR_LIE), K(1.3, [0, 0.78, -0.02], BR_UP), K(4.8, [0, 0.78, -0.02], BR_UP), K(5.6, [0, 0.14, 0], BR_LIE), K(6.0, [0, 0.12, 0], BR_LIE)],
  plants: feet(0, 6.0, 0.12, 0.5), contacts: hands(-0.66, 0, 6.0, 0, 0.17),
  summary: 'From lying on the back, push up into a bridge and push the shoulders over the hands, arms straight. It opens the shoulders and upper back for walkovers and handsprings.',
  moments: [{ t: 3, label: 'Hold', note: 'Straight arms, shoulders pushed over the hands, hips high, breathing. Hold 15 to 30 seconds.', key: true }],
  camera: { target: [0, 0.4, 0], distance: 3.8, view: 'side', best: [3.0, 1.4, 1.6], bestTarget: [0, 0.35, 0] } });

const pikeSit = P(base, { pelvis: [8, 0, 0], spine: [4, 0, 0] }, legs(99, 0, -40, 2), arms([150, 8, 0], 4));
const pikeFold = P(base, { pelvis: [52, 0, 0], spine: [14, 0, 0], chest: [10, 0, 0], neck: [10, 0, 0] }, legs(143, 0, -40, 2), arms([116, 8, 0], 4));
const pike = spec({ title: 'Pike stretch', duration: 6.0, keyframes: [K(0, [0, 0.12, 0], pikeSit), K(0.6, [0, 0.12, 0], pikeSit), K(1.8, [0, 0.12, 0.02], pikeFold), K(5.0, [0, 0.12, 0.02], pikeFold), K(6.0, [0, 0.12, 0], pikeSit)],
  summary: 'Sit with the legs straight together, reach up tall, then fold forward from the hips reaching for the toes. Hamstring flexibility for toe touches, pikes and kicks.',
  moments: [{ t: 3, label: 'Fold', note: 'Fold from the hips with a long back, knees straight, toes pointed or flexed. Breathe and sink a little more each breath; hold 30 seconds.', key: true }],
  camera: { target: [0, 0.3, 0.4], distance: 3.4, view: 'side', best: [2.6, 1.2, 2.2], bestTarget: [0, 0.25, 0.4] } });

const hfDown = P(base, { pelvis: [-2, 0, 0], hipL: [86, 4, 0], kneeL: [88, 0, 0], hipR: [-18, 4, 0], kneeR: [100, 0, 0], ankleR: [40, 0, 0] }, arms([4, 10, 0], 10));
const hfDeep = P(base, { pelvis: [-8, 0, 0], chest: [-6, 0, 0], hipL: [70, 4, 0], kneeL: [64, 0, 0], hipR: [-34, 4, 0], kneeR: [96, 0, 0], ankleR: [40, 0, 0], shoulderR: [170, 8, 0], elbowR: [4, 0, 0], shoulderL: [10, 10, 0], elbowL: [30, 0, 0] });
const hipFlexor = spec({ title: 'Kneeling hip flexor stretch', duration: 6.0, keyframes: [K(0, [0, 0.55, 0], hfDown), K(0.6, [0, 0.55, 0], hfDown), K(1.8, [0, 0.52, 0.14], hfDeep), K(5.0, [0, 0.52, 0.14], hfDeep), K(6.0, [0, 0.55, 0], hfDown)],
  plants: [{ foot: 'L', pos: [0.12, 0.47], from: 0, to: 6.0, yaw: 4 }],
  summary: 'Half kneeling with the front shin vertical, tuck the pelvis under, squeeze the back glute and shift the hips forward, reaching the same-side arm up. Tight hip flexors limit split jumps, walkovers and the toe touch.',
  moments: [{ t: 3, label: 'Stretch', note: 'Squeeze the glute of the back leg and tuck the tailbone; you should feel it at the front of the back hip. Hold 30 seconds a side.', key: true }],
  camera: { target: [0, 0.5, 0.1], distance: 3.4, view: 'side', best: [2.6, 1.2, 2.0], bestTarget: [0, 0.45, 0.1] } });

const kneelUp = a => P(base, { pelvis: [a, 0, 0], hipL: [a > 60 ? a : 0, 4, 0], hipR: [a > 60 ? a : 0, 4, 0], kneeL: [90 - (a > 60 ? 0 : a), 0, 0], kneeR: [90 - (a > 60 ? 0 : a), 0, 0], ankleL: [-50, 0, 0], ankleR: [-50, 0, 0] });
const puppyA = P(kneelUp(0), arms([10, 10, 0], 10)), puppyB = P(kneelUp(100), { spine: [-10, 0, 0], chest: [-16, 0, 0], neck: [-10, 0, 0] }, arms([182, 12, 0], 4));
const puppy = spec({ title: 'Puppy shoulder stretch', duration: 6.0, keyframes: [K(0, [0, 0.51, 0], puppyA), K(0.6, [0, 0.51, 0], puppyA), K(1.8, [0, 0.5, 0.02], puppyB), K(5.0, [0, 0.5, 0.02], puppyB), K(6.0, [0, 0.51, 0], puppyA)],
  contacts: hands(1.08, 1.5, 5.3, 0, 0.2),
  summary: 'Kneeling with the hips over the knees, walk the hands forward and let the chest sink toward the floor with the arms straight. It opens the shoulders for handstands, handsprings and overhead stunt positions.',
  moments: [{ t: 3, label: 'Sink', note: 'Hips stay over the knees, arms straight, chest melts down. Hold 30 seconds; do not let it pinch in the lower back.', key: true }],
  camera: { target: [0, 0.4, 0.4], distance: 3.6, view: 'side', best: [2.6, 1.2, 2.4], bestTarget: [0, 0.35, 0.4] } });

// ---------------- more for cheer athletes ----------------
// core: forearm plank, side plank, dead bug, V-up
const PLK = P(base, { pelvis: [80, 0, 0], neck: [-52, 0, 0] }, legs(0, 0, 62, 4), arms([84, 10, 0], 92));
const plank = spec({ title: 'Forearm plank', duration: 6.0, keyframes: [K(0, [0, 0.3, 0], PLK), K(6.0, [0, 0.3, 0], PLK)],
  summary: 'Forearms under the shoulders, body straight from head to heels, squeezing the glutes and pulling the belly button in. The base of every tight body shape in tumbling and stunting.',
  moments: [{ t: 2, label: 'Hold', note: 'One straight line: no sagging hips, no piking. Push the floor away with the forearms and breathe.', key: true }],
  camera: { target: [0, 0.3, 0.3], distance: 3.4, view: 'side', best: [2.6, 1.2, 2.0], bestTarget: [0, 0.25, 0.3] } });
const SP = P(base, { pelvis: [0, 0, 72], neck: [0, 0, -40] }, { hipL: [0, 2, 0], hipR: [0, 2, 0], ankleL: [0, 0, 0], ankleR: [0, 0, 0] }, { shoulderR: [8, 92, 0], elbowR: [92, 0, 0], shoulderL: [6, 40, 0], elbowL: [0, 0, 0] });
const sidePlank = spec({ title: 'Side plank', duration: 6.0, keyframes: [K(0, [-0.62, 0.34, 0], SP), K(6.0, [-0.62, 0.34, 0], SP)],
  summary: 'On one forearm with the elbow under the shoulder, feet stacked, hips lifted so the body makes one straight line. It builds the side core that keeps the body from folding in twists and stunts.',
  moments: [{ t: 2, label: 'Hold', note: 'Hips high and pushed forward, top hand on the hip or reaching up. Hold, then switch sides.', key: true }],
  camera: { target: [-0.6, 0.35, 0], distance: 3.4, view: 'front', best: [0.2, 1.3, 3.2], bestTarget: [-0.6, 0.3, 0] } });
const DB0 = P(base, { pelvis: [-90, 0, 0] }, { hipL: [90, 4, 0], hipR: [90, 4, 0], kneeL: [90, 0, 0], kneeR: [90, 0, 0] }, arms([90, 6, 0], 4));
const DBa = P(DB0, { hipR: [10, 4, 0], kneeR: [0, 0, 0], ankleR: [-30, 0, 0], shoulderL: [176, 6, 0] }), DBb = P(DB0, { hipL: [10, 4, 0], kneeL: [0, 0, 0], ankleL: [-30, 0, 0], shoulderR: [176, 6, 0] });
const deadBug = spec({ title: 'Dead bug', duration: 7.2, keyframes: [0, 0.4, 1.3, 1.8, 2.7, 3.6, 4.1, 5.0, 5.9, 6.4, 7.2].map((t, i) => K(t, [0, 0.12, 0], [DB0, DB0, DBa, DBa, DB0, DBb, DBb, DB0, DBa, DBa, DB0][i])),
  summary: 'On the back with arms up and knees over the hips, lower the opposite arm and leg slowly toward the floor while the lower back stays pressed down, then switch. Core control without arching.',
  moments: [{ t: 1.6, label: 'Reach', note: 'Opposite arm and leg reach long, low back stays glued to the floor. Breathe out as you reach.', key: true }],
  camera: { target: [0, 0.3, 0.2], distance: 3.4, view: 'side', best: [2.4, 1.3, 2.0], bestTarget: [0, 0.25, 0.2] } });
const VUL = P(base, { pelvis: [-90, 0, 0] }, legs(0, 0, -30, 2), arms([176, 6, 0], 4)), VUV = P(base, { pelvis: [-40, 0, 0], spine: [16, 0, 0], chest: [12, 0, 0], neck: [10, 0, 0] }, legs(100, 0, -36, 3), arms([96, 6, 0], 4));
const vu = reps(4, kp([0, 0.11, 0], VUL), kp([0, 0.12, -0.02], VUV), { down: 0.55, hold: 0.15, up: 0.7, rest: 0.25 });
const vUp = spec({ title: 'V-up', duration: vu.end, keyframes: vu.keys,
  summary: 'Lying long, lift the straight legs and the chest together and reach the hands to the toes in a V, then lower with control. Compression strength for toe touches, pikes and kick-ups.',
  moments: [{ t: 1.0, label: 'V', note: 'Legs straight and together, reach past the shins. Lower slowly; do not drop.', key: true }],
  camera: { target: [0, 0.35, 0.2], distance: 3.4, view: 'side', best: [2.4, 1.3, 2.0], bestTarget: [0, 0.3, 0.2] } });

// legs: single-leg glute bridge, split squat, step-up, wall sit, Nordic curl
const GBd = P(base, { pelvis: [-90, 0, 0] }, { hipL: [60, 4, 0], kneeL: [110, 0, 0], ankleL: [10, 0, 0], hipR: [62, 4, 0], kneeR: [0, 0, 0], ankleR: [-30, 0, 0] }, arms([10, 30, 0], 4));
const GBu = P(base, { pelvis: [-100, 0, 0], spine: [6, 0, 0] }, { hipL: [6, 4, 0], kneeL: [100, 0, 0], ankleL: [10, 0, 0], hipR: [30, 4, 0], kneeR: [0, 0, 0], ankleR: [-30, 0, 0] }, arms([10, 30, 0], 4));
const gb = reps(3, kp([0, 0.13, 0], GBd), kp([0, 0.4, -0.02], GBu), { down: 0.7, hold: 0.4, up: 0.8 });
const slBridge = spec({ title: 'Single-leg glute bridge', duration: gb.end, keyframes: gb.keys, plants: [{ foot: 'L', pos: [0.1, 0.42], from: 0, to: gb.end, yaw: 4 }],
  summary: 'On the back with one foot planted and the other leg straight up, drive the hips up through the heel until the body is straight from shoulder to knee, then lower. Glute and hamstring strength for jumps and a strong back line.',
  moments: [{ t: 1.4, label: 'Top', note: 'Hips level and high, squeeze the glute, push through the heel. Ribs down.', key: true }],
  camera: { target: [0, 0.35, 0.3], distance: 3.4, view: 'side', best: [2.4, 1.3, 2.2], bestTarget: [0, 0.3, 0.3] } });
const BSU = P(base, { pelvis: [8, 0, 0], hipL: [24, 4, 0], kneeL: [20, 0, 0], hipR: [-30, 4, 0], kneeR: [70, 0, 0], ankleR: [-40, 0, 0] }, arms([4, 10, 0], 6));
const BSD = P(base, { pelvis: [14, 0, 0], hipL: [88, 4, 0], kneeL: [92, 0, 0], ankleL: [20, 0, 0], hipR: [-14, 4, 0], kneeR: [110, 0, 0], ankleR: [-40, 0, 0] }, arms([4, 10, 0], 6));
const bs2 = reps(3, kp([0, 0.9, 0], BSU), kp([0, 0.55, -0.08], BSD), { down: 1.0, hold: 0.15, up: 0.8 });
const splitSquat = spec({ title: 'Bulgarian split squat', duration: bs2.end, keyframes: bs2.keys,
  environment: { ...GYM, fixtures: [{ type: 'box', pos: [0, 0, -0.72], size: [0.5, 0.45, 0.4], color: '#3d4450' }] },
  plants: [{ foot: 'L', pos: [0.1, 0.12], from: 0, to: bs2.end, yaw: 4 }],
  steps: [{ foot: 'R', keys: [{ t: 0, pos: [-0.1, 0.45, -0.68], heel: 0.2 }, { t: bs2.end, pos: [-0.1, 0.45, -0.68], heel: 0.2 }] }],
  summary: 'Back foot laces-down on a box, front foot a long step ahead. Lower straight down until the front thigh is level, then drive up through the front heel. Hold dumbbells when bodyweight is easy. Single-leg strength for jumps, tumbling and basing.',
  moments: [{ t: 1.4, label: 'Bottom', note: 'Front knee over the middle of the foot, chest tall, back knee near the floor. Do all reps, then switch legs.', key: true }],
  camera: { target: [0, 0.7, -0.2], distance: 3.8, view: 'side', best: [2.8, 1.4, 2.4], bestTarget: [0, 0.6, -0.2] } });
const STH = 0.45, stepKeys = (() => { const o = []; let t = 0; const S0 = P(base, arms([4, 10, 0], 6));
  for (let i = 0; i < 2; i++) { o.push(K(t, [0, 0.95, 0], S0), K(t + 0.5, [0, 0.95, 0.04], P(base, { hipL: [70, 4, 0], kneeL: [90, 0, 0] }, arms([20, 10, 0], 30))),
    K(t + 0.9, [0, 0.95 + STH * 0.5, 0.25], P(base, { pelvis: [14, 0, 0], hipL: [50, 4, 0], kneeL: [56, 0, 0], hipR: [-6, 4, 0] }, arms([-10, 10, 0], 20))),
    K(t + 1.3, [0, 0.95 + STH, 0.42], P(base, { hipR: [60, 4, 0], kneeR: [90, 0, 0] }, arms([40, 10, 0], 50))), K(t + 1.6, [0, 0.95 + STH, 0.42], P(base, { hipR: [60, 4, 0], kneeR: [90, 0, 0] }, arms([40, 10, 0], 50))),
    K(t + 2.1, [0, 0.95 + STH * 0.4, 0.22], P(base, { hipL: [40, 4, 0], kneeL: [60, 0, 0], hipR: [-10, 4, 0] }, arms([4, 10, 0], 6)))); t += 2.6; }
  o.push(K(t, [0, 0.95, 0], S0)); return { keys: o, end: t }; })();
const stepUp = spec({ title: 'Step-up', duration: stepKeys.end, keyframes: stepKeys.keys,
  environment: { ...GYM, fixtures: [{ type: 'box', pos: [0, 0, 0.45], size: [0.6, STH, 0.45], color: '#3d4450' }] },
  plants: [0, 2.6].flatMap(t => [{ foot: 'R', pos: [-0.1, 0], from: t, to: t + 1.0, yaw: -4 }, { foot: 'L', pos: [0.1, 0.42], from: t + 0.5, to: t + 2.2, yaw: 4, y: STH }, { foot: 'R', pos: [-0.1, 0.42], from: t + 1.3, to: t + 1.7, yaw: -4, y: STH }, { foot: 'R', pos: [-0.1, 0], from: t + 2.2, to: t + 2.6, yaw: -4 }]).concat([{ foot: 'L', pos: [0.1, 0], from: 0, to: 0.4, yaw: 4 }, { foot: 'L', pos: [0.1, 0], from: 2.3, to: 3.0, yaw: 4 }, { foot: 'L', pos: [0.1, 0], from: 4.9, to: 5.2, yaw: 4 }]),
  summary: 'One foot on a knee-height box, drive up through that heel to stand tall on the box without pushing off the back foot, then step down with control. Leg strength and balance, one side at a time.',
  moments: [{ t: 0.9, label: 'Drive', note: 'Weight on the top foot, knee over the toes, chest up. The bottom foot only follows.', key: true }],
  camera: { target: [0, 1.0, 0.2], distance: 4.0, view: 'side', best: [3.0, 1.5, 2.6], bestTarget: [0, 0.9, 0.2] } });
const WS = P(base, { pelvis: [-2, 0, 0], neck: [-2, 0, 0] }, legs(88, 90, 0, 8), arms([4, 10, 0], 6));
const wallSit = spec({ title: 'Wall sit', duration: 6.0, keyframes: [K(0, [0, 0.95, -0.12], P(base, arms([4, 10, 0], 6))), K(0.8, [0, 0.52, -0.12], WS), K(5.4, [0, 0.52, -0.12], WS), K(6.0, [0, 0.95, -0.12], P(base, arms([4, 10, 0], 6)))],
  environment: { ...GYM, fixtures: [{ type: 'wall', from: [-1, -0.3], to: [1, -0.3], height: 2.2, color: '#2a2f38' }] },
  plants: feet(0, 6.0, 0.14, 0.38),
  summary: 'Back flat against a wall, slide down until the thighs are level with the floor and the knees are over the ankles, then hold. Builds the leg endurance to hold a base position through a whole routine.',
  moments: [{ t: 3, label: 'Hold', note: 'Thighs level, knees over ankles, back flat on the wall. Build up to 45 to 60 seconds.', key: true }],
  camera: { target: [0, 0.6, 0.1], distance: 3.4, view: 'side', best: [2.8, 1.2, 2.0], bestTarget: [0, 0.55, 0.1] } });
const NK = P(base, { hipL: [0, 4, 0], hipR: [0, 4, 0], kneeL: [90, 0, 0], kneeR: [90, 0, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([20, 20, 0], 70));
const NL = P(NK, { pelvis: [62, 0, 0], neck: [-30, 0, 0], kneeL: [28, 0, 0], kneeR: [28, 0, 0] }, arms([80, 20, 0], 60));
const NF = P(NK, { pelvis: [84, 0, 0], neck: [-56, 0, 0], kneeL: [6, 0, 0], kneeR: [6, 0, 0] }, arms([84, 20, 0], 30));
const nordic = spec({ title: 'Nordic hamstring curl', duration: 6.6, keyframes: [K(0, [0, 0.58, 0], NK), K(0.5, [0, 0.58, 0], NK), K(2.6, [0, 0.4, 0.36], NL), K(3.1, [0, 0.27, 0.5], NF), K(3.6, [0, 0.3, 0.46], NF), K(4.6, [0, 0.52, 0.1], P(NK, { pelvis: [30, 0, 0] })), K(5.4, [0, 0.58, 0], NK), K(6.6, [0, 0.58, 0], NK)],
  environment: { ...GYM, fixtures: [{ type: 'bar', from: [-0.4, 0.13, -0.42], to: [0.4, 0.13, -0.42], color: '#c0c4cc' }] },
  contacts: hands(0.72, 3.0, 3.8, 0, 0.2),
  summary: 'Kneeling with the heels held down (a partner, a pad or a bar), lean forward as slowly as possible with a straight body from knees to head, catch yourself with the hands, then push back up. One of the best-studied ways to protect the hamstrings in sprinting and jumping athletes.',
  moments: [{ t: 2.0, label: 'Lower slowly', note: 'Hips stay forward in a straight line; fight the fall all the way down with the hamstrings.', key: true }, { t: 3.2, label: 'Catch', note: 'Catch with the hands, push back to the start. Start with 3 to 5 slow reps.' }],
  camera: { target: [0, 0.4, 0.2], distance: 3.4, view: 'side', best: [2.6, 1.2, 2.0], bestTarget: [0, 0.35, 0.2] } });

// power: broad jump, pogo hops, tuck jump
const bjKeys = [K(0, [0, 0.95, 0], P(base, arms([0, 8, 0]))), K(0.4, [0, 0.95, 0], P(base, arms([60, 8, 0]))),
  K(0.7, [0, squatY(90) + 0.02, -0.1], P(base, { pelvis: [40, 0, 0], neck: [-14, 0, 0] }, legs(80, 90, 24), arms([-60, 14, 0]))),
  K(0.86, [0, 0.95, 0.12], P(base, { pelvis: [30, 0, 0] }, legs(10, 10, -30), arms([140, 10, 0]))),
  K(1.06, [0, 1.25, 0.7], P(base, { pelvis: [10, 0, 0] }, legs(60, 90, -10), arms([120, 10, 0]))),
  K(1.26, [0, 1.0, 1.3], P(base, { pelvis: [20, 0, 0] }, legs(100, 70, 20), arms([80, 10, 0]))),
  K(1.38, [0, squatY(80) + 0.02, 1.62], P(base, { pelvis: [36, 0, 0] }, legs(80, 80, 24), arms([60, 10, 0]))),
  K(2.1, [0, 0.95, 1.7], P(base, arms([0, 8, 0]))), K(2.8, [0, 0.95, 1.7], P(base, arms([0, 8, 0])))];
const broadJump = spec({ title: 'Broad jump', duration: 2.8, keyframes: bjKeys, plants: [...feet(0, 0.88, 0.13, 0, { heel: 0, heelTo: 0.12 }), ...feet(1.36, 2.8, 0.13, 1.75)],
  summary: 'Swing the arms back, load the hips, then jump as far forward as possible and stick the landing in a quarter squat. Horizontal power for running tumbling and hurdles.',
  moments: [{ t: 0.7, label: 'Load', note: 'Arms back, hips back, chest over the knees.' }, { t: 1.38, label: 'Stick', note: 'Land soft on both feet, knees over toes, hold it for two seconds before the next rep.', key: true }],
  camera: { target: [0, 0.9, 0.8], distance: 4.6, view: 'side', best: [3.6, 1.5, 3.2], bestTarget: [0, 0.9, 0.8], follow: false } });
const pogoKeys = (() => { const o = [K(0, [0, 0.95, 0], P(base, arms([10, 10, 0], 80)))]; let t = 0.4; o.push(K(t, [0, 0.95, 0], P(base, arms([10, 10, 0], 80))));
  for (let i = 0; i < 8; i++) { o.push(K(t + 0.1, [0, 1.1, 0], P(base, legs(0, 2, -30), arms([10, 10, 0], 80))), K(t + 0.2, [0, 0.95, 0], P(base, legs(4, 6, -10), arms([10, 10, 0], 80))), K(t + 0.25, [0, 0.93, 0], P(base, legs(8, 12, 4), arms([10, 10, 0], 80)))); t += 0.3; }
  o.push(K(t + 0.5, [0, 0.95, 0], P(base, arms([4, 10, 0], 6)))); return { keys: o, end: t + 0.5 }; })();
const pogoPlants = []; for (let i = 0; i < 8; i++) { const t = 0.4 + i * 0.3; pogoPlants.push(...feet(t + 0.17, t + 0.3, 0.12, 0, { heel: 0.08, heelTo: 0.04 })); }
const pogo = spec({ title: 'Pogo hops', duration: pogoKeys.end, keyframes: pogoKeys.keys, plants: [...feet(0, 0.42, 0.12), ...pogoPlants, ...feet(pogoKeys.end - 0.3, pogoKeys.end, 0.12)],
  summary: 'Quick, small hops on the balls of the feet with stiff ankles and nearly straight knees, spending as little time on the floor as possible. Trains the springy ankles that power back handsprings and rebounds.',
  moments: [{ t: 1.0, label: 'Bounce', note: 'Stay on the balls of the feet, heels never touch, knees almost straight. Quick off the floor like it is hot.', key: true }],
  camera: { target: [0, 0.8, 0], distance: 3.6, view: 'side', best: [2.8, 1.2, 2.4], bestTarget: [0, 0.7, 0] } });
const tjKeys = (() => { const o = [K(0, [0, 0.95, 0], P(base, arms([0, 8, 0])))]; let t = 0.4;
  for (let i = 0; i < 2; i++) { o.push(K(t, [0, 0.95, 0], P(base, arms([0, 8, 0]))), K(t + 0.25, [0, squatY(70), -0.04], P(base, { pelvis: [26, 0, 0] }, legs(60, 70, 20), arms([-40, 10, 0]))),
    K(t + 0.42, [0, 1.05, 0], P(base, legs(0, 2, -30), arms([150, 10, 0]))), K(t + 0.58, [0, 1.42, 0], P(base, { pelvis: [-10, 0, 0] }, legs(120, 140, -30), arms([90, 10, 0], 40))),
    K(t + 0.74, [0, 1.1, 0], P(base, legs(10, 10, -30), arms([60, 10, 0]))), K(t + 0.86, [0, squatY(60), 0], P(base, { pelvis: [20, 0, 0] }, legs(50, 60, 20), arms([40, 10, 0])))); t += 1.5; }
  o.push(K(t, [0, 0.95, 0], P(base, arms([0, 8, 0])))); return { keys: o, end: t }; })();
const tuckJump = spec({ title: 'Tuck jump', duration: tjKeys.end, keyframes: tjKeys.keys, plants: [0.4, 1.9].flatMap(t => [...feet(t - 0.4 + (t > 1 ? 0.4 : 0), t + 0.4, 0.13), ...feet(t + 0.8, t + 1.5, 0.13)]),
  summary: 'Jump straight up and pull the knees to the chest at the top, then open and land softly. Explosive hip flexors and fast knee drive for jumps, and a quick check of landing control.',
  moments: [{ t: 0.98, label: 'Tuck', note: 'Knees come up to the chest, not the chest down to the knees. Open before the landing.', key: true }],
  camera: { target: [0, 1.0, 0], distance: 4.0, view: 'side', best: [3.0, 1.4, 2.6], bestTarget: [0, 0.9, 0] } });

// tumbler prep: wrist rocks; flexibility: straddle stretch
const WR0 = P(base, { pelvis: [88, 0, 0], neck: [-60, 0, 0], hipL: [90, 6, 0], hipR: [90, 6, 0], kneeL: [90, 0, 0], kneeR: [90, 0, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([88, 12, 0], 2));
const WR1 = P(WR0, { hipL: [70, 6, 0], hipR: [70, 6, 0] }, arms([62, 12, 0], 2));
const wrist = spec({ title: 'Wrist rocks', duration: 6.0, keyframes: [0, 0.4, 1.4, 2.4, 3.4, 4.4, 5.4, 6.0].map((t, i) => K(t, i % 2 && i < 7 ? [0, 0.52, 0.16] : [0, 0.52, 0], i % 2 && i < 7 ? WR1 : WR0)),
  contacts: hands(0.6, 0, 6.0, 0, 0.18),
  summary: 'On hands and knees with fingers spread, rock the shoulders forward past the hands and back, slowly, to warm up and strengthen the wrists. Wrists take the hardest hits in back handsprings; prepare them before every tumbling session.',
  moments: [{ t: 1.4, label: 'Rock forward', note: 'Shoulders past the fingertips, arms straight, palms flat. Ten slow rocks, then turn the fingers back and repeat gently.', key: true }],
  camera: { target: [0, 0.4, 0.3], distance: 3.2, view: 'side', best: [2.4, 1.2, 2.0], bestTarget: [0, 0.35, 0.3] } });
const STR0 = P(base, { pelvis: [10, 0, 0] }, { hipL: [46, 98, 90], hipR: [46, 98, 90], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, arms([150, 20, 0], 4));
const STR1 = P(base, { pelvis: [46, 0, 0], spine: [12, 0, 0], chest: [10, 0, 0], neck: [6, 0, 0] }, { hipL: [38, 118, 90], hipR: [38, 118, 90], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, arms([120, 14, 0], 4));
const straddle = spec({ title: 'Straddle stretch', duration: 6.0, keyframes: [K(0, [0, 0.12, 0], STR0), K(0.6, [0, 0.12, 0], STR0), K(1.8, [0, 0.12, 0.02], STR1), K(5.0, [0, 0.12, 0.02], STR1), K(6.0, [0, 0.12, 0], STR0)],
  summary: 'Sit with the legs wide and straight, knees and toes pointing up, then walk the hands forward and fold from the hips with a long back. The flexibility behind a high toe touch.',
  moments: [{ t: 3, label: 'Fold', note: 'Fold from the hips, not the back; kneecaps face the ceiling. Hold 30 to 45 seconds and breathe.', key: true }],
  camera: { target: [0, 0.3, 0.3], distance: 3.4, view: 'front', best: [1.8, 1.4, 2.8], bestTarget: [0, 0.25, 0.3] } });

// ---------------- the library ----------------
// focus: legs | arms | core | mobility. equip: none | band | db | box | mb | bar | gym. dose: reps | power | hold
export const EXERCISES = [
  { id: 'bw-squat', spec: bwSquat, focus: ['legs'], equip: 'none', dose: 'reps', muscles: 'Quads, glutes', cues: ['Knees out over the toes', 'Chest up, heels down', 'Thighs level at the bottom'] },
  { id: 'goblet-squat', spec: goblet, focus: ['legs'], equip: 'db', dose: 'reps', muscles: 'Quads, glutes, core', cues: ['Weight at the chest', 'Elbows inside the knees', 'Drive through the whole foot'] },
  { id: 'back-squat', spec: backSquat, focus: ['legs', 'core'], equip: 'gym', dose: 'reps', muscles: 'Quads, glutes, back', cues: ['Brace before every rep', 'Knees out, bar over mid-foot', 'Chest and hips rise together'], coach: true },
  { id: 'reverse-lunge', spec: lunge, focus: ['legs'], equip: 'none', dose: 'reps', muscles: 'Quads, glutes, balance', note: 'Hold dumbbells once bodyweight is easy.', cues: ['Hold dumbbells once bodyweight is easy', 'Step back, not out', 'Back knee just above the floor', 'Push through the front heel'], perSide: true },
  { id: 'box-jump', spec: boxJump, focus: ['legs'], equip: 'box', dose: 'power', muscles: 'Jump power', cues: ['Swing and jump up', 'Land soft and quiet', 'Step down, never jump down'] },
  { id: 'lateral-walk', spec: latWalk, focus: ['legs'], equip: 'band', dose: 'reps', muscles: 'Side hips, knee control', cues: ['Quarter squat', 'Knees push out on the band', 'Band never goes slack'], perSide: true },
  { id: 'calf-raise', spec: calfRaise, focus: ['legs'], equip: 'none', dose: 'reps', muscles: 'Calves, Achilles', cues: ['All the way up', 'Pause at the top', 'Three-count lower'], perSide: true },
  { id: 'push-up', spec: pushUp, focus: ['arms', 'core'], equip: 'none', dose: 'reps', muscles: 'Chest, shoulders, arms', cues: ['Straight line head to heels', 'Elbows at 45 degrees', 'Push the floor away'] },
  { id: 'db-press', spec: dbPress, focus: ['arms'], equip: 'db', dose: 'reps', muscles: 'Shoulders, arms', cues: ['Ribs down, glutes tight', 'Lock out by the ears', 'Lower with control'] },
  { id: 'pull-apart', spec: pullApart, focus: ['arms'], equip: 'band', dose: 'reps', muscles: 'Upper back, rear shoulders', cues: ['Arms straight', 'Shoulders down', 'Squeeze the blades together'] },
  { id: 'handstand', spec: handstand, focus: ['arms', 'core'], equip: 'none', dose: 'hold', muscles: 'Shoulders, core', cues: ['Push tall through the shoulders', 'Ribs in, glutes tight', 'Step down one leg at a time'], coach: true },
  { id: 'pull-up', spec: pullUp, focus: ['arms', 'core'], equip: 'bar', dose: 'reps', muscles: 'Back, arms, grip', cues: ['Start from straight arms', 'Chest to the bar', 'Lower all the way'] },
  { id: 'push-press', spec: pushPress, focus: ['arms', 'legs'], equip: 'gym', dose: 'power', muscles: 'Shoulders, legs, power', cues: ['Short, straight dip', 'Drive with the legs', 'Lock out overhead'], coach: true },
  { id: 'db-rdl', spec: dbRdl, focus: ['core', 'legs'], equip: 'db', dose: 'reps', muscles: 'Hamstrings, glutes, back', cues: ['Hips back, soft knees', 'Flat back', 'Weights close to the legs'] },
  { id: 'deadlift', spec: deadlift, focus: ['core', 'legs'], equip: 'gym', dose: 'reps', muscles: 'Back, glutes, hamstrings', cues: ['Bar over mid-foot', 'Flat, braced back', 'Push the floor away'], coach: true },
  { id: 'db-row', spec: row, focus: ['core', 'arms'], equip: 'db', dose: 'reps', muscles: 'Upper back, arms', cues: ['Flat back, still body', 'Elbows to the hips', 'Squeeze, then lower slowly'] },
  { id: 'hollow', spec: hollowSpec, focus: ['core'], equip: 'none', dose: 'hold', muscles: 'Abs, body tension', cues: ['Lower back on the floor', 'Arms by the ears', 'Legs low but not touching'] },
  { id: 'arch', spec: archSpec, focus: ['core'], equip: 'none', dose: 'hold', muscles: 'Back, glutes', cues: ['Squeeze the glutes first', 'Lift arms, chest and legs', 'Eyes on the floor'] },
  { id: 'med-ball-slam', spec: slam, focus: ['core', 'arms'], equip: 'mb', dose: 'power', muscles: 'Core power, lats', cues: ['Reach tall on the toes', 'Snap the abs and hips down', 'Flat back to pick it up'] },
  { id: 'bridge', spec: bridgeSpec, focus: ['mobility', 'arms'], equip: 'none', dose: 'hold', muscles: 'Shoulders, upper back', cues: ['Straight arms', 'Shoulders over the hands', 'Breathe in the hold'] },
  { id: 'pike', spec: pike, focus: ['mobility'], equip: 'none', dose: 'hold', muscles: 'Hamstrings', cues: ['Fold from the hips', 'Long back, straight knees', 'Sink a little each breath'] },
  { id: 'hip-flexor', spec: hipFlexor, focus: ['mobility', 'legs'], equip: 'none', dose: 'hold', muscles: 'Hip flexors', cues: ['Front shin vertical', 'Squeeze the back glute', 'Tuck the tailbone'], perSide: true },
  { id: 'puppy', spec: puppy, focus: ['mobility', 'arms'], equip: 'none', dose: 'hold', muscles: 'Shoulders, lats', cues: ['Hips over the knees', 'Arms straight', 'Let the chest sink'] },
  { id: 'plank', spec: plank, focus: ['core'], equip: 'none', dose: 'hold', muscles: 'Core, shoulders', cues: ['Elbows under shoulders', 'One straight line', 'Glutes and abs tight'] },
  { id: 'side-plank', spec: sidePlank, focus: ['core'], equip: 'none', dose: 'hold', muscles: 'Side core, hips', cues: ['Elbow under shoulder', 'Hips high and forward', 'Switch sides'], perSide: true },
  { id: 'dead-bug', spec: deadBug, focus: ['core'], equip: 'none', dose: 'reps', muscles: 'Deep core', cues: ['Low back stays down', 'Opposite arm and leg', 'Slow and controlled'], perSide: true },
  { id: 'v-up', spec: vUp, focus: ['core'], equip: 'none', dose: 'reps', muscles: 'Abs, hip flexors', cues: ['Legs straight together', 'Reach past the shins', 'Lower slowly'] },
  { id: 'sl-bridge', spec: slBridge, focus: ['legs', 'core'], equip: 'none', dose: 'reps', muscles: 'Glutes, hamstrings', cues: ['Push through the heel', 'Hips level', 'Squeeze at the top'], perSide: true },
  { id: 'split-squat', spec: splitSquat, focus: ['legs'], equip: 'box', dose: 'reps', muscles: 'Quads, glutes, balance', cues: ['Back foot on the box', 'Straight down, chest tall', 'Drive through front heel'], perSide: true },
  { id: 'step-up', spec: stepUp, focus: ['legs'], equip: 'box', dose: 'reps', muscles: 'Quads, glutes, balance', cues: ['Whole foot on the box', 'Drive with the top leg', 'Step down slowly'], perSide: true },
  { id: 'wall-sit', spec: wallSit, focus: ['legs'], equip: 'none', dose: 'hold', muscles: 'Quads, endurance', cues: ['Back flat on the wall', 'Thighs level', 'Knees over ankles'] },
  { id: 'nordic', spec: nordic, focus: ['legs'], equip: 'none', dose: 'slow', muscles: 'Hamstrings', cues: ['Heels held down', 'Straight line knees to head', 'Lower as slowly as you can'], coach: true },
  { id: 'broad-jump', spec: broadJump, focus: ['legs'], equip: 'none', dose: 'power', muscles: 'Jump power', cues: ['Arms back, hips back', 'Jump out and up', 'Stick the landing'] },
  { id: 'pogo', spec: pogo, focus: ['legs'], equip: 'none', dose: 'hold', muscles: 'Ankles, calves', cues: ['Balls of the feet', 'Stiff ankles', 'Quick off the floor'] },
  { id: 'tuck-jump', spec: tuckJump, focus: ['legs', 'core'], equip: 'none', dose: 'power', muscles: 'Jump power, hip flexors', cues: ['Jump straight up', 'Knees to chest', 'Land soft'] },
  { id: 'wrist-rocks', spec: wrist, focus: ['mobility', 'arms'], equip: 'none', dose: 'hold', muscles: 'Wrists, forearms', cues: ['Fingers spread', 'Shoulders past the hands', 'Slow rocks'] },
  { id: 'straddle', spec: straddle, focus: ['mobility', 'legs'], equip: 'none', dose: 'hold', muscles: 'Hamstrings, inner thighs', cues: ['Legs wide and straight', 'Kneecaps up', 'Fold from the hips'] },
];
export const EQUIP = { none: 'Bodyweight', band: 'Band', db: 'Dumbbells', box: 'Box', mb: 'Med ball', bar: 'Pull-up bar', gym: 'Barbell' };
export const FOCUS = { legs: 'Legs', arms: 'Arms and shoulders', core: 'Back and core', mobility: 'Flexibility and mobility' };
