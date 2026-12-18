// Small helpers for writing the Cheer Society specs by hand. Everything here only builds plain
// spec data (keyframes, plants, steps); the spec player never runs any of it.
//
// Frame (as in every spec): the athlete faces +Z at yaw 0, their left is +X, metres, Y up.

/** A keyframe: t, root [x,y,z], joints {name:[a,b,c]}, optional yaw/roll. */
export const K = (t, root, joints, more = {}) => ({ t: +t.toFixed(3), root: root.map(v => +v.toFixed(3)), joints: clean(joints), ...more });
const clean = j => { const o = {}; for (const k in j) o[k] = j[k].map(v => +(+v).toFixed(1)); return o; };

/** Merge poses: later ones win joint by joint. */
export const P = (...ps) => Object.assign({}, ...ps);

/** Standing tall, arms by the sides, everything at zero. */
export const STAND = {
  pelvis: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0],
  shoulderL: [0, 4, 0], shoulderR: [0, 4, 0], elbowL: [6, 0, 0], elbowR: [6, 0, 0], wristL: [0, 0, 0], wristR: [0, 0, 0],
  hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: [0, 0, 0], kneeR: [0, 0, 0], ankleL: [0, 0, 0], ankleR: [0, 0, 0]
};

/** Both arms the same way: a cheer motion is symmetric unless it says otherwise. */
export const ARMS = (sh, el = 0, wr = [0, 0, 0]) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0], wristL: wr, wristR: wr });
export const LEGS = (hip, knee = 0, ankle = 0) => ({ hipL: hip, hipR: hip, kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });

/** Root height with both feet flat and shins near vertical, for a knee bend (deg). */
export const squatY = knee => 0.95 - 0.89 * (1 - Math.cos(knee / 2 * Math.PI / 180));

/** Hips that rise h metres off the ground stay up 2*sqrt(2h/g) seconds. */
export const G = 9.81;
export const airtime = h => 2 * Math.sqrt(2 * h / G);
/** Height on a ballistic arc from y0 at t0 to y1 at t1 with apex `top`: returns y(t). */
export function arcY(t0, y0, t1, y1, top) {
  // fit y = y0 + v t - g t^2 / 2 through both ends; `top` is used only when the ends are level
  const T = t1 - t0, v = (y1 - y0 + 0.5 * G * T * T) / T;
  return t => { const u = t - t0; return y0 + v * u - 0.5 * G * u * u; };
}

/** Linear blend of two numbers or arrays. */
export const lerp = (a, b, u) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u;
/** Blend two poses (only joints in both). */
export function blend(A, B, u) { const o = {}; for (const k in A) o[k] = B[k] ? lerp(A[k], B[k], u) : A[k]; for (const k in B) if (!o[k]) o[k] = B[k]; return o; }

/**
 * Foot paths for running from a list of ground contacts. Each contact: {foot:'L'|'R', x, z, on, off, yaw, heel}.
 * Returns `steps` entries (one per foot) for the spec: the foot sits still on the ground from on to off (rolling up
 * onto the toes by toe-off), then swings through an arc to its next contact. `lift` = how high the foot rises in
 * the swing (heel recovery), `start` = where each foot is before its first contact.
 */
export function footPaths(contacts, { lift = 0.42, end = null, start = {} } = {}) {
  const out = [];
  for (const foot of ['L', 'R']) {
    const cs = contacts.filter(c => c.foot === foot).sort((a, b) => a.on - b.on), keys = [];
    const st = start[foot];
    if (st) keys.push({ t: 0, pos: [st.x, 0, st.z], yaw: st.yaw || 0, heel: st.heel || 0 });
    cs.forEach((c, i) => {
      const h = c.heel ?? 0.05, prev = i ? cs[i - 1] : st ? { ...st, off: st.off ?? cs[0].on - 0.3 } : null;
      if (prev && prev.off != null) { // swing from the previous contact (or the start) to this one
        const T = c.on - prev.off, px = prev.x, pz = prev.z, lf = c.lift ?? lift;
        keys.push({ t: +(prev.off + 0.3 * T).toFixed(3), pos: [px + (c.x - px) * 0.2, lf * 0.85, pz + (c.z - pz) * 0.22], yaw: c.yaw || 0, heel: 0.1 });
        keys.push({ t: +(prev.off + 0.62 * T).toFixed(3), pos: [px + (c.x - px) * 0.62, lf * 0.6, pz + (c.z - pz) * 0.62], yaw: c.yaw || 0, heel: 0 });
        keys.push({ t: +(c.on - 0.035).toFixed(3), pos: [c.x, 0.05, c.z - 0.04 * Math.cos((c.yaw || 0) * Math.PI / 180)], yaw: c.yaw || 0, heel: h });
      }
      keys.push({ t: c.on, pos: [c.x, 0, c.z], yaw: c.yaw || 0, heel: h });
      if (c.off != null) keys.push({ t: +(c.on + 0.6 * (c.off - c.on)).toFixed(3), pos: [c.x, 0, c.z], yaw: c.yaw || 0, heel: h + 0.03 });
      if (c.off != null) keys.push({ t: c.off, pos: [c.x, 0, c.z], yaw: c.yaw || 0, heel: 0.17 });
      if (c.off == null && end != null) keys.push({ t: end, pos: [c.x, 0, c.z], yaw: c.yaw || 0, heel: h });
    });
    keys.sort((a, b) => a.t - b.t);
    out.push({ foot, keys: keys.filter((k, i) => !i || k.t > keys[i - 1].t + 1e-3) });
  }
  return out;
}
