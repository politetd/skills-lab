// Every stunt in the builder, moved the way "Prep to cradle" moves. The builder (stunts.js) decides what happens and when;
// this file turns its list of poses into continuous movement: the bases step in, sit, sink under the flyer's weight and drive
// with their legs; each part of the body has its own timing; anything in the air is on a true gravity arc.
import { stunt } from './stunts.js';
import { squatY } from './kit.js';
import { curve, joint, ss, drift, win, helper, clamp } from './stunt-flow.js';

const D = 0.9, G = 9.81, SPONGE = 0.16, r3 = x => +x.toFixed(3);
// bases: [knee bend, shoulder, elbow] by moment; these are the legs people should see working
const B = { rise: [40, [52, 20], 112], prep: [9, [50, 24], 130], settle: [32, [50, 24], 130], dip: [86, [46, 24], 134], press: [88, [48, 24], 132], ext: [6, [168, 12], 4], extsettle: [30, [164, 13], 14], extdip: [82, [156, 14], 34],
  toss: [5, [140, 14], 22], tossdip: [114, [38, 18], 66], air: [16, [140, 16], 22], catch: [34, [66, 20], 58], catch2: [84, [44, 20], 74], hold: [38, [46, 20], 72], lower: [58, [46, 20], 70], end: [62, [44, 22], 60], low: [82, [44, 22], 80], load: [104, [40, 17], 64], wait: [92, [46, 16], 60], clean: [4, [3, 9], 8] };
const S = { rise: [22, [84, 20], 48], prep: [6, [92, 18], 34], settle: [16, [88, 18], 40], dip: [46, [84, 18], 48], press: [48, [86, 18], 46], ext: [4, [168, 10], 6], extsettle: [16, [164, 10], 14], extdip: [44, [152, 12], 34],
  toss: [3, [140, 14], 14], tossdip: [54, [60, 18], 58], air: [8, [136, 18], 20], catch: [24, [84, 22], 50], catch2: [56, [58, 24], 70], hold: [26, [60, 22], 66], lower: [30, [52, 21], 62], end: [32, [46, 20], 60], low: [44, [60, 20], 60], load: [42, [52, 18], 60], wait: [30, [60, 17], 44], clean: [3, [3, 9], 8] };

export function flowStunt(opts) {
  const s = stunt({ ...opts, pro: true }), E = s.events, sw = opts.load === 'switch', LAND = E.held[0][0] + (sw ? 0 : 0.04); // when the first foot is in the bases' hands
  // ---- time: room for the sink after she lands, and for every dip to be a real squat before the drive ----
  const dropAt = t => { const y = u => { const k = s.keyframes; let i = 0; while (i < k.length - 2 && k[i + 1].t < u) i++; const a = k[i], b = k[i + 1]; return a.root[1] + (b.root[1] - a.root[1]) * clamp((u - a.t) / Math.max(1e-6, b.t - a.t), 0, 1); }; return y(t - 0.2) - y(t); };
  const st = s.states.map(([t, n]) => ({ t, n })), add = [];
  st.forEach((k, i) => {
    if (n0(k.n) && dropAt(k.t) > 0.1) k.n = k.n === 'extdip' ? 'extdip' : s.states[i + 1] && s.states[i + 1][1] === 'ext' ? 'press' : 'dip'; // a working dip
    else if (k.n === 'prepdip') k.n = 'settle'; else if (k.n === 'extdip') k.n = 'extsettle';
    if (['dip', 'press', 'extdip'].includes(k.n)) add.push([st[i - 1].t, k.t, 0.14], [k.t, st[i + 1].t, k.n === 'press' ? 0.06 : 0.03]);
  });
  function n0(n) { return n === 'prepdip' || n === 'extdip'; }
  const first = E.held[0][0]; if (!sw) add.push([1.02, 1.14, 0.16]); // the sink
  if (E.cradle) { const c2 = st.findIndex(k => k.n === 'catch2'); st[c2 + 1].n = 'hold'; st[c2 + 2].n = 'lower'; add.push([E.cradle + 0.7, E.set - 0.2, 0.2], [E.set - 0.2, E.set, 0.12]); } // time to lower her legs and tip her onto her feet
  const fly = []; for (let i = 0; i < E.held.length; i++) { const a = E.held[i][1], n = E.held[i + 1]; if (n && n[0] > a + 0.05) fly.push([a, n[0] + 0.03]); else if (!n && E.cradle) fly.push([a, E.cradle]); }
  const w = t => { let o = t + D; for (const [a, b, x] of add) o += x * clamp((t - a) / (b - a), 0, 1); return o; };
  const END = r3(w(s.duration) + 0.3), dt = Math.max(0.04, Math.ceil(END / 355 * 1000) / 1000);
  const rise0 = st.find(k => ['rise', 'toss'].includes(k.n)), drive = w(rise0.t), sink = sw ? w(1.48) : w(1.02) + 0.21, pops = fly.map(([a, b]) => [w(a), w(b)]);
  const cr = E.cradle && w(E.cradle), setT = E.set && w(E.set), landT = E.land && w(E.land), down = setT || landT, off = E.cradle ? w(E.held[E.held.length - 1][1]) : w(E.held[E.held.length - 1][1]);

  // ---- the helpers' tracks ----
  const track = (T0, spot) => {
    const k = [[0, 3], [0.55, 6]], sh = [[0, [3, 9]], [0.5, spot ? [16, 13] : [8, 12]]], el = [[0, 8], [0.5, spot ? 34 : 20]], put = (t, [a, b, c]) => { k.push([t, a]); sh.push([t, b]); el.push([t, c]); };
    if (sw) { put(1.0, spot ? [22, [48, 16], 56] : [78, [44, 16], 62]); put(1.4, spot ? [30, [56, 16], 48] : [92, [46, 16], 60]); put(w(0.98), T0.wait); put(w(1.3), T0.wait); put(sink, T0.load); }
    else { put(1.0, spot ? [22, [48, 16], 56] : [74, [44, 16], 62]); put(1.2, spot ? [28, [56, 16], 48] : [90, [46, 16], 60]); put(1.7, spot ? [14, [62, 16], 40] : [82, [48, 14], 58]); put(w(1.02) + 0.02, spot ? [20, [60, 17], 44] : [92, [44, 15], 59]); put(sink, spot ? T0.load : [112, [36, 16], 60]); }
    for (const q of st) { const t = w(q.t); if (q.t <= (sw ? 1.48 : 1.14)) continue; if (t <= sink + 0.03) continue;
      if (q.n === 'loaddip') { put(t, T0.tossdip); continue; } if (q.t === s.states[s.states.length - 1][0]) continue;
      if (q.n === 'load' || q.n === 'load2') { put(t, T0.load); continue; }
      put(t, T0[q.n] || T0.prep); if (q.n === 'toss') { sh.push([t + 0.14, [164, 12]]); el.push([t + 0.12, 8]); } }
    put(END, T0.clean); const at = down + 0.42; if (!k.some(([t]) => Math.abs(t - at) < 0.12)) put(at, T0.clean);
    const tidy = a => a.sort((x, y) => x[0] - y[0]).filter((x, i, l) => !i || x[0] > l[i - 1][0] + 0.02); return { knee: tidy(k), arms: tidy(sh), elbows: tidy(el) };
  };
  const lead = {}; // filled below: her hip height, for everyone's eyes
  const look = (d, from) => (t, y) => { const on = ss(from, from + 0.5, t) * (1 - ss(down + 0.1, down + 0.45, t)), a = Math.atan2(lead.y(t + 0.06) + (cr && t > cr - 0.1 ? 0.35 : 0.42) - y, d) * 180 / Math.PI; return [clamp(a, -25, 60) * 0.76 * on, 0]; };
  const lastPop = off, lean = kn => kn.map(([t, v]) => [t, v * 0.21]), figure = i => ({ ...s.partners[i].figure, pro: true, athlete: true });
  const base = side => {
    const q = side === 'L' ? 1 : -1, l = side === 'L' ? 0 : 0.05, yaw = -90 * q, a = side === 'L' ? 'R' : 'L', b = side === 'L' ? 'L' : 'R', tr = track(B, false);
    const at = (x, z, y, hw, p, n, more) => ({ c: [q * x, z], yaw: y, w: hw, [a]: p && p.map(v => r3(v + l)), [b]: n && n.map(v => r3(v + l)), ...more });
    const feet = [at(0.86, 0.02, -42 * q, 0.1), at(0.49, 0, yaw, 0.22, [0.3, 0.62], [0.6, 0.92]), at(0.35, 0, yaw, 0.2, [drive - 0.14, drive + 0.06], [drive + 0.06, drive + 0.26], { h: 0.04 })];
    if (cr) feet.push(at(0.42, 0.03, yaw, 0.23, [lastPop + 0.14, lastPop + 0.34], [lastPop + 0.33, lastPop + 0.54], { h: 0.05 })); else feet.push(at(0.47, 0, yaw, 0.22, [down - 0.95, down - 0.75], [down - 0.75, down - 0.55], { h: 0.04 }));
    feet.push(at(0.6, 0.06, -34 * q, 0.1, [down + 0.12, down + 0.38], [down + 0.34, down + 0.6]));
    const m = helper({ i: q, ...tr, lean: lean(tr.knee), feet, off: side === 'L' ? 0 : 0.03, seed: side === 'L' ? 0.7 : 3.9, gaze: look(0.42, 1.05), end: END, dip: lastPop - 0.4, dt });
    const contacts = s.partners[side === 'L' ? 0 : 1].contacts.map(c => {
      const back = c.hand === (side === 'L' ? 'handR' : 'handL'), from = r3(w(c.from)), to = r3(w(c.to) - 0.01);
      if (/^ankle/.test(c.joint)) { const two = c.joint === 'ankle' + side && Math.abs(c.off[0]) < 0.001; return { ...c, off: two ? [q * 0.055, -0.105, back ? -0.045 : 0.085] : [q * 0.045, -0.105, (back ? -0.05 : 0.075) + q * 0.012], palm: 'under', from, to, ramp: from - 1.9 > 1 ? 0.12 : 0.16 }; }
      return back ? { ...c, off: [q * 0.09, -0.12, -0.09], palm: 'under', from: r3(cr - 0.03), to: r3(setT - 0.12), ramp: 0.2 } : { ...c, off: [q * 0.03, -0.1, -0.1], palm: 'under', from: r3(cr - 0.03), to: r3(setT - 0.34), ramp: 0.2 };
    });
    return { role: s.partners[side === 'L' ? 0 : 1].role, ...m, figure: figure(side === 'L' ? 0 : 1), contacts };
  };
  const spot = () => {
    const tr = track(S, true), feet = [{ c: [0.03, -0.92], yaw: 6, w: 0.09 }, { c: [0, -0.62], yaw: 0, w: 0.15, split: 0.07, L: [0.42, 0.74], R: [0.7, 0.98] }, { c: [0, -0.52], yaw: 0, w: 0.15, split: 0.08, L: [drive - 0.06, drive + 0.12], R: [drive + 0.1, drive + 0.3], h: 0.04 }];
    if (cr) feet.push({ c: [0, -0.66], yaw: 0, w: 0.18, split: 0.1, R: [lastPop + 0.14, lastPop + 0.34], L: [lastPop + 0.32, lastPop + 0.52], h: 0.05 }, { c: [0, -0.44], yaw: 0, w: 0.17, split: 0.1, R: [setT - 0.5, setT - 0.3], L: [setT - 0.32, setT - 0.12], h: 0.05 });
    feet.push({ c: [0, -0.62], yaw: 0, w: 0.1, L: [down + 0.28, down + 0.5], R: [down + 0.48, down + 0.7] });
    const m = helper({ i: 2, ...tr, lean: lean(tr.knee).map(([t, v]) => [t, v * 1.5]), feet, off: -0.02, seed: 2.1, gaze: look(0.6, 0.9), end: END, dip: lastPop - 0.4, dt });
    const contacts = s.partners[2].contacts.map(c => { const waist = c.joint === 'pelvis', early = waist && c.from === 0;
      return { ...c, off: waist ? [Math.sign(c.off[0]) * 0.15, 0.03, -0.06] : c.off, from: early ? 1.05 : /^shoulder/.test(c.joint) ? r3(cr - 0.01) : r3(w(c.from) + (/^ankle/.test(c.joint) && c.from < 1.5 ? 0.08 : 0) + (sw && /^ankle/.test(c.joint) && c.from < 1.7 ? 0.42 : 0)), to: r3(Math.min(END, waist && !early ? down + 0.3 : /^ankle/.test(c.joint) && landT && w(c.to) > landT - 0.7 ? w(E.land - 0.6) - 0.2 : w(c.to) - 0.02)), ramp: 0.2 }; });
    return { role: 'Back spot', ...m, figure: figure(2), contacts };
  };

  // ---- the flyer ----
  const FK = s.keyframes.map(k => ({ t: w(k.t), y: k.root[1], j: k.joints, t0: k.t })), get = (k, n) => k.j[n] || [0, 0, 0];
  const early = sw ? 0.5 : 0.56, stand = { shoulderL: [3, 8, 0], shoulderR: [3, 8, 0], elbowL: [6, 0, 0], elbowR: [6, 0, 0] }, lag = { spine: 0.02, chest: 0.035, neck: 0.03, shoulderL: 0.02, shoulderR: 0.04, elbowL: 0.045, elbowR: 0.06, wristL: 0.06, wristR: 0.07 };
  const names = ['pelvis', 'spine', 'chest', 'neck', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR'], J = {};
  for (const n of names) {
    const keys = [[0, stand[n] || (n === 'pelvis' ? [0, get(FK[0], n)[1], 0] : [0, 0, 0])]]; if (stand[n]) keys.push([0.55, n[0] === 's' ? [6, 10, 0] : [24, 0, 0]]);
    for (const k of FK) { if (k.t0 < early) continue; const v = get(k, n).slice(); if (k.t > keys[keys.length - 1][0] + 0.015) keys.push([k.t, v]); }
    J[n] = joint(keys, lag[n] || 0, 0.026);
  }
  const inAir = t => pops.find(([a, b]) => t > a && t < b), yk = [[0, 0.945], [0.6, 0.943]];
  for (const k of FK) { if (k.t0 < early || inAir(k.t)) continue; const edge = pops.some(([a, b]) => Math.abs(k.t - b) < 0.05 && k.t < b); if (!edge && k.t > yk[yk.length - 1][0] + 0.02) yk.push([k.t, k.y]); }
  const plain = curve(yk, 0);
  for (const [a, b] of pops) { const y0 = plain(a), y1 = b === cr ? 1.2 : plain(b), A = b - a, v = (y1 - y0 + G * A * A / 2) / A, n = Math.ceil(A / 0.04); for (let i = 1; i < n; i++) { const u = A * i / n; yk.push([a + u, y0 + v * u - G / 2 * u * u]); } if (b === cr) { for (let i = yk.length - 1; i >= 0; i--) if (Math.abs(yk[i][0] - b) < 0.03) yk.splice(i, 1); yk.push([b, y1]); } }
  yk.sort((p, q) => p[0] - q[0]); const y = curve(yk.filter((k, i, l) => !i || k[0] > l[i - 1][0] + 0.008), 0.018);
  // she goes down with them: the sink after the load, the squat of every dip, the give of the catch
  const bump = (t, a, m, b) => t < m ? ss(a, m, t) : 1 - ss(m, b, t), dips = st.map((k, i) => ({ ...k, a: i ? w(st[i - 1].t) : 0, m: w(k.t), b: st[i + 1] ? w(st[i + 1].t) : END })).filter(k => ['dip', 'press', 'extdip', 'loaddip'].includes(k.n) && k.t > 1.2 && w(k.t) > sink + 0.03);
  const sag = t => { let v = -0.12 * bump(t, w(LAND) - 0.02, sink, Math.min(drive, sink + 0.34)); for (const k of dips) v -= (k.n === 'loaddip' ? 0.05 : 0.045) * bump(t, Math.max(k.a, k.m - 0.34), k.m, k.b); return v; };
  const give = t => cr ? -0.13 * bump(t, cr + 0.02, cr + 0.22, cr + 0.62) : 0, fold = t => 0.2 * bump(t, w(LAND) - 0.03, sink + 0.02, drive + 0.02) * (sw ? 0.3 : 1);
  lead.y = t => y(t) + sag(t) + give(t);
  const up0 = drive + 0.35, upWin = t => win(t, up0, lastPop - 0.3), idle = t => win(t, -1, 1.2) + win(t, down + 0.4, END + 3);
  const keyframes = [];
  for (let n = 0; n * dt <= END + 1e-6; n++) {
    const t = r3(n * dt), up = upWin(t), id = idle(t), sway = drift(t, 0.4), j = {}; for (const m of names) j[m] = J[m](t);
    j.pelvis[2] += 1.5 * sway * (up + id); j.spine[2] -= 1.9 * drift(t - 0.12, 0.4) * (up + id); j.chest[0] -= 1.5 * Math.sin(2.3 * t) * (up + id); j.chest[2] += drift(t, 2.2) * (up + id);
    j.neck[1] += 3 * drift(0.7 * t, 5) * (up + id); j.neck[2] += 1.6 * drift(t, 1.9) * (up + id); for (const [m, q] of [['shoulderL', 1.1], ['shoulderR', 4.2]]) { j[m][1] += 1.6 * drift(t, q) * up; j[m][0] += 1.4 * drift(t, q + 1) * (up + id); }
    for (const m of ['kneeL', 'kneeR', 'elbowL', 'elbowR']) j[m][0] = Math.max(0, j[m][0]); j.head = [j.neck[0] * 0.35, j.neck[1] * 0.5, j.neck[2] * 0.6];
    const cz = cr ? ss(cr - 0.25, cr + 0.1, t) * 0.12 : 0;
    keyframes.push({ t, root: [0.012 * sway * up + 0.008 * drift(t, 3) * id, lead.y(t) - fold(t), -0.02 + cz], joints: j });
  }
  const steps = s.steps.map(g => {
    const T1 = g.keys.map(k => w(k.t)), f = [0, 1, 2].map(i => curve(g.keys.map((k, n) => [T1[n], k.pos[i]]), 0)), h = curve(g.keys.map((k, n) => [T1[n], k.heel || 0]), 0), a = T1[0], b = T1[T1.length - 1], d = Math.max(0.035, (b - a) / 124), keys = [];
    for (let t = a; t < b + d * 0.6; t += d) { const u = Math.min(b, t); keys.push({ t: r3(u), pos: [f[0](u), Math.max(0, f[1](u) + sag(u) * ss(w(LAND) - 0.03, w(LAND), u)), f[2](u)], heel: h(u) }); if (u === b) break; } return { foot: g.foot, dense: true, ramp: 0.09, keys };
  });
  const z1 = cr ? 0.09 : -0.02, land = [['L', 1], ['R', -1]].map(([foot, q]) => ({ foot, ramp: cr ? 0.26 : 0.12, keys: [[down - (cr ? 0.14 : 0.06), 0.07, z1 + (cr ? 0.08 : 0)], [down, 0, z1], [down + 0.1, 0, z1], [END, 0, z1]].map(([t, yy, z]) => ({ t: r3(t), pos: [q * 0.1, yy, z], heel: 0 })) }));
  const plants = s.plants.filter(p => p.from < 1.6).map(p => ({ ...p, from: p.from ? r3(w(p.from)) : 0, to: r3(w(p.to)) }));
  for (const [foot, q] of [['L', 1], ['R', -1]]) plants.push({ foot, pos: [q * 0.1, z1], from: r3(down), to: END, yaw: 0 });
  // her hands: on the bases' shoulders, wherever those are, for the load and the way down
  const own = (from, to, x, z, ramp, one) => [['handL', 1, 0], ['handR', -1, 1]].map(([hand, q, mate]) => one ? { hand, on: 'mate', mate: 0, joint: 'chest', off: [-0.03, 0.235, q * -0.17], from, to, ramp } : { hand, on: 'mate', mate, joint: 'chest', off: [q * x, 0.235, z], from, to, ramp });
  const contacts = [...own(1.05, r3(sw ? w(1.52) : sink + 0.12), -0.03, 0, 0.26, !!opts.turn), ...(cr ? own(r3(cr + 0.12), r3(setT - 0.14), 0.02, -0.06, 0.24) : own(r3(down - 0.7), r3(down + 0.05), -0.03, 0, 0.26)),
    ...s.contacts.filter(c => c.on === 'self').map(c => ({ ...c, from: r3(w(c.from)), to: r3(w(c.to)), ramp: 0.2 }))];
  const partners = [base('L'), base('R'), spot()];
  const moments = s.moments.map(m => ({ ...m, t: r3(w(m.t)) })); moments[0] = { t: 0.4, label: 'Step in', note: 'Bases step in facing each other and sit into their set, backs straight, weight in their heels; the back spot steps up behind and takes the flyer\'s waist.' };
  if (!sw) moments.push({ t: r3(sink), label: 'Sink', note: 'Everyone sinks together as her weight lands. The bases\' legs take it, then they drive: legs first, arms after.', key: true });
  return { ...s, duration: END, figure: { ...s.figure, pro: true, athlete: true }, keyframes, steps: [...steps, ...land], plants, contacts, partners, moments: moments.sort((p, q) => p.t - q.t).slice(0, 12), states: undefined, events: undefined,
    camera: { ...s.camera, target: [0, opts.level === 'ext' || opts.tick === 'up' ? 1.9 : 1.65, 0], distance: opts.level === 'ext' || opts.tick === 'up' ? 6.9 : 6.2, follow: false } };
}
