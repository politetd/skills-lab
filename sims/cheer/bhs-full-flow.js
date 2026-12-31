// Standing back handspring full, written as one continuous movement and timed from slow-motion study of a real one:
// step in, swing, sit and jump back; hands down 0.13 s after the feet leave; feet snap in 0.38 s later; 0.26 s on the floor;
// 0.65 s in the air. The twist (to the athlete's right) comes straight off the floor and is finished as the body passes
// upside down, so there is time to open the arms, see the floor and pike down to the landing.
import { P, STAND } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { CHEER_FIG } from './drills-bhs.js';
import { curve, joint, ss, drift } from './stunt-flow.js';

const G = 9.81, DT = 0.025, END = 4.3;
const T = { step: 0.3, close: 0.62, sit: 1.0, off: 1.15, hands: 1.28, push: 1.6, snap: 1.66, up: 1.92, land: 2.57 };
const HZ = -1.45, FZ1 = -2.05, FZ2 = -2.74, START = -0.62;
const Y0 = 1.07, Y1 = 0.86, A = T.land - T.up, V0 = (Y1 - Y0 + G * A * A / 2) / A; // hips on a true gravity arc between takeoff and landing

const ground = curve([[0, 0.945], [0.12, 0.93], [T.step, 0.885], [0.46, 0.9], [T.close, 0.94], [0.78, 0.955], [0.9, 0.87], [T.sit, 0.735], [1.09, 0.82], [T.off, 0.94], [1.21, 1.0], [T.hands, 1.0], [1.37, 1.11], [1.47, 1.13], [1.56, 1.06], [T.snap, 0.86], [1.74, 0.78], [1.83, 0.88], [T.up, Y0], [2.0, 1.27]], 0.012);
const after = curve([[T.land + 0.18, 0.69], [2.95, 0.85], [3.14, 0.95], [3.4, 0.942], [END, 0.946]], 0.03);
function hipY(t) {
  const u0 = t - T.up; if (t < T.up - 0.03) return ground(t);
  const arc = u => Y0 + V0 * u - G / 2 * u * u;
  if (t < T.up + 0.03) { const w = ss(-0.03, 0.03, u0); return ground(t) * (1 - w) + arc(u0) * w; }
  if (t < T.land) return arc(u0);
  const S = 0.18, u = (t - T.land) / S; if (u >= 1) return after(t);
  const v = (V0 - G * A) * S, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * Y1 + (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * after(T.land + S);
}
const hipZ = curve([[0, START], [0.12, START + 0.08], [T.step, -0.28], [0.46, -0.1], [T.close, -0.01], [0.82, -0.02], [T.sit, -0.24], [1.09, -0.42], [T.off, -0.62], [1.21, -0.86], [T.hands, -1.12], [1.37, -1.36], [1.47, -1.52], [T.push, -1.8], [T.snap, -2.0], [1.76, -2.11], [T.up, -2.13], [2.25, -2.46], [T.land, -2.78], [T.land + 0.18, -2.93], [3.1, -2.75], [END, -2.74]], 0.018);
// the somersault: total backward rotation of the hips, the handspring's 360 running straight into the full's 360
const flip = curve([[0, 3], [T.step, 6], [T.close, 1], [0.8, -2], [0.92, 14], [T.sit, 6], [1.08, -16], [T.off, -46], [1.21, -86], [T.hands, -130], [1.37, -170], [1.47, -200], [1.56, -234], [T.snap, -290], [1.75, -330], [1.84, -358], [T.up, -374], [2.03, -434], [2.1, -482], [2.18, -540], [2.3, -578], [2.42, -618], [T.land, -664], [2.72, -678], [2.95, -706], [3.14, -720], [END, -720]], 0.014);
const twist = curve([[0, 0], [1.8, 0], [1.88, -14], [1.95, -66], [2.03, -160], [2.1, -222], [2.17, -278], [2.27, -345], [2.35, -360], [END, -360]], 0.014);
const J = {
  spine: joint([[0, [0]], [T.close, [0]], [0.92, [8]], [T.sit, [2]], [T.off, [-12]], [T.hands, [-16]], [1.37, [-11]], [1.47, [-1]], [T.push, [12]], [T.snap, [10]], [1.8, [-4]], [T.up, [-11]], [2.05, [0]], [2.3, [3]], [2.46, [12]], [T.land, [14]], [2.76, [12]], [3.14, [-1]], [END, [-2]]], 0, 0.016),
  chest: joint([[0, [0]], [0.78, [-4]], [0.93, [7]], [T.sit, [-2]], [T.off, [-14]], [T.hands, [-18]], [1.37, [-13]], [1.48, [0]], [T.push, [10]], [T.snap, [8]], [1.8, [-6]], [1.92, [-13, -16]], [2.05, [-2, -14]], [2.3, [2, 0]], [2.46, [10]], [T.land, [12]], [2.76, [8]], [3.14, [-5]], [END, [-4]]], 0.01, 0.016),
  neck: joint([[0, [0]], [0.8, [-4]], [0.93, [-4]], [1.08, [-6]], [T.off, [-14]], [T.hands, [-24]], [1.4, [-16]], [T.push, [-6]], [T.snap, [-16]], [1.84, [-6]], [T.up, [-4, -26]], [2.05, [8, -34]], [2.2, [-10, -14]], [2.32, [-22, 0]], [2.46, [-20]], [T.land, [-26]], [2.76, [-20]], [3.14, [-4]], [END, [-4]]], 0, 0.016),
  hip: joint([[0, [0, 3]], [T.close, [0, 3]], [0.92, [44, 4]], [T.sit, [70, 4]], [1.08, [34, 4]], [T.off, [-8, 3]], [1.21, [-15, 3]], [T.hands, [-18, 4]], [1.37, [-10, 4]], [1.46, [16, 3]], [1.56, [66, 3]], [T.snap, [64, 3]], [1.76, [46, 3]], [1.86, [8, 2]], [T.up, [-10, 1]], [2.04, [2, 1]], [2.2, [-3, 1]], [2.33, [4, 2]], [2.45, [48, 3]], [T.land, [58, 5]], [2.75, [82, 8]], [2.95, [30, 5]], [3.14, [0, 3]], [END, [0, 3]]], 0, 0.016),
  knee: joint([[0, [0]], [T.close, [4]], [0.92, [50]], [T.sit, [88]], [1.08, [52]], [T.off, [6]], [1.21, [16]], [T.hands, [24]], [1.38, [8]], [1.5, [3]], [1.58, [6]], [T.snap, [22]], [1.76, [44]], [1.86, [16]], [T.up, [2]], [2.05, [10]], [2.2, [2]], [2.4, [2]], [T.land, [16]], [2.75, [74]], [2.95, [30]], [3.14, [0]], [END, [0]]], 0, 0.016),
  ankle: joint([[0, [0]], [0.95, [22]], [T.off, [-30]], [1.22, [-38]], [1.5, [-38]], [1.6, [-4]], [1.72, [14]], [T.up, [-34]], [1.98, [-40]], [2.4, [-34]], [T.land - 0.03, [0]], [2.75, [28]], [3.14, [0]], [END, [0]]], 0, 0.016),
};
const S0 = [[0, [2, 7]], [0.16, [34, 16]], [T.step, [30, 26]], [0.46, [-10, 20]], [0.58, [10, 60]], [0.72, [16, 128]], [0.79, [14, 120]], [0.86, [-14, 48]], [0.92, [-32, 14]], [0.98, [4, 9]], [1.05, [74, 8]], [1.12, [136, 6]], [1.19, [172, 7]], [T.hands, [184, 12]], [1.45, [180, 12]], [T.push, [152, 8]], [1.68, [96, 10]], [1.76, [118, 12]], [1.85, [170, 14]]];
const END_S = [[2.4, [6, 78]], [2.5, [14, 88]], [T.land, [26, 92]], [2.74, [18, 66]], [2.96, [10, 22]], [3.12, [10, 60]], [3.26, [16, 140]], [3.42, [17, 132]], [END, [17, 134]]];
// twisting to the right: the left arm wraps across the body, the right elbow pulls down and back; then both slide down past the hips and open
const SL = joint([...S0, [1.94, [150, -8]], [2.03, [84, -26]], [2.12, [50, -20]], [2.24, [24, 8]], ...END_S], 0.008, 0.016), SR = joint([...S0, [1.92, [118, 26]], [2.01, [46, 24]], [2.12, [22, 10]], [2.24, [14, 20]], ...END_S], 0, 0.016);
const E0 = [[0, 8], [0.2, 28], [0.5, 14], [0.75, 4], [0.95, 6], [1.05, 14], [T.off, 0], [T.push, 0], [1.68, 6], [1.85, 14]], E1 = [[2.4, 18], [2.52, 4], [T.land, 8], [2.9, 34], [3.1, 30], [3.26, 0], [END, 0]];
const el = k => curve(k, 0.016), EL = el([...E0, [1.95, 78], [2.05, 116], [2.15, 96], [2.26, 40], ...E1]), ER = el([...E0, [1.93, 96], [2.03, 126], [2.14, 92], [2.26, 38], ...E1]);

function keyAt(t) {
  const rest = 1 - ss(0.05, 0.25, t) + ss(3.3, 3.7, t), d = drift(t, 1.7) * rest, br = Math.sin(2.3 * t) * rest, j = { ...P(STAND) };
  j.pelvis = [flip(t) + 0.4 * d, 0, 0.8 * d]; j.spine = J.spine(t); j.chest = J.chest(t); j.chest[0] -= 1.3 * br; j.spine[2] -= d; j.neck = J.neck(t); j.neck[1] += 2 * d; j.head = [j.neck[0] * 0.45, j.neck[1] * 0.4, 0];
  const lunge = 14 * ss(0.05, 0.25, t) * (1 - ss(0.4, 0.62, t)); // the walk-in: left leg reaches, right leg trails
  for (const s of ['L', 'R']) { const h = J.hip(t), k = J.knee(t); h[0] += (s === 'L' ? 1 : -1) * lunge; if (s === 'R') k[0] += 26 * ss(1.97, 2.04, t) * (1 - ss(2.06, 2.18, t)); j['hip' + s] = h; j['knee' + s] = k; j['ankle' + s] = J.ankle(t); }
  j.shoulderL = SL(t); j.shoulderR = SR(t); j.shoulderL[0] += 1.4 * d; j.shoulderR[0] -= 1.2 * d; j.elbowL = [Math.max(0, EL(t)), 0, 0]; j.elbowR = [Math.max(0, ER(t)), 0, 0];
  return { t, root: [0.006 * d, hipY(t), hipZ(t)], roll: twist(t), joints: j };
}
const keyframes = []; for (let i = 0; i * DT <= END + 1e-6; i++) keyframes.push(keyAt(+(i * DT).toFixed(3)));

const walk = (foot, x, lift, land) => ({ foot, keys: [[0, 0, START], [lift - 0.05, 0, START, 0.06], [lift + (land - lift) * 0.5, 0.075, START * 0.5, 0.05], [land, 0, 0], [land + 0.1, 0, 0], [T.sit, 0, 0]].map(([t, y, z, heel = 0]) => ({ t: Math.max(0, t), pos: [x, y, z], heel, yaw: x > 0 ? 3 : -3 })) });
const both = (z, from, to, more = {}) => [['L', 1], ['R', -1]].map(([foot, s]) => ({ foot, pos: [s * 0.08, z], from, to, yaw: s * 3, ...more }));
const reach = (z, back, from, to, ramp) => [['L', 1], ['R', -1]].map(([foot, s]) => ({ foot, ramp, keys: [[from, 0.05, z + back], [to, 0, z], [to + 0.06, 0, z]].map(([t, y, zz]) => ({ t, pos: [s * 0.08, y, zz], yaw: s * 3, heel: 0 })) }));

export const BHS_FULL_FLOW = {
  title: 'Standing back handspring full', sport: 'Cheer', duration: END, environment: { ...FLOOR, lines: [] },
  summary: 'One back handspring straight into a full. The handspring makes the speed; the snap-down and a tall set turn that speed into height; the twist starts off the floor and is finished before the landing.',
  figure: { ...CHEER_FIG, pro: true, athlete: true }, overlap: false, keyframes,
  steps: [walk('L', 0.08, 0.1, T.step), walk('R', -0.08, 0.4, T.close), ...reach(FZ1, 0.05, T.snap - 0.02, T.snap + 0.02, 0.08), ...reach(FZ2, 0.02, T.land - 0.02, T.land + 0.01, 0.1)],
  plants: [...both(0, T.sit, 1.05), ...both(0, 1.05, T.off - 0.01, { heel: 0, heelTo: 0.15 }), ...both(FZ1, T.snap + 0.02, 1.8), ...both(FZ1, 1.8, T.up - 0.02, { heel: 0, heelTo: 0.15 }), ...both(FZ2, T.land + 0.01, END)],
  contacts: [['handL', 1], ['handR', -1]].map(([hand, s]) => ({ hand, at: [s * 0.2, 0, HZ], from: T.hands, to: T.push, ramp: 0.14 })),
  moments: [
    { t: 0.35, label: 'Step in', note: 'Step together with purpose and let the arms lift, chest up.' },
    { t: T.sit, label: 'Sit', note: 'Arms swing down and back as the hips sit behind the heels. Weight goes back, not forward over the toes.' },
    { t: T.off, label: 'Jump back', note: 'Drive through both feet and throw the arms by the ears. Long, not high: the handspring is there to build speed.' },
    { t: 1.4, label: 'Handspring', note: 'Straight arms, push through the shoulders, and snap the feet down fast.', key: true },
    { t: T.snap + 0.04, label: 'Snap down', note: 'Feet land under you with the chest still rising and the arms already swinging up. Only about a quarter of a second on the floor.' },
    { t: T.up, label: 'Set', note: 'Stand up tall and lift the arms before anything else. The twist is on its way, but the height has to come first.', key: true },
    { t: 2.08, label: 'Twist', note: 'One arm wraps across the body and the other elbow pulls down and back. Stay long and tight. This athlete twists to the right; twist whichever way is yours.', key: true },
    { t: 2.33, label: 'Open', note: 'The twist is done while you are still upside down. Open the arms to stop it and find the floor with your eyes.' },
    { t: T.land, label: 'Land', note: 'Feet under the hips, chest coming up, knees bend to take it. Then stand up tall.', key: true },
    { t: 3.4, label: 'Finish', note: 'Hit the high V and hold it.' },
  ],
  camera: { target: [0, 1.0, -1.4], distance: 6.0, view: 'side', follow: true },
  sources: ['USASF Cheer Rules (level legality)', 'AACCA Cheerleading Safety Manual'],
};
