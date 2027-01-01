// Punch front, alone (level 3) and as the opening of a pass (level 4 and up): run, hurdle, two-foot punch, front tuck, then
// either a two-foot landing or a step-out straight into round-off, back handspring and a last skill.
// Written as continuous curves. The athlete runs along +Z. flip only ever grows; roll is the turn about the body's own length.
import { P, STAND } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { CHEER_FIG } from './drills-bhs.js';
import { curve, joint, ss, drift } from './stunt-flow.js';

const G = 9.81, OFF = 0.5, DT = 0.0275, o = t => +(t + OFF).toFixed(4);
const D = 1.48, DZ = 4.35; // when and where the round-off's lunge foot lands, after the step-out
const T = { hop: 0.9, hit: 1.21, off1: 1.36, land1: 1.98, snapR: 2.69, off2: 2.86, hands: 2.98, push: 3.21, snap: 3.33, up: 3.47, land: 4.28 };
const FZ = { hit: 1.78, out: 3.6, solo: 3.78, ro: 6.1, bhs: 8.25, end: 9.28 }, HZ = 7.6;
const shift = (keys, dt, dv = 0) => keys.map(([t, v]) => [t + dt, Array.isArray(v) ? v : v + dv]);
const arc = (t0, t1, y0, y1) => { const A = t1 - t0, v = (y1 - y0 + G * A * A / 2) / A, k = []; for (let i = 0; i <= 14; i++) { const u = A * i / 14; k.push([t0 + u, y0 + v * u - G / 2 * u * u]); } return k; };

// ---- shared by all: three running steps (right, left, right), hurdle, punch, tuck ----
const runY = [[-0.35, 0.945], [-0.12, 0.89], [0.02, 0.92], [0.11, 0.93], [0.2, 0.9], [0.28, 0.875], [0.36, 0.925], [0.415, 0.945], [0.47, 0.905], [0.54, 0.875], [0.61, 0.925], [0.675, 0.945], [0.74, 0.9], [0.82, 0.875], ...arc(T.hop, T.hit, 0.95, 0.89), [1.27, 0.88], [1.32, 0.96], ...arc(T.off1, T.land1, 1.05, 0.91)];
const runZ = [[-0.35, -2.72], [-0.15, -2.64], [0.02, -2.36], [0.2, -1.85], [0.36, -1.31], [0.47, -0.92], [0.61, -0.41], [0.74, 0.06], [T.hop, 0.62], [1.05, 1.09], [T.hit, 1.54], [1.28, 1.73], [T.off1, 1.94], [1.67, 2.72]];
const runF = [[-0.35, 2], [-0.08, 18], [0.3, 16], [0.66, 12], [T.hop, 4], [1.1, -5], [T.hit, -8], [1.28, 1], [T.off1, 12], [1.44, 34], [1.5, 66], [1.56, 114], [1.63, 170], [1.72, 232], [1.79, 280], [1.86, 322]];
const runH = [[-0.35, [0, 3]], [0.12, [14, 3]], [0.62, [10, 3]], [T.hop, [20, 3]], [1.1, [28, 3]], [T.hit, [18, 3]], [1.28, [4, 2]], [T.off1, [-9, 2]], [1.42, [2, 3]], [1.49, [70, 5]], [1.56, [126, 8]], [1.74, [130, 8]], [1.82, [84, 5]]];
const runK = [[-0.35, 0], [0.12, 30], [0.62, 30], [T.hop, 34], [1.1, 20], [T.hit, 6], [1.28, 10], [T.off1, 2], [1.42, 14], [1.49, 84], [1.56, 130], [1.74, 136], [1.82, 84]];
const runS = s => [[-0.35, [0, 6]], [-0.08, [s * -34, 8]], [0.2, [s * 48, 8]], [0.47, [s * -48, 8]], [0.69, [s * 36, 10]], [0.85, [-26, 14]], [0.96, [-30, 16]], [1.08, [48, 16]], [T.hit, [134, 14]], [T.off1, [168, 14]], [1.45, [132, 14]], [1.56, [74, 10]], [1.74, [58, 10]], [1.82, [58, 44]]];
const runE = [[-0.35, 8], [-0.08, 84], [0.7, 86], [0.95, 30], [1.08, 34], [T.hit, 20], [T.off1, 8], [1.46, 30], [1.57, 46], [1.74, 52], [1.82, 28]];
const runT = [[-0.35, [0]], [0.12, [5]], [T.hop, [-2]], [T.hit, [-3]], [T.off1, [-5]], [1.44, [4]], [1.56, [22]], [1.74, [22]], [1.86, [6]]];
const runN = [[-0.35, [0]], [0.12, [-10]], [T.hop, [-4]], [T.hit, [-2]], [T.off1, [-6]], [1.46, [6]], [1.58, [16]], [1.74, [10]], [1.86, [-10]]];
const runA = [[-0.35, [0]], [T.hit, [4]], [T.off1, [-34]], [1.8, [-34]]];

// ---- ending 1: land it on two feet ----
const SOLO = { end: 3.5,
  y: [[2.05, 0.77], [2.14, 0.7], [2.32, 0.79], [2.62, 0.945], [3.0, 0.942], [3.5, 0.946]], z: [[T.land1, 3.5], [2.06, 3.64], [2.14, 3.68], [2.4, 3.74], [2.62, 3.78], [3.5, 3.78]],
  f: [[1.92, 348], [T.land1, 364], [2.14, 388], [2.34, 380], [2.62, 360], [3.5, 360]], r: [[-0.35, 0], [3.5, 0]],
  h: [[1.87, [52, 4]], [1.93, [38, 3]], [T.land1, [42, 3]], [2.14, [96, 8]], [2.34, [66, 6]], [2.62, [0, 3]], [3.5, [0, 3]]], k: [[1.87, 46], [1.93, 16], [T.land1, 18], [2.14, 84], [2.34, 58], [2.62, 0], [3.5, 0]],
  a: [[T.land1, [0]], [2.14, [26]], [2.62, [0]], [3.5, [0]]], t: [[T.land1, [5]], [2.14, [8]], [2.62, [-2]], [3.5, [-2]]], n: [[T.land1, [-18]], [2.14, [-18]], [2.62, [-3]], [3.5, [-3]]],
  s: [[1.92, [56, 62]], [T.land1, [64, 46]], [2.14, [66, 22]], [2.38, [30, 16]], [2.62, [10, 44]], [2.78, [15, 130]], [2.9, [17, 134]], [3.5, [17, 133]]], e: [[1.92, 10], [2.14, 16], [2.45, 30], [2.7, 10], [2.8, 0], [3.5, 0]] };

// ---- ending 2: step out, round-off, back handspring, last skill ----
const roY = [[0.7, 0.85], [0.76, 0.91], [0.8, 0.96], [0.86, 1.08], [0.92, 1.14], [1.0, 1.15], [1.06, 1.1], [1.13, 1.0], [1.21, 0.86]], roZ = [[0.72, -0.08], [0.8, 0.2], [0.86, 0.43], [0.92, 0.66], [1.0, 0.97], [1.06, 1.2], [1.13, 1.45], [1.21, 1.67]];
const roF = [[0.63, 30], [0.7, 56], [0.76, 88], [0.8, 114], [0.86, 150], [0.92, 180], [1.0, 208], [1.06, 230], [1.13, 272], [1.21, 317]], roR = [[0.66, 0], [0.74, -10], [0.8, -30], [0.86, -64], [0.92, -96], [1.0, -142], [1.06, -166], [1.13, -180]];
const snapH = [[1.0, [2, 3]], [1.06, [24, 3]], [1.13, [60, 3]], [1.21, [64, 3]]], snapK = [[1.0, 3], [1.06, 4], [1.13, 8], [1.21, 22]];
const roHL = [[0.63, [52, 3]], [0.73, [84, 3]], [0.8, [80, 3]], [0.87, [34, 8]], [0.94, [4, 8]], ...snapH], roHR = [[0.63, [-6, 3]], [0.7, [-34, 3]], [0.8, [-52, 4]], [0.88, [-38, 12]], [0.95, [-12, 8]], ...snapH];
const roKL = [[0.63, 48], [0.73, 30], [0.8, 14], [0.87, 26], [0.94, 10], ...snapK], roKR = [[0.63, 34], [0.7, 22], [0.8, 5], [0.95, 5], ...snapK];
const roS = [[0.63, [136, 10]], [0.72, [158, 8]], [0.8, [174, 8]], [0.95, [178, 10]], [1.06, [160, 10]]], roSp = [[0.63, [10]], [0.8, [6]], [0.92, [-3]], [1.02, [2]], [1.1, [14]], [1.21, [12]]], roN = [[0.63, [-14]], [0.8, [-26]], [0.95, [-22]], [1.08, [-8]], [1.21, [-18]]];
const bhsH = [[2.76, [50, 3]], [2.82, [24, 3]], [T.off2, [-6, 3]], [2.92, [-15, 3]], [T.hands, [-18, 4]], [3.05, [-8, 4]], [3.11, [12, 3]], [3.17, [42, 3]], [T.push, [62, 3]], [3.27, [70, 3]], [T.snap, [64, 3]], [3.395, [42, 3]], [3.44, [6, 2]], [T.up, [-10, 1]]];
const bhsK = [[2.76, 56], [2.82, 38], [T.off2, 6], [2.92, 16], [T.hands, 22], [3.05, 8], [3.13, 3], [T.push, 5], [T.snap, 22], [3.395, 44], [3.44, 16], [T.up, 2]];
const bhsS = [[2.6, [100, 8]], [2.665, [56, 8]], [2.71, [60, 8]], [2.765, [104, 8]], [2.82, [144, 7]], [2.88, [172, 7]], [T.hands, [184, 11]], [3.1, [180, 12]], [T.push, [154, 10]]];
const lastS = [[4.16, [24, 62]], [T.land, [34, 70]], [4.44, [34, 36]], [4.65, [14, 14]], [4.88, [8, 40]], [5.03, [15, 130]], [5.16, [17, 134]], [5.5, [17, 133]]], lastE = [[T.land, 14], [4.44, 30], [4.7, 26], [4.95, 12], [5.05, 0], [5.5, 0]];
const lastH = [[4.1, [36, 2]], [4.2, [48, 3]], [T.land, [46, 5]], [4.44, [92, 9]], [4.62, [46, 6]], [4.85, [0, 3]], [5.5, [0, 3]]], lastK = [[4.18, 2], [T.land, 16], [4.44, 86], [4.62, 44], [4.85, 0], [5.5, 0]];
const longH = [[3.6, [2, 1]], [3.8, [-5, 1]], [4.0, [4, 1]]], longK = [[3.6, 9], [3.75, 2]], setS = [[3.28, [96, 14]], [T.snap, [84, 16]], [3.39, [122, 14]], [T.up, [170, 12]]], spinF = [[3.55, 1480], [3.65, 1522], [3.78, 1574], [3.9, 1614], [4.0, 1644], [4.1, 1678]];
const wrapS = [[3.28, [84, 20]], [T.snap, [38, 42]], [3.39, [26, 88]], [3.44, [28, 122]]], wrapL = [...wrapS, [3.5, [62, 88]], [3.58, [42, 20]], [3.7, [46, -14]], [3.95, [48, -14]], [4.07, [34, 14]]], wrapR = [...wrapS, [3.5, [118, 78]], [3.58, [96, 6]], [3.7, [58, -22]], [3.95, [52, -18]], [4.07, [34, 14]]];
const wrapE = [[T.snap, 26], [3.42, 22], [3.5, 40], [3.58, 104], [3.68, 122], [3.95, 118], [4.07, 62], [4.17, 12]], still = [[3.41, -180], [5.5, -180]];
const LAST = { // the last skill of the pass: legs, arms, turns
  tuck: { name: 'Back tuck', h: [[3.55, [6, 2]], [3.63, [74, 5]], [3.71, [126, 8]], [3.93, [130, 8]], [4.03, [78, 5]]], k: [[3.55, 12], [3.63, 86], [3.71, 130], [3.93, 134], [4.05, 62]], L: [...setS, [3.58, [136, 14]], [3.71, [70, 10]], [3.93, [58, 10]], [4.05, [44, 40]]], e: [[3.56, 10], [3.72, 46], [3.93, 52], [4.05, 24], [4.17, 10]], r: still,
    f: [[3.55, 1470], [3.65, 1504], [3.78, 1572], [3.9, 1632], [4.0, 1676], [4.1, 1706]], note: 'Lift first, then pull the knees in tight and open early to land chest up.' },
  layout: { name: 'Layout', h: longH, k: longK, L: [...setS, [3.6, [128, 16]], [3.74, [58, 15]], [3.92, [22, 13]], [4.07, [16, 24]]], e: [[3.5, 4], [3.72, 16], [4.0, 6]], r: still, f: spinF, note: 'Lift tall, then one long, tight, slightly arched line all the way round. No pike, no tuck.' },
  full: { name: 'Full', h: longH, k: longK, L: wrapL, R: wrapR, e: wrapE, f: spinF, r: [[3.41, -180], [T.up, -172], [3.56, -140], [3.66, -76], [3.76, -4], [3.86, 68], [3.96, 128], [4.06, 168], [4.14, 180], [5.5, 180]], note: 'Lift before you wrap. One full twist, arms tight, body straight, then open the arms to stop it.' },
  double: { name: 'Double full', h: longH, k: longK, L: wrapL, R: wrapR, e: wrapE, f: spinF, r: [[3.41, -180], [T.up, -166], [3.53, -106], [3.6, -14], [3.7, 88], [3.8, 188], [3.9, 288], [4.0, 385], [4.09, 470], [4.16, 524], [4.22, 540], [5.5, 540]], note: 'Two full twists, arms tight, body straight and squeezed. Open the arms to stop the twist.' },
};
const passEnd = X => ({ end: 5.5,
  y: [[2.05, 0.84], [2.11, 0.83], ...shift(roY, D), [2.76, 0.78], [2.82, 0.84], [T.off2, 0.93], [2.92, 1.0], [T.hands, 1.0], [3.05, 1.1], [3.11, 1.13], [3.17, 1.1], [T.push, 1.05], [3.27, 0.95], [T.snap, 0.86], [3.385, 0.8], [3.43, 0.92], ...arc(T.up, T.land, 1.07, 0.86), [4.36, 0.7], [4.44, 0.66], [4.62, 0.82], [4.85, 0.945], [5.1, 0.942], [5.5, 0.946]],
  z: [[T.land1, 3.52], [2.11, 3.95], ...shift(roZ, D, DZ), [2.76, 6.2], [T.off2, 6.58], [2.92, 6.9], [T.hands, 7.2], [3.05, 7.49], [3.11, 7.68], [T.push, 7.97], [T.snap, 8.21], [3.4, 8.3], [T.up, 8.38], [3.87, 8.86], [T.land, 9.34], [4.44, 9.47], [4.85, 9.29], [5.5, 9.28]],
  f: [[1.92, 346], [T.land1, 364], [2.05, 373], ...shift(roF, D, 360), ...shift([[2.76, 1062], [2.81, 1076], [T.off2, 1108], [2.92, 1156], [T.hands, 1205], [3.05, 1243], [3.11, 1262], [3.17, 1286], [T.push, 1306], [3.27, 1350], [T.snap, 1392], [3.4, 1432], [T.up, 1453], ...X.f, [4.2, 1726], [T.land, 1756], [4.44, 1762], [4.62, 1782], [4.85, 1800], [5.5, 1800]], 0, -360)],
  r: [[-0.35, 0], [2.0, 0], ...shift(roR, D), ...X.r],
  h: [[1.87, [64, 4]], [1.93, [54, 3]], [T.land1, [44, 3]], ...shift(roHL, D), ...bhsH, ...X.h, ...lastH], h2: [[1.87, [38, 4]], [1.93, [14, 3]], [T.land1, [2, 3]], ...shift(roHR, D), ...bhsH, ...X.h, ...lastH],
  k: [[1.87, 80], [1.93, 66], [T.land1, 52], ...shift(roKL, D), ...bhsK, ...X.k, ...lastK], k2: [[1.87, 42], [1.93, 12], [T.land1, 6], [2.05, 30], ...shift(roKR, D), ...bhsK, ...X.k, ...lastK],
  a: [[T.land1, [-6]], [2.11, [0]], [2.32, [-36]], [2.56, [-34]], [2.67, [8]], [2.76, [16]], [T.off2, [-32]], [3.18, [-36]], [T.snap, [10]], [T.up, [-34]], [4.16, [-36]], [4.26, [0]], [4.44, [28]], [4.85, [0]], [5.5, [0]]],
  t: [[T.land1, [3]], ...shift(roSp, D), [2.78, [-3]], [T.off2, [-13]], [T.hands, [-16]], [3.05, [-9]], [3.12, [2]], [T.push, [12]], [T.snap, [9]], [3.42, [-5]], [T.up, [-10]], [3.62, [0]], [4.0, [2]], [4.14, [11]], [T.land, [14]], [4.44, [14]], [4.85, [-2]], [5.5, [-3]]],
  n: [[T.land1, [-16]], ...shift(roN, D), [2.78, [-4]], [T.off2, [-14]], [T.hands, [-24]], [3.06, [-16]], [T.push, [-6]], [T.snap, [-16]], [3.42, [-6]], [T.up, [-4]], [3.62, [4]], [3.95, [-4]], [4.1, [-20]], [T.land, [-22]], [4.44, [-16]], [4.85, [-4]], [5.5, [-4]]],
  s: [[1.9, [50, 84]], [T.land1, [52, 78]], [2.06, [88, 44]], ...shift(roS, D), ...bhsS, ...X.L, ...lastS], s2: [[1.9, [50, 84]], [T.land1, [52, 78]], [2.06, [88, 44]], ...shift(roS, D), ...bhsS, ...(X.R || X.L), ...lastS],
  e: [[1.92, 8], [2.05, 20], [2.11, 18], [2.22, 6], [2.28, 0], [2.54, 0], [2.64, 6], [2.78, 10], [T.off2, 0], [T.push, 0], ...X.e, ...lastE] });

/** A running foot: [lands, z, leaves] for each stance; between them it lifts behind, swings through and reaches. */
function stride(foot, x, MID, stances, h = 0.3) {
  const k = []; if (stances[0][0] > 0) k.push([stances[0][0] - 0.05, 0.07, stances[0][1] - 0.09, 0]); stances.forEach(([a, z, b], i) => {
    const n = stances[i + 1]; k.push([a, 0, z, 0], [Math.min(a + 0.05, (a + b) / 2), 0, z, 0], [b - 0.05, 0, z, 0.03], [b, 0.01, z, 0.12]);
    if (n) { const w = n[0] - b, s = n[1] - z; k.push([b + w * 0.35, Math.min(h, w * 1.1), z + s * 0.28, 0.12], [b + w * 0.72, Math.min(h, w * 1.1) * 0.6, z + s * 0.76, 0.04], [n[0] - 0.02, 0.012, z + s * 0.985, 0]); }
  });
  return { foot, dense: true, ramp: 0.09, keys: k.map(([t, y, z, heel]) => ({ t: o(t), pos: [x, y, z + MID], yaw: x > 0 ? 3 : -3, heel })) };
}

/** last: nothing for the punch front alone, or 'tuck' | 'layout' | 'full' | 'double' for the step-out pass that ends in it. */
export function frontPass(last) {
  const X = LAST[last], E = X ? passEnd(X) : SOLO, MID = X ? -3.28 : -0.6, END = E.end, q = 0.014, back = X ? -1 : 1, turn = X ? 180 : 0;
  const hipY = curve([...runY, ...E.y], 0.012), hipZ = curve([...runZ, ...E.z], 0.016), flip = curve([...runF, ...E.f], q), roll = curve(E.r, q), ankle = joint([...runA, ...E.a], 0, q), spine = joint([...runT, ...E.t], 0, 0.016), chest = joint([...runT, ...E.t], 0.012, 0.016), neck = joint([...runN, ...E.n], 0, 0.016);
  const hip = { L: joint([...runH, ...E.h], 0, q), R: joint([...runH, ...(E.h2 || E.h)], 0, q) }, knee = { L: curve([...runK, ...E.k], q), R: curve([...runK, ...(E.k2 || E.k)], q) };
  const sh = { L: joint([...runS(1), ...E.s], 0, 0.016), R: joint([...runS(-1), ...(E.s2 || E.s)], 0.008, 0.016) }, el = { L: curve([...runE, ...E.e], 0.016), R: curve([...runE, ...E.e].map(([t, v]) => [t + 0.008, v]), 0.016) };
  const keyframes = []; for (let i = 0; i * DT <= OFF + END + 1e-6; i++) {
    const m = +(i * DT).toFixed(4), t = m - OFF, rest = 1 - ss(-0.35, -0.15, t) + ss(END - 0.6, END - 0.3, t), d = drift(m, 1.7) * rest, j = { ...P(STAND) };
    j.pelvis = [flip(t) + 0.4 * d, 0, 0.8 * d]; j.spine = spine(t); j.chest = chest(t); j.chest[0] -= 1.3 * Math.sin(2.3 * m) * rest; j.spine[2] -= d; j.neck = neck(t); j.neck[1] += 2 * d; j.head = [j.neck[0] * 0.45, j.neck[1] * 0.4, 0];
    for (const s of ['L', 'R']) { j['hip' + s] = hip[s](t); j['knee' + s] = [Math.max(0, knee[s](t)), 0, 0]; j['ankle' + s] = ankle(t); j['shoulder' + s] = sh[s](t); j['elbow' + s] = [Math.max(0, el[s](t)), 0, 0]; }
    keyframes.push({ t: m, root: [0.006 * d, hipY(t), hipZ(t) + MID], roll: roll(t), joints: j });
  }
  const feet = f => [['L', back], ['R', -back]].map(f), planted = (z, a, b, more = {}) => feet(([foot, s]) => ({ foot, pos: [s * 0.08, z + MID], from: o(a), to: o(b), yaw: turn + s * 3, ...more }));
  const pair = (z, a, b) => [...planted(z, a, (a + b) / 2), ...planted(z, (a + b) / 2, b - 0.01, { heel: 0, heelTo: 0.15 })];
  const reach = (z, at, from) => feet(([foot, s]) => ({ foot, ramp: 0.09, keys: [[at - 0.03, 0.06, from], [at + 0.012, 0, 0], [at + 0.06, 0, 0]].map(([t, y, b]) => ({ t: o(t), pos: [s * 0.08, y, z + b + MID], yaw: turn + s * 3, heel: 0 })) }));
  const hands = (a, b, L, R, to) => [['handL', a, L], ['handR', b, R]].map(([hand, from, at]) => ({ hand, at: [at[0], 0, at[1] + MID], from: o(from), to: o(to), ramp: 0.12 }));
  const steps = [stride('L', 0.07, MID, [[-0.35, -2.72, 0.02], [0.47, -0.7, 0.61], [T.hit, FZ.hit, 1.34]], 0.4), stride('R', -0.07, MID, [[-0.35, -2.72, -0.14], [0.2, -1.63, 0.36], [0.74, 0.28, T.hop], [T.hit, FZ.hit, 1.34]], 0.4)];
  const moments = [
    { t: o(0.3), label: 'Run', note: 'Two to three running steps, each one longer and faster than a jog. Drive the knees and pump the arms.' },
    { t: o(1.02), label: 'Hurdle', note: 'Long and low off one foot. Both feet come together in front of you.' },
    { t: o(1.28), label: 'Punch', note: 'Both feet hit together slightly ahead of the hips, legs nearly straight, arms swinging up to the ears. The floor sends you up, not forward.', key: true },
    { t: o(1.64), label: 'Front tuck', note: 'Lift first, then pull the knees in tight, hands on the shins.', key: true }];
  if (X) moments.push({ t: o(T.land1 + 0.05), label: 'Step out', note: 'Open one leg at a time: the first foot lands while the other reaches straight into the round-off. No pause.', key: true },
    { t: o(0.92 + D), label: 'Round-off', note: 'Long lunge, push hard off the hands and snap the legs together. It turns the speed around.' }, { t: o(3.08), label: 'Handspring', note: 'Long and fast, arms by the ears, feet snap down under you.' },
    { t: o(3.82), label: X.name, note: X.note, key: true }, { t: o(T.land), label: 'Land', note: 'Knees bend to take it, chest up, then stand up tall.' });
  else moments.push({ t: o(1.88), label: 'Open', note: 'Find the floor and open early to slow the spin.' }, { t: o(T.land1 + 0.08), label: 'Land', note: 'Both feet together, chest up, knees and hips bend to take it. Then stand up tall.', key: true });
  return {
    title: X ? `Punch front step-out to ${X.name.toLowerCase()}` : 'Punch front', sport: 'Cheer', duration: OFF + END, environment: { ...FLOOR, lines: [] },
    summary: X ? `Punch front, step out, round-off, back handspring, ${X.name.toLowerCase()}. The step-out is what keeps the pass moving: one foot lands and the other goes straight into the round-off.` : 'Run, hurdle, a two-foot punch off the floor, a high front tuck, and a landing on both feet with the chest up.',
    figure: { ...CHEER_FIG, pro: true, athlete: true }, overlap: false, keyframes,
    steps: X ? [...steps, stride('L', 0.07, MID, [[0.63 + D, DZ, 0.8 + D]]), stride('R', -0.07, MID, [[T.land1, FZ.out, 0.67 + D]]), ...reach(FZ.ro, T.snapR, -0.06), ...reach(FZ.bhs, T.snap, -0.06), ...reach(FZ.end, T.land, -0.06)] : [...steps, ...reach(FZ.solo, T.land1, -0.05)],
    plants: X ? [...pair(FZ.ro, T.snapR, T.off2), ...pair(FZ.bhs, T.snap, T.up), ...planted(FZ.end, T.land, END)] : planted(FZ.solo, T.land1, END),
    contacts: X ? [...hands(0.8 + D, 0.84 + D, [0.02, 0.72 + DZ], [0, 1.1 + DZ], 1.06 + D), ...hands(T.hands, T.hands, [-0.2, HZ], [0.2, HZ], T.push)] : [],
    moments, camera: { target: [0, 1.1, 0], distance: X ? 6.6 : 5.8, view: 'side', follow: true }, sources: ['USASF Cheer Rules (level legality)', 'AACCA Cheerleading Safety Manual'],
  };
}
