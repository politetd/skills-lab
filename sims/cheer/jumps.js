// Every cheer jump from the same prep as the toe touch (high V, clasp, whip, dip, jump, hit, snap down).
// Only the shape at the top changes. Hip angles are [lift forward, out to the side, turn out]; a negative lift
// takes the leg behind. "Left" jumps lift the left leg (+X, the athlete's left).
import { K, P, STAND, squatY, arcY } from './kit.js';
import { FLOOR, TOE_TOUCH } from './toe-touch.js';
import { flowSolo } from './solo-flow.js';

const RISE = 0.42, T_OFF = 1.42, AIR = 2 * Math.sqrt(2 * RISE / 9.81), T_LAND = +(T_OFF + AIR).toFixed(3), T_PEAK = +(T_OFF + AIR / 2).toFixed(3);
const Y_OFF = 1.0, y = arcY(T_OFF, Y_OFF, T_LAND, Y_OFF - 0.02);
const arms = (sh, el = 0, shR = sh, elR = el) => ({ shoulderL: sh, shoulderR: shR, elbowL: [el, 0, 0], elbowR: [elR, 0, 0] });
const highV = arms([18, 138, 0]), clasp = arms([40, 14, -40], 118), T = arms([4, 92, 0]), TD = arms([176, 4, 0]), FWD = arms([96, 18, 0]);
const base = P(STAND, { neck: [-3, 0, 0], head: [-4, 0, 0] });
const toes = a => ({ ankleL: [a, 0, 0], ankleR: [a, 0, 0] });
// one leg's joints: side 'L' | 'R'
const leg = (s, hip, knee = 2, ankle = -55) => ({ ['hip' + s]: hip, ['knee' + s]: [knee, 0, 0], ['ankle' + s]: [ankle, 0, 0] });
const other = s => s === 'L' ? 'R' : 'L';

// the shapes at the top of each jump
const SHAPES = {
  toe: () => P({ pelvis: [-10, 0, 0], chest: [-4, 0, 0], neck: [-6, 0, 0] }, leg('L', [40, 84, 70]), leg('R', [40, 84, 70]), T),
  pike: () => P({ pelvis: [-4, 0, 0], spine: [22, 0, 0], chest: [16, 0, 0], neck: [8, 0, 0] }, leg('L', [96, 8, 0]), leg('R', [96, 8, 0]), FWD),
  // front hurdler: the lead leg straight up in front, the other bent underneath with the knee pointing down
  hurdler: s => P({ pelvis: [-6, 0, 0], spine: [8, 0, 0], chest: [4, 0, 0] }, leg(s, [100, 6, 0]), leg(other(s), [-14, 4, 0], 112, -40), TD),
  // side hurdler: the lead leg straight out to the side like half a toe touch, the other knee bent up in front
  side: s => P({ pelvis: [-8, 0, 0], chest: [-4, 0, 0] }, leg(s, [40, 84, 70]), leg(other(s), [86, 6, 0], 100, -40), T),
  // herkie: the lead leg straight out to the side, the other bent underneath with the knee pointing down
  herkie: s => P({ pelvis: [-8, 0, 0], chest: [-4, 0, 0] }, leg(s, [40, 84, 70]), leg(other(s), [-6, 2, 0], 110, -40),
    s === 'L' ? { shoulderL: [4, 92, 0], shoulderR: [6, 20, 0], elbowL: [0, 0, 0], elbowR: [110, 0, 0] } : { shoulderR: [4, 92, 0], shoulderL: [6, 20, 0], elbowR: [0, 0, 0], elbowL: [110, 0, 0] }),
  tuck: () => P({ pelvis: [-6, 0, 0], spine: [10, 0, 0] }, leg('L', [118, 6, 0], 130, -40), leg('R', [118, 6, 0], 130, -40), highV),
  // spread eagle: legs straight and spread in an X, arms in a high V
  eagle: () => P({ pelvis: [-4, 0, 0], chest: [-6, 0, 0] }, leg('L', [6, 44, 10]), leg('R', [6, 44, 10]), highV),
  // double nine: a hurdler with the bent knee and the arm on the straight-leg side punched up
  nine: s => P({ pelvis: [-6, 0, 0], spine: [8, 0, 0] }, leg(s, [100, 10, 0]), leg(other(s), [60, 10, 0], 110, -40),
    s === 'L' ? { shoulderL: [176, 4, 0], shoulderR: [80, 0, 0], elbowL: [0, 0, 0], elbowR: [90, 0, 0] } : { shoulderR: [176, 4, 0], shoulderL: [80, 0, 0], elbowR: [0, 0, 0], elbowL: [90, 0, 0] }),
  // X jump: a spread eagle with the arms straight up in an X
  x: () => P({ pelvis: [-4, 0, 0], chest: [-6, 0, 0] }, leg('L', [6, 40, 10]), leg('R', [6, 40, 10]), arms([30, 150, 0])),
};

function jump(title, shape, summary, hitNote) {
  const hit = P(base, toes(-55), shape), mid = P(base, { pelvis: [-4, 0, 0] }, toes(-50), arms([10, 112, 0]));
  const k = TOE_TOUCH.keyframes.map(f => ({ ...f }));
  const at = t => k.findIndex(f => Math.abs(f.t - t) < 0.002);
  const put = (t, j) => { const i = at(+t.toFixed(3)); if (i >= 0) k[i] = K(k[i].t, k[i].root, j); };
  put(T_OFF + 0.12, P(mid, ...Object.entries(hit).filter(([n]) => /^(hip|knee)/.test(n)).map(([n, v]) => ({ [n]: v.map(x => x * 0.6) }))));
  put(T_PEAK, hit); put(T_PEAK + 0.05, hit);
  return flowSolo({ ...TOE_TOUCH, title, summary, keyframes: k,
    moments: TOE_TOUCH.moments.map(m => m.label === 'Hit' ? { ...m, note: hitNote } : m),
    sources: ['USASF jump terminology', 'Cheer coaching convention for jump prep and technique'] });
}

export const JUMPS = [
  { id: 'toe-touch', name: 'Toe touch', spec: flowSolo(TOE_TOUCH), premier: true },
  { id: 'pike', name: 'Pike', spec: jump('Pike jump', SHAPES.pike(), 'Both legs lift straight up in front together, toes pointed, as the arms reach forward toward the toes. Fold at the hips, not the back.', 'At the top both legs are straight and together in front, level with the hips, and the chest lifts toward the knees with the arms reaching forward.') },
  { id: 'hurdler-l', name: 'Left front hurdler', spec: jump('Left front hurdler', SHAPES.hurdler('L'), 'The left leg lifts straight up in front while the right leg bends underneath with the knee pointing down, arms in a touchdown.', 'Left leg straight up in front, toe pointed; the right knee points at the floor with the foot behind. Chest up, arms in a touchdown.') },
  { id: 'hurdler-r', name: 'Right front hurdler', spec: jump('Right front hurdler', SHAPES.hurdler('R'), 'The right leg lifts straight up in front while the left leg bends underneath with the knee pointing down, arms in a touchdown.', 'Right leg straight up in front, toe pointed; the left knee points at the floor with the foot behind. Chest up, arms in a touchdown.') },
  { id: 'herkie-l', name: 'Left herkie', spec: jump('Left herkie', SHAPES.herkie('L'), 'The left leg straddles out to the side like half a toe touch while the right leg bends underneath with the knee pointing down. Arms punch out in a T.', 'Left leg out to the side, knee and toe up; the right knee points down. Named for Lawrence Herkimer.') },
  { id: 'herkie-r', name: 'Right herkie', spec: jump('Right herkie', SHAPES.herkie('R'), 'The right leg straddles out to the side while the left leg bends underneath with the knee pointing down. Arms punch out in a T.', 'Right leg out to the side, knee and toe up; the left knee points down.') },
  { id: 'side-l', name: 'Left side hurdler', spec: jump('Left side hurdler', SHAPES.side('L'), 'The left leg straddles out to the side while the right knee bends up in front, arms in a T.', 'Left leg straight out to the side; the right knee lifts up in front with the toe pointed down. Arms in a T.') },
  { id: 'side-r', name: 'Right side hurdler', spec: jump('Right side hurdler', SHAPES.side('R'), 'The right leg straddles out to the side while the left knee bends up in front, arms in a T.', 'Right leg straight out to the side; the left knee lifts up in front. Arms in a T.') },
  { id: 'double-nine-l', name: 'Left double nine', spec: jump('Left double nine', SHAPES.nine('L'), 'A front hurdler with the back knee bent up in front instead of down, the left arm punched straight up and the right arm bent across.', 'Left leg straight in front, right knee bent up beside it so the legs make a "9"; left arm punches up.') },
  { id: 'tuck', name: 'Tuck jump', spec: jump('Tuck jump', SHAPES.tuck(), 'Both knees pull up to the chest at the top with the arms in a high V. The first jump most athletes learn.', 'Knees together and pulled up toward the chest, toes pointed, chest up, arms in a high V.') },
  { id: 'spread-eagle', name: 'Spread eagle', spec: jump('Spread eagle', SHAPES.eagle(), 'Legs straight and spread down and out in an X under the body, arms in a high V.', 'Legs straight and apart, angled down; arms in a high V. Hips stay under the shoulders.') },
  { id: 'x-jump', name: 'X jump', spec: jump('X jump', SHAPES.x(), 'A spread eagle with the arms straight up and wide, so the whole body makes an X.', 'Arms and legs straight and spread in an X at the top.') },
];
export { SHAPES as JUMP_SHAPES };
