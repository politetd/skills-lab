// Countermovement vertical jump with an arm swing: the standard test and drill for lower-body power.
import { K, P, STAND, squatY, arcY } from './kit.js';

export const PERF_FIGURE = { shirt: '#2b2f36', pants: '#14171c', shorts: true, sleeveless: false, bow: true, hair: '#4a2f1d', bowColor: '#39ff6a' };
export const GYM = { surface: 'wood', lines: [{ from: [-5, -5], to: [5, -5] }, { from: [-5, 5], to: [5, 5] }, { from: [-5, -5], to: [-5, 5] }, { from: [5, -5], to: [5, 5] }] };

const RISE = 0.45;                                            // 45 cm: a strong jump for a trained high-school athlete
const T_OFF = 1.0, AIR = 2 * Math.sqrt(2 * RISE / 9.81), T_LAND = +(T_OFF + AIR).toFixed(3), T_PEAK = +(T_OFF + AIR / 2).toFixed(3);
const Y_OFF = 1.04;                                          // hips at takeoff, up on the toes
const y = arcY(T_OFF, Y_OFF, T_LAND, Y_OFF);
const arms = (sh, el = 8) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const base = P(STAND, { hipL: [0, 4, 0], hipR: [0, 4, 0] });
const legs = (hip, knee, ankle) => ({ hipL: [hip, 4, 0], hipR: [hip, 4, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });

const keyframes = [
  K(0, [0, 0.95, 0], P(base, arms([0, 6, 0]))),
  K(0.3, [0, 0.95, 0], P(base, arms([4, 6, 0]))),
  // the countermovement: hips drop and push back as the arms swing back
  K(0.5, [0, squatY(55), -0.06], P(base, { pelvis: [24, 0, 0], spine: [6, 0, 0], chest: [4, 0, 0] }, legs(48, 55, 18), arms([-34, 10, 0], 10))),
  // bottom: knees about 95 degrees, trunk leaning about 45 degrees, arms all the way back
  K(0.68, [0, squatY(95) + 0.01, -0.12], P(base, { pelvis: [36, 0, 0], spine: [8, 0, 0], chest: [6, 0, 0], neck: [-14, 0, 0], head: [-6, 0, 0] }, legs(80, 95, 26), arms([-62, 14, 0], 8))),
  // drive: hips open first, then knees, then ankles; arms swing forward and up
  K(0.8, [0, squatY(78) + 0.02, -0.08], P(base, { pelvis: [26, 0, 0], spine: [4, 0, 0], chest: [0, 0, 0], neck: [-10, 0, 0] }, legs(56, 80, 22), arms([40, 10, 0], 10))),
  K(0.9, [0, 0.92, -0.03], P(base, { pelvis: [10, 0, 0], chest: [-2, 0, 0], neck: [-4, 0, 0] }, legs(16, 34, 0), arms([120, 10, 0], 8))),
  // takeoff: hips, knees and ankles fully extended (triple extension), arms overhead
  K(T_OFF, [0, Y_OFF, 0], P(base, { pelvis: [2, 0, 0], chest: [-4, 0, 0] }, legs(-2, 2, -42), arms([168, 10, 0], 4))),
  K(T_PEAK, [0, y(T_PEAK), 0.01], P(base, { pelvis: [2, 0, 0], chest: [-2, 0, 0] }, legs(6, 8, -38), arms([174, 8, 0], 4))),
  K(T_LAND - 0.12, [0, y(T_LAND - 0.12), 0.01], P(base, legs(10, 14, -26), arms([110, 10, 0], 10))),
  // land on the balls of the feet with the knees soft, then sink to absorb
  K(T_LAND, [0, Y_OFF - 0.02, 0], P(base, { pelvis: [6, 0, 0] }, legs(18, 20, -14), arms([60, 12, 0], 12))),
  K(T_LAND + 0.16, [0, squatY(72), -0.06], P(base, { pelvis: [30, 0, 0], spine: [6, 0, 0], neck: [-14, 0, 0] }, legs(66, 72, 20), arms([30, 10, 0], 14))),
  K(T_LAND + 0.75, [0, 0.95, 0], P(base, arms([0, 6, 0]))),
];

export const VERTICAL_JUMP = {
  title: 'Vertical jump: countermovement', sport: 'Performance',
  summary: 'A countermovement jump with an arm swing. The hips drop and the arms swing back, then the hips, knees and ankles extend one after another, hips first, while the arms swing up. The quick dip stores elastic energy and the arm swing adds about a tenth to the height. Takeoff to landing follows gravity for a 45 cm rise.',
  duration: +(T_LAND + 0.75).toFixed(2),
  environment: GYM,
  figure: PERF_FIGURE,
  keyframes,
  plants: [
    { foot: 'L', pos: [0.13, 0.1], from: 0, to: 0.86, yaw: 6 }, { foot: 'R', pos: [-0.13, 0.1], from: 0, to: 0.86, yaw: -6 },
    { foot: 'L', pos: [0.13, 0.1], from: 0.86, to: T_OFF - 0.02, yaw: 6, heel: 0.01, heelTo: 0.16 }, { foot: 'R', pos: [-0.13, 0.1], from: 0.86, to: T_OFF - 0.02, yaw: -6, heel: 0.01, heelTo: 0.16 },
    { foot: 'L', pos: [0.13, 0.1], from: T_LAND, to: T_LAND + 0.06, yaw: 6, heel: 0.12, heelTo: 0 }, { foot: 'R', pos: [-0.13, 0.1], from: T_LAND, to: T_LAND + 0.06, yaw: -6, heel: 0.12, heelTo: 0 },
    { foot: 'L', pos: [0.13, 0.1], from: T_LAND + 0.06, to: T_LAND + 0.75, yaw: 6 }, { foot: 'R', pos: [-0.13, 0.1], from: T_LAND + 0.06, to: T_LAND + 0.75, yaw: -6 },
  ],
  moments: [
    { t: 0.3, label: 'Set', note: 'Feet about hip width, weight over the middle of the feet, tall posture, arms relaxed.' },
    { t: 0.68, label: 'Bottom', note: 'A quick dip, not a slow squat: knees reach about 90 to 100 degrees, hips push back, trunk leans about 45 degrees and the arms finish swinging back. Knees track over the toes.', key: true },
    { t: 0.8, label: 'Drive', note: 'Hips start to open first, then the knees, then the ankles: power flows from the big muscles out to the small ones. The arms are already swinging forward.' },
    { t: T_OFF, label: 'Takeoff', note: 'Triple extension: hips, knees and ankles fully straight, arms overhead. The arm swing adds roughly 10 percent to jump height.', key: true },
    { t: T_PEAK, label: 'Peak', note: `Hips about ${Math.round(RISE * 100)} cm above takeoff height. Time in the air is ${Math.round(AIR * 1000)} ms; a jump mat works out height from exactly this.` },
    { t: T_LAND + 0.16, label: 'Absorb', note: 'Land on the balls of the feet, then the heels, and sink through the hips and knees to spread the force out. Knees over the toes, never collapsing inward.' },
  ],
  camera: { target: [0, 1.05, 0], distance: 4.4, view: 'side', best: [3.2, 1.4, 2.8], bestTarget: [0, 1.05, 0] },
  sources: ['Harman et al. (1990) Med Sci Sports Exerc', 'Bobbert & van Ingen Schenau (1988) J Biomech']
};
export const VJ_TIMES = { T_OFF, T_PEAK, T_LAND, RISE, AIR };
