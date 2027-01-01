// Tumbling pass builder: chains skill segments (a step-in round-off, back handsprings, a back tuck, a layout)
// into one spec. Each segment is written in its own frame: the feet start at the origin, the athlete faces +Z
// and travels toward -Z (a round-off instead travels +Z and turns the athlete around). compose() places each
// segment where the last one landed, keeps the body's rotation running on, and joins landings to takeoffs.
import { K, P } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { BACK_HANDSPRING, BHS_TIMES as B } from './back-handspring.js';
import { tuck } from './drills-tuck.js';
import { PUNCH_FRONT } from './tumbling.js';
import { CHEER_FIG, arms, legs, base } from './drills-bhs.js';

const shift = (k, dt) => ({ ...k, t: +(k.t + dt).toFixed(3) });
const pf = (x, z, from, to, extra = {}) => [{ foot: 'L', pos: [x + 0.08, z], from, to, yaw: 2, ...extra }, { foot: 'R', pos: [x - 0.08, z], from, to, yaw: -2, ...extra }];

// ---- segments ----
// inn: a skill lands straight into this one (no full sit); out: another skill follows (no deep absorb)
// The landing shared by round-offs and handsprings, timed from video of a level 2 round-off, two back handsprings:
// the feet hit under a folded body, chest down, arms hanging in front. Everything after it starts from here.
const FOLD = 64;
const landed = (pitch) => P(base, { pelvis: [pitch, 0, 0], spine: [8, 0, 0], chest: [4, 0, 0], neck: [-14, 0, 0] }, legs(66, 34, 6), arms([104, 6, 0], 4));
function bhs(inn, out) {
  if (inn) return bhsLinked(out);
  const t0 = 0.56, land = B.T_FEET - t0, keys = BACK_HANDSPRING.keyframes.filter(k => k.t >= t0 - 1e-3 && k.t <= B.T_PUSH + 1e-3).map(k => shift(k, -t0));
  keys.push(K(land, [0, 0.86, -1.92], landed(-360 + FOLD)));
  return { name: 'Back handspring', short: 'BHS', keys, end: land, land, takeoff: B.T_OFF - t0, exit: [0, B.FEET_Z], turn: 0, spin: -360, rebound: true,
    hands: [[0.17, B.HAND_Z, B.T_HANDS - t0, B.T_PUSH - t0], [-0.17, B.HAND_Z, B.T_HANDS - t0, B.T_PUSH - t0]],
    moment: { t: B.T_HANDS - t0, note: 'Hands reach the floor behind, arms straight, and the snap-down turns into the next takeoff.' } };
}
/** Out of a landing: the chest lifts and the hips sit back as the arms swing straight up in front, then the legs jump it back long and low. */
function bhsLinked() {
  const HZ = -1.62, HL = 0.38, HE = 0.67, LAND = 0.78, OFF = 0.25;
  const arch = (p, sp, hip, knee, sh) => P(base, { pelvis: [p, 0, 0], spine: [sp, 0, 0], chest: [sp, 0, 0], neck: [sp, 0, 0] }, legs(hip, knee, -36), arms([sh, 4, 0]));
  const keys = [
    K(0.06, [0, 0.75, -0.2], P(base, { pelvis: [40, 0, 0], spine: [4, 0, 0], neck: [-12, 0, 0] }, legs(76, 76, 20), arms([122, 6, 0], 4))),
    K(0.14, [0, 0.68, -0.38], P(base, { pelvis: [4, 0, 0], chest: [-4, 0, 0], neck: [-6, 0, 0] }, legs(62, 88, 20), arms([166, 4, 0]))),
    K(OFF, [0, 0.8, -0.64], arch(-40, -8, -4, 10, 184)),
    K(0.32, [0, 0.92, -0.96], arch(-88, -14, -12, 10, 188)),
    K(HL, [0, 0.96, -1.22], arch(-134, -14, -16, 12, 186)),
    K(0.47, [0, 1.07, -1.47], arch(-172, -10, -14, 8, 183)),
    K(0.56, [0, 1.13, -1.64], arch(-203, -1, 2, 2, 180)),
    K(0.65, [0, 1.07, -1.81], P(base, { pelvis: [-236, 0, 0], spine: [8, 0, 0], chest: [8, 0, 0] }, legs(50, 4, -24), arms([174, 4, 0]))),
    K(0.72, [0, 0.96, -1.98], P(base, { pelvis: [-268, 0, 0], spine: [10, 0, 0], chest: [6, 0, 0], neck: [-8, 0, 0] }, legs(76, 12, -6), arms([140, 5, 0]))),
    K(LAND, [0, 0.86, -2.1], landed(-360 + FOLD)),
  ];
  return { name: 'Back handspring', short: 'BHS', keys, end: LAND, land: LAND, takeoff: OFF, exit: [0, -2.14], turn: 0, spin: -360, rebound: true,
    hands: [[0.17, HZ, HL, HE], [-0.17, HZ, HL, HE]],
    moment: { t: HL + 0.02, note: 'Out of the landing the arms swing straight up as the hips sit back, then the legs jump it long. Straight arms on the floor, then snap the feet down to land folded and ready for the next one.' } };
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
  if (inn) keys.unshift(K(0, [0, 0.72, -0.2], P(base, { pelvis: [20, 0, 0], neck: [-8, 0, 0] }, legs(58, 72, 18), arms([112, 6, 0], 4))));
  const nm = whip ? ['Whip', 'Whip'] : twist === 720 ? ['Double full', 'Double'] : twist === 360 ? ['Full', 'Full'] : layout ? ['Layout', 'Layout'] : ['Back tuck', 'Tuck'];
  const note = whip ? 'A whip is a fast, low layout with no hands: chest stays up on the takeoff and the feet whip under quickly. It carries speed into the next skill.'
    : twist ? `A full is a layout with a twist: set and lay it out first. As the feet pass 10 to 11 o'clock over the top, pull both hands in to one shoulder (left or right, whichever way you twist) and the body spins ${twist === 720 ? 'twice' : 'once'}. Open the arms to stop the twist and land.`
    : layout ? 'Stretched, slightly arched body all the way round: it needs more height than a tuck.' : 'The rebound goes up first; knees pull to the chest at the top.';
  return { name: nm[0], short: nm[1], keys, end: t1 - t0, land: T.T_LAND - t0, takeoff: T.T_OFF - t0, exit: [0, whip ? -1.05 : layout ? -0.75 : -0.6], turn: 0, spin: -360, twist, hands: [],
    moment: { t: T.T_OFF + (T.T_LAND - T.T_OFF) * (twist > 360 ? 0.36 : twist ? 0.44 : 0.42) - t0, note } };
}
function roundoff() {
  // Power hurdle, long lunge, then a cartwheel whose second half turns: the body stays over one line the whole way while it
  // twists about its own length (roll, not yaw), hands down one after the other, legs split and then snapped together.
  const tw = (pitch, twist, more = {}) => P(base, { pelvis: [pitch, twist, 0] }, more);
  const side = (l, r, fl = 0, fr = 0, kl = 0) => ({ hipL: [fl, l, 0], hipR: [fr, r, 0], kneeL: [kl, 0, 0], kneeR: [0, 0, 0], ankleL: [-36, 0, 0], ankleR: [-36, 0, 0] });
  const up = arms([176, 4, 0]);
  const keys = [
    K(0, [0, 0.95, -1.35], P(base, up)), K(0.18, [0, 0.94, -1.34], P(base, up)),
    K(0.32, [0, 0.9, -1.24], P(base, { pelvis: [8, 0, 0], hipL: [28, 3, 0], kneeL: [34, 0, 0], hipR: [16, 3, 0], kneeR: [28, 0, 0], ankleR: [12, 0, 0] }, up)),
    K(0.46, [0, 1.08, -0.98], P(base, { pelvis: [8, 0, 0], hipL: [44, 3, 0], kneeL: [50, 0, 0], hipR: [-4, 3, 0], kneeR: [4, 0, 0], ankleL: [-20, 0, 0], ankleR: [-36, 0, 0] }, up)),
    K(0.6, [0, 0.95, -0.72], P(base, { pelvis: [12, 0, 0], hipL: [46, 3, 0], kneeL: [22, 0, 0], hipR: [0, 3, 0], kneeR: [8, 0, 0] }, up)),
    K(0.74, [0, 0.85, -0.38], P(base, { pelvis: [24, 0, 0], hipL: [58, 2, 0], kneeL: [44, 0, 0], hipR: [-20, 2, 0], kneeR: [6, 0, 0] }, up)),
    K(0.87, [0, 0.84, -0.1], P(tw(74, -20), { hipL: [56, 6, 0], kneeL: [34, 0, 0], hipR: [-30, 8, 0], kneeR: [0, 0, 0], ankleR: [-36, 0, 0] }, arms([180, 6, 0]))),
    K(0.99, [0, 0.88, 0.16], P(tw(114, -58), side(26, 34, 20, -20, 10), arms([180, 10, 0]))),
    K(1.08, [0, 1.0, 0.42], P(tw(140, -84), side(34, 44, 0, -8), arms([180, 12, 0]))),
    K(1.2, [0, 1.12, 0.72], P(tw(170, -98), side(40, 40), arms([180, 12, 0]))),
    K(1.32, [0, 1.15, 0.94], P(tw(194, -128), side(20, 16), arms([180, 8, 0]))),
    K(1.43, [0, 1.08, 1.15], P(tw(226, -166), legs(24, 2, -36), arms([178, 4, 0]))),
    K(1.51, [0, 0.98, 1.33], P(tw(256, -180), { spine: [10, 0, 0], chest: [6, 0, 0], neck: [-8, 0, 0] }, legs(66, 8, -10), arms([146, 4, 0]))),
    K(1.6, [0, 0.86, 1.52], P(landed(360 - FOLD), { pelvis: [360 - FOLD, -180, 0] })),
  ];
  return { name: 'Round-off', short: 'RO', keys, end: 1.6, land: 1.6, takeoff: null, exit: [0, 1.57], turn: 180, spin: 0, first: true, flip: true, rebound: true,
    ownPlants: [{ foot: 'L', pos: [0.08, -1.35], from: 0, to: 0.3, yaw: 2 }, { foot: 'R', pos: [-0.08, -1.35], from: 0, to: 0.36, yaw: -2, heel: 0, heelTo: 0.12 },
      { foot: 'R', pos: [-0.06, -0.74], from: 0.58, to: 0.84, yaw: -4, heel: 0.02, heelTo: 0.15 }, { foot: 'L', pos: [0.06, 0], from: 0.74, to: 1.02, yaw: 0, heel: 0, heelTo: 0.12 }],
    hands: [[0.04, 0.72, 0.99, 1.42], [-0.04, 1.12, 1.08, 1.48]],
    moment: { t: 1.2, note: 'Hands go down one after the other as the body turns over them. Kick the legs up and over, snap them together past the top, and land folded, facing back, ready to jump.' } };
}
/** Punch front step-out: the front tuck opens early and lands on one foot, and the other leg steps straight into the round-off's lunge. */
function punchStepOut() {
  const PF = PUNCH_FRONT, off = PF.plants[0].to + 0.02, tL = PF.plants[PF.plants.length - 1].from, Z0 = -1.6, dT = +(tL - 0.6 + 0.07).toFixed(3), ro = roundoff();
  const keys = PF.keyframes.filter(k => k.t < tL - 0.01).map(k => ({ ...k, root: [k.root[0], k.root[1], +(k.root[2] + Z0).toFixed(3)] }));
  keys[keys.length - 1] = { ...keys[keys.length - 1], joints: P(keys[keys.length - 1].joints, { hipL: [78, 3, 0], kneeL: [40, 0, 0], hipR: [34, 3, 0], kneeR: [12, 0, 0], ankleR: [-10, 0, 0] }) }; // legs split for the step-out
  keys.push(K(tL, [0, 0.9, -0.74], P(base, { pelvis: [368, 0, 0], hipL: [52, 3, 0], kneeL: [26, 0, 0], hipR: [10, 3, 0], kneeR: [22, 0, 0] }, arms([168, 5, 0]))));
  for (const k of ro.keys) if (k.t >= 0.74 - 1e-3) { const pv = k.joints.pelvis || [0, 0, 0]; keys.push({ ...k, t: +(k.t + dT).toFixed(3), joints: { ...k.joints, pelvis: [pv[0] + 360, pv[1] || 0, pv[2] || 0] } }); }
  return { name: 'Punch front step out', short: 'PF step out', keys, end: +(1.6 + dT).toFixed(3), land: +(1.6 + dT).toFixed(3), takeoff: null, exit: [0, 1.57], turn: 180, spin: -360, first: true, flip: true, rebound: true,
    ownPlants: [{ foot: 'L', pos: [0.08, Z0 + 0.1], from: 0, to: off - 0.02, yaw: 2, heel: 0, heelTo: 0.15 }, { foot: 'R', pos: [-0.08, Z0 + 0.1], from: 0, to: off - 0.02, yaw: -2, heel: 0, heelTo: 0.15 },
      { foot: 'R', pos: [-0.06, -0.74], from: tL, to: dT + 0.84, yaw: -4, heel: 0.02, heelTo: 0.15 }, { foot: 'L', pos: [0.06, 0], from: dT + 0.74, to: dT + 1.02, yaw: 0, heel: 0, heelTo: 0.12 }],
    hands: ro.hands.map(([x, z, a, b]) => [x, z, +(a + dT).toFixed(3), +(b + dT).toFixed(3)]),
    moment: { t: tL, note: 'Open the tuck early and land on one foot with the chest up. The other leg is already reaching forward, so the landing is the first step of the round-off. No pause, no extra step.' } };
}
export const PASS_SKILLS = { ro: roundoff, pf: punchStepOut, bhs, tuck: (i, o) => salto(false, i, o), layout: (i, o) => salto(true, i, o), whip: (i, o) => salto(true, i, o, 0, true), full: (i, o) => salto(true, i, o, 360), dfull: (i, o) => salto(true, i, o, 720) };
export const PASS_NAMES = { ro: 'Round-off', pf: 'Punch front step out', bhs: 'Back handspring', tuck: 'Back tuck', layout: 'Layout', whip: 'Whip', full: 'Full', dfull: 'Double full' };

// ---- composition ----
export function composePass(list) {
  const ids = list.filter((id, i) => PASS_SKILLS[id] && ((id !== 'ro' && id !== 'pf') || i === 0) && !(id === 'ro' && list[0] === 'pf')).slice(0, 5);
  const segs = ids.map((id, i) => PASS_SKILLS[id](i > 0, i < ids.length - 1));
  if (!segs.length) segs.push(bhs());
  let T = 0, F = { x: 0, z: 0, yaw: 0 }, spin = 0, tw = 0, flipped = false, prevLand = null, prevSeg = null;
  // Facing the other way by a half twist: pitching backward is now pitching forward about the same floor axis (360 - pitch).
  // All twisting (the round-off's half turn, a full) is `roll`: a turn about the athlete's own length, wherever the body is pointing.
  const turned = (pv, yaw) => flipped ? { pelvis: [360 - pv[0], 0, 0], roll: -180 + pv[1], yaw: 0 } : { pelvis: [pv[0], 0, pv[2] || 0], roll: pv[1] || 0, yaw };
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
      const pv = k.joints.pelvis || [0, 0, 0], tn = turned([pv[0] + spin, (pv[1] || 0) + tw, pv[2] || 0], (k.yaw || 0) + F.yaw), joints = { ...k.joints, pelvis: tn.pelvis };
      kf.push({ t: +(T + k.t).toFixed(3), root: [+x.toFixed(3), k.root[1], +z.toFixed(3)], joints, yaw: tn.yaw, roll: tn.roll });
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
    const [ex, ez] = place(g.exit[0], g.exit[1]); F = { x: ex, z: ez, yaw: F.yaw + g.turn }; if (g.flip) flipped = true; prevSeg = g;
  });
  const c = Math.cos(F.yaw * Math.PI / 180), s = Math.sin(F.yaw * Math.PI / 180), end = [];
  const fin = (dt, y, z, pitch, joints) => { const [x, zz] = place(0, z), tn = turned([spin + pitch, tw, 0], F.yaw); end.push({ t: +(T + dt).toFixed(3), root: [+x.toFixed(3), y, +zz.toFixed(3)], joints: { ...joints, pelvis: tn.pelvis }, yaw: tn.yaw, roll: tn.roll }); };
  const [lx, lz] = place(0, 0), down = (from, to, more = {}) => plants.push({ foot: 'L', pos: [lx + 0.08 * c, lz - 0.08 * s], from, to, yaw: F.yaw + 2, ...more }, { foot: 'R', pos: [lx - 0.08 * c, lz + 0.08 * s], from, to, yaw: F.yaw - 2, ...more });
  let END;
  if (prevSeg.rebound) { // a round-off or handspring is not stuck: the chest lifts, the arms drive up and the athlete rebounds
    END = T + 1.15;
    fin(0.08, 0.84, 0.0, 40, P(base, { neck: [-10, 0, 0] }, legs(50, 38, 12), arms([122, 6, 0], 4)));
    fin(0.17, 1.0, -0.02, 8, P(base, legs(2, 4, -26), arms([150, 5, 0])));
    fin(0.33, 1.13, -0.03, -4, P(base, legs(-2, 2, -40), arms([178, 4, 0])));
    fin(0.49, 1.0, -0.03, 0, P(base, legs(6, 10, -24), arms([178, 4, 0])));
    fin(0.62, 0.88, -0.04, 10, P(base, legs(30, 40, 14), arms([172, 5, 0])));
    fin(0.9, 0.95, 0.02, 0, P(base, arms([176, 4, 0]))); fin(1.15, 0.95, 0.02, 0, P(base, arms([176, 4, 0])));
    down(prevLand, T + 0.17, { heel: 0, heelTo: 0.12 }); down(T + 0.5, END);
    moments.push({ t: +(T + 0.33).toFixed(3), label: 'Rebound', note: 'Lift the chest, drive the arms up and bounce straight up off the floor. A strong rebound means the pass still had power left.' });
  } else { // stick the landing: stand tall, arms up
    END = T + 0.6; fin(0.45, 0.95, 0.02, 0, P(base, arms([176, 4, 0]))); fin(0.6, 0.95, 0.02, 0, P(base, arms([176, 4, 0]))); down(prevLand, END);
    moments.push({ t: +(T + 0.45).toFixed(3), label: 'Stick', note: 'Feet together, chest up, arms by the ears: hold the finish.' });
  }
  kf.push(...end);
  // the camera follows the middle of the pass from the side
  const title = segs.map(g => g.short).join(' – ');
  return {
    title: `Pass: ${title}`.slice(0, 80), sport: 'Cheer', duration: +END.toFixed(2),
    summary: `A tumbling pass built from ${segs.length} skill${segs.length > 1 ? 's' : ''}: ${segs.map(g => g.name.toLowerCase()).join(', then ')}. Each landing turns straight into the next takeoff, so watch the rebounds between skills as much as the skills themselves.`,
    environment: { ...FLOOR, lines: [{ from: [-6, -8], to: [6, -8] }, { from: [-6, 8], to: [6, 8] }, { from: [-6, -8], to: [-6, 8] }, { from: [6, -8], to: [6, 8] }] },
    figure: CHEER_FIG, keyframes: kf.slice(0, 90), plants: plants.slice(0, 20), contacts: contacts.slice(0, 16), moments: moments.slice(0, 12),
    camera: { target: [0, 0.95, 0], distance: 6.2, view: 'side', follow: true },
  };
}
