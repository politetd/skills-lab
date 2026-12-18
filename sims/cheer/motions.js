// Cheer motions: one 8-count of sharp arm motions, hit on the beat and held, the way they are drilled
// in a Cheer Society class. Built by hand; the motions follow the standard cheer motion names.
import { K, P, STAND } from './kit.js';

const BEAT = 0.5;            // 120 beats a minute: a practice tempo
const HIT = 0.07;            // a motion snaps into place in about a fifteenth of a second...
const T0 = 0.6;              // ...and count 1 lands here, after "5, 6, 7, 8"

// Arm positions (shoulder [forward, out to the side, twist], elbow bend). Fists, thumbs forward.
const A = {
  ready: { sh: [-2, 6, 0], el: 8 },
  highV: { sh: [18, 138, 0], el: 0 },
  lowV: { sh: [14, 38, 0], el: 0 },
  T: { sh: [6, 90, 0], el: 0 },
  brokenT: { sh: [12, 86, 0], el: 146 },
  touchdown: { sh: [8, 172, 0], el: 0 },
  lowTouch: { sh: [24, 6, 0], el: 0 },
  dagger: { sh: [-6, 10, 0], el: 152 },
  hip: { sh: [-14, 46, -40], el: 102 },
  clasp: { sh: [42, 14, -38], el: 118 },
};
const arms = (L, R = L, extra = {}) => ({ shoulderL: L.sh, elbowL: [L.el, 0, 0], shoulderR: R.sh, elbowR: [R.el, 0, 0], wristL: [0, 0, 0], wristR: [0, 0, 0], ...extra });
const body = P(STAND, { hipL: [0, 2, 0], hipR: [0, 2, 0], neck: [-2, 0, 0], head: [-3, 0, 0] });
const ROOT = [0, 0.95, 0];

// [count, name, left, right, note]
const SEQ = [
  [1, 'High V', A.highV, A.highV, 'Both arms straight up and out at about 45 degrees from vertical, a little in front of the ears so you can just see your fists. Shoulders stay down, away from the ears.'],
  [2, 'Low V', A.lowV, A.lowV, 'The same V turned upside down: arms straight, about 40 degrees out from the legs and a touch forward. Locked elbows, no bend.'],
  [3, 'T', A.T, A.T, 'Arms straight out to the sides at shoulder height, a few degrees forward of the body line so they stay in your peripheral vision.'],
  [4, 'Broken T', A.brokenT, A.brokenT, 'Elbows stay up at shoulder height; fists pull in to the front of the shoulders. Forearms level with the floor.'],
  [5, 'Touchdown', A.touchdown, A.touchdown, 'Both arms straight up beside the ears, fists shoulder width apart. Reach tall through the fists without shrugging.'],
  [6, 'Low touchdown', A.lowTouch, A.lowTouch, 'Arms straight down in front of the thighs, fists shoulder width apart. A sharp, punched-down finish, not a drop.'],
  [7, 'Daggers', A.dagger, A.dagger, 'Elbows tight to the ribs, fists in front of the shoulders, forearms vertical like two daggers.'],
  [8, 'Right punch', A.hip, A.touchdown, 'The right arm punches straight up (a touchdown arm) while the left fist goes to the hip. One arm up reads cleanest when the other is fixed.'],
];

const keyframes = [K(0, ROOT, P(body, arms(A.ready))), K(T0 - HIT - 0.05, ROOT, P(body, arms(A.ready)))];
SEQ.forEach(([n, , L, R], i) => {
  const t = T0 + i * BEAT;
  keyframes.push(K(t, ROOT, P(body, arms(L, R))));
  keyframes.push(K(t + BEAT - HIT - 0.02, ROOT, P(body, arms(L, R)))); // hold: no drift between counts
});
const END = T0 + 8 * BEAT;
keyframes.push(K(END + 0.02, ROOT, P(body, arms(A.ready))), K(END + 0.6, ROOT, P(body, arms(A.ready))));
// each hit snaps in over HIT seconds: the hold key ends just before it, so the move is short and sharp

export const CHEER_MOTIONS = {
  title: 'Cheer motions: one 8-count', sport: 'Cheer',
  summary: 'Eight sharp arm motions on an 8-count at a practice tempo of 120 beats a minute. Each motion snaps into place in under a tenth of a second and then holds dead still until the next count: tight, straight and placed exactly. That stop is what judges read as sharp.',
  duration: +(END + 0.6).toFixed(2),
  environment: { surface: 'cheer', lines: [{ from: [-6, -4], to: [6, -4] }, { from: [-6, 4], to: [6, 4] }, { from: [-6, -4], to: [-6, 4] }, { from: [6, -4], to: [6, 4] }, { from: [0, -4], to: [0, -3.6] }] },
  figure: { shirt: '#0f1a2e', pants: '#0f1a2e', shorts: true, sleeveless: true, fists: true, bow: true, hair: '#4a2f1d', bowColor: '#39ff6a' },
  keyframes,
  plants: [{ foot: 'L', pos: [0.09, 0], from: 0, to: END + 0.6, yaw: 4 }, { foot: 'R', pos: [-0.09, 0], from: 0, to: END + 0.6, yaw: -4 }],
  moments: SEQ.map(([n, name, , , note], i) => ({ t: +(T0 + i * BEAT + 0.12).toFixed(2), label: `${n} ${name}`.slice(0, 18), note })),
  camera: { target: [0, 1.25, 0], distance: 4.2, view: 'front', best: [1.6, 1.55, 3.6], bestTarget: [0, 1.25, 0] },
  sources: ['USASF Cheer Safety Rules and cheer motion terminology', 'Common cheer coaching convention for motion placement']
};
export const MOTION_TIMES = SEQ.map((s, i) => +(T0 + i * BEAT + 0.12).toFixed(2));
