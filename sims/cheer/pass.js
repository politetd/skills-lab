// Tumbling pass builder: chains skill segments (a step-in round-off, back handsprings, a back tuck, a layout)
// into one spec. Each segment is written in its own frame: the feet start at the origin, the athlete faces +Z
// and travels toward -Z (a round-off instead travels +Z and turns the athlete around). compose() places each
// segment where the last one landed, keeps the body's rotation running on, and joins landings to takeoffs.
import { K, P } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { BACK_HANDSPRING, BHS_TIMES as B } from './back-handspring.js';
import { tuck } from './drills-tuck.js';
import { CHEER_FIG, arms, legs, base } from './drills-bhs.js';

const shift = (k, dt) => ({ ...k, t: +(k.t + dt).toFixed(3) });
const pf = (x, z, from, to, extra = {}) => [{ foot: 'L', pos: [x + 0.08, z], from, to, yaw: 2, ...extra }, { foot: 'R', pos: [x - 0.08, z], from, to, yaw: -2, ...extra }];

// ---- segments ----
// inn: a skill lands straight into this one (no full sit); out: another skill follows (no deep absorb)
function bhs(inn, out) {
  const t0 = inn ? 0.64 : 0.56, t1 = out ? 1.25 : 1.36, keys = BACK_HANDSPRING.keyframes.filter(k => k.t >= t0 - 1e-3 && k.t <= t1 + 1e-3).map(k => shift(k, -t0));
  if (inn) keys.unshift(K(0, [0, 0.72, -0.3], P(base, { pelvis: [18, 0, 0], neck: [-8, 0, 0] }, legs(56, 70, 18), arms([100, 6, 0], 4))));
  return { name: 'Back handspring', short: 'BHS', keys, end: t1 - t0, land: B.T_FEET - t0, takeoff: B.T_OFF - t0, exit: [0, B.FEET_Z], turn: 0, spin: -360,
    hands: [[0.17, B.HAND_Z, B.T_HANDS - t0, B.T_PUSH - t0], [-0.17, B.HAND_Z, B.T_HANDS - t0, B.T_PUSH - t0]],
    moment: { t: B.T_HANDS - t0, note: 'Hands reach the floor behind, arms straight, and the snap-down turns into the next takeoff.' } };
}
// the twist arms: both hands pulled in to the left shoulder (a left twister), elbows tight
const IN = { shoulderL: [28, 24, 0], elbowL: [150, 0, 0], shoulderR: [52, -34, 0], elbowR: [128, 0, 0] };
function salto(layout, inn, out, twist = 0, whip = false) {
  const T = tuck(0, whip ? { z1: -1.05, rise: 0.3, layout: true } : { z1: layout ? -0.75 : -0.6, rise: layout ? (twist > 360 ? 0.7 : 0.58) : 0.5, layout }), t0 = inn ? 0.64 : 0.56, t1 = out ? T.T_LAND + 0.02 : T.T_LAND + 0.14;
  let keys = T.keys.filter(k => k.t >= t0 - 1e-3 && k.t <= t1 + 1e-3).map(k => shift(k, -t0));
  if (twist) { // twist about the long axis through the flight, arms pulled in; finished just before the landing
    // the layout is set first; the twist starts as the feet pass about 10 to 11 o'clock over the top,
    // when the hands pull in to the shoulder, and it finishes just before the landing
    const A = T.T_LAND - T.T_OFF, a = T.T_OFF - t0 + A * (twist > 360 ? 0.36 : 0.44), b = T.T_LAND - t0 - 0.1;
    keys = keys.map(k => { const u = Math.min(1, Math.max(0, (k.t - a) / (b - a))), pel = k.joints.pelvis || [0, 0, 0];
      return { ...k, joints: { ...k.joints, ...(u > 0 && u < 1 ? IN : {}), pelvis: [pel[0], pel[1] + twist * u, pel[2]] } }; });
    // more keys in the air so the twist reads smoothly
    const extra = [0.02, 0.25, 0.5, 0.75].map(u => a + (b - a) * u).filter(tt => !keys.some(k => Math.abs(k.t - tt) < 0.03));
    for (const tt of extra) { const i = keys.findIndex(k => k.t > tt); if (i < 1) continue; const k0 = keys[i - 1], k1 = keys[i], w = (tt - k0.t) / (k1.t - k0.t), u = (tt - a) / (b - a);
      const pel = k0.joints.pelvis.map((v, n) => v + ((k1.joints.pelvis[n]) - v) * w); pel[1] = (k0.joints.pelvis[1] || 0) + ((k1.joints.pelvis[1] || 0) - (k0.joints.pelvis[1] || 0)) * w;
      keys.splice(i, 0, { ...k0, t: +tt.toFixed(3), root: k0.root.map((v, n) => +(v + (k1.root[n] - v) * w).toFixed(3)), joints: { ...k0.joints, ...IN, pelvis: pel } }); }
  }
  if (inn) keys.unshift(K(0, [0, 0.72, -0.2], P(base, { pelvis: [20, 0, 0], neck: [-8, 0, 0] }, legs(58, 72, 18), arms([40, 6, 0], 4))));
  const nm = whip ? ['Whip', 'Whip'] : twist === 720 ? ['Double full', 'Double'] : twist === 360 ? ['Full', 'Full'] : layout ? ['Layout', 'Layout'] : ['Back tuck', 'Tuck'];
  const note = whip ? 'A whip is a fast, low layout with no hands: chest stays up on the takeoff and the feet whip under quickly. It carries speed into the next skill.'
    : twist ? `A full is a layout with a twist: set and lay it out first. As the feet pass 10 to 11 o'clock over the top, pull both hands in to one shoulder (left or right, whichever way you twist) and the body spins ${twist === 720 ? 'twice' : 'once'}. Open the arms to stop the twist and land.`
    : layout ? 'Stretched, slightly arched body all the way round: it needs more height than a tuck.' : 'The rebound goes up first; knees pull to the chest at the top.';
  return { name: nm[0], short: nm[1], keys, end: t1 - t0, land: T.T_LAND - t0, takeoff: T.T_OFF - t0, exit: [0, whip ? -1.05 : layout ? -0.75 : -0.6], turn: 0, spin: -360, twist, hands: [],
    moment: { t: T.T_OFF + (T.T_LAND - T.T_OFF) * (twist > 360 ? 0.36 : twist ? 0.44 : 0.42) - t0, note } };
}
function roundoff() {
  // step-in round-off: lunge, reach, hands down one after the other with a quarter turn each, snap down facing back
  const keys = [
    K(0, [0, 0.95, -0.75], P(base, arms([178, 4, 0]))), K(0.3, [0, 0.95, -0.75], P(base, arms([178, 4, 0]))),
    K(0.55, [0, 0.86, -0.3], P(base, { pelvis: [10, 0, 0], hipL: [50, 2, 0], kneeL: [56, 0, 0], hipR: [-24, 2, 0], kneeR: [4, 0, 0] }, arms([178, 4, 0]))),
    K(0.72, [0, 0.9, 0.06], P(base, { pelvis: [66, 0, 0], hipL: [22, 2, 0], kneeL: [12, 0, 0], hipR: [-40, 2, 0] }, arms([182, 4, 0])), { yaw: 20 }),
    K(0.86, [0, 1.0, 0.5], P(base, { pelvis: [128, 0, 0], hipL: [8, 2, 0], hipR: [-30, 2, 0], ankleL: [-30, 0, 0], ankleR: [-40, 0, 0] }, arms([184, 4, 0])), { yaw: 80 }),
    K(0.98, [0, 1.12, 0.76], P(base, { pelvis: [180, 0, 0] }, legs(0, 0, -40), arms([180, 4, 0])), { yaw: 170 }),
    K(1.08, [0, 1.0, 1.02], P(base, { pelvis: [112, 0, 0], spine: [6, 0, 0] }, legs(56, 6, -20), arms([176, 4, 0])), { yaw: 180 }),
    K(1.18, [0, 0.86, 1.26], P(base, { pelvis: [44, 0, 0] }, legs(40, 26, 0), arms([170, 4, 0])), { yaw: 180 }),
    K(1.3, [0, 0.72, 1.56], P(base, { pelvis: [24, 0, 0], neck: [-10, 0, 0] }, legs(64, 80, 20), arms([60, 8, 0], 4)), { yaw: 180 }),
  ];
  return { name: 'Round-off', short: 'RO', keys, end: 1.3, land: 1.18, takeoff: null, exit: [0, 1.32], turn: 180, spin: 0, first: true,
    ownPlants: [{ foot: 'R', pos: [-0.1, -0.75], from: 0, to: 0.7, yaw: 0, heel: 0, heelTo: 0.15 }, { foot: 'L', pos: [0.1, 0], from: 0.5, to: 0.8, yaw: 0 }],
    hands: [[0.02, 0.62, 0.82, 1.06], [-0.02, 0.92, 0.88, 1.06]],
    moment: { t: 0.9, note: 'Hands go down one after the other, the second turned, as the hips make a half turn over them. The snap-down lands facing back, ready to rebound.' } };
}
export const PASS_SKILLS = { ro: roundoff, bhs, tuck: (i, o) => salto(false, i, o), layout: (i, o) => salto(true, i, o), whip: (i, o) => salto(true, i, o, 0, true), full: (i, o) => salto(true, i, o, 360), dfull: (i, o) => salto(true, i, o, 720) };
export const PASS_NAMES = { ro: 'Round-off', bhs: 'Back handspring', tuck: 'Back tuck', layout: 'Layout', whip: 'Whip', full: 'Full', dfull: 'Double full' };

// ---- composition ----
export function composePass(list) {
  const ids = list.filter((id, i) => PASS_SKILLS[id] && (id !== 'ro' || i === 0)).slice(0, 5);
  const segs = ids.map((id, i) => PASS_SKILLS[id](i > 0, i < ids.length - 1));
  if (!segs.length) segs.push(bhs());
  let T = 0, F = { x: 0, z: 0, yaw: 0 }, spin = 0, tw = 0, prevLand = null, prevSeg = null;
  const kf = [], plants = [], contacts = [], moments = [];
  const place = (x, z) => { const a = F.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [F.x + c * x + s * z, F.z - s * x + c * z]; };
  const counts = {};
  if (!segs[0].first) { // a standing start: set tall, then arms swing down into the first sit
    kf.push(K(0, [0, 0.95, 0], P(base, arms([176, 4, 0]))), K(0.3, [0, 0.95, 0], P(base, arms([176, 4, 0]))), K(0.48, [0, 0.82, -0.12], P(base, { pelvis: [20, 0, 0] }, legs(40, 48, 12), arms([40, 6, 0], 4))));
    T = 0.6; prevLand = 0;
  }
  segs.forEach((g, i) => {
    const gap = i ? 0.04 : 0; T += gap;
    for (const k of g.keys) {
      const [x, z] = place(k.root[0], k.root[2]);
      const pv = k.joints.pelvis || [0, 0, 0], joints = { ...k.joints, pelvis: [pv[0] + spin, (pv[1] || 0) + tw, pv[2] || 0] };
      kf.push({ t: +(T + k.t).toFixed(3), root: [+x.toFixed(3), k.root[1], +z.toFixed(3)], joints, yaw: (k.yaw || 0) + F.yaw });
    }
    if (g.ownPlants) for (const p of g.ownPlants) { const [x, z] = place(p.pos[0], p.pos[1]); plants.push({ ...p, pos: [x, z], from: T + p.from, to: T + p.to, yaw: p.yaw + F.yaw }); }
    if (g.takeoff != null) { // feet on the floor from the last landing (or the start) until this takeoff
      const [x, z] = place(0, 0), from = prevLand ?? T;
      plants.push(...pf(0, 0, 0, 0).map((p, j) => ({ ...p, pos: [x + (j ? -0.08 : 0.08) * Math.cos(F.yaw * Math.PI / 180), z - (j ? -0.08 : 0.08) * Math.sin(F.yaw * Math.PI / 180)], from, to: T + g.takeoff - 0.02, yaw: F.yaw + (j ? -2 : 2), heel: 0, heelTo: 0.15 })));
    }
    for (const [hx, hz, a, b] of g.hands) { const [x, z] = place(hx, hz); contacts.push({ hand: hx >= 0 ? 'handL' : 'handR', at: [x, 0, z], from: T + a, to: T + b }); }
    counts[g.short] = (counts[g.short] || 0) + 1;
    const n = ids.filter(id => PASS_SKILLS[id] && PASS_NAMES[id] === g.name).length > 1 ? ` ${counts[g.short]}` : '';
    moments.push({ t: +(T + g.moment.t).toFixed(3), label: (g.name + n).slice(0, 18), note: g.moment.note, key: true });
    prevLand = T + g.land; T += g.end; spin += g.spin; tw += g.twist || 0;
    const [ex, ez] = place(g.exit[0], g.exit[1]); F = { x: ex, z: ez, yaw: F.yaw + g.turn }; prevSeg = g;
  });
  // stick the landing: stand tall, arms up
  const [sx, sz] = place(0, 0.02), END = T + 0.6;
  kf.push({ t: +(T + 0.45).toFixed(3), root: [sx, 0.95, sz], joints: P(base, { pelvis: [spin, tw, 0] }, arms([176, 4, 0])), yaw: F.yaw }, { t: +END.toFixed(3), root: [sx, 0.95, sz], joints: P(base, { pelvis: [spin, tw, 0] }, arms([176, 4, 0])), yaw: F.yaw });
  const [lx, lz] = place(0, 0); const c = Math.cos(F.yaw * Math.PI / 180), s = Math.sin(F.yaw * Math.PI / 180);
  plants.push({ foot: 'L', pos: [lx + 0.08 * c, lz - 0.08 * s], from: prevLand, to: END, yaw: F.yaw + 2 }, { foot: 'R', pos: [lx - 0.08 * c, lz + 0.08 * s], from: prevLand, to: END, yaw: F.yaw - 2 });
  moments.push({ t: +(T + 0.45).toFixed(3), label: 'Stick', note: 'Feet together, chest up, arms by the ears: hold the finish.' });
  // the camera follows the middle of the pass from the side
  const title = segs.map(g => g.short).join(' – ');
  return {
    title: `Pass: ${title}`.slice(0, 80), sport: 'Cheer', duration: +END.toFixed(2),
    summary: `A tumbling pass built from ${segs.length} skill${segs.length > 1 ? 's' : ''}: ${segs.map(g => g.name.toLowerCase()).join(', then ')}. Each landing turns straight into the next takeoff, so watch the rebounds between skills as much as the skills themselves.`,
    environment: { ...FLOOR, lines: [{ from: [-6, -8], to: [6, -8] }, { from: [-6, 8], to: [6, 8] }, { from: [-6, -8], to: [-6, 8] }, { from: [6, -8], to: [6, 8] }] },
    figure: CHEER_FIG, keyframes: kf.slice(0, 90), plants: plants.slice(0, 16), contacts: contacts.slice(0, 16), moments: moments.slice(0, 12),
    camera: { target: [0, 0.95, 0], distance: 6.2, view: 'side', follow: true },
  };
}
