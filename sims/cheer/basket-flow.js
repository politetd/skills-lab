// Basket tosses, moved like the stunts: the bases step in, sit deep, sink with the flyer and throw from their legs; she rides one
// true gravity arc; everyone gives in the knees on the catch. baskets.js still decides the skill, the heights and the timing.
import { basket } from './baskets.js';
import { curve, joint, ss, drift, win, helper, clamp } from './stunt-flow.js';

const G = 9.81, D = 0.8, r3 = x => +x.toFixed(3);

export function flowBasket(opts) {
  const s = basket(opts), hold = s.partners[0].contacts, T0 = hold[0].to, C0 = hold[2].from + 0.1, END0 = s.duration, add = [[0.5, 0.98, 0.26], [0.98, 1.24, 0.22], [1.24, 1.46, 0.04]];
  const w = t => { let o = t + D; for (const [a, b, x] of add) o += x * clamp((t - a) / (b - a), 0, 1); return o; }, END = r3(w(END0) + 0.2), dt = Math.max(0.03, Math.ceil(END / 355 * 1000) / 1000);
  const load = w(0.98), dip = w(1.24), drive = w(1.46), toss = w(T0), cr = w(C0), lead = {};
  // ---- bases and back spot: time, knee bend, shoulder (forward, out), elbow ----
  const rows = spot => spot
    ? [[0, 3, 3, 9, 8], [0.5, 8, 16, 13, 34], [1.0, 26, 48, 16, 56], [load - 0.12, 30, 56, 18, 50], [dip, 62, 46, 18, 66], [drive, 14, 112, 16, 34], [toss, 3, 166, 10, 6], [toss + 0.2, 5, 170, 10, 6], [toss + 0.62, 12, 118, 18, 26], [cr - 0.16, 9, 104, 22, 34], [cr, 26, 84, 22, 48], [cr + 0.24, 60, 60, 24, 68], [cr + 0.72, 22, 64, 22, 62], [END, 20, 62, 22, 62]]
    : [[0, 3, 3, 9, 8], [0.5, 8, 8, 12, 20], [1.0, 78, 44, 16, 60], [1.2, 92, 44, 16, 58], [load - 0.1, 88, 42, 15, 56], [dip, 116, 34, 16, 58], [drive, 26, 104, 14, 26], [toss, 3, 168, 9, 4], [toss + 0.2, 5, 172, 9, 4], [toss + 0.62, 18, 112, 18, 26], [cr - 0.16, 14, 92, 20, 34], [cr, 38, 64, 20, 56], [cr + 0.24, 92, 42, 20, 74], [cr + 0.76, 36, 46, 20, 72], [END, 34, 46, 20, 72]];
  const track = spot => { const q = rows(spot); return { knee: q.map(r => [r[0], r[1]]), arms: q.map(r => [r[0], [r[2], r[3]]]), elbows: q.map(r => [r[0], r[4]]), lean: q.map(r => [r[0], r[1] * (spot ? 0.3 : 0.2)]) }; };
  const look = d => (t, y) => { const on = ss(1.0, 1.5, t), a = Math.atan2(lead.y(t + 0.06) + (t > cr - 0.1 ? 0.35 : 0.42) - y, d) * 180 / Math.PI; return [clamp(a, -25, 66) * 0.8 * on, 0]; };
  const fig = i => ({ ...s.partners[i].figure, pro: true, athlete: true }), catchOff = (c, q, back) => ({ ...c, off: back ? [q * 0.09, -0.12, -0.09] : [q * 0.03, -0.1, -0.1], palm: 'under', from: r3(cr - 0.04), to: END, ramp: 0.2 });
  const base = side => {
    const q = side === 'L' ? 1 : -1, i = side === 'L' ? 0 : 1, yaw = -90 * q, l = i * 0.05, a = side === 'L' ? 'R' : 'L', b = side === 'L' ? 'L' : 'R';
    const at = (x, z, y, hw, p, n, more) => ({ c: [q * x, z], yaw: y, w: hw, [a]: p && p.map(v => r3(v + l)), [b]: n && n.map(v => r3(v + l)), ...more });
    const m = helper({ i: q, ...track(false), off: i * 0.02, seed: i ? 3.9 : 0.7, gaze: look(0.42), end: END, dip, dt, feet: [at(0.86, 0.02, -42 * q, 0.1), at(0.47, 0, yaw, 0.23, [0.3, 0.6], [0.58, 0.9]), at(0.43, 0.02, yaw, 0.24, [toss + 0.34, toss + 0.54], [toss + 0.54, toss + 0.74], { h: 0.05 })] });
    const contacts = s.partners[i].contacts.map((c, n) => n < 2 ? { ...c, off: [c.joint === 'ankleL' ? -0.03 : 0.03, -0.105, c.hand === (side === 'L' ? 'handR' : 'handL') ? -0.045 : 0.06], palm: 'under', from: r3(w(0.9)), to: r3(toss - 0.01), ramp: 0.18 } : catchOff(c, q, n === 2));
    return { role: s.partners[i].role, ...m, figure: fig(i), contacts };
  };
  const spot = () => {
    const m = helper({ i: 2, ...track(true), off: -0.02, seed: 2.1, gaze: look(0.6), end: END, dip, dt, feet: [{ c: [0.03, -0.92], yaw: 6, w: 0.09 }, { c: [0, -0.6], yaw: 0, w: 0.16, split: 0.07, L: [0.42, 0.74], R: [0.7, 0.98] }, { c: [0, -0.66], yaw: 0, w: 0.18, split: 0.1, R: [toss + 0.34, toss + 0.54], L: [toss + 0.52, toss + 0.72], h: 0.05 }] });
    return { role: 'Back spot', ...m, figure: fig(2), contacts: s.partners[2].contacts.map((c, n) => n < 2 ? { ...c, off: [Math.sign(c.off[0]) * 0.15, 0.03, -0.06], from: 1.05, to: r3(drive), ramp: 0.2 } : { ...c, from: r3(cr - 0.02), to: END, ramp: 0.2 }) };
  };
  // ---- the flyer ----
  const FK = s.keyframes.map(k => ({ t: w(k.t), t0: k.t, y: k.root[1], j: k.joints })), stand = { shoulderL: [3, 8, 0], shoulderR: [3, 8, 0], elbowL: [6, 0, 0], elbowR: [6, 0, 0] };
  const lag = { spine: 0.008, chest: 0.014, neck: 0.014, shoulderL: 0.008, shoulderR: 0.014, elbowL: 0.022, elbowR: 0.028, wristL: 0.04, wristR: 0.045 }, J = {}, names = ['pelvis', 'spine', 'chest', 'neck', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR'];
  for (const n of names) { const keys = [[0, stand[n] || [0, 0, 0]]]; if (stand[n]) keys.push([0.55, n[0] === 's' ? [6, 10, 0] : [24, 0, 0]]); for (const k of FK) if (k.t0 >= 0.45) keys.push([k.t, (k.j[n] || [0, 0, 0]).slice()]); J[n] = joint(keys, lag[n] || 0, 0.016); }
  const yk = [[0, 0.945], [0.6, 0.943], ...FK.filter(k => k.t0 >= 0.45 && k.t0 <= T0 + 0.001).map(k => [k.t, k.y + (Math.abs(k.t0 - 1.24) < 0.001 ? 0.17 : 0)])], relY = yk[yk.length - 1][1], yc = 1.18, A = cr - toss, v = (yc - relY + G * A * A / 2) / A;
  for (let u = 0.03; u < A - 0.01; u += 0.03) yk.push([toss + u, relY + v * u - G / 2 * u * u]);
  yk.push([cr, yc], [cr + 0.07, 1.07], [cr + 0.24, 0.9], [cr + 0.76, 1.03], [END, 1.03]);
  const y = curve(yk, 0.014); lead.y = y;
  const keyframes = [];
  for (let i = 0; i * dt <= END + 1e-6; i++) {
    const t = r3(i * dt), id = win(t, -1, 1.2) + win(t, cr + 0.7, END + 3), d = drift(t, 0.4) * id, j = {}; for (const n of names) j[n] = J[n](t);
    j.pelvis[2] += d; j.spine[2] -= 1.4 * d; j.chest[0] -= 1.3 * Math.sin(2.3 * t) * id; j.neck[1] += 3 * drift(0.7 * t, 5) * id; for (const n of ['kneeL', 'kneeR', 'elbowL', 'elbowR']) j[n][0] = Math.max(0, j[n][0]);
    j.head = j.neck.map((x, k) => x * [0.35, 0.5, 0.6][k]);
    keyframes.push({ t, root: [0.008 * d, y(t), -0.02 + ss(cr - 0.25, cr + 0.1, t) * 0.12], joints: j });
  }
  const steps = s.steps.map(g => {
    const T = g.keys.map(k => w(k.t)), f = [0, 1, 2].map(i => curve(g.keys.map((k, n) => [T[n], k.pos[i] + (i === 1 && n === 2 ? 0.17 : 0)]), 0)), h = curve(g.keys.map((k, n) => [T[n], k.heel || 0]), 0), a = T[0], b = T[T.length - 1], keys = [];
    for (let i = 0; i <= 44; i++) { const t = a + (b - a) * i / 44; keys.push({ t: r3(t), pos: [f[0](t), Math.max(0, f[1](t)), f[2](t)], heel: Math.max(0, h(t)) }); }
    return { foot: g.foot, dense: true, ramp: 0.08, keys };
  });
  const contacts = [['handL', 1, 0], ['handR', -1, 1]].map(([hand, q, mate]) => ({ hand, on: 'mate', mate, joint: 'chest', off: [q * -0.03, 0.235, 0], from: 1.05, to: r3(drive - 0.1), ramp: 0.26 }));
  const moments = s.moments.map(m => ({ ...m, t: r3(w(m.t)) })), i = moments.findIndex(m => m.label === 'Dip');
  if (i >= 0) moments[i] = { ...moments[i], key: true, note: 'Everyone sinks together on the count: the bases sit deep into their legs with their backs straight, the flyer bends her knees with weight up through her arms. The throw starts in the legs.' };
  return { ...s, duration: END, figure: { ...s.figure, pro: true, athlete: true }, keyframes, steps, plants: s.plants.map(p => ({ ...p, to: r3(w(p.to)) })), contacts, partners: [base('L'), base('R'), spot()], moments };
}
