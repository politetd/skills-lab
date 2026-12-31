// Round-off, Arabian, round-off, back handspring, double full: one continuous pass, timed from Cheer Society's own video (C0102).
// MID centres the 13.6 m pass on the gym floor. Times below are the video's clock; the run-up before it is added. The athlete runs along +Z and never stops travelling.
// flip only ever grows (five somersault-turns, 1800 degrees); roll is the turn about the body's own length.
import { P, STAND } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { CHEER_FIG } from './drills-bhs.js';
import { curve, joint, ss, drift } from './stunt-flow.js';

const G = 9.81, OFF = 0.9, MID = -2.5, END = 5.5, DT = 0.0275, o = t => +(t + OFF).toFixed(4);
const RO = { foot: 0.63, handL: 0.8, handR: 0.84, push: 1.06, snap: 1.21 }, D = 1.48, DZ = 4.35; // the second round-off is the first one, 1.48 s and 4.35 m further on
const T = { off1: 1.36, land1: 1.98, off2: 2.86, hands: 2.98, push: 3.21, snap: 3.33, up: 3.47, land: 4.28 };
const FZ = { ro1: 1.75, arab: 3.6, ro2: 1.75 + DZ, bhs: 8.25, end: 9.28 }, HZ = 7.6;
const shift = (keys, dt, dv = 0) => keys.map(([t, v]) => [t + dt, Array.isArray(v) ? v : v + dv]);
const arc = (t0, t1, y0, y1) => { const A = t1 - t0, v = (y1 - y0 + G * A * A / 2) / A, k = []; for (let i = 0; i <= 14; i++) { const u = A * i / 14; k.push([t0 + u, y0 + v * u - G / 2 * u * u]); } return k; };

const roY = [[0.7, 0.85], [0.76, 0.91], [0.8, 0.96], [0.86, 1.08], [0.92, 1.14], [1.0, 1.15], [1.06, 1.1], [1.13, 1.0], [1.21, 0.86]];
const hipY = curve([[-0.9, 0.945], [-0.75, 0.93], [-0.5, 0.88], [-0.36, 0.93], [-0.2, 0.89], [-0.08, 0.9], [0.05, 0.94], [0.17, 0.88], [0.22, 0.88], ...arc(0.28, 0.49, 0.95, 0.9), [0.56, 0.84], [0.63, 0.83], ...roY, [1.265, 0.8], [1.32, 0.92], ...arc(T.off1, T.land1, 1.05, 0.91), [2.05, 0.84], [2.11, 0.83], ...shift(roY, D),
  [2.76, 0.78], [2.82, 0.84], [T.off2, 0.93], [2.92, 1.0], [T.hands, 1.0], [3.05, 1.1], [3.11, 1.13], [3.17, 1.1], [T.push, 1.05], [3.27, 0.95], [T.snap, 0.86], [3.385, 0.8], [3.43, 0.92], ...arc(T.up, T.land, 1.07, 0.86), [4.36, 0.7], [4.44, 0.66], [4.62, 0.82], [4.85, 0.945], [5.1, 0.942], [END, 0.946]], 0.012);
const roZ = [[0.72, -0.08], [0.8, 0.2], [0.86, 0.43], [0.92, 0.66], [1.0, 0.97], [1.06, 1.2], [1.13, 1.45], [1.21, 1.67]];
const hipZ = curve([[-0.9, -4.35], [-0.75, -4.3], [-0.5, -3.88], [-0.2, -3.08], [0.0, -2.48], [0.17, -1.98], [0.28, -1.6], [0.49, -0.84], [0.63, -0.36], ...roZ, [1.28, 1.76], [T.off1, 1.92], [1.67, 2.72], [T.land1, 3.52], [2.11, 3.95], ...shift(roZ, D, DZ),
  [2.76, 6.2], [T.off2, 6.58], [2.92, 6.9], [T.hands, 7.2], [3.05, 7.49], [3.11, 7.68], [T.push, 7.97], [T.snap, 8.21], [3.4, 8.3], [T.up, 8.38], [3.87, 8.86], [T.land, 9.34], [4.44, 9.47], [4.85, 9.29], [END, 9.28]], 0.016);
const roF = [[0.63, 30], [0.7, 56], [0.76, 88], [0.8, 114], [0.86, 150], [0.92, 180], [1.0, 208], [1.06, 230], [1.13, 272], [1.21, 317]];
const flip = curve([[-0.9, 2], [-0.6, 14], [0, 12], [0.28, 4], [0.49, 14], ...roF, [1.28, 346], [T.off1, 370], [1.44, 392], [1.5, 424], [1.56, 474], [1.63, 530], [1.72, 592], [1.79, 640], [1.86, 682], [1.92, 706], [T.land1, 724], [2.05, 733], ...shift(roF, D, 720),
  [2.76, 1062], [2.81, 1076], [T.off2, 1108], [2.92, 1156], [T.hands, 1205], [3.05, 1243], [3.11, 1262], [3.17, 1286], [T.push, 1306], [3.27, 1350], [T.snap, 1392], [3.4, 1432], [T.up, 1453], [3.55, 1480], [3.65, 1522], [3.78, 1574], [3.9, 1614], [4.0, 1644], [4.1, 1678], [4.2, 1716], [T.land, 1738], [4.44, 1741], [4.62, 1770], [4.85, 1800], [END, 1800]], 0.014);
const roR = [[0.66, 0], [0.74, -10], [0.8, -30], [0.86, -64], [0.92, -96], [1.0, -142], [1.06, -166], [1.13, -180]];
const roll = curve([[-0.9, 0], ...roR, [T.off1, -180], [1.42, -164], [1.5, -100], [1.57, -36], [1.64, -6], [1.7, 0], [2.0, 0], ...shift(roR, D),
  [3.41, -180], [T.up, -166], [3.53, -106], [3.6, -14], [3.7, 88], [3.8, 188], [3.9, 288], [4.0, 385], [4.09, 470], [4.16, 524], [4.22, 540], [END, 540]], 0.014);

// legs: [hip flex, hip out], knee. The left leg pushes into each round-off and the right one kicks.
const snapH = [[1.0, [2, 3]], [1.06, [24, 3]], [1.13, [60, 3]], [1.21, [64, 3]]], snapK = [[1.0, 3], [1.06, 4], [1.13, 8], [1.21, 22]];
const roHL = [[0.63, [52, 3]], [0.73, [84, 3]], [0.8, [80, 3]], [0.87, [34, 8]], [0.94, [4, 8]], ...snapH], roHR = [[0.63, [-6, 3]], [0.7, [-34, 3]], [0.8, [-52, 4]], [0.88, [-38, 12]], [0.95, [-12, 8]], ...snapH];
const roKL = [[0.63, 48], [0.73, 30], [0.8, 14], [0.87, 26], [0.94, 10], ...snapK], roKR = [[0.63, 34], [0.7, 22], [0.8, 5], [0.95, 5], ...snapK];
const tuckH = [[1.28, [42, 3]], [1.33, [6, 2]], [T.off1, [-9, 2]], [1.42, [2, 3]], [1.5, [62, 5]], [1.57, [104, 6]], [1.72, [108, 6]], [1.8, [76, 5]]], tuckK = [[1.28, 46], [1.33, 14], [T.off1, 2], [1.42, 14], [1.5, 78], [1.57, 112], [1.72, 116], [1.8, 82]];
const endH = [[2.76, [50, 3]], [2.82, [24, 3]], [T.off2, [-6, 3]], [2.92, [-15, 3]], [T.hands, [-18, 4]], [3.05, [-8, 4]], [3.11, [12, 3]], [3.17, [42, 3]], [T.push, [62, 3]], [3.27, [70, 3]], [T.snap, [64, 3]], [3.395, [42, 3]], [3.44, [6, 2]], [T.up, [-10, 1]], [3.6, [2, 1]], [3.8, [-5, 1]], [4.0, [4, 1]], [4.1, [36, 2]], [4.2, [60, 3]], [T.land, [62, 5]], [4.44, [96, 9]], [4.62, [46, 6]], [4.85, [0, 3]], [END, [0, 3]]];
const endK = [[2.76, 56], [2.82, 38], [T.off2, 6], [2.92, 16], [T.hands, 22], [3.05, 8], [3.13, 3], [T.push, 5], [T.snap, 22], [3.395, 44], [3.44, 16], [T.up, 2], [3.6, 9], [3.75, 2], [4.18, 2], [T.land, 16], [4.44, 86], [4.62, 44], [4.85, 0], [END, 0]];
const run = [[-0.9, [0, 3]], [-0.5, [14, 3]], [0.0, [10, 3]], [0.3, [24, 3]], [0.49, [22, 3]]], runK = [[-0.9, 0], [-0.5, 30], [0.0, 30], [0.3, 40], [0.49, 40]];
const hip = { L: joint([...run, ...roHL, ...tuckH, [1.87, [64, 4]], [1.93, [54, 3]], [T.land1, [44, 3]], ...shift(roHL, D), ...endH], 0, 0.014), R: joint([...run, ...roHR, ...tuckH, [1.87, [38, 4]], [1.93, [14, 3]], [T.land1, [2, 3]], ...shift(roHR, D), ...endH], 0, 0.014) };
const knee = { L: curve([...runK, ...roKL, ...tuckK, [1.87, 80], [1.93, 66], [T.land1, 52], ...shift(roKL, D), ...endK], 0.014), R: curve([...runK, ...roKR, ...tuckK, [1.87, 42], [1.93, 12], [T.land1, 6], [2.05, 30], ...shift(roKR, D), ...endK], 0.014) };
const point = [[0.84, [-36]], [1.08, [-34]], [1.19, [8]], [1.28, [16]]];
const ankle = joint([[-0.9, [0]], [0.63, [0]], ...point, [T.off1, [-34]], [1.8, [-34]], [T.land1, [-6]], [2.11, [0]], ...shift(point, D), [T.off2, [-32]], [3.18, [-36]], [T.snap, [10]], [T.up, [-34]], [4.16, [-36]], [T.land - 0.02, [0]], [4.44, [28]], [4.85, [0]], [END, [0]]], 0, 0.014);

const roSp = [[0.63, [10]], [0.8, [6]], [0.92, [-3]], [1.02, [2]], [1.1, [14]], [1.21, [12]]];
const spine = joint([[-0.9, [0]], [-0.5, [5]], [0.28, [-2]], [0.49, [4]], ...roSp, [1.28, [-2]], [T.off1, [-9]], [1.44, [0]], [1.56, [20]], [1.74, [20]], [1.86, [6]], [T.land1, [4]], ...shift(roSp, D), [2.78, [-2]], [T.off2, [-12]], [T.hands, [-16]], [3.05, [-9]], [3.12, [2]], [T.push, [13]], [T.snap, [10]], [3.42, [-5]], [T.up, [-10]], [3.62, [0]], [4.0, [2]], [4.14, [12]], [T.land, [15]], [4.44, [16]], [4.85, [0]], [END, [-2]]], 0, 0.016);
const chest = joint([[-0.9, [0]], [-0.5, [4]], [0.28, [-4]], [0.49, [2]], ...roSp, [1.28, [-4]], [T.off1, [-11, 10]], [1.44, [0, 16]], [1.56, [16, 4]], [1.74, [16]], [1.86, [2]], [T.land1, [0]], ...shift(roSp, D), [2.78, [-4]], [T.off2, [-14]], [T.hands, [-17]], [3.05, [-10]], [3.12, [2]], [T.push, [11]], [T.snap, [8]], [3.42, [-6]], [T.up, [-11, 14]], [3.6, [-2, 14]], [3.95, [2, 6]], [4.14, [10]], [T.land, [13]], [4.44, [12]], [4.85, [-4]], [END, [-4]]], 0.01, 0.016);
const roN = [[0.63, [-14]], [0.8, [-26]], [0.95, [-22]], [1.08, [-8]], [1.21, [-18]]];
const neck = joint([[-0.9, [0]], [-0.5, [-10]], [0.3, [-4]], ...roN, [1.3, [-6]], [T.off1, [-4, 14]], [1.46, [4, 22]], [1.58, [16, 6]], [1.74, [10]], [1.86, [-10]], [T.land1, [-16]], ...shift(roN, D), [2.78, [-4]], [T.off2, [-14]], [T.hands, [-24]], [3.06, [-16]], [T.push, [-6]], [T.snap, [-16]], [3.42, [-6]], [T.up, [-4, 24]], [3.62, [6, 34]], [3.95, [-4, 24]], [4.1, [-20, 4]], [T.land, [-22]], [4.44, [-16]], [4.85, [-4]], [END, [-4]]], 0, 0.016);

// arms: [flex, out], elbow
const roS = [[0.63, [136, 10]], [0.72, [158, 8]], [0.8, [174, 8]], [0.95, [178, 10]], [1.06, [160, 10]]];
const sBhs = [[2.6, [100, 8]], [2.665, [56, 8]], [2.71, [60, 8]], [2.765, [104, 8]], [2.82, [144, 7]], [2.88, [172, 7]], [T.hands, [184, 11]], [3.1, [180, 12]], [T.push, [154, 10]], [3.28, [84, 20]], [T.snap, [38, 42]], [3.39, [26, 88]], [3.44, [28, 122]]];
const sEnd = [[4.07, [34, 14]], [4.16, [24, 62]], [T.land, [34, 70]], [4.44, [34, 36]], [4.65, [14, 14]], [4.88, [8, 40]], [5.03, [15, 130]], [5.16, [17, 134]], [END, [17, 133]]];
const sTuck = [[1.13, [104, 12]], [1.2, [84, 16]], [1.28, [118, 26]], [T.off1, [152, 34]]];
const sOpen = [[1.57, [74, 14]], [1.72, [66, 16]], [1.81, [62, 62]], [1.9, [44, 98]], [T.land1, [36, 94]], [2.06, [84, 48]]];
const SH = { L: joint([[-0.9, [0, 6]], [-0.62, [32, 8]], [-0.34, [-34, 8]], [-0.02, [36, 8]], [0.2, [-10, 14]], [0.36, [64, 22]], [0.5, [92, 18]], ...roS, ...sTuck, [1.46, [110, 20]], ...sOpen, ...shift(roS, D), ...sBhs, [3.5, [62, 88]], [3.58, [42, 20]], [3.7, [46, -14]], [3.95, [48, -14]], ...sEnd], 0, 0.016),
  R: joint([[-0.9, [0, 6]], [-0.62, [-26, 8]], [-0.34, [36, 8]], [-0.02, [-32, 8]], [0.2, [26, 14]], [0.36, [70, 22]], [0.5, [96, 18]], ...roS, ...sTuck, [1.46, [128, 14]], ...sOpen, ...shift(roS, D), ...sBhs, [3.5, [118, 78]], [3.58, [96, 6]], [3.7, [58, -22]], [3.95, [52, -18]], ...sEnd], 0.008, 0.016) };
const roE = [[0.63, 18], [0.74, 6], [0.8, 0], [1.06, 0]];
const eb = [[-0.9, 8], [-0.6, 78], [0.1, 82], [0.36, 58], [0.5, 34], ...roE, [1.16, 14], [1.28, 48], [T.off1, 40], [1.46, 56], [1.57, 78], [1.72, 70], [1.82, 28], [1.92, 8], [2.05, 20], ...shift(roE, D), [2.64, 6], [2.78, 10], [T.off2, 0], [T.push, 0], [T.snap, 26], [3.42, 22], [3.5, 40], [3.58, 104], [3.68, 122], [3.95, 118], [4.07, 62], [4.17, 12], [T.land, 14], [4.44, 30], [4.7, 26], [4.95, 12], [5.05, 0], [END, 0]];
const EB = { L: curve(eb, 0.016), R: curve(eb.map(([t, v]) => [t + 0.008, v]), 0.016) };

function keyAt(m) { // m = the skill's own clock
  const t = m - OFF, rest = 1 - ss(-0.85, -0.65, t) + ss(4.9, 5.2, t), d = drift(m, 1.7) * rest, br = Math.sin(2.3 * m) * rest, j = { ...P(STAND) };
  j.pelvis = [flip(t) + 0.4 * d, 0, 0.8 * d]; j.spine = spine(t); j.chest = chest(t); j.chest[0] -= 1.3 * br; j.spine[2] -= d; j.neck = neck(t); j.neck[1] += 2 * d; j.head = [j.neck[0] * 0.45, j.neck[1] * 0.4, 0];
  for (const s of ['L', 'R']) { j['hip' + s] = hip[s](t); j['knee' + s] = [Math.max(0, knee[s](t)), 0, 0]; j['ankle' + s] = ankle(t); j['shoulder' + s] = SH[s](t); j['elbow' + s] = [Math.max(0, EB[s](t)), 0, 0]; }
  return { t: m, root: [0.006 * d, hipY(t), hipZ(t) + MID], roll: roll(t), joints: j };
}
const keyframes = []; for (let i = 0; i * DT <= OFF + END + 1e-6; i++) keyframes.push(keyAt(+(i * DT).toFixed(4)));

/** A running foot: [lands, z, leaves] for each stance; between them it lifts behind, swings through and reaches. */
function stride(foot, x, stances, h = 0.3) {
  const k = []; if (stances[0][0] > 0) k.push([stances[0][0] - 0.05, 0.07, stances[0][1] - 0.09, 0]); stances.forEach(([a, z, b], i) => {
    const n = stances[i + 1]; k.push([a, 0, z, 0], [Math.min(a + 0.05, (a + b) / 2), 0, z, 0], [b - 0.05, 0, z, 0.03], [b, 0.01, z, 0.12]);
    if (n) { const w = n[0] - b, s = n[1] - z; k.push([b + w * 0.35, Math.min(h, w * 1.1), z + s * 0.28, 0.12], [b + w * 0.72, Math.min(h, w * 1.1) * 0.6, z + s * 0.76, 0.04], [n[0] - 0.02, 0.012, z + s * 0.985, 0]); }
  });
  return { foot, dense: true, ramp: 0.09, keys: k.map(([t, y, z, heel]) => ({ t: o(t), pos: [x, y, z + MID], yaw: x > 0 ? 3 : -3, heel })) };
}
const facing = (z, from, to, more = {}) => [['L', -1], ['R', 1]].map(([foot, s]) => ({ foot, pos: [s * 0.08, z + MID], from: o(from), to: o(to), yaw: 180 + s * -3, ...more })); // feet together, facing back down the floor
const reach = (z, at) => [['L', -1], ['R', 1]].map(([foot, s]) => ({ foot, ramp: 0.09, keys: [[at - 0.03, 0.06, -0.06], [at + 0.012, 0, 0], [at + 0.06, 0, 0]].map(([t, y, b]) => ({ t: o(t), pos: [s * 0.08, y, z + b + MID], yaw: 180 + s * -3, heel: 0 })) }));
const pair = (z, a, b) => [...facing(z, a, (a + b) / 2), ...facing(z, (a + b) / 2, b - 0.01, { heel: 0, heelTo: 0.15 })];
const hands = (a, b, L, R, to) => [['handL', a, L], ['handR', b, R]].map(([hand, from, at]) => ({ hand, at: [at[0], 0, at[1] + MID], from: o(from), to: o(to), ramp: 0.12 }));

export const PASS_C0102_FLOW = {
  title: 'Round-off Arabian to double full', sport: 'Cheer', duration: OFF + END, environment: { ...FLOOR, lines: [] },
  summary: 'Round-off, Arabian, round-off, back handspring, double full, timed from a real Cheer Society pass. Every skill keeps the speed of the one before it, all the way down the floor.',
  figure: { ...CHEER_FIG, pro: true, athlete: true }, overlap: false, keyframes,
  steps: [stride('L', 0.07, [[-0.9, -4.35, -0.55], [-0.2, -3.0, 0.05], [RO.foot, 0, 0.8]]), stride('R', -0.07, [[-0.9, -4.35, -0.74], [-0.5, -3.72, -0.24], [0.17, -1.9, 0.28], [0.49, -0.72, 0.67]]),
    stride('L', 0.07, [[RO.foot + D, DZ, 0.8 + D]]), stride('R', -0.07, [[T.land1, FZ.arab, 0.67 + D]]),
    ...reach(FZ.ro1, RO.snap), ...reach(FZ.ro2, RO.snap + D), ...reach(FZ.bhs, T.snap), ...reach(FZ.end, T.land)],
  plants: [...pair(FZ.ro1, RO.snap, T.off1), ...pair(FZ.ro2, RO.snap + D, T.off2), ...pair(FZ.bhs, T.snap, T.up), ...facing(FZ.end, T.land, END)],
  contacts: [...hands(RO.handL, RO.handR, [0.02, 0.72], [0.0, 1.1], RO.push), ...hands(RO.handL + D, RO.handR + D, [0.02, 0.72 + DZ], [0.0, 1.1 + DZ], RO.push + D), ...hands(T.hands, T.hands, [-0.2, HZ], [0.2, HZ], T.push)],
  moments: [
    { t: o(0.3), label: 'Hurdle', note: 'Long and low off the run, chest up, arms reaching forward.' },
    { t: o(0.92), label: 'Round-off', note: 'Long lunge, hands turned in, legs snap together over the top.', key: true },
    { t: o(T.off1), label: 'Set', note: 'Stand up tall off both feet before the half turn starts.' },
    { t: o(1.6), label: 'Arabian', note: 'Half twist first, then a tight front tuck.', key: true },
    { t: o(2.02), label: 'Step out', note: 'One foot lands, the other steps straight into the next round-off. No pause.' },
    { t: o(0.92 + D), label: 'Round-off', note: 'This one turns the speed around again. Push hard off the hands.', key: true },
    { t: o(3.08), label: 'Handspring', note: 'Long and fast, arms by the ears, feet snap down under you.' },
    { t: o(T.up), label: 'Lift', note: 'Reach up tall. Height first, then the arms wrap.', key: true },
    { t: o(3.85), label: 'Double full', note: 'Two full twists, arms tight, body straight and squeezed.', key: true },
    { t: o(T.land), label: 'Land', note: 'Arms open to stop the twist, knees bend to take it, then stand up tall.', key: true },
  ],
  camera: { target: [0, 1.1, 0], distance: 6.6, view: 'side', follow: true },
  sources: ['Cheer Society training video (timing and shapes)', 'USASF Cheer Rules (level legality)'],
};
