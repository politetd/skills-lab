// Standing back handspring, "flow" version: the same handspring as back-handspring.js, shown the way it is performed.
// The athlete steps in, lifts to the set, does the skill, absorbs the landing, rebounds tall and finishes in a high V.
// The handspring keys themselves are reused untouched (passes and routines still build on the original), only shifted in time.
import { K, P, STAND, footPaths } from './kit.js';
import { BACK_HANDSPRING as B, BHS_TIMES as T } from './back-handspring.js';

const S = 1.75;            // the handspring starts this long after the athlete starts walking in
const Z0 = -0.95;          // where the walk-in starts
const END = +(S + 2.75).toFixed(2);
const arms = (l, r = l, el = 8) => ({ shoulderL: l, shoulderR: r, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const legs = (hip, knee, ankle = 0) => ({ hipL: [hip, 3, 0], hipR: [hip, 3, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });
const base = P(STAND, { hipL: [0, 3, 0], hipR: [0, 3, 0] });
const side = arms([0, 5, 0]);

const intro = [
  K(0.0, [0, 0.95, Z0], P(base, side, { head: [2, 0, 0] }), { yaw: 0 }),
  // two easy steps forward, arms swinging opposite the legs, eyes up
  K(0.34, [0, 0.93, Z0 + 0.2], P(base, { pelvis: [3, 0, -3], chest: [0, 0, 4], hipR: [24, 3, 0], kneeR: [30, 0, 0], hipL: [-8, 3, 0] }, arms([16, 5, 0], [-12, 5, 0], 14))),
  K(0.58, [0, 0.945, Z0 + 0.4], P(base, { pelvis: [2, 0, 0], hipR: [10, 3, 0], hipL: [-12, 3, 0], kneeL: [14, 0, 0] }, arms([6, 5, 0], [-4, 5, 0], 10))),
  K(0.82, [0, 0.93, Z0 + 0.62], P(base, { pelvis: [3, 0, 3], chest: [0, 0, -4], hipL: [24, 3, 0], kneeL: [30, 0, 0], hipR: [-8, 3, 0] }, arms([-12, 5, 0], [16, 5, 0], 14))),
  K(1.04, [0, 0.945, Z0 + 0.8], P(base, { pelvis: [2, 0, 0], hipL: [8, 3, 0], hipR: [-10, 3, 0], kneeR: [16, 0, 0] }, arms([-4, 5, 0], [6, 5, 0], 10))),
  // feet come together, a breath, then the arms lift through the front to the set
  K(1.36, [0, 0.95, 0], P(base, side, { chest: [-2, 0, 0] })),
  K(1.48, [0, 0.945, 0], P(base, arms([14, 6, 0], [14, 6, 0], 12), { chest: [1, 0, 0] })),
  K(1.63, [0, 0.95, 0], P(base, arms([112, 6, 0], [112, 6, 0], 10), { chest: [-3, 0, 0] })),
];
// the handspring itself, up to the feet touching down
const skill = B.keyframes.filter(k => k.t <= T.T_FEET + 1e-3).map(k => ({ ...k, t: +(k.t + S).toFixed(3) }));
const highV = arms([18, 138, 0], [18, 138, 0], 0);
const finish = [
  // the landing gives: knees and hips sink, chest comes forward, arms ride down in front
  K(S + 1.38, [0, 0.74, -1.9], P(base, { pelvis: [-324, 0, 0], spine: [6, 0, 0], neck: [-10, 0, 0] }, legs(58, 74, 26), arms([120, 6, 0], [120, 6, 0], 14))),
  // rebound: drive up tall through the toes, arms back by the ears
  K(S + 1.6, [0, 0.965, -1.95], P(base, { pelvis: [-362, 0, 0], chest: [-4, 0, 0] }, legs(0, 2, -14), arms([178, 4, 0], [178, 4, 0], 0))),
  K(S + 1.8, [0, 0.95, -1.96], P(base, { pelvis: [-360, 0, 0] }, arms([172, 6, 0], [172, 6, 0], 4))),
  // finish: hit a high V and hold it, chin up
  K(S + 2.02, [0, 0.95, -1.96], P(base, { pelvis: [-360, 0, 0], chest: [-4, 0, 0], neck: [-4, 0, 0], head: [-4, 0, 0] }, highV)),
  K(END, [0, 0.95, -1.96], P(base, { pelvis: [-360, 0, 0], chest: [-4, 0, 0], neck: [-4, 0, 0], head: [-4, 0, 0] }, highV)),
];

const steps = footPaths([
  { foot: 'R', x: -0.08, z: Z0 + 0.5, on: 0.5, off: 1.0, heel: 0.02 },
  { foot: 'L', x: 0.08, z: 0, on: 0.94, heel: 0.02 },
  { foot: 'R', x: -0.08, z: 0, on: 1.34, heel: 0.02 },
], { lift: 0.13, end: S, start: { L: { x: 0.08, z: Z0, off: 0.56 }, R: { x: -0.08, z: Z0, off: 0.12 } } });

const shift = a => a.map(o => ({ ...o, from: +(o.from + S).toFixed(3), to: +(o.to + S).toFixed(3) }));
const plants = shift(B.plants).map(p => (p.to >= S + B.duration - 1e-3 ? { ...p, to: END } : p));

export const BACK_HANDSPRING_FLOW = {
  ...B,
  figure: { ...B.figure, pro: true, athlete: true }, // the same athlete look as every other skill
  duration: END,
  keyframes: [...intro, ...skill, ...finish],
  steps,
  plants,
  contacts: shift(B.contacts),
  moments: [
    { t: 0.6, label: 'Step in', note: 'Walk in with purpose: chest up, eyes forward. Bring the feet together and take a breath before you lift your arms.' },
    ...B.moments.map(m => ({ ...m, t: +(m.t + S).toFixed(3) })),
    { t: +(S + 1.6).toFixed(3), label: 'Rebound', note: 'Let the knees give on the landing, then drive straight back up tall. A handspring that rebounds is ready to connect to the next skill.' },
    { t: +(S + 2.1).toFixed(3), label: 'Finish', note: 'Hit a sharp high V and hold it, chin up. Judges score the finish as part of the skill.' },
  ],
  camera: { ...B.camera, target: [0, 0.9, -1.0], distance: 5.6, follow: true },
};
