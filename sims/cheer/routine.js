// Routine builder: strings whole sims (motions, jumps, tumbling, a pass) into one routine on the count.
// Every block starts on count 1 of a new 8-count at 120 beats a minute (an 8-count is 4 s); a block that
// finishes early holds its finish until the next 8-count. Each block is placed where the last one ended,
// facing the way the athlete ended up, and its rotations carry on from the last block's.
import { K, P, STAND } from './kit.js';
import { FLOOR, TOE_TOUCH } from './toe-touch.js';
import { CHEER_MOTIONS, MOTION_TIMES } from './motions.js';
import { BACK_HANDSPRING } from './back-handspring.js';
import { TUCK_DRILLS } from './drills-tuck.js';
import { TOE_DRILLS, WALKOVER_DRILLS } from './drills-jump-walkover.js';
import { composePass } from './pass.js';
import { CHEER_FIG } from './drills-bhs.js';

export const BEAT = 0.5, EIGHT = 8 * BEAT;
const stepSpec = (list, id) => list.find(d => d.id === id).spec;
const clean = P(STAND, { hipL: [0, 2, 0], hipR: [0, 2, 0], shoulderL: [-2, 6, 0], shoulderR: [-2, 6, 0], elbowL: [8, 0, 0], elbowR: [8, 0, 0] });
const HOLD = { title: 'Hold', duration: EIGHT, keyframes: [K(0, [0, 0.95, 0], clean), K(EIGHT, [0, 0.95, 0], clean)], plants: [{ foot: 'L', pos: [0.08, 0], from: 0, to: EIGHT, yaw: 2 }, { foot: 'R', pos: [-0.08, 0], from: 0, to: EIGHT, yaw: -2 }] };

// id -> { name, spec(pass), from }: `from` is the block's own time that lands on count 1
export const BLOCKS = {
  motions: { name: 'Motions 8-count', spec: () => CHEER_MOTIONS, from: MOTION_TIMES[0] - 0.12 - 0.07, end: MOTION_TIMES[0] - 0.12 - 0.07 + EIGHT - 0.01 },
  toetouch: { name: 'Toe touch', spec: () => TOE_TOUCH, from: 0 },
  tuckjump: { name: 'Tuck jump', spec: () => stepSpec(TOE_DRILLS, 'toe-3'), from: 0 },
  bhs: { name: 'Back handspring', spec: () => BACK_HANDSPRING, from: 0 },
  tuck: { name: 'Standing tuck', spec: () => stepSpec(TUCK_DRILLS, 'tuck-5'), from: 0 },
  walkover: { name: 'Back walkover', spec: () => stepSpec(WALKOVER_DRILLS, 'wo-5'), from: 0 },
  pass: { name: 'Tumbling pass', spec: pass => composePass(pass), from: 0 },
  hold: { name: 'Hold (clean)', spec: () => HOLD, from: 0 },
};

export function composeRoutine(list, pass) {
  const ids = list.filter(id => BLOCKS[id]).slice(0, 8);
  if (!ids.length) ids.push('motions');
  let T = 0, F = { x: 0, z: 0, yaw: 0 }, spin = 0;
  const kf = [], plants = [], contacts = [], steps = [], moments = [], at = [];
  const rot = (x, z) => { const a = F.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [F.x + c * x + s * z, F.z - s * x + c * z]; };
  ids.forEach((id, i) => {
    const b = BLOCKS[id], s = b.spec(pass), from = Math.max(0, b.from), end = b.end ?? s.duration;
    const counts = Math.max(1, Math.ceil((end - from - 0.05) / EIGHT)), len = counts * EIGHT;
    const tt = t => +(T + t - from).toFixed(3), live = k => k.t >= from - 1e-3 && k.t <= end + 1e-3;
    const keys = s.keyframes.filter(live);
    // turns carry on: start this block's somersault count at the nearest whole turn to where the last one ended
    const p0 = (keys[0].joints.pelvis || [0])[0], off = i ? Math.round((spin - p0) / 360) * 360 : 0;
    for (const k of keys) {
      const [x, z] = rot(k.root[0], k.root[2]), pel = k.joints.pelvis || [0, 0, 0];
      kf.push({ t: tt(k.t), root: [+x.toFixed(3), k.root[1], +z.toFixed(3)], joints: { ...k.joints, pelvis: [pel[0] + off, pel[1], pel[2]] }, yaw: (k.yaw || 0) + F.yaw, ...(k.roll ? { roll: k.roll } : {}) });
    }
    const last = keys[keys.length - 1];
    if (tt(end) < T + len - 0.05) kf.push({ ...kf[kf.length - 1], t: +(T + len - 0.02).toFixed(3) }); // hold the finish to the end of the 8-count
    for (const p of s.plants || []) { if (p.to < from) continue; const [x, z] = rot(p.pos[0], p.pos[1]); plants.push({ ...p, pos: [x, z], from: Math.max(T, tt(p.from)), to: p.to >= end - 0.05 ? T + len : tt(p.to), yaw: (p.yaw || 0) + F.yaw }); }
    for (const c of s.contacts || []) { if (c.to < from || !c.at) continue; const [x, z] = rot(c.at[0], c.at[2]); contacts.push({ ...c, at: [x, c.at[1], z], from: Math.max(T, tt(c.from)), to: tt(c.to) }); }
    for (const st of s.steps || []) steps.push({ foot: st.foot, keys: st.keys.filter(k => k.t >= from - 1e-3).map(k => { const [x, z] = rot(k.pos[0], k.pos[2]); return { ...k, t: tt(k.t), pos: [x, k.pos[1], z], yaw: (k.yaw || 0) + F.yaw }; }) });
    moments.push({ t: +(T + 0.02).toFixed(3), label: `${i + 1}. ${b.name}`.slice(0, 18), note: `8-count ${at.length ? at[at.length - 1].n + 1 : 1}: ${b.name.toLowerCase()}${counts > 1 ? `, ${counts} eight-counts` : ''}.`, key: true });
    at.push({ id, name: b.name, start: T, counts, n: (at.length ? at[at.length - 1].n : 0) + counts });
    const [ex, ez] = rot(last.root[0], last.root[2]);
    F = { x: ex, z: ez, yaw: F.yaw + (last.yaw || 0) + (last.roll || 0) }; spin = (last.joints.pelvis || [0])[0] + off; T += len;
  });
  return {
    spec: {
      title: `Routine: ${at.map(a => a.name).join(', ')}`.slice(0, 80), sport: 'Cheer', duration: +T.toFixed(2),
      summary: `A routine of ${at.length} block${at.length > 1 ? 's' : ''} on ${at[at.length - 1].n} eight-counts at 120 beats a minute. Every block starts on a count of 1; the count runs along the top of the 3D view.`,
      environment: { ...FLOOR, lines: [{ from: [-6, -6], to: [6, -6] }, { from: [-6, 6], to: [6, 6] }, { from: [-6, -6], to: [-6, 6] }, { from: [6, -6], to: [6, 6] }] },
      figure: { ...CHEER_FIG, fists: true }, keyframes: kf, plants, contacts, steps: steps.slice(0, 4), moments,
      camera: { target: [0, 1.0, 0], distance: 6.0, view: 'front', best: [3.6, 1.8, 4.8], bestTarget: [0, 1.0, 0], follow: true },
    },
    blocks: at,
  };
}
