// Sprint start and acceleration from a two-point (standing) start: the first five steps.
import { K, P, STAND, footPaths } from './kit.js';
import { PERF_FIGURE } from './vertical-jump.js';

const GO = 0.45;
// ground contacts: the set stance, then five steps that lengthen as speed builds
const C = [
  { foot: 'R', x: -0.1, z: 0.62, on: 0.86, off: 1.06, heel: 0.07 },
  { foot: 'L', x: 0.1, z: 1.66, on: 1.13, off: 1.31, heel: 0.07 },
  { foot: 'R', x: -0.1, z: 2.86, on: 1.37, off: 1.53, heel: 0.06 },
  { foot: 'L', x: 0.1, z: 4.18, on: 1.59, off: 1.74, heel: 0.06 },
  { foot: 'R', x: -0.1, z: 5.6, on: 1.8, off: 1.94, heel: 0.05 },
];
const START = { L: { x: 0.11, z: 0, off: 0.8, heel: 0.02 }, R: { x: -0.11, z: -0.46, off: 0.6, heel: 0.09 } };
const END = 2.3;
const steps = footPaths([{ foot: 'L', x: 0.1, z: 7.1, on: 2.0, off: 2.13, heel: 0.05 }, ...C], { lift: 0.4, start: START });

// trunk lean (whole-body tilt forward, degrees) and the joints that go with each phase
const arm = (fl, el = 90) => ({ sh: [fl, 8, 0], el });
const pose = (lean, armL, armR, extra = {}) => P(STAND, { pelvis: [lean, 0, 0], spine: [2, 0, 0], chest: [2, 0, 0], neck: [-lean * 0.55, 0, 0], head: [-lean * 0.15, 0, 0],
  shoulderL: armL.sh, elbowL: [armL.el, 0, 0], shoulderR: armR.sh, elbowR: [armR.el, 0, 0] }, extra);
const keyframes = [
  // set: front foot (left) under the hips, rear foot on its toes, weight forward, right arm forward
  K(0, [0, 0.76, -0.12], pose(44, arm(-50, 80), arm(56, 84))),
  K(GO, [0, 0.76, -0.12], pose(44, arm(-50, 80), arm(56, 84))),
  // first push: both legs drive, the rear foot leaves first, arms punch hard
  K(0.6, [0, 0.8, 0.04], pose(46, arm(30, 86), arm(-40, 84))),
  K(0.8, [0, 0.82, 0.38], pose(46, arm(70, 90), arm(-62, 80))),
  K(0.86, [0, 0.8, 0.52], pose(45, arm(60, 92), arm(-50, 84))),
  K(1.06, [0, 0.83, 1.0], pose(43, arm(-58, 84), arm(66, 92))),
  K(1.13, [0, 0.82, 1.42], pose(42, arm(-48, 86), arm(56, 92))),
  K(1.31, [0, 0.85, 2.05], pose(38, arm(62, 92), arm(-60, 84))),
  K(1.37, [0, 0.85, 2.55], pose(37, arm(52, 92), arm(-48, 86))),
  K(1.53, [0, 0.87, 3.3], pose(33, arm(-60, 86), arm(64, 92))),
  K(1.59, [0, 0.87, 3.85], pose(32, arm(-50, 88), arm(54, 92))),
  K(1.74, [0, 0.89, 4.62], pose(28, arm(64, 92), arm(-60, 86))),
  K(1.8, [0, 0.89, 5.25], pose(27, arm(52, 92), arm(-48, 88))),
  K(1.94, [0, 0.9, 6.06], pose(24, arm(-62, 88), arm(64, 92))),
  K(2.0, [0, 0.9, 6.72], pose(23, arm(-50, 88), arm(52, 92))),
  K(2.13, [0, 0.91, 7.52], pose(21, arm(62, 92), arm(-60, 88))),
  K(END, [0, 0.9, 8.55], pose(20, arm(30, 90), arm(-28, 90))),
];

export const SPRINT_START = {
  title: 'Sprint start: first five steps', sport: 'Performance',
  summary: 'A two-point start and the first five steps of acceleration. The whole body leans forward about 45 degrees and rises a little with each step; each foot lands just under or behind the hips and pushes back and down. Steps get longer (about 1.0 m to 1.4 m) and ground contacts get shorter (0.20 s to 0.14 s) as speed builds.',
  duration: END,
  environment: { surface: 'gym', lines: [], fixtures: [[-1, 0.35], [1, 0.35], [-1, 9.49], [1, 9.49]].map(([x, z]) => ({ type: 'cone', pos: [x, 0, z], height: 0.3, color: '#f2c418' })) }, // start and 10-yard cones on the gym turf
  figure: PERF_FIGURE,
  keyframes,
  steps,
  moments: [
    { t: 0.3, label: 'Set', note: 'Two-point stance: front foot just behind the line, rear foot a shoe and a half back on its toes, weight on the front foot, shoulders ahead of the front knee. The arm opposite the front foot is forward.' },
    { t: 0.62, label: 'First push', note: 'Both legs drive into the ground at once and the arms punch hard. The rear foot leaves first and swings through low.', key: true },
    { t: C[0].on, label: 'Step 1', note: 'The first step lands under the hips, not out in front. Body lean is about 45 degrees: a straight line from the pushing ankle through the hip to the head.', key: true },
    { t: C[2].on, label: 'Step 3', note: 'Lean is easing to about 37 degrees; each contact is shorter (about 0.16 s) and each step longer (about 1.2 m).' },
    { t: C[4].on, label: 'Step 5', note: 'By the fifth step the body has risen to about 27 degrees of lean and is moving at about 6 metres a second. Upright running comes later, around 20 to 30 metres.' },
  ],
  camera: { target: [0, 0.95, 0.6], distance: 5.2, view: 'side', follow: true },
  sources: ['Mero, Komi & Gregor (1992) Sports Med']
};
