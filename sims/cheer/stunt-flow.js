// Prep to cradle, written as one continuous movement instead of a list of poses.
//
// Every part of every body has its own curve with its own timing (legs before hips, hips before arms, arms before
// head), so nothing starts or stops together. The flyer's feet are a height curve the bases carry: the group sinks under
// her weight, drives, steps in under her, settles, and keeps making small balance corrections while she is up. In the air
// she is on a true gravity arc from the pop to the catch. The curves are then written out as ordinary spec keyframes.
//
// Frame: the flyer faces +Z at x = 0; the left base stands at +X, the right base at -X, the back spot behind her (-Z).
import { pchip } from '../../lib/timeline.js';
import { P, STAND, squatY } from './kit.js';
import { FLOOR } from './toe-touch.js';

const END = 9.3, DT = 0.04, G = 9.81;
// ---- counts ----
const T = { land: 1.92, sponge: 2.13, prep: 2.66, dip: 5.62, low: 5.86, pop: 6.06, down: 8.34 };
const PREP = 1.31;                    // soles at the bases' chests (their collar bones are at about 1.43 when they stand)
const POPY = 1.46 + 0.94, POPV = 2.55; // hips and rising speed as she leaves the hands
const CATCHY = 1.24;
const airT = (POPV + Math.sqrt(POPV * POPV + 2 * G * (POPY - CATCHY))) / G;
T.catch = +(T.pop + airT).toFixed(3); T.apex = T.pop + POPV / G;

const D2R = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const win = (t, a, b, r = 0.3) => ss(a, a + r, t) * (1 - ss(b - r, b, t));
/** A number over time from [[t, v], ...], rounded off a little at its turning points so it flows through them. */
const curve = (keys, soft = 0.035) => { const f = pchip(keys.map(k => k[0]), keys.map(k => k[1])); return soft ? t => 0.12 * f(t - 1.6 * soft) + 0.22 * f(t - 0.8 * soft) + 0.32 * f(t) + 0.22 * f(t + 0.8 * soft) + 0.12 * f(t + 1.6 * soft) : f; };
/** The same for a joint: [[t, [a, b, c]], ...]; lag moves the whole track later. */
const joint = (keys, lag = 0, soft) => { const f = [0, 1, 2].map(i => curve(keys.map(([t, v]) => [t + lag, v[i] || 0]), soft)); return t => f.map(g => g(t)); };
/** Slow irregular drift, about -1 to 1: the balance corrections and breathing nobody can switch off. */
const drift = (t, s) => 0.55 * Math.sin(1.9 * t + s) + 0.3 * Math.sin(3.1 * t + 2.3 * s) + 0.15 * Math.sin(5.3 * t + 4.1 * s);

// ---- the flyer's feet (height of her soles) and how far her legs are folded over them ----
const sole = curve([[1.7, 0], [1.8, 0.34], [1.9, 0.66], [T.sponge, 0.5], [2.24, 0.56], [2.46, 1.0], [T.prep, PREP + 0.05], [2.86, PREP - 0.035], [3.08, PREP + 0.008], [3.3, PREP], [3.6, PREP], [3.78, PREP - 0.018], [4.0, PREP + 0.004], [4.16, PREP - 0.02], [4.45, PREP], [4.72, PREP], [4.88, PREP - 0.018], [5.15, PREP], [T.dip - 0.1, PREP], [T.low, PREP - 0.21], [T.pop, 1.46], [T.pop + 0.05, 1.58]], 0.02);
const fold = curve([[1.72, 0.05], [1.9, 0.2], [T.sponge + 0.03, 0.27], [2.3, 0.17], [2.5, 0.045], [T.prep, 0.006], [2.88, 0.022], [3.1, 0.004], [T.low - 0.06, 0.004], [T.pop, 0]], 0.03);
const soleY = t => sole(t) + 0.004 * drift(t, 1.3) * win(t, 3.0, T.dip);
const ground = curve([[0, 0.94], [0.5, 0.946], [1.0, 0.94], [1.22, 0.92], [1.5, 0.71], [1.6, 0.76], [1.72, 1.0], [1.92, 1.4]], 0.02);
const cradle = curve([[T.catch + 0.22, 0.925], [T.catch + 0.5, 0.985], [T.catch + 0.8, 0.965], [7.72, 0.975], [8.05, 0.93], [T.down, 0.885], [8.62, 0.945], [END, 0.946]], 0.03);
function hipY(t) {
  if (t < 1.88) return ground(t);
  if (t < T.pop) { const u = ss(1.88, 1.96, t); return ground(t) * (1 - u) + (soleY(t) + 0.94 - fold(t)) * u; }
  if (t < T.catch) { const u = t - T.pop; return POPY + POPV * u - G / 2 * u * u; }
  const S = 0.22, u = (t - T.catch) / S; // the catch: her speed is taken out over 0.2 s, not stopped dead
  if (u < 1) { const v = (POPV - G * airT) * S, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * CATCHY + (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * cradle(T.catch + S); }
  return cradle(t);
}
const hipX = t => 0.012 * drift(t, 0.4) * win(t, 2.4, T.dip + 0.2) + 0.01 * drift(t, 3) * (win(t, -1, 1.4) + win(t, 8.6, 12));
const hipZ = curve([[0, -0.02], [1.2, -0.03], [1.5, -0.075], [1.72, -0.03], [1.92, -0.05], [2.13, -0.06], [2.6, -0.02], [T.pop, -0.02], [T.apex, -0.01], [T.catch, 0.07], [T.catch + 0.25, 0.1], [7.8, 0.09], [T.down, 0.09], [8.7, 0.1], [END, 0.1]]);

const FL = { // the flyer: [flex, twist or abduct, side bend or twist]
  pelvis: joint([[0, [0]], [1.15, [2]], [1.5, [22]], [1.74, [2]], [1.92, [8]], [T.sponge, [13]], [2.46, [3]], [T.prep, [-3]], [2.9, [1]], [T.dip, [0]], [T.low, [2]], [T.pop, [-3]], [T.apex, [-6]], [6.62, [-14]], [T.catch, [-40]], [T.catch + 0.24, [-47]], [7.3, [-41]], [7.75, [-42]], [8.08, [-20]], [T.down, [9]], [8.65, [0]], [END, [0]]]),
  spine: joint([[0, [0]], [1.5, [10]], [1.74, [-3]], [T.sponge, [9]], [2.5, [-2]], [T.prep, [-4]], [2.95, [0]], [T.low, [1]], [T.pop, [-5]], [T.apex, [-7]], [T.catch, [10]], [T.catch + 0.24, [17]], [7.3, [10]], [7.75, [10]], [T.down, [8]], [8.7, [-1]], [END, [0]]], 0.03),
  chest: joint([[0, [0]], [1.5, [8]], [1.76, [-6]], [T.sponge, [8]], [2.5, [-3]], [T.prep, [-7]], [2.95, [-2]], [3.7, [3]], [3.95, [3]], [4.1, [-7]], [4.6, [-4]], [4.85, [-3, 6]], [5.3, [-3, 6]], [T.low, [0]], [T.pop, [-8]], [T.apex, [-11]], [T.catch, [12]], [T.catch + 0.26, [20]], [7.3, [11]], [7.75, [10]], [T.down, [6]], [8.75, [-5]], [END, [-3]]], 0.05),
  neck: joint([[0, [0, 4]], [0.6, [2, 12]], [1.1, [5, 0]], [1.5, [8]], [1.74, [-4]], [1.95, [12]], [2.3, [8]], [2.7, [-7]], [3.1, [-2]], [3.72, [7, 0]], [3.95, [6, 0]], [4.1, [-9, 0]], [4.7, [-3, 0]], [4.88, [-3, 15]], [5.35, [-1, 9]], [5.7, [3, 0]], [T.pop, [-5]], [T.apex, [2]], [T.catch, [20]], [T.catch + 0.28, [27]], [7.25, [14, -10]], [7.8, [18, 0]], [8.3, [10]], [8.75, [-5, 0]], [END, [-2, 5]]], 0.02),
  hip: joint([[0, [0, 2]], [1.15, [2, 2]], [1.5, [46, 5]], [1.72, [2, 2]], [1.82, [44, 4]], [1.95, [40, 3]], [2.6, [2, 2]], [T.pop, [0, 1]], [T.apex, [-7, 1]], [6.52, [6, 2]], [T.catch, [72, 3]], [T.catch + 0.24, [84, 4]], [7.3, [74, 4]], [7.72, [74, 4]], [8.05, [44, 4]], [T.down, [34, 3]], [8.65, [2, 3]], [END, [0, 3]]]),
  knee: joint([[0, [0]], [1.15, [4]], [1.5, [72]], [1.72, [3]], [1.82, [68]], [1.95, [58]], [2.6, [2]], [T.pop, [0]], [6.5, [2]], [T.catch, [5]], [T.catch + 0.26, [14]], [7.3, [6]], [7.75, [8]], [8.05, [26]], [T.down, [40]], [8.66, [2]], [END, [0]]]),
  ankle: joint([[0, [0]], [1.5, [22]], [1.72, [-34]], [1.88, [2]], [T.pop, [0]], [T.pop + 0.1, [-36]], [7.75, [-36]], [8.1, [-14]], [T.down, [12]], [8.65, [0]], [END, [0]]]),
};
// arms: on the bases' shoulders, press through, hit a high V as she arrives; clasp, touchdown, high V; ride the pop; catch
const V_ = [16, 134, 0], CLASP = [44, 8, 0], TD = [8, 171, 0];
const AS = [[0, [3, 8]], [0.55, [6, 10]], [0.95, [64, 34]], [1.5, [70, 34]], [1.75, [58, 34]], [2.3, [40, 40]], [2.5, [30, 84]], [2.74, [14, 140]], [2.92, [17, 131]], [3.15, V_], [3.5, V_], [3.72, CLASP], [3.92, [46, 8]], [4.08, [8, 175]], [4.24, TD], [4.62, TD], [4.8, [18, 128]], [4.95, V_], [5.45, [16, 132]], [T.low, [12, 86]], [T.pop, [16, 116]], [T.apex, [14, 128]], [6.62, [34, 98]], [T.catch, [60, 76]], [T.catch + 0.25, [52, 70]], [7.7, [58, 70]], [8.1, [48, 34]], [T.down, [44, 24]], [8.5, [34, 22]], [8.68, [15, 140]], [8.88, V_], [END, [17, 133]]];
const AE = [[0, [6]], [0.55, [24]], [0.95, [54]], [1.5, [70]], [1.74, [26]], [1.94, [30]], [2.14, [44]], [2.4, [22]], [2.74, [0]], [3.5, [0]], [3.7, [132]], [3.94, [136]], [4.1, [0]], [4.62, [0]], [5.45, [0]], [T.low, [10]], [T.pop, [2]], [6.6, [6]], [T.catch, [26]], [7.7, [30]], [8.2, [24]], [8.5, [60]], [8.7, [0]], [END, [0]]];
FL.shoulderL = joint(AS); FL.shoulderR = joint(AS, 0.022); FL.elbowL = joint(AE, 0.025); FL.elbowR = joint(AE, 0.045);
FL.wrist = joint([[0, [6]], [2.4, [-20]], [2.8, [0]], [3.7, [8]], [4.2, [0]], [T.low, [-14]], [T.pop, [14]], [T.apex, [-10]], [T.catch, [0]], [END, [0]]], 0.06);

function flyerKey(t) {
  const up = win(t, 2.9, T.dip + 0.1), idle = win(t, -1, 1.3) + win(t, 8.7, 12), j = {}, sway = drift(t, 0.4);
  for (const n of ['pelvis', 'spine', 'chest', 'neck']) j[n] = FL[n](t);
  for (const s of ['L', 'R']) { j['hip' + s] = FL.hip(t); j['knee' + s] = FL.knee(t); j['ankle' + s] = FL.ankle(t); j['shoulder' + s] = FL['shoulder' + s](t); j['elbow' + s] = FL['elbow' + s](t); j['wrist' + s] = FL.wrist(t); }
  // up top her hips and ribs answer each other: a squeeze to stay over her feet, never a frozen post
  j.pelvis[2] += 1.5 * sway * (up + idle); j.spine[2] -= 1.9 * drift(t - 0.12, 0.4) * (up + idle); j.chest[0] -= 1.5 * Math.sin(2.3 * t) * (up + idle); j.chest[2] += 1.0 * drift(t, 2.2) * (up + idle);
  j.neck[1] += 3 * drift(0.7 * t, 5) * (up + idle); j.neck[2] = 1.6 * drift(t, 1.9) * (up + idle);
  for (const [s, q] of [['L', 1.1], ['R', 4.2]]) { j['shoulder' + s][1] += 1.6 * drift(t, q) * up; j['shoulder' + s][0] += 1.4 * drift(t, q + 1) * (up + idle); }
  j.head = [j.neck[0] * 0.35, j.neck[1] * 0.5, j.neck[2] * 0.6];
  return { t, root: [hipX(t), hipY(t), hipZ(t)], joints: j };
}

// ---- footwork: where each athlete stands, and which foot steps when ----
/** stances: [{c: [x, z], yaw, w: half the stance width, L: [lift, land], R: [lift, land]}]. Returns step paths and the ground under the hips. */
function footwork(stances, end = END) {
  const spot = (st, f) => { const a = st.yaw * D2R, k = (f === 'L' ? 1 : -1) * st.w, fw = (f === 'L' ? 1 : -1) * (st.split || 0); return [st.c[0] + k * Math.cos(a) + fw * Math.sin(a), st.c[1] - k * Math.sin(a) + fw * Math.cos(a)]; };
  const steps = ['L', 'R'].map(f => {
    const p0 = spot(stances[0], f), keys = [{ t: 0, pos: [p0[0], 0, p0[1]], yaw: stances[0].yaw, heel: 0 }];
    for (let i = 1; i < stances.length; i++) {
      const a = spot(stances[i - 1], f), b = spot(stances[i], f), [t0, t1] = stances[i][f], ya = stances[i - 1].yaw, yb = stances[i].yaw, at = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], h = stances[i].h || 0.075;
      const mid = at(0.55), off = at(0.04);
      keys.push({ t: t0 - 0.12, pos: [a[0], 0, a[1]], yaw: ya, heel: 0 }, { t: t0, pos: [a[0], 0.002, a[1]], yaw: ya, heel: 0.07 }, { t: t0 + (t1 - t0) * 0.2, pos: [off[0], 0.03, off[1]], yaw: ya, heel: 0.09 }, { t: t0 + (t1 - t0) * 0.6, pos: [mid[0], h, mid[1]], yaw: ya + (yb - ya) * 0.6, heel: 0.03 }, { t: t1, pos: [b[0], 0, b[1]], yaw: yb, heel: 0.01 }, { t: t1 + 0.08, pos: [b[0], 0, b[1]], yaw: yb, heel: 0 });
    }
    const l = keys[keys.length - 1]; keys.push({ ...l, t: end }); return { foot: f, dense: true, keys };
  });
  // the hips travel between the feet: the average of the two, moved a little early and toward the foot that carries the weight
  const track = (g, lead, s) => { const f = steps.map(st => curve(st.keys.map(k => [k.t, g(k)]), 0.06)); return t => s ? (f[0](t + lead) + f[1](t + lead)) / 2 : f[0](t); };
  const y = steps.map(st => curve(st.keys.map(k => [k.t, k.pos[1]]), 0.05));
  return { steps, x: track(k => k.pos[0], 0.05, 1), z: track(k => k.pos[2], 0.05, 1), yaw: track(k => k.yaw, 0.03, 1), carry: t => clamp((y[1](t + 0.05) - y[0](t + 0.05)) / 0.075, -1, 1) }; // +1: standing on the left foot
}

/** Look at the flyer: neck and head angles for an athlete whose head is at (d away, y high). */
const eyesUp = (t, d, y, share = 1) => { const target = hipY(t + 0.06) + (t > T.catch - 0.1 ? 0.35 : 0.42), a = Math.atan2(target - y, d) / D2R; return clamp(a, -25, 60) * 0.76 * share; };

function helper({ i, knee, lean, feet, arms, elbows, wide = 6, off = 0, seed, gaze, turn = 0, end = END, dip = T.dip, dt = DT }) {
  const k = curve(knee.map(([t, v]) => [t + off, v]), 0.03), ln = curve(lean.map(([t, v]) => [t + off, v]), 0.045), sh = joint(arms, off + 0.02), el = curve(elbows.map(([t, v]) => [t + off + 0.045, v]), 0.035), F = footwork(feet, end), keys = [];
  for (let n = 0; n * dt <= end + 1e-6; n++) {
    const t = n * dt, kn = Math.max(1, k(t) + 5 * drift(1.3 * t, seed + 5) * win(t, 2.9, dip)), a = F.yaw(t) * D2R, c = F.carry(t), d = drift(t, seed), back = 0.13 * Math.sin(kn * D2R / 2); // sitting back into the squat
    const lat = 0.045 * c + 0.028 * d, fx = Math.sin(a), fz = Math.cos(a), y = squatY(kn) - 0.012 - 0.008 * Math.abs(c), b = Math.sin(2.2 * t + seed);
    const x = F.x(t) - fx * back + Math.cos(a) * lat, z = F.z(t) - fz * back - Math.sin(a) * lat, g = gaze(t, y + 0.62), S = sh(t), e = Math.max(0, el(t)), bend = ln(t);
    keys.push({ t: +t.toFixed(3), root: [x, y, z], yaw: F.yaw(t), joints: { ...STAND,
      pelvis: [bend * 0.6 + 0.4 * d, 2.5 * c, -3.5 * c], spine: [bend * 0.3 + 0.5 * b, 0, 2 * c + 1.1 * drift(t - 0.1, seed)], chest: [bend * 0.25 - g[0] * 0.14 - 1.1 * b, turn * 0.2 + 1.4 * drift(t, seed + 2), 1.4 * c],
      neck: [-g[0] * 0.44 + 0.8 * b, g[1] * 0.5 + 2 * drift(0.6 * t, seed + 4), 1.2 * d], head: [-g[0] * 0.42, g[1] * 0.5, 0],
      shoulderL: [S[0] + 1.3 * d, S[1], S[2]], shoulderR: [S[0] - 1.1 * drift(t, seed + 1), S[1] + 0.8 * d, S[2]], elbowL: [e, 0, 0], elbowR: [Math.max(0, e + 2 * d), 0, 0], wristL: [6, 0, 0], wristR: [6, 0, 0],
      hipL: [kn * 0.75, wide, 0], hipR: [kn * 0.75, wide, 0], kneeL: [kn, 0, 0], kneeR: [kn, 0, 0], ankleL: [0, 0, 0], ankleR: [0, 0, 0] } });
  }
  return { keyframes: keys, steps: F.steps };
}

// legs of the bases: sink to the set, sink again as her weight lands, drive, soft knees at prep, dip, pop, absorb, set down
const BK = [[0, 3], [0.55, 6], [1.0, 74], [1.18, 90], [1.45, 87], [1.75, 80], [1.94, 90], [T.sponge, 112], [2.24, 104], [2.46, 40], [T.prep, 7], [2.88, 30], [3.15, 10], [3.55, 9], [3.76, 17], [3.98, 9], [4.14, 18], [4.45, 9], [4.7, 10], [4.86, 17], [5.15, 9], [T.dip - 0.1, 11], [T.low, 84], [T.pop - 0.03, 5], [6.3, 7], [6.62, 24], [T.catch, 34], [T.catch + 0.2, 84], [T.catch + 0.55, 36], [7.3, 38], [7.72, 36], [8.05, 56], [T.down, 64], [8.72, 6], [END, 4]];
const BL = [[0, 0], [0.6, 6], [1.1, 22], [1.75, 18], [T.sponge, 25], [2.4, 12], [T.prep, -3], [2.9, 4], [3.3, 0], [T.dip - 0.1, 0], [T.low, 7], [T.pop, -5], [6.5, -3], [T.catch, 6], [T.catch + 0.22, 19], [7.3, 8], [7.75, 9], [T.down, 26], [8.75, 0], [END, 0]];
const BA = [[0, [3, 9]], [0.5, [8, 12]], [0.95, [44, 16]], [1.8, [48, 14]], [T.sponge, [36, 16]], [2.4, [52, 20]], [T.prep, [50, 24]], [T.dip, [50, 24]], [T.low, [46, 24]], [T.pop, [140, 14]], [T.pop + 0.14, [164, 12]], [6.45, [140, 16]], [T.catch - 0.08, [84, 20]], [T.catch + 0.2, [44, 20]], [7.7, [46, 20]], [8.3, [44, 22]], [8.7, [6, 12]], [END, [3, 9]]];
const BE = [[0, 8], [0.5, 20], [0.95, 62], [1.8, 58], [T.sponge, 60], [2.4, 112], [T.prep, 130], [T.low, 134], [T.pop, 22], [T.pop + 0.12, 8], [6.45, 22], [T.catch - 0.08, 42], [T.catch + 0.2, 74], [7.7, 72], [8.3, 60], [8.7, 14], [END, 8]];

function base(side) {
  const s = side === 'L' ? 1 : -1, l = side === 'L' ? 0 : 0.05, yaw = -90 * s, first = side === 'L' ? 'R' : 'L', second = side === 'L' ? 'L' : 'R';
  const st = (x, z, y, w, a, b, more) => ({ c: [s * x, z], yaw: y, w, [first]: a && a.map(v => +(v + l).toFixed(3)), [second]: b && b.map(v => +(v + l).toFixed(3)), ...more });
  const feet = [st(0.86, 0.02, -42 * s, 0.1), st(0.49, 0, yaw, 0.21, [0.3, 0.62], [0.6, 0.92]), st(0.35, 0, yaw, 0.19, [2.22, 2.42], [2.42, 2.62], { h: 0.04 }), st(0.42, 0.03, yaw, 0.22, [6.2, 6.42], [6.4, 6.64], { h: 0.05 }), st(0.6, 0.06, -34 * s, 0.1, [8.42, 8.7], [8.66, 8.94])];
  const m = helper({ i: s > 0 ? 0 : 1, knee: BK, lean: BL, arms: BA, elbows: BE, feet, off: side === 'L' ? 0 : 0.03, seed: side === 'L' ? 0.7 : 3.9,
    gaze: (t, y) => { const on = ss(1.05, 1.5, t) * (1 - ss(8.45, 8.8, t)); return [eyesUp(t, 0.42, y) * on, 0]; } });
  const front = side === 'L' ? 'handL' : 'handR', back = side === 'L' ? 'handR' : 'handL', foot = 'ankle' + side;
  return { role: side === 'L' ? 'Base (left)' : 'Base (right)', ...m,
    figure: { pro: true, athlete: true, skin: side === 'L' ? '#8d5a3b' : '#e0b18c', shirt: '#14233f', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: side === 'L' ? '#1f1510' : '#6b4527', bowColor: '#39ff6a' },
    contacts: [ // heel hand and toe hand under her foot, then one arm under her back and one under her legs
      { hand: back, on: 'lead', joint: foot, off: [s * 0.055, -0.105, -0.045], palm: 'under', from: 1.9, to: T.pop - 0.01, ramp: 0.16 }, { hand: front, on: 'lead', joint: foot, off: [s * 0.055, -0.105, 0.085], palm: 'under', from: 1.9, to: T.pop - 0.01, ramp: 0.16 },
      { hand: back, on: 'lead', joint: 'spine', off: [s * 0.09, -0.12, -0.09], palm: 'under', from: T.catch - 0.03, to: 8.22, ramp: 0.2 }, { hand: front, on: 'lead', joint: 'knee' + side, off: [s * 0.03, -0.1, -0.1], palm: 'under', from: T.catch - 0.03, to: 8.0, ramp: 0.2 }] };
}

function backSpot() {
  const K = [[0, 3], [0.6, 5], [1.1, 26], [1.5, 34], [1.74, 12], [1.95, 16], [T.sponge, 40], [2.4, 16], [T.prep, 4], [2.9, 12], [3.2, 6], [4.4, 8], [T.dip - 0.1, 6], [T.low, 36], [T.pop - 0.02, 3], [6.4, 8], [T.catch, 24], [T.catch + 0.2, 50], [T.catch + 0.5, 24], [7.3, 28], [7.75, 24], [8.2, 30], [8.75, 5], [END, 3]];
  const L = [[0, 0], [1.1, 10], [1.5, 16], [1.8, 2], [T.sponge, 14], [T.prep, -3], [3.0, 1], [T.low, 6], [T.pop, -5], [6.5, -2], [T.catch, 6], [T.catch + 0.2, 14], [7.5, 5], [8.2, 12], [8.8, 0], [END, 0]];
  const A = [[0, [3, 9]], [0.6, [20, 14]], [1.0, [48, 16]], [1.8, [62, 16]], [T.sponge, [52, 18]], [2.45, [84, 20]], [T.prep, [92, 18]], [T.low, [84, 18]], [T.pop, [140, 14]], [T.pop + 0.15, [160, 12]], [6.5, [136, 18]], [T.catch - 0.08, [92, 22]], [T.catch + 0.2, [58, 24]], [7.7, [60, 22]], [8.4, [44, 20]], [8.85, [5, 11]], [END, [3, 9]]];
  const E = [[0, 8], [0.6, 40], [1.0, 58], [1.8, 40], [T.sponge, 60], [2.45, 48], [T.prep, 34], [T.low, 48], [T.pop, 14], [T.pop + 0.12, 8], [6.5, 20], [T.catch - 0.08, 46], [T.catch + 0.2, 70], [7.7, 66], [8.4, 60], [8.85, 14], [END, 8]];
  const feet = [{ c: [0.03, -0.92], yaw: 6, w: 0.09 }, { c: [0, -0.62], yaw: 0, w: 0.15, split: 0.07, L: [0.42, 0.74], R: [0.7, 0.98] }, { c: [0, -0.52], yaw: 0, w: 0.15, split: 0.08, L: [2.3, 2.48], R: [2.46, 2.66], h: 0.04 }, { c: [0, -0.66], yaw: 0, w: 0.18, split: 0.1, R: [6.2, 6.42], L: [6.4, 6.62], h: 0.05 }, { c: [0, -0.44], yaw: 0, w: 0.17, split: 0.1, R: [7.84, 8.04], L: [8.02, 8.22], h: 0.05 }, { c: [0, -0.62], yaw: 0, w: 0.1, L: [8.6, 8.82], R: [8.8, 9.02] }];
  const m = helper({ i: 2, knee: K, lean: L, arms: A, elbows: E, feet, off: -0.02, seed: 2.1, gaze: (t, y) => { const on = ss(0.9, 1.6, t) * (1 - ss(8.4, 8.85, t)); return [eyesUp(t, 0.6, y) * on, 0]; } });
  const two = (joint, x, y, z, from, to, ramp) => [['handL', 1], ['handR', -1]].map(([hand, k]) => ({ hand, on: 'lead', joint: joint.replace('*', k > 0 ? 'L' : 'R'), off: [k * x, y, z], from, to, ramp }));
  return { role: 'Back spot', ...m, figure: { pro: true, athlete: true, skin: '#b98360', shirt: '#39ff6a', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#2a1d14', bowColor: '#14233f' },
    contacts: [...two('pelvis', 0.15, 0.03, -0.06, 1.05, 2.3, 0.2), ...two('ankle*', 0.02, 0.0, -0.09, 2.66, T.pop - 0.02, 0.2), ...two('shoulder*', 0.01, -0.1, -0.05, T.catch - 0.02, 8.45, 0.2)] };
}

export function prepCradleFlow() {
  const keyframes = []; for (let n = 0; n * DT <= END + 1e-6; n++) keyframes.push(flyerKey(+(n * DT).toFixed(3)));
  // her feet: up on her toes and off the floor, then on the height curve in the bases' hands until the pop
  const path = s => { const k = [{ t: 1.7, pos: [s * 0.1, 0.0, -0.09], heel: 0.15 }, { t: 1.8, pos: [s * 0.1, soleY(1.8), -0.1], heel: 0.06 }];
    for (let t = 1.86; t < T.pop + 0.005; t += 0.04) k.push({ t: +t.toFixed(3), pos: [s * 0.1, soleY(t), -0.02 - 0.04 * (1 - ss(1.86, 2.1, t))], heel: 0 }); return k; };
  const plants = [];
  for (const [foot, s] of [['L', 1], ['R', -1]]) plants.push({ foot, pos: [s * 0.1, -0.09], from: 0, to: 1.54, yaw: 0 }, { foot, pos: [s * 0.1, -0.09], from: 1.54, to: 1.7, yaw: 0, heel: 0, heelTo: 0.15 }, { foot, pos: [s * 0.1, 0.09], from: T.down, to: END, yaw: 0 });
  const own = (from, to, x, z, ramp) => [['handL', 1, 0], ['handR', -1, 1]].map(([hand, s, mate]) => ({ hand, on: 'mate', mate, joint: 'chest', off: [s * x, 0.235, z], from, to, ramp }));
  return {
    title: 'Prep to cradle', sport: 'Cheer', duration: END, environment: FLOOR,
    summary: 'Load to prep, hold, then a straight cradle: the group sinks and drives together, the bases hold her feet at their chests, pop, reach early and take her weight with their legs.',
    figure: { pro: true, athlete: true, shirt: '#f4f4f0', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#c79a5b', bowColor: '#39ff6a', fists: false },
    keyframes, plants, steps: [['L', 1], ['R', -1]].flatMap(([foot, s]) => [{ foot, dense: true, keys: path(s) },
      { foot, ramp: 0.4, keys: [[8.2, 0.07, 0.17], [T.down, 0, 0.09], [8.44, 0, 0.09], [END, 0, 0.09]].map(([t, y, z]) => ({ t, pos: [s * 0.1, y, z], heel: 0 })) }]), // reaching for the floor as she is set down
    contacts: [...own(1.05, 2.28, -0.03, 0.0, 0.26), ...own(T.catch + 0.12, 8.2, 0.02, -0.06, 0.24)],
    partners: [base('L'), base('R'), backSpot()],
    moments: [
      { t: 0.3, label: 'Step in', note: 'Bases step in facing each other and sit into their set; the back spot steps up behind and takes the flyer\'s waist.' },
      { t: 1.5, label: 'Dip', note: 'The flyer puts her hands on the bases\' shoulders, bends her knees and jumps, pressing down through her arms.' },
      { t: T.sponge, label: 'Load', note: 'Both feet land in the bases\' hands and the whole group sinks together under her weight. That sink is where the power for the prep comes from.', key: true },
      { t: 2.46, label: 'Drive', note: 'Legs first, then arms: the bases stand up hard and step in under her while she stands up tall out of her own knees.' },
      { t: 3.0, label: 'Prep', note: 'Prep is at the bases\' chests. One hand under her heel and one under her toe, palms up, elbows down and close to the ribs, and the bases stand right under her so her weight goes into their legs. The back spot holds her ankles and lifts.', key: true },
      { t: 4.2, label: 'Motions', note: 'High V, clasp, touchdown, high V. Her arms move; her legs and middle stay squeezed over her feet. The bases keep breathing and make small corrections.' },
      { t: T.low, label: 'Dip', note: 'Everyone dips on the same count with their legs. The flyer stays locked and tall.' },
      { t: T.pop, label: 'Pop', note: 'Bases stand up fast and throw through their fingertips, then leave their arms up and step in, eyes on her.', key: true },
      { t: T.catch, label: 'Cradle', note: 'She rides up straight, then lifts her legs into a V. The bases reach up early, catch under her back and legs, and bend their knees to take her weight softly. The back spot catches under her arms.', key: true },
      { t: T.down, label: 'Set down', note: 'Bases lower her legs first and tip her onto her feet. Hands stay on her until she is balanced.' },
    ],
    camera: { target: [0, 1.6, 0], distance: 6.0, view: 'front', best: [4.1, 1.5, 5.9], bestTarget: [0, 1.78, 0], follow: false },
    sources: ['USASF Cheer Rules (level legality)', 'AACCA Cheerleading Safety Manual'],
  };
}
// shared with the other continuous-motion skills
export { curve, joint, ss, drift, win, helper, clamp };
