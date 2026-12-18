// Landing mechanics: a drop jump from a 30 cm box, the task used in the Landing Error Scoring System
// (LESS): jump forward off the box to land about half your height away, then jump straight up at once.
import { K, P, STAND, squatY, arcY } from './kit.js';
import { PERF_FIGURE, GYM } from './vertical-jump.js';

const BOX = 0.30, LAND_Z = 0.9;
const T_OFF1 = 0.56, Y_OFF1 = BOX + 0.98;
const T_IC = 0.86;                                     // initial contact with the floor
const y1 = arcY(T_OFF1, Y_OFF1, T_IC, 1.0);
const T_MAX = T_IC + 0.13;                             // deepest point
const T_OFF2 = T_IC + 0.33;                            // ground contact about a third of a second
const RISE2 = 0.36, AIR2 = 2 * Math.sqrt(2 * RISE2 / 9.81), T_LAND2 = +(T_OFF2 + AIR2).toFixed(3), T_PEAK2 = +(T_OFF2 + AIR2 / 2).toFixed(3);
const Y_OFF2 = 1.04, y2 = arcY(T_OFF2, Y_OFF2, T_LAND2, Y_OFF2);
const Z2 = LAND_Z - 0.02;

const arms = (sh, el = 10) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const legs = (hip, knee, ankle, abd = 4) => ({ hipL: [hip, abd, 0], hipR: [hip, abd, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });
const base = P(STAND, { hipL: [0, 4, 0], hipR: [0, 4, 0] });
const zAt = t => LAND_Z * 0.0 + 0.12 + (LAND_Z - 0.12) * (t - T_OFF1) / (T_IC - T_OFF1); // even forward speed in the air

const keyframes = [
  K(0, [0, BOX + 0.95, 0], P(base, arms([0, 6, 0]))),
  K(0.25, [0, BOX + 0.95, 0], P(base, arms([0, 6, 0]))),
  K(0.42, [0, BOX + squatY(42), 0.02], P(base, { pelvis: [16, 0, 0] }, legs(34, 42, 14), arms([-30, 10, 0]))),
  K(T_OFF1, [0, Y_OFF1, 0.12], P(base, { pelvis: [8, 0, 0] }, legs(6, 8, -30), arms([40, 10, 0]))),
  K((T_OFF1 + T_IC) / 2, [0, y1((T_OFF1 + T_IC) / 2), zAt((T_OFF1 + T_IC) / 2)], P(base, { pelvis: [6, 0, 0] }, legs(14, 18, -20), arms([50, 14, 0]))),
  // initial contact: toes first, knees and hips already bent, feet about shoulder width and level
  K(T_IC, [0, 1.0, LAND_Z - 0.04], P(base, { pelvis: [12, 0, 0], spine: [4, 0, 0] }, legs(26, 24, -16), arms([46, 14, 0]))),
  // deepest point: knees about 90, hips about 85, trunk forward, knees out over the toes
  K(T_MAX, [0, squatY(90) + 0.03, LAND_Z - 0.13], P(base, { pelvis: [34, 0, 0], spine: [8, 0, 0], chest: [6, 0, 0], neck: [-16, 0, 0], head: [-6, 0, 0] }, legs(78, 90, 24), arms([-40, 12, 0]))),
  // rebound: straight back up, arms swing through
  K(T_OFF2 - 0.1, [0, squatY(60) + 0.04, LAND_Z - 0.1], P(base, { pelvis: [20, 0, 0], neck: [-8, 0, 0] }, legs(46, 60, 16), arms([70, 10, 0]))),
  K(T_OFF2, [0, Y_OFF2, Z2], P(base, { pelvis: [2, 0, 0] }, legs(-2, 2, -42), arms([168, 8, 0]))),
  K(T_PEAK2, [0, y2(T_PEAK2), Z2], P(base, legs(6, 8, -36), arms([172, 6, 0]))),
  K(T_LAND2 - 0.1, [0, y2(T_LAND2 - 0.1), Z2], P(base, legs(12, 16, -24), arms([100, 10, 0]))),
  K(T_LAND2, [0, Y_OFF2 - 0.03, Z2], P(base, { pelvis: [6, 0, 0] }, legs(18, 20, -14), arms([60, 12, 0]))),
  K(T_LAND2 + 0.17, [0, squatY(74), Z2 - 0.06], P(base, { pelvis: [30, 0, 0], spine: [6, 0, 0], neck: [-14, 0, 0] }, legs(68, 74, 20), arms([24, 12, 0]))),
  K(T_LAND2 + 0.8, [0, 0.95, Z2], P(base, arms([0, 6, 0]))),
];
const fl = (z, from, to, extra = {}) => [{ foot: 'L', pos: [0.15, z], from, to, yaw: 6, ...extra }, { foot: 'R', pos: [-0.15, z], from, to, yaw: -6, ...extra }];

export const LANDING = {
  title: 'Landing mechanics: drop jump', sport: 'Performance',
  summary: 'The drop jump used to screen landing technique: off a 30 cm box, land about half your height away, and rebound straight up. A safe landing is soft (toes then heels, deep hip and knee bend), symmetric, and keeps the knees out over the toes. Knees that cave inward on landing are the pattern linked to knee ligament injury.',
  duration: +(T_LAND2 + 0.8).toFixed(2),
  environment: { ...GYM, fixtures: [{ type: 'box', pos: [0, 0, 0], size: [0.6, BOX, 0.45], color: '#3d4450' }] },
  figure: PERF_FIGURE,
  keyframes,
  plants: [
    ...fl(0, 0, T_OFF1 - 0.04, { y: BOX }),
    ...fl(LAND_Z, T_IC, T_IC + 0.06, { heel: 0.13, heelTo: 0 }),
    ...fl(LAND_Z, T_IC + 0.06, T_OFF2 - 0.12),
    ...fl(LAND_Z, T_OFF2 - 0.12, T_OFF2 - 0.02, { heel: 0.0, heelTo: 0.16 }),
    ...fl(LAND_Z, T_LAND2, T_LAND2 + 0.06, { heel: 0.12, heelTo: 0 }),
    ...fl(LAND_Z, T_LAND2 + 0.06, T_LAND2 + 0.8),
  ],
  moments: [
    { t: 0.25, label: 'On the box', note: 'Stand at the front edge of a 30 cm box, feet about shoulder width.' },
    { t: T_IC, label: 'First contact', note: 'Toes touch first with the hips and knees already bent, both feet at the same instant and about shoulder width apart. A stiff-legged, flat-footed or one-foot-first landing scores as an error.', key: true },
    { t: T_MAX, label: 'Deepest point', note: 'Knees bend to about 90 degrees and the hips to about 85, trunk leaning forward over the knees. The knees stay out over the second toe: no inward collapse. A deep, quiet landing spreads the force over more time.', key: true },
    { t: T_OFF2, label: 'Rebound', note: 'Spend about a third of a second on the floor, then jump straight up as high as you can with a full arm swing.' },
    { t: T_LAND2 + 0.17, label: 'Second landing', note: 'The same soft, knees-out landing again. Fatigue shows up here first, so coaches watch the second landing closely.' },
  ],
  camera: { target: [0, 1.0, 0.5], distance: 4.6, view: 'side', best: [2.6, 1.3, 3.8], bestTarget: [0, 0.9, 0.6] },
  sources: ['Padua et al. (2009) Am J Sports Med', 'Hewett et al. (2005) Am J Sports Med']
};
export const LANDING_TIMES = { T_IC, T_MAX, T_OFF2, T_PEAK2, T_LAND2, BOX, LAND_Z };
