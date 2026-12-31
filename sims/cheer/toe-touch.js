// Toe touch jump, from the standard cheer prep: high V, clasp, whip the arms, dip, jump, hit, snap down.
import { K, P, STAND, squatY, arcY } from './kit.js';

const FLOOR = { surface: 'cheer', lines: [{ from: [-6, -4], to: [6, -4] }, { from: [-6, 4], to: [6, 4] }, { from: [-6, -4], to: [-6, 4] }, { from: [6, -4], to: [6, 4] }] };
export { FLOOR };

const RISE = 0.42;                  // hips rise 42 cm: a strong jump for a teen all-star athlete
const T_OFF = 1.42, AIR = 2 * Math.sqrt(2 * RISE / 9.81), T_LAND = +(T_OFF + AIR).toFixed(3), T_PEAK = +(T_OFF + AIR / 2).toFixed(3);
const Y_OFF = 1.0;                  // hips at takeoff: legs straight, up on the toes
const y = arcY(T_OFF, Y_OFF, T_LAND, Y_OFF - 0.02);
const Z = 0;

const arms = (sh, el = 0, shR = sh, elR = el) => ({ shoulderL: sh, shoulderR: shR, elbowL: [el, 0, 0], elbowR: [elR, 0, 0] });
const highV = arms([18, 138, 0]), clasp = arms([40, 14, -40], 118), T = arms([4, 92, 0]);
const base = P(STAND, { neck: [-3, 0, 0], head: [-4, 0, 0] });
const toes = (a) => ({ ankleL: [a, 0, 0], ankleR: [a, 0, 0] });

const keyframes = [
  K(0.0, [0, 0.95, Z], P(base, highV)),
  K(0.45, [0, 0.95, Z], P(base, highV)),
  // clasp: fists together under the chin, elbows down
  K(0.62, [0, 0.95, Z], P(base, clasp)),
  K(0.9, [0, 0.95, Z], P(base, clasp)),
  // the whip: arms swing down and cross in front of the thighs while the knees start to bend and the heels lift
  K(1.08, [0, squatY(50) - 0.02, Z + 0.02], P(base, { pelvis: [14, 0, 0], hipL: [44, 4, 0], hipR: [44, 4, 0], kneeL: [52, 0, 0], kneeR: [52, 0, 0], spine: [8, 0, 0], chest: [4, 0, 0] }, arms([20, -8, -20], 10))),
  // bottom of the dip: arms circle back up through the sides toward the high V, knees about 70
  K(1.24, [0, squatY(70) - 0.03, Z + 0.03], P(base, { pelvis: [18, 0, 0], hipL: [62, 4, 0], hipR: [62, 4, 0], kneeL: [72, 0, 0], kneeR: [72, 0, 0], spine: [6, 0, 0], chest: [0, 0, 0] }, toes(10), arms([10, 70, 0], 4))),
  // drive: arms reach the high V as the legs extend
  K(1.36, [0, 0.9, Z + 0.02], P(base, { pelvis: [6, 0, 0], hipL: [20, 2, 0], hipR: [20, 2, 0], kneeL: [26, 0, 0], kneeR: [26, 0, 0], chest: [-4, 0, 0] }, toes(-10), highV)),
  // takeoff: tall, pointed toes, arms high
  K(T_OFF, [0, Y_OFF, Z], P(base, { chest: [-6, 0, 0], neck: [-6, 0, 0] }, toes(-45), highV)),
  // legs lift straight up into the straddle while the arms drop to a T
  K(T_OFF + 0.12, [0, y(T_OFF + 0.12), Z - 0.01], P(base, { pelvis: [-6, 0, 0], chest: [-4, 0, 0], hipL: [28, 50, 40], hipR: [28, 50, 40] }, toes(-50), arms([10, 112, 0]))),
  // the hit: legs straddled level with the hips, knees and toes up to the ceiling, chest up, arms in a T
  K(T_PEAK, [0, y(T_PEAK), Z - 0.02], P(base, { pelvis: [-10, 0, 0], spine: [0, 0, 0], chest: [-4, 0, 0], neck: [-6, 0, 0], head: [-4, 0, 0], hipL: [34, 100, 70], hipR: [34, 100, 70], kneeL: [2, 0, 0], kneeR: [2, 0, 0] }, toes(-55), T)),
  K(T_PEAK + 0.05, [0, y(T_PEAK + 0.05), Z - 0.02], P(base, { pelvis: [-10, 0, 0], spine: [0, 0, 0], chest: [-4, 0, 0], neck: [-6, 0, 0], head: [-4, 0, 0], hipL: [34, 98, 69], hipR: [34, 98, 69], kneeL: [2, 0, 0], kneeR: [2, 0, 0] }, toes(-55), T)),
  // snap down: legs whip together under the hips before the feet touch
  K(T_LAND - 0.1, [0, y(T_LAND - 0.1), Z - 0.01], P(base, { pelvis: [-4, 0, 0], hipL: [10, 6, 6], hipR: [10, 6, 6], kneeL: [4, 0, 0], kneeR: [4, 0, 0] }, toes(-35), arms([10, 50, 0]))),
  // land: feet together, knees bend to absorb, arms come in
  K(T_LAND, [0, Y_OFF - 0.06, Z], P(base, { pelvis: [6, 0, 0], hipL: [12, 2, 0], hipR: [12, 2, 0], kneeL: [16, 0, 0], kneeR: [16, 0, 0] }, toes(-12), arms([12, 22, 0], 10))),
  K(T_LAND + 0.14, [0, squatY(58) - 0.01, Z + 0.02], P(base, { pelvis: [16, 0, 0], hipL: [52, 2, 0], hipR: [52, 2, 0], kneeL: [58, 0, 0], kneeR: [58, 0, 0], spine: [6, 0, 0] }, arms([24, 8, -30], 40))),
  // finish: stand with the hands clasped or clean at the sides
  K(T_LAND + 0.55, [0, 0.95, Z], P(base, clasp)),
  K(T_LAND + 1.0, [0, 0.95, Z], P(base, clasp)),
];

export const TOE_TOUCH = {
  title: 'Toe touch jump', sport: 'Cheer',
  summary: 'A toe touch from the standard prep: high V, clasp, whip the arms through a circle as the knees dip, then jump. The arms finish the whip as the legs drive, the legs lift straight up into a straddle level with the hips (they come up to the arms, the chest never drops to the legs), and they snap back together before the feet land.',
  duration: +(T_LAND + 1.0).toFixed(2),
  environment: FLOOR,
  figure: { shirt: '#0f1a2e', pants: '#0f1a2e', shorts: true, sleeveless: true, fists: true, bow: true, hair: '#4a2f1d', bowColor: '#39ff6a' },
  keyframes,
  plants: [
    { foot: 'L', pos: [0.08, 0], from: 0, to: 1.04, yaw: 3 }, { foot: 'R', pos: [-0.08, 0], from: 0, to: 1.04, yaw: -3 },
    { foot: 'L', pos: [0.08, 0], from: 1.04, to: T_OFF - 0.02, yaw: 3, heel: 0.02, heelTo: 0.14 }, { foot: 'R', pos: [-0.08, 0], from: 1.04, to: T_OFF - 0.02, yaw: -3, heel: 0.02, heelTo: 0.14 },
    { foot: 'L', pos: [0.08, -0.02], from: T_LAND, to: T_LAND + 1.0, yaw: 3 }, { foot: 'R', pos: [-0.08, -0.02], from: T_LAND, to: T_LAND + 1.0, yaw: -3 },
  ],
  moments: [
    { t: 0.3, label: 'High V', note: 'Start tall with a sharp high V. The prep is part of the jump: judges watch it, and a sloppy prep leads to a late jump.' },
    { t: 0.75, label: 'Clasp', note: 'Fists clasp under the chin, elbows down, as the count sets the timing for the whip.' },
    { t: 1.24, label: 'Whip and dip', note: 'Arms circle down, across and back up while the knees bend to about 70 degrees. The arm swing is timed so the arms are still rising when the feet leave the floor.', key: true },
    { t: T_OFF, label: 'Takeoff', note: 'Hips, knees and ankles extend together and the toes point as they leave. Chest is up and the eyes look forward, not down.', key: true },
    { t: T_PEAK, label: 'Hit', note: `At the top (hips about ${Math.round(RISE * 100)} cm higher than at takeoff) the legs are straddled level with the hips, knees and toes turned up to the ceiling, arms in a T. The legs come up to the arms; the chest stays up.`, key: true },
    { t: T_LAND - 0.1, label: 'Snap down', note: 'Legs whip together under the hips before the feet touch: land with the feet together, never in a straddle.' },
    { t: T_LAND + 0.14, label: 'Land', note: 'Toes, then heels, knees bend over the toes to absorb the landing. Chest up, eyes forward.' },
  ],
  camera: { target: [0, 1.15, 0], distance: 4.6, view: 'front', best: [2.2, 1.6, 3.8], bestTarget: [0, 1.15, 0] },
  sources: ['USASF Cheer Safety Rules and jump terminology', 'Cheer coaching convention for jump prep and technique']
};
export const TOE_TIMES = { T_OFF, T_PEAK, T_LAND, RISE, AIR };
