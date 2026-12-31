// One athlete, moved continuously. Takes a skill written as a list of poses and gives each joint its own smooth curve and its own
// timing (hips lead, then chest, shoulders, elbows, hands), a true gravity arc whenever nothing touches the floor, and a
// little life while standing. The skill's own timing, floor contacts and coaching notes stay as they were.
import { curve, joint, ss, drift } from './stunt-flow.js';

const G = 9.81, r3 = x => +x.toFixed(3);
const LAG = { spine: 0.006, chest: 0.012, neck: 0.012, head: 0.018, shoulderL: 0.006, shoulderR: 0.012, elbowL: 0.02, elbowR: 0.026, wristL: 0.035, wristR: 0.04 };
const JOINTS = ['pelvis', 'spine', 'chest', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];

export function flowSolo(raw, { soft = 0.014, lag = 1 } = {}) {
  const s = typeof raw === 'function' ? raw() : raw, K = s.keyframes, END = s.duration, dt = Math.max(0.025, Math.ceil(END / 355 * 1000) / 1000);
  const at = (k, n) => (k.joints || {})[n] || [0, 0, 0], tk = K.map(k => k.t);
  // when is anything on the floor?
  const touch = [...(s.plants || []), ...(s.steps || []).map(q => ({ from: q.keys[0].t, to: q.keys[q.keys.length - 1].t, step: true })), ...(s.contacts || []).filter(c => c.at)].map(c => [c.from, c.to]).sort((a, b) => a[0] - b[0]), fly = [];
  let hi = touch.length ? touch[0][1] : END; for (const [a, b] of touch) { if (a - hi > 0.16) fly.push([hi, a]); hi = Math.max(hi, b); }
  // the hips: keys on the ground, a parabola in the air that passes through the skill's own takeoff and landing heights
  const y0 = curve(K.map(k => [k.t, k.root[1]]), 0), yk = K.filter(k => !fly.some(([a, b]) => k.t > a + 0.005 && k.t < b - 0.005)).map(k => [k.t, k.root[1]]);
  for (const [a, b] of fly) { const p = y0(a), q = y0(b), A = b - a, v = (q - p + G * A * A / 2) / A, n = Math.max(4, Math.ceil(A / 0.03)); for (let i = 0; i <= n; i++) { const u = A * i / n; yk.push([a + u, p + v * u - G / 2 * u * u]); } }
  const clean = l => l.sort((p, q) => p[0] - q[0]).filter((k, i, a) => !i || k[0] > a[i - 1][0] + 0.006), Y = curve(clean(yk), soft * 0.8);
  const X = curve(K.map(k => [k.t, k.root[0]]), soft), Z = curve(K.map(k => [k.t, k.root[2]]), soft), YW = curve(K.map(k => [k.t, k.yaw || 0]), soft), R = curve(K.map(k => [k.t, k.roll || 0]), soft);
  const J = {}; for (const n of JOINTS) J[n] = joint(K.map(k => [k.t, at(k, n)]), (LAG[n] || 0) * lag, soft);
  // standing: between two keys that hold the same tall pose, she breathes and shifts her weight
  const calm = []; for (let i = 0; i < K.length - 1; i++) { const a = K[i], b = K[i + 1]; if (b.t - a.t > 0.12 && Math.abs(a.root[1] - b.root[1]) < 0.02 && a.root[1] > 0.9 && JOINTS.every(n => at(a, n).every((v, k) => Math.abs(v - at(b, n)[k]) < 3)) && Math.abs(at(a, 'pelvis')[0] % 360) < 12) calm.push([a.t, b.t]); }
  const rest = t => calm.reduce((m, [a, b]) => { const e = a <= 0.001 ? 1 : ss(a, a + 0.25, t), f = b >= END - 0.001 ? 1 : 1 - ss(b - 0.12, b, t); return Math.max(m, t >= a && t <= b ? e * f : 0); }, 0);
  const keyframes = []; for (let i = 0; i * dt <= END + 1e-6; i++) {
    const t = r3(i * dt), id = rest(t), d = drift(t, 1.7) * id, br = Math.sin(2.3 * t) * id, j = {}; for (const n of JOINTS) j[n] = J[n](t);
    j.pelvis[2] += 0.8 * d; j.spine[2] -= d; j.chest[0] -= 1.3 * br; j.neck[1] += 2.4 * d; j.shoulderL[0] += 1.4 * d; j.shoulderR[0] -= 1.2 * d; for (const n of ['kneeL', 'kneeR', 'elbowL', 'elbowR']) j[n][0] = Math.max(0, j[n][0]);
    keyframes.push({ t, root: [X(t) + 0.006 * d, Y(t), Z(t)], yaw: YW(t), roll: R(t), joints: j });
  }
  // feet that land after a flight reach for the floor instead of snapping onto it
  const reach = []; for (const p of s.plants || []) { const f = fly.find(([a, b]) => Math.abs(p.from - b) < 0.06); if (f && reach.length < 10) reach.push({ foot: p.foot, ramp: 0.08, keys: [[p.from - 0.03, 0.055], [p.from + 0.012, 0], [p.from + 0.06, 0]].map(([t, y]) => ({ t: r3(t), pos: [p.pos[0], y + (p.y || 0), p.pos[1]], yaw: p.yaw || 0, heel: 0 })) }); }
  // a real step: a foot that changes spots is lifted and carried there, instead of switching across in a blink
  const plants = (s.plants || []).map(p => ({ ...p, ramp: p.ramp || (reach.some(q => q.foot === p.foot && Math.abs(q.keys[0].t + 0.03 - p.from) < 0.002) ? 0.06 : 0.13) })), walk = [];
  // push-off: the foot rolls onto its toes and lets go just before the leg would be pulled straight, so the knee never snaps
  for (const p of plants) {
    const both = p.from > 0.1 && plants.some(q => q.foot !== p.foot && Math.abs(q.from - p.from) < 0.03); if (both) p.ramp = Math.min(p.ramp, 0.06); // two feet landing together
    if (p.to > END - 0.1 || p.to - p.from < 0.25) continue;
    const far = t => Math.hypot(X(t) - p.pos[0], Y(t) - 0.08 - (p.y || 0), Z(t) - p.pos[1]), up = fly.some(([a]) => Math.abs(a - p.to) < 0.08), lim = up ? 0.96 : 0.885;
    if (!up && !both) { p.heelTo = p.heelTo == null ? 0.12 : p.heelTo; p.ramp = Math.max(p.ramp, 0.2); }
    let e = p.to; while (e > p.to - (up ? 0.14 : 0.24) && e > p.from + 0.15 && far(e) > lim) e -= 0.01; p.to = r3(e);
  }
  for (const foot of ['L', 'R']) { const l = plants.filter(p => p.foot === foot).sort((a, b) => a.from - b.from); for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1], gap = b.from - a.to, d = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1]); if (gap > 0.24 || gap < 0 || d < 0.06 || a.to - a.from < 0.2 || walk.length > 5) continue;
    const x = (0.3 - gap) / 2, t0 = a.to - Math.min(x * 1.3, (a.to - a.from) * 0.6), t1 = b.from + Math.min(x * 0.7, (b.to - b.from) * 0.3), m = u => a.pos.map((v, k) => v + (b.pos[k] - v) * u); a.to = r3(t0); b.from = r3(t1);
    walk.push({ foot, ramp: 0.06, keys: [[0, 0, 0, 0.02], [0.3, 0.22, 0.06, 0.1], [0.65, 0.72, 0.07, 0.04], [1, 1, 0, 0]].map(([u, g, y, heel]) => ({ t: r3(t0 + (t1 - t0) * u), pos: [m(g)[0], y, m(g)[1]], yaw: (a.yaw || 0) + ((b.yaw || 0) - (a.yaw || 0)) * u, heel })) }); } }
  return { ...s, keyframes, overlap: false, plants, steps: [...(s.steps || []), ...walk, ...reach], contacts: (s.contacts || []).map(c => c.at && c.ramp == null ? { ...c, ramp: 0.11 } : c), figure: { ...s.figure, pro: true, athlete: true } };
}
