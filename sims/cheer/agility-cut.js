// Agility: a 45-degree side-step cut to the right off the left foot, from a run at about 4.5 m/s.
import { K, P, STAND, footPaths } from './kit.js';
import { PERF_FIGURE } from './vertical-jump.js';

const C = [
  { foot: 'R', x: -0.1, z: -2.0, on: 0.0, off: 0.17, heel: 0.04 },
  { foot: 'L', x: 0.1, z: -0.75, on: 0.28, off: 0.45, heel: 0.04 },
  { foot: 'R', x: -0.08, z: 0.4, on: 0.56, off: 0.78, heel: 0.0, yaw: -4 },          // penultimate step: braking
  { foot: 'L', x: 0.46, z: 1.16, on: 0.86, off: 1.14, heel: 0.02, yaw: -22 },       // the plant: wide, outside the hips
  { foot: 'R', x: -0.4, z: 1.98, on: 1.24, off: 1.42, heel: 0.04, yaw: -45 },
  { foot: 'L', x: -1.2, z: 2.82, on: 1.52, off: 1.69, heel: 0.05, yaw: -45 },
  { foot: 'R', x: -2.08, z: 3.7, on: 1.79, off: 1.95, heel: 0.05, yaw: -45 },
];
const END = 2.15;
const steps = footPaths([...C, { foot: 'L', x: -2.95, z: 4.55, on: 2.05, off: 2.2, heel: 0.05, yaw: -45 }], { lift: 0.38, start: { L: { x: 0.1, z: -3.0, off: -0.1 } } });

const arm = (fl, el = 88) => ({ sh: [fl, 10, 0], el });
const pose = (lean, side, armL, armR, extra = {}) => P(STAND, { pelvis: [lean, 0, side], spine: [2, 0, 0], chest: [2, 0, 0], neck: [-lean * 0.5, 0, -side * 0.5],
  shoulderL: armL.sh, elbowL: [armL.el, 0, 0], shoulderR: armR.sh, elbowR: [armR.el, 0, 0] }, extra);
const R = (t, x, y, z, yaw, lean, side, aL, aR, extra) => K(t, [x, y, z], pose(lean, side, aL, aR, extra), { yaw });
const keyframes = [
  R(0.0, -0.02, 0.88, -2.36, 0, 12, 0, arm(50), arm(-45)),
  R(0.17, 0.0, 0.89, -1.62, 0, 12, 0, arm(-45), arm(50)),
  R(0.28, 0.02, 0.88, -1.1, 0, 12, 0, arm(-50), arm(55)),
  R(0.45, 0.02, 0.89, -0.36, 0, 12, 0, arm(50), arm(-45)),
  // penultimate step: the heel goes in first to brake, hips start to sink
  R(0.56, 0.0, 0.86, 0.06, 0, 6, 2, arm(55), arm(-48)),
  R(0.78, 0.02, 0.84, 0.6, -2, 8, 6, arm(-30), arm(40)),
  // plant: the left foot goes down wide, hips low and inside it, trunk turning and leaning toward the new direction
  R(0.86, 0.1, 0.83, 0.88, -10, 12, 12, arm(-20, 80), arm(30, 80)),
  R(1.0, 0.06, 0.77, 1.08, -22, 18, 18, arm(10, 86), arm(-10, 86)),
  // push-off: drive off the outside foot into the new line
  R(1.14, -0.14, 0.82, 1.34, -38, 22, 12, arm(55, 90), arm(-50, 86)),
  R(1.24, -0.22, 0.85, 1.66, -45, 20, 4, arm(50, 90), arm(-46, 86)),
  R(1.42, -0.64, 0.87, 2.12, -45, 18, 0, arm(-45, 88), arm(50, 90)),
  R(1.52, -0.98, 0.87, 2.52, -45, 16, 0, arm(-50, 88), arm(55, 90)),
  R(1.69, -1.46, 0.88, 3.02, -45, 15, 0, arm(50, 90), arm(-45, 88)),
  R(1.79, -1.84, 0.88, 3.42, -45, 14, 0, arm(55, 90), arm(-50, 88)),
  R(1.95, -2.33, 0.89, 3.92, -45, 13, 0, arm(-45, 88), arm(50, 90)),
  R(END, -2.78, 0.89, 4.36, -45, 12, 0, arm(-50, 88), arm(55, 90)),
];
const cone = (x, z) => ({ type: 'cone', pos: [x, 0, z], height: 0.3, color: '#ff7a1a' });

export const AGILITY_CUT = {
  title: 'Agility: 45-degree cut', sport: 'Performance',
  summary: 'A side-step cut to the right off the outside (left) foot from a run of about 4.5 m/s. The step before the cut brakes; the plant foot goes down wide of the hips with the hips low and the trunk already turning and leaning into the new direction, then the athlete drives off it at 45 degrees. A sharper cut costs more speed: angle and speed trade off.',
  duration: END,
  environment: { surface: 'field', lines: [{ from: [0.8, -4], to: [0.8, 1.2] }, { from: [-0.8, -4], to: [-0.8, 1.2] }], fixtures: [cone(0.85, 1.2), cone(-0.85, 1.2), cone(-2.6, 4.6)] },
  figure: PERF_FIGURE,
  keyframes,
  steps,
  moments: [
    { t: 0.3, label: 'Approach', note: 'Running at about 4.5 metres a second, upright and relaxed, eyes up to see where you are going.' },
    { t: 0.6, label: 'Brake', note: 'The step before the cut does most of the braking: a longer contact with the heel down first, hips beginning to lower. Braking early lets the cut itself be quick.', key: true },
    { t: 1.0, label: 'Plant', note: 'The left foot lands wide of the hips, hips drop (knee about 55 degrees), and the trunk is already turning and leaning toward the new direction. The knee stays in line with the toes: no inward collapse.', key: true },
    { t: 1.14, label: 'Push-off', note: 'Drive off the outside foot through hip, knee and ankle. The first step in the new direction lands under the hips, low and quick.', key: true },
    { t: 1.6, label: 'New line', note: 'Back up to speed along the new 45-degree line. Shorter, quicker steps first, then longer ones.' },
  ],
  camera: { target: [0, 0.95, 0.8], distance: 6.5, view: 'overhead', best: [3.4, 2.5, 4.6], bestTarget: [-0.3, 0.6, 0.9], follow: false },
  sources: ["Dos'Santos et al. (2018) Sports Med", 'Sheppard & Young (2006) J Sports Sci']
};
