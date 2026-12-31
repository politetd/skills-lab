// The "pro" stunt sample: the same builder, dressed in the fitted uniform with swinging ponytails, plus the things that
// make a group look alive: everyone starts standing clean and drops into the set on a count, the bases and back spot
// are a beat apart instead of moving as one, and their eyes follow the flyer up and down.
import { stunt } from './stunts.js';

const D = 0.9; // seconds of clean stand before the set
const sh = t => t > 0 ? +(t + D).toFixed(3) : 0;
const lerpY = (keys, t) => { let a = keys[0], b = keys[keys.length - 1]; for (let i = 0; i < keys.length - 1; i++) if (keys[i].t <= t && keys[i + 1].t >= t) { a = keys[i]; b = keys[i + 1]; break; } const u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0; return a.root[1] + (b.root[1] - a.root[1]) * Math.max(0, Math.min(1, u)); };
const CLEAN = { shoulderL: [2, 8, 0], shoulderR: [2, 8, 0], elbowL: [4, 0, 0], elbowR: [4, 0, 0], hipL: [0, 2, 0], hipR: [0, 2, 0], kneeL: [0, 0, 0], kneeR: [0, 0, 0], pelvis: [0, 0, 0], neck: [0, 0, 0] };

function shift(spec) {
  for (const k of spec.keyframes) k.t = +(k.t + D).toFixed(3);
  for (const p of spec.plants || []) { p.from = sh(p.from); p.to = +(p.to + D).toFixed(3); }
  for (const s of spec.steps || []) for (const k of s.keys) k.t = +(k.t + D).toFixed(3);
  for (const c of spec.contacts || []) { c.from = +(c.from + D).toFixed(3); c.to = +(c.to + D).toFixed(3); }
  for (const m of spec.moments || []) m.t = +(m.t + D).toFixed(3);
  const k0 = spec.keyframes[0];
  spec.keyframes.unshift({ ...k0, t: 0, root: [k0.root[0], 0.95, k0.root[2]], joints: { ...k0.joints, ...CLEAN } }, { ...k0, t: +(D * 0.45).toFixed(3), root: [k0.root[0], 0.95, k0.root[2]], joints: { ...k0.joints, ...CLEAN } });
}

export function proStunt(opts) {
  const spec = stunt({ ...opts, pro: true });
  shift(spec); for (const p of spec.partners) shift(p);
  spec.duration = +(spec.duration + D).toFixed(2);
  const END = spec.duration, lead = spec.keyframes;
  spec.partners.forEach((p, i) => {
    // a beat apart: base R a touch late, the back spot a touch early (their hands stay on the flyer either way)
    const off = [0, 0.045, -0.03][i] || 0, n = p.keyframes.length;
    p.keyframes.forEach((k, ki) => { if (ki > 1 && ki < n - 1) k.t = +(k.t + off).toFixed(3); });
    // eyes on the flyer: the higher she is, the more they look up; a small turn of the head toward the front on the hold
    for (const k of p.keyframes) { if (k.t < D) continue; const y = lerpY(lead, k.t), up = Math.max(0, Math.min(34, (y - 1.2) * 34)); k.joints = { ...k.joints, neck: [-8 - up * 0.55, 0, 0], head: [-up * 0.45, 0, 0], chest: [-(up * 0.12), 0, 0] }; }
    p.duration = END;
  });
  spec.moments.unshift({ t: 0.3, label: 'Clean', note: 'Everyone starts tall with arms by their sides. On the count the bases drop into their set and the flyer puts her hands on their shoulders.' });
  spec.moments = spec.moments.slice(0, 12);
  spec.camera = { ...spec.camera, distance: 6.2 };
  return spec;
}
