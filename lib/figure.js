// A posable 3D athlete. Two ways to drive it, mixable per limb:
//  1. Forward kinematics: joint angles in degrees (what Claude-generated sims use).
//  2. Inverse kinematics: put a hand or foot at a world point, with an elbow or
//     knee pole direction (what the golf swing uses to keep both hands on the club).
//
// Figure frame: faces +Z, +Y up, +X is the athlete's LEFT. Standing pelvis is
// at y = 0.95 m. Total height is about 1.80 m.
//
// Joint angle conventions (degrees, rest = standing, arms hanging):
//  pelvis/spine/chest: [flex forward +, twist toward own left +, side bend toward own right +]
//  neck/head:          [nod down +, turn left +, tilt right +]
//  shoulderL/R:        [flex (arm forward/up, 90 = horizontal, 180 = overhead), abduct (out to the side), twist]
//  elbowL/R:           [flex 0 straight .. 150]
//  wristL/R:           [flex palm-side +, deviation, twist]
//  hipL/R:             [flex (thigh forward), abduct (out), twist]
//  kneeL/R:            [flex 0 straight .. 150]
//  ankleL/R:           [toes up +]
import { THREE, mat, mesh } from './stage.js';

const D2R = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const DIMS = { pelvisY: 0.95, hipX: 0.09, hipY: -0.04, spineY: 0.09, chestY: 0.22, neckY: 0.25, headY: 0.07,
  shX: 0.19, shY: 0.19, upper: 0.335, fore: 0.265, hand: 0.085, thigh: 0.45, shin: 0.44, ankleH: 0.075 };

export const JOINTS = ['pelvis', 'spine', 'chest', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];

function capsule(r, len, m, sx = 1, sz = 1) {
  const g = new THREE.CapsuleGeometry(r, len, 12, 28); const o = mesh(g, m); o.scale.set(sx, 1, sz); return o;
}
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
function limb(r0, r1, len, m) { const o = mesh(new THREE.CylinderGeometry(r0, r1, len, 28), m); o.position.y = -len / 2; return o; }


const BONES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'shoulderL', 'elbowL', 'wristL', 'shoulderR', 'elbowR', 'wristR', 'hipL', 'kneeL', 'ankleL', 'hipR', 'kneeR', 'ankleR'];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
/** Smooth curve through ring keys [[y, ...values]] (ascending y): the values at height y. */
function ringAt(keys, y) {
  let i = 0; while (i < keys.length - 2 && y > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (y - k1[0]) / (k2[0] - k1[0]))), out = [y];
  for (let c = 1; c < 4; c++) {
    const a = k0[c] ?? k0[2], b = k1[c] ?? k1[2], e = k2[c] ?? k2[2], g = k3[c] ?? k3[2];
    const v = 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - g) * t * t + (3 * b - a - 3 * e + g) * t * t * t);
    out.push(Math.max(0.004, Math.min(Math.max(b, e) * 1.08, v)));
  }
  return out;
}
/**
 * A skinned tube standing on the Y axis in the rest pose. keys: [[y, half-width, half-depth front, half-depth back]].
 * weights(y) -> [[bone, weight], [bone, weight]]. inflate grows it outward (clothing over skin). n > 2 squares the section off.
 */
function skinTube(keys, { x0 = 0, z0 = 0, y0, y1, weights, inflate = 0, segs = 24, n = 2, capTop = false, capBottom = false, bump = null, uv = false }) {
  const rings = Math.max(2, Math.ceil((y1 - y0) / 0.012)), pos = [], si = [], sw = [], idx = [], uvs = [];
  const push = (x, y, z) => { pos.push(x, y, z); const w = weights(y, x), w2 = w[2] || [0, 0]; si.push(w[0][0], w[1][0], w2[0], 0); sw.push(w[0][1], w[1][1], w2[1], 0); };
  for (let i = 0; i <= rings; i++) {
    const y = y0 + (y1 - y0) * i / rings, k = ringAt(keys, y);
    for (let q = 0; q < segs; q++) {
      const a = q / segs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / n;
      const g = inflate + (bump ? bump(y, a) : 0); // bump: muscle and shape on top of the plain oval
      push(x0 + (k[1] + g) * Math.sign(c) * Math.abs(c) ** e, y, z0 + ((s >= 0 ? k[2] : k[3]) + g) * Math.sign(s) * Math.abs(s) ** e); if (uv) uvs.push(q / segs, i / rings);
    }
  }
  for (let i = 0; i < rings; i++) for (let q = 0; q < segs; q++) { const a = i * segs + q, b = i * segs + (q + 1) % segs, c = a + segs, e = b + segs; idx.push(a, c, b, b, c, e); }
  if (capBottom) { const c = pos.length / 3; push(x0, y0 - 0.004, z0); for (let q = 0; q < segs; q++) idx.push(c, q, (q + 1) % segs); }
  if (capTop) { const c = pos.length / 3, o = rings * segs; push(x0, y1 + 0.004, z0); for (let q = 0; q < segs; q++) idx.push(c, o + (q + 1) % segs, o + q); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals();
  if (uv) { // a second copy of the first column closes the texture; the normals are already smooth across it
    const at = ['position', 'normal', 'skinIndex', 'skinWeight'].map(n => [n, g.attributes[n]]), base = pos.length / 3, out = {};
    for (const [n, A] of at) { const d = Array.from(A.array); for (let i = 0; i <= rings; i++) for (let k = 0; k < A.itemSize; k++) d.push(A.array[i * segs * A.itemSize + k]); out[n] = d; }
    for (let i = 0; i <= rings; i++) uvs.push(1, i / rings);
    const ix = idx.map((v, k) => { const tri = idx.slice(k - k % 3, k - k % 3 + 3); return v % segs === 0 && tri.some(w => w % segs === segs - 1) ? base + v / segs : v; });
    for (const [n, A] of at) g.setAttribute(n, n === 'skinIndex' ? new THREE.Uint16BufferAttribute(out[n], 4) : new THREE.Float32BufferAttribute(out[n], A.itemSize));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(ix);
  }
  return g;
}
/** The skull, in the head joint's frame (crown up, face toward +Z). scale > 1 makes a shell over it; keep(dir) trims the shell (hairline, cap edge). */
function headGeometry(scale = 1, keep) {
  const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position, dir = new THREE.Vector3(), R = 0.105 * scale;
  const dirs = [];
  for (let i = 0; i < p.count; i++) {
    dir.fromBufferAttribute(p, i).normalize(); dirs.push(dir.clone());
    let x = dir.x * 0.9 * R, y = dir.y * 1.07 * R, z = dir.z * R; const dn = Math.max(0, -dir.y);
    x *= 1 - 0.3 * dn * dn;                                             // the jaw narrows to the chin
    if (dir.z > 0) { z *= 1 + 0.05 * dn; y *= 1 + 0.07 * dn * dir.z; }  // chin a little forward and down
    else { z *= 1 - 0.16 * dn; if (dir.y > -0.2) z *= 1.07; }           // nape tucks in; the back of the skull is fuller
    if (dir.z > 0.5) z *= 1 - 0.05 * (dir.z - 0.5) / 0.5;               // the face is flatter than a ball
    if (dir.z > 0 && scale === 1) {
      for (const s of [-1, 1]) z -= 0.0075 * Math.exp(-((x - s * 0.034) ** 2 + (y - 0.012) ** 2) / (2 * 0.013 ** 2)); // eye sockets
      z += 0.0045 * Math.exp(-((y - 0.034) ** 2) / (2 * 0.008 ** 2)) * sstep(0.08, 0.05, Math.abs(x));                // brow
      z += 0.015 * Math.exp(-(x * x) / (2 * 0.0095 ** 2)) * Math.exp(-((y + 0.012) ** 2) / (2 * (y > -0.012 ? 0.022 : 0.008) ** 2)); // nose: a ridge that ends at its tip
    }
    p.setXYZ(i, x, y + 0.1, z);
  }
  if (keep) { const src = g.index.array, out = []; for (let i = 0; i < src.length; i += 3) if (keep(dirs[src[i]]) && keep(dirs[src[i + 1]]) && keep(dirs[src[i + 2]])) out.push(src[i], src[i + 1], src[i + 2]); g.setIndex(out); }
  g.computeVertexNormals();
  return g;
}
/** A trainer: a rounded block shaped along its length (heel at -Z, toe at +Z). */
function shoeGeometry() {
  const g = new RoundedBox(0.098, 0.085, 0.275, 0.03, 7), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i); const z = p.getZ(i), t = (z + 0.1375) / 0.275;
    if (y > 0) y *= mix(1.05, 0.28, sstep(0.3, 0.95, t));               // the upper falls away from the ankle to a low toe
    x *= 0.86 + 0.2 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t) * 1.12))) ** 0.8;  // narrow heel, wide at the ball, rounded toe
    if (t > 0.8) y += (t - 0.8) * 0.035;                                 // toe spring
    p.setXY(i, x, y);
  }
  g.computeVertexNormals();
  return g;
}

/** Fine lengthwise strands, drawn once: light and dark streaks that tint whatever hair colour is under them. */
let _strands = null;
function strands() {
  if (_strands) return _strands;
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, 512, 64);
  let a = 7; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 700; i++) { const v = r() < 0.5 ? 90 + r() * 70 : 215 + r() * 40; g.fillStyle = `rgba(${v | 0},${v | 0},${v | 0},${0.12 + r() * 0.3})`; g.fillRect(r() * 512, 0, 0.7 + r() * 2.4, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return _strands = t;
}
/** The fitted top, drawn flat and wrapped round the body (u: 0 her left side, 0.25 front, 0.75 back). Side panels, a V of piping and stones. */
function shellTexture(shirt, trim, dark, letters) {
  const W = 2048, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), hex = h => '#' + new THREE.Color(h).getHexString();
  g.fillStyle = hex(shirt); g.fillRect(0, 0, W, H);
  const light = new THREE.Color(shirt).getHSL({}).l > 0.5, panel = light ? hex(dark) : hex(trim), edge = light ? hex(trim) : '#f4f4f0';
  for (const u of [0, 0.5, 1]) { // side panels, narrow at the waist and wide under the arm
    const x = u * W, side = (w0, w1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w1, 0); g.quadraticCurveTo(x - w0 * 0.8, H * 0.5, x - w0, H); g.lineTo(x + w0, H); g.quadraticCurveTo(x + w0 * 0.8, H * 0.5, x + w1, 0); g.fill(); };
    side(86, 150, edge); side(68, 132, panel);
  }
  for (const [u, dip] of [[0.25, 0.5], [0.75, 0.34]]) for (const [off, w, col] of [[0, 20, edge], [34, 12, panel]]) { // the V
    g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(u * W - 300, -40 + off); g.lineTo(u * W, H * dip + off); g.lineTo(u * W + 300, -40 + off); g.stroke();
  }
  let a = 11; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { const y = r() * H, x = r() * W, s = 1 + r() * 2.2; g.fillStyle = light ? `rgba(150,170,190,${0.25 + r() * 0.4})` : `rgba(235,245,255,${0.25 + r() * 0.55})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
  if (letters) { g.save(); g.translate(0.25 * W, H * 0.77); g.scale(-1, 1); g.font = 'italic 900 118px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = light ? hex(dark) : '#f4f4f0'; g.strokeText('CS', 0, 0); g.fillStyle = hex(trim); g.fillText('CS', 0, 0); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const bell = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const around = (a, m) => Math.atan2(Math.sin(a - m), Math.cos(a - m)); // signed angle between two directions round a limb

export class Figure {
  constructor(opts = {}) {
    const c = this.colors = { skin: 0xc99a74, shirt: 0x2f6fb3, pants: 0x2b3440, shoe: 0xf2f2ee, cap: 0x1d2a3a, glove: 0xf7f7f2, hair: 0x2a1d14, ...opts.colors };
    const M = this.M = {};
    // matte cloth, slightly softer skin, a faint sheen on the shoes
    for (const k in c) M[k] = mat(c[k], { rough: k === 'shoe' ? 0.42 : k === 'skin' ? 0.62 : k === 'hair' ? 0.7 : 0.92 });
    const d = DIMS;
    const G = () => new THREE.Group(), SHX = this.shX = opts.athlete ? 0.174 : d.shX; // shoulders in proportion to the hips
    const j = this.j = {};
    this.fingers = {};
    for (const k of ['shirt', 'pants']) M[k].side = THREE.DoubleSide; // cloth is a shell: its inside shows at hems and collars
    // ---- skeleton: the same joints, in the same places, as ever (every motion and contact point depends on them) ----
    this.root = G(); this.root.name = 'figure';
    j.torso = G(); j.torso.position.y = d.pelvisY; j.torso.rotation.order = 'YXZ'; this.root.add(j.torso);
    j.pelvis = G(); j.torso.add(j.pelvis); j.pelvis.rotation.order = 'XZY';
    j.spine = G(); j.spine.position.y = d.spineY; j.spine.rotation.order = 'XZY'; j.pelvis.add(j.spine);
    j.chest = G(); j.chest.position.y = d.chestY; j.chest.rotation.order = 'XZY'; j.spine.add(j.chest);
    j.neck = G(); j.neck.position.y = d.neckY; j.chest.add(j.neck);
    j.head = G(); j.head.position.y = d.headY; j.neck.add(j.head);
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? 1 : -1;
      const sh = j['shoulder' + side] = G(); sh.position.set(s * SHX, d.shY, -0.01); sh.rotation.order = 'ZXY'; j.chest.add(sh);
      const el = j['elbow' + side] = G(); el.position.y = -d.upper; sh.add(el);
      const wr = j['wrist' + side] = G(); wr.position.y = -d.fore; el.add(wr);
      const hip = j['hip' + side] = G(); hip.position.set(s * d.hipX, d.hipY, 0); hip.rotation.order = 'ZXY'; j.pelvis.add(hip);
      const kn = j['knee' + side] = G(); kn.position.y = -d.thigh; hip.add(kn);
      const an = j['ankle' + side] = G(); an.position.y = -d.shin; kn.add(an);
    }
    this.root.updateMatrixWorld(true);
    // ---- body: one continuous skin per region, bound to the joints so it bends smoothly instead of hinging ----
    const skeleton = this.skeleton = new THREE.Skeleton(BONES.map(n => j[n]));
    const B = Object.fromEntries(BONES.map((n, i) => [n, i]));
    const skin = (geo, m) => { const o = new THREE.SkinnedMesh(geo, m); o.castShadow = true; o.frustumCulled = false; this.root.add(o); o.bind(skeleton, new THREE.Matrix4()); return o; };
    const two = (a, b, w) => [[a, 1 - w], [b, w]]; // a below, b above
    const Y = { pelvis: d.pelvisY, spine: d.pelvisY + d.spineY, chest: d.pelvisY + d.spineY + d.chestY }; Y.neck = Y.chest + d.neckY; Y.head = Y.neck + d.headY; Y.sh = Y.chest + d.shY; Y.hip = Y.pelvis + d.hipY;
    const torsoW = y => y < Y.spine + 0.05 ? two(B.pelvis, B.spine, sstep(Y.spine - 0.05, Y.spine + 0.05, y))
      : y < Y.chest + 0.07 ? two(B.spine, B.chest, sstep(Y.chest - 0.07, Y.chest + 0.07, y))
      : y < Y.neck + 0.03 ? two(B.chest, B.neck, sstep(Y.neck - 0.03, Y.neck + 0.03, y)) : two(B.neck, B.head, sstep(Y.head - 0.02, Y.head + 0.02, y));
    // rings up the trunk: [height, half-width, half-depth in front, half-depth behind]
    const TORSO = [[0.85, 0.07, 0.07, 0.075], [0.875, 0.135, 0.1, 0.108], [0.92, 0.166, 0.105, 0.126], [0.98, 0.163, 0.1, 0.116], [1.05, 0.148, 0.093, 0.096], [1.12, 0.146, 0.096, 0.094], [1.2, 0.158, 0.106, 0.1],
      [1.3, 0.178, 0.118, 0.108], [1.38, 0.19, 0.12, 0.11], [1.43, 0.192, 0.108, 0.106], [1.465, 0.184, 0.094, 0.1], [1.49, 0.15, 0.084, 0.092], [1.505, 0.112, 0.076, 0.084], [1.535, 0.068, 0.062, 0.068], [1.56, 0.06, 0.058, 0.062], [1.61, 0.057, 0.057, 0.06]];
    const trunk = (y0, y1, m, o = {}) => skin(skinTube(TORSO, { y0, y1, weights: torsoW, n: 2.5, segs: ath ? 64 : 40, ...TO, ...o }), m);
    // rings along an arm, measured from the shoulder joint (wrist at the bottom), and a leg from the hip joint
    const ARM = [[-0.6, 0.027, 0.024], [-0.52, 0.034, 0.03], [-0.42, 0.046, 0.042], [-0.37, 0.044, 0.04], [-0.335, 0.042, 0.04], [-0.27, 0.048, 0.046], [-0.17, 0.054, 0.052], [-0.07, 0.058, 0.058], [0, 0.066, 0.066], [0.022, 0.0622, 0.0622], [0.04, 0.0525, 0.0525], [0.054, 0.038, 0.038], [0.062, 0.0226, 0.0226], [0.0655, 0.008, 0.008]]; // the top is a ball centred on the joint, so it looks the same however the arm turns
    const LEG = [[-0.89, 0.036, 0.04, 0.04], [-0.84, 0.038, 0.042, 0.042], [-0.72, 0.05, 0.05, 0.056], [-0.6, 0.058, 0.054, 0.07], [-0.52, 0.055, 0.056, 0.06], [-0.45, 0.058, 0.064, 0.058], [-0.38, 0.062, 0.068, 0.064],
      [-0.25, 0.078, 0.08, 0.084], [-0.1, 0.09, 0.09, 0.096], [0, 0.092, 0.092, 0.1], [0.05, 0.085, 0.085, 0.096]];
    // the athlete build: a trained body (narrow waist, shoulders, glutes, quads and calves) on the very same joints
    const ath = this.athlete = !!opts.athlete, SH = [B.shoulderL, B.shoulderR];
    if (ath) {
      TORSO.splice(0, TORSO.length, [0.85, 0.075, 0.062, 0.08], [0.875, 0.136, 0.08, 0.106], [0.915, 0.162, 0.088, 0.118], [0.96, 0.159, 0.092, 0.11], [1.02, 0.138, 0.089, 0.09], [1.09, 0.12, 0.083, 0.078], [1.15, 0.12, 0.085, 0.08], [1.23, 0.134, 0.095, 0.092],
        [1.32, 0.152, 0.1, 0.103], [1.39, 0.163, 0.098, 0.104], [1.435, 0.168, 0.086, 0.098], [1.462, 0.173, 0.072, 0.088], [1.482, 0.16, 0.062, 0.078], [1.5, 0.122, 0.054, 0.068], [1.518, 0.082, 0.049, 0.06], [1.535, 0.059, 0.047, 0.055], [1.552, 0.049, 0.046, 0.052], [1.575, 0.046, 0.046, 0.049], [1.61, 0.046, 0.047, 0.049]);
      ARM.splice(0, ARM.length, [-0.6, 0.0235, 0.019], [-0.54, 0.027, 0.022], [-0.46, 0.035, 0.031], [-0.4, 0.0385, 0.036], [-0.335, 0.034, 0.033], [-0.27, 0.037, 0.038], [-0.18, 0.042, 0.044], [-0.1, 0.046, 0.047], [-0.04, 0.0505, 0.0505], [0, 0.0535, 0.0535], [0.014, 0.0495, 0.0495], [0.026, 0.0405, 0.0405], [0.034, 0.028, 0.028], [0.038, 0.012, 0.012]);
      LEG.splice(0, LEG.length, [-0.89, 0.032, 0.036, 0.038], [-0.84, 0.031, 0.034, 0.037], [-0.76, 0.036, 0.037, 0.044], [-0.66, 0.045, 0.043, 0.054], [-0.58, 0.05, 0.047, 0.058], [-0.51, 0.047, 0.049, 0.051], [-0.45, 0.049, 0.054, 0.048], [-0.38, 0.057, 0.063, 0.058], [-0.25, 0.074, 0.079, 0.077], [-0.12, 0.084, 0.09, 0.091], [-0.04, 0.081, 0.092, 0.097], [0.01, 0.0755, 0.089, 0.095], [0.05, 0.064, 0.08, 0.088]);
    }
    const torsoB = (y, a) => 0.021 * bell(y, 1.318, 0.034) * (bell(around(a, 1.0), 0, 0.36) + bell(around(a, 2.14), 0, 0.36)) + 0.02 * bell(y, 0.905, 0.045) * (bell(around(a, -0.95), 0, 0.42) + bell(around(a, -2.19), 0, 0.42))
      - 0.0045 * bell(around(a, 1.571), 0, 0.12) * sstep(1.0, 1.06, y) * sstep(1.25, 1.17, y) + 0.003 * sstep(1.02, 1.08, y) * sstep(1.23, 1.16, y) * (bell(around(a, 1.22), 0, 0.16) + bell(around(a, 1.92), 0, 0.16))
      - 0.008 * bell(around(a, -1.571), 0, 0.16) * sstep(0.98, 1.06, y) * sstep(1.45, 1.36, y) + 0.007 * bell(y, 1.385, 0.035) * (bell(around(a, -0.95), 0, 0.3) + bell(around(a, -2.19), 0, 0.3)) - 0.006 * bell(y, 1.476, 0.012) * bell(around(a, 1.571), 0, 0.3);
    const armB = (y, a) => 0.0055 * bell(y, -0.19, 0.05) * bell(around(a, 1.571), 0, 0.7) + 0.005 * bell(y, -0.16, 0.06) * bell(around(a, -1.571), 0, 0.7) - 0.003 * bell(y, -0.105, 0.022);
    const legB = s => (y, a) => { const out = s > 0 ? 0 : Math.PI, inn = Math.PI - out; return 0.006 * bell(y, -0.24, 0.09) * bell(around(a, 1.571), 0, 0.7) + 0.005 * bell(y, -0.2, 0.09) * bell(around(a, out), 0, 0.5) + 0.0065 * bell(y, -0.365, 0.03) * bell(around(a, (inn + (inn > 1 ? -1 : 1) * 0.9)), 0, 0.4) + 0.004 * bell(y, -0.45, 0.018) * bell(around(a, 1.571), 0, 0.5)
      + 0.0075 * bell(y, -0.585, 0.045) * bell(around(a, inn > 1 ? -2.4 : -0.74), 0, 0.5) + 0.006 * bell(y, -0.565, 0.04) * bell(around(a, out > 1 ? -2.4 : -0.74), 0, 0.5) - 0.003 * bell(y, -0.7, 0.05) * bell(around(a, -1.571), 0, 0.3) + 0.006 * bell(y, -0.25, 0.08) * bell(around(a, -1.571), 0, 0.6); };
    // the cap of the trunk goes partly with the arm, so a raised arm pulls the shoulder up with it instead of turning in a socket
    const torsoWA = (y, x) => { const w = torsoW(y), k = 0.3 * sstep(0.09, 0.165, Math.abs(x)) * sstep(1.36, 1.44, y); return k > 0 ? [[w[0][0], w[0][1] * (1 - k)], [w[1][0], w[1][1] * (1 - k)], [x > 0 ? SH[0] : SH[1], k]] : w; };
    const TO = ath ? { bump: torsoB, weights: torsoWA } : {};
    const hemC = opts.shorts ? 0.965 : 1.02;
    const pro = !!opts.pro, trimM = pro ? mat(c.bow || 0x39ff6a, { rough: 0.45 }) : null;
    if (pro) { // a fitted cheer uniform: crop top with a trim band, bare midriff, fitted shorts with a waistband
      M.shirt.roughness = 0.55; M.pants.roughness = 0.6;
      trunk(1.0, 1.61, M.skin);
      if (ath) { // the top's design is drawn on it: side panels, a V, stones and the CS letters
        const tm = mat(0xffffff, { rough: 0.42 }); tm.map = shellTexture(c.shirt, c.bow || 0x39ff6a, c.pants, !opts.emblem); tm.side = THREE.DoubleSide; trunk(1.205, 1.492, tm, { inflate: 0.005, uv: true });
      } else trunk(1.215, 1.512, M.shirt, { inflate: 0.006 });
      trunk(1.2, ath ? 1.222 : 1.232, trimM, { inflate: ath ? 0.0072 : 0.0085 });
      trunk(0.955, 1.05, M.pants, { inflate: 0.007 }); trunk(1.04, ath ? 1.058 : 1.066, trimM, { inflate: ath ? 0.0082 : 0.0095 });
    } else {
    trunk(1.46, 1.61, M.skin);                                                  // neck and collar bones
    trunk(hemC, 1.512, M.shirt, { inflate: opts.shorts ? 0.012 : 0.007 });      // shirt: worn loose over shorts, tucked into trousers
    }
    if (opts.shorts && !pro) trunk(0.955, 1.03, M.pants, { inflate: 0.008 }); // the legs of the shorts meet in the middle below this
    else trunk(0.85, 1.03, M.pants, { inflate: 0.006, capBottom: true });           // seat of the trousers or shorts
    if (!opts.shorts) trunk(1.0, 1.035, mat(0x1a1a1a, { rough: 0.6 }), { inflate: 0.011 }); // belt
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? 1 : -1, sh = 'shoulder' + side, el = 'elbow' + side, wr = 'wrist' + side, hp = 'hip' + side, kn = 'knee' + side, an = 'ankle' + side;
      const armW = y => { y -= Y.sh; return y > -d.upper + 0.05 ? two(B[sh], B.chest, 0) : y > -d.upper - d.fore + 0.03 ? two(B[el], B[sh], sstep(-d.upper - 0.05, -d.upper + 0.05, y)) : two(B[wr], B[el], sstep(-d.upper - d.fore - 0.03, -d.upper - d.fore + 0.03, y)); };
      const arm = (y0, y1, m, o = {}) => skin(skinTube(ARM.map(k => [k[0] + Y.sh, k[1], k[2]]), { x0: s * SHX, z0: -0.01, y0: Y.sh + y0, y1: Y.sh + y1, weights: armW, segs: ath ? 30 : 24, ...(ath ? { bump: (y, a) => armB(y - Y.sh, a) } : {}), ...o }), m);
      if (opts.sleeveless) arm(-0.6, ath ? 0.038 : 0.0655, M.skin, { capTop: true });
      else { arm(-0.6, -0.12, M.skin); arm(-0.165, 0.0655, M.shirt, { inflate: 0.007, capTop: true }); } // short sleeve to above the elbow
      const legW = y => { y -= Y.hip; return y > -d.thigh + 0.07 ? two(B[hp], B.pelvis, sstep(-0.1, 0.05, y)) : y > -d.thigh - d.shin + 0.03 ? two(B[kn], B[hp], sstep(-d.thigh - 0.07, -d.thigh + 0.07, y)) : two(B[an], B[kn], sstep(-d.thigh - d.shin - 0.03, -d.thigh - d.shin + 0.03, y)); };
      const leg = (y0, y1, m, o = {}) => skin(skinTube(LEG.map(k => [k[0] + Y.hip, k[1], k[2], k[3]]), { x0: s * d.hipX, y0: Y.hip + y0, y1: Y.hip + y1, weights: legW, segs: ath ? 40 : 28, ...(ath ? { bump: (y, a) => legB(s)(y - Y.hip, a) } : {}), ...o }), m);
      if (pro) { leg(-0.89, -0.1, M.skin); leg(-0.17, 0.05, M.pants, { inflate: 0.007 }); leg(-0.185, ath ? -0.168 : -0.16, trimM, { inflate: 0.0085 }); if (ath) leg(-0.89, -0.8, M.shoe, { inflate: 0.004 }); }
      else if (opts.shorts) { leg(-0.89, -0.2, M.skin); leg(-0.27, 0.05, M.pants, { inflate: 0.021, x0: s * (d.hipX - 0.008) }); } // shorts hang loose to mid-thigh
      else { leg(-0.89, -0.83, M.skin); leg(-0.865, 0.05, M.pants, { inflate: 0.008 }); }
      // hand: a palm, four fingers in a relaxed curl and a thumb. Palm faces +Z; the thumb is on the side it always was.
      const hm = opts.glove === side ? M.glove : M.skin, wrist = j[wr];
      const palm = mesh(new RoundedBox(0.074, 0.064, 0.028, 0.012, 4), hm); palm.position.set(0, -0.04, 0); wrist.add(palm);
      const fingers = this.fingers[side] = { k1: [], k2: [], thumb: null, s };
      [0.92, 1, 0.97, 0.82].forEach((len, i) => {
        const k1 = G(); k1.position.set((i - 1.5) * 0.0182 * -s, -0.07, 0); k1.rotation.x = -0.4; wrist.add(k1); fingers.k1.push(k1);
        const p1 = mesh(new THREE.CapsuleGeometry(0.0086, 0.022 * len, 6, 12), hm); p1.position.y = -0.012 * len; k1.add(p1);
        const k2 = G(); k2.position.y = -0.027 * len; k2.rotation.x = -0.7; k1.add(k2); fingers.k2.push(k2);
        const p2 = mesh(new THREE.CapsuleGeometry(0.008, 0.02 * len, 6, 12), hm); p2.position.y = -0.011 * len; k2.add(p2);
      });
      { const t1 = G(); t1.position.set(-s * 0.034, -0.026, 0.008); t1.rotation.set(-0.45, 0, -s * 0.6); wrist.add(t1); fingers.thumb = t1;
        const tp = mesh(new THREE.CapsuleGeometry(0.0098, 0.03, 6, 12), hm); tp.position.y = -0.019; t1.add(tp); }
      // shoe: a trainer shape (low toe, raised heel collar, wider at the ball of the foot) on a dark sole
      const shoeG = shoeGeometry(), ankle = j[an];
      const shoe = mesh(shoeG, M.shoe); shoe.position.set(0, -0.036, 0.066); ankle.add(shoe);
      const sole = mesh(shoeG, mat(0x24262a, { rough: 0.8 })); sole.scale.set(1.045, 0.2, 1.02); sole.position.set(0, -0.0745, 0.066); ankle.add(sole);
    }
    // ---- head: a sculpted skull with a jaw, brow and eye sockets; hair or a cap follow the same shape ----
    const skull = mesh(headGeometry(1), M.skin); j.head.add(skull);
    [-1, 1].forEach(s => { const e = mesh(new THREE.SphereGeometry(0.021, 14, 10), M.skin); e.scale.set(0.3, 1, 0.62); e.position.set(s * 0.0915, 0.097, -0.006); e.rotation.y = s * 0.25; j.head.add(e); });
    // a simple, friendly face: dark eyes, brows and a small smile, so the athlete reads as a person from any distance
    const ink = mat(0x2a1e18, { rough: 0.5 });
    if (ath) { // shaped eyes with whites, lids and lashes, thin brows and lips
      const white = mat(0xf6f3ee, { rough: 0.3 }), iris = mat(0x4a3324, { rough: 0.25 }), black = mat(0x120c0a, { rough: 0.2 }), lip = mat(new THREE.Color(c.skin).lerp(new THREE.Color(0xb0323e), 0.55).getHex(), { rough: 0.38 }), lid = mat(new THREE.Color(c.skin).multiplyScalar(0.82).getHex(), { rough: 0.6 });
      const put = (geo, m, x, y, z, ry = 0, rz = 0, sc = [1, 1, 1]) => { const o = mesh(geo, m, { cast: false }); o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.scale.set(...sc); j.head.add(o); return o; }, ball = new THREE.SphereGeometry(1, 18, 12);
      for (const sd of [-1, 1]) {
        put(ball, white, sd * 0.034, 0.111, 0.0868, sd * 0.32, sd * 0.1, [0.0145, 0.0084, 0.006]); put(ball, iris, sd * 0.0337, 0.1112, 0.0906, sd * 0.32, 0, [0.0066, 0.0074, 0.0032]); put(ball, black, sd * 0.0336, 0.1113, 0.0926, sd * 0.32, 0, [0.0034, 0.0038, 0.0018]);
        put(new THREE.SphereGeometry(0.0016, 6, 5), mat(0xffffff, { rough: 0.1 }), sd * 0.0336 + 0.0022, 0.1138, 0.0945);
        put(new THREE.TorusGeometry(0.0148, 0.0015, 6, 16, Math.PI * 0.86), black, sd * 0.0342, 0.1108, 0.0892, sd * 0.36, Math.PI * 0.07 + sd * 0.1, [1, 0.62, 1]); // lashes
        put(new THREE.TorusGeometry(0.0158, 0.0022, 6, 16, Math.PI * 0.8), lid, sd * 0.0345, 0.1128, 0.0872, sd * 0.36, Math.PI * 0.1 + sd * 0.1, [1, 0.66, 1]);
        put(new THREE.TorusGeometry(0.026, 0.0019, 5, 14, Math.PI * 0.32), M.hair, sd * 0.037, 0.1075, 0.0915, sd * 0.36, Math.PI * 0.34 - sd * 0.1, [1, 0.98, 1]);
      }
      const teeth = mat(0xfbf8f2, { rough: 0.35 }), arc = (r, w, span, y, z, m, sy = 1) => { const o = put(new THREE.TorusGeometry(r, w, 8, 22, Math.PI * span), m, 0, y, z, 0, Math.PI * (1.5 - span / 2), [1, sy, 0.8]); const p = o.geometry.attributes.position, k = Math.PI * (1.5 - span / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i) * Math.cos(k) - p.getY(i) * Math.sin(k); p.setZ(i, p.getZ(i) - x * x * 5.5); } o.geometry.computeVertexNormals(); return o; };
      arc(0.034, 0.0034, 0.36, 0.0975, 0.0985, teeth); arc(0.036, 0.0017, 0.38, 0.1022, 0.1002, lip); arc(0.031, 0.0023, 0.4, 0.0912, 0.0995, lip);
      M.skin.emissive = new THREE.Color(c.skin).multiplyScalar(0.16); M.skin.roughness = 0.55; // a little light carried under the skin, so faces do not go black against the lamps
    } else [-1, 1].forEach(sd => {
      const eye = mesh(new THREE.SphereGeometry(0.0105, 14, 10), ink); eye.scale.set(0.85, 1.25, 0.45); eye.position.set(sd * 0.033, 0.112, 0.0905); eye.rotation.y = sd * 0.3; j.head.add(eye);
      const glint = mesh(new THREE.SphereGeometry(0.0028, 8, 6), mat(0xffffff, { rough: 0.2 })); glint.position.set(sd * 0.033 + 0.003, 0.116, 0.0955); j.head.add(glint);
      const brow = mesh(new THREE.CapsuleGeometry(0.0032, 0.022, 4, 8), M.hair); brow.rotation.z = Math.PI / 2 - sd * 0.1; brow.position.set(sd * 0.035, 0.134, 0.0935); brow.rotation.y = sd * 0.3; j.head.add(brow);
    });
    const smile = ath ? null : mesh(new THREE.TorusGeometry(0.014, 0.0022, 6, 16, Math.PI * 0.7), mat(0x8a3a34, { rough: 0.6 })); if (smile) { smile.rotation.z = Math.PI + Math.PI * 0.15; smile.position.set(0, 0.078, 0.1); j.head.add(smile); }
    if (ath) { M.hair.map = strands(); M.hair.color.offsetHSL(0, 0, 0.03); M.hair.roughness = 0.5; }
    const hair = mesh(headGeometry(1.035, dir => dir.y > mix(-0.42, 0.42, sstep(-0.25, 0.75, dir.z))), M.hair); j.head.add(hair); // hairline: high on the forehead, down to the nape
    if (opts.emblem) { // the team emblem: a canvas (letters or a logo) printed on the front of the top
      const tex = new THREE.CanvasTexture(opts.emblem); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const em = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const w = 0.24, h = w * opts.emblem.height / opts.emblem.width, o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), em); o.position.set(0, 0.09, 0.138); j.chest.add(o);
    }
    if (opts.skirt) { // a pleated cheer skirt that flares from the waist (rigid: it hangs off the pelvis, so legs can pass through it in a straddle)
      const sk = new THREE.CylinderGeometry(0.158, 0.27, 0.2, 32, 1, true), pos = sk.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(z, x), bottom = pos.getY(i) < 0; const k = bottom ? 1 + 0.06 * Math.cos(a * 16) : 1; pos.setX(i, x * k); pos.setZ(i, z * k * 0.78); }
      sk.computeVertexNormals();
      const skm = M.pants.clone(); skm.side = THREE.DoubleSide; const o = mesh(sk, skm); o.position.set(0, -0.025, -0.005); j.pelvis.add(o);
      if (opts.trim != null) { const tm = mat(opts.trim, { rough: 0.6 }); const band = mesh(new THREE.TorusGeometry(1, 0.012, 6, 48), tm); band.rotation.x = Math.PI / 2; band.scale.set(0.27 * 1.02, 0.27 * 0.8, 1); band.position.set(0, -0.123, -0.005); j.pelvis.add(band); }
    }
    if (opts.bow) { // a cheer ponytail tied high at the back of the head, with a bow on it
      if (ath) { // one long ponytail of hair: a tapering tube drawn along the swinging chain
        const N = 8, L = 0.052; this.tail = { N, L, p: [], v: [], seg: [], anchor: new THREE.Object3D() }; this.tail.anchor.position.set(0, 0.176, -0.098); j.head.add(this.tail.anchor);
        const R = 26, Q = 16, g = new THREE.BufferGeometry(), ix = [], uv = []; for (let i = 0; i <= R; i++) for (let q = 0; q <= Q; q++) uv.push(q / Q * 2, i / R); for (let i = 0; i < R; i++) for (let q = 0; q < Q; q++) { const a = i * (Q + 1) + q, b = a + 1, e = a + Q + 1; ix.push(a, b, e, b, e + 1, e); }
        g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((R + 1) * (Q + 1) * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
        const o = mesh(g, M.hair); o.frustumCulled = false; this.root.add(o); this.tail.tube = { o, g, R, Q };
      } else if (pro) { // a long ponytail that swings: a chain of links hung from the crown, moved by tick()
        const N = 6, L = 0.062; this.tail = { N, L, p: [], v: [], seg: [], anchor: new THREE.Object3D() };
        this.tail.anchor.position.set(0, 0.168, -0.1); j.head.add(this.tail.anchor);
        for (let i = 0; i < N; i++) { const r = 0.04 - i * 0.0042, m2 = mesh(new THREE.SphereGeometry(1, 14, 10), M.hair); m2.scale.set(r, L * 0.72, r * 0.9); this.root.add(m2); this.tail.seg.push(m2); }
      } else { const tail = mesh(new THREE.SphereGeometry(1, 16, 12), M.hair); tail.scale.set(0.034, 0.1, 0.03); tail.position.set(0, 0.11, -0.125); tail.rotation.x = -0.35; j.head.add(tail); }
      const bm = mat(c.bow || 0x39ff6a, { rough: 0.5 });
      if (ath) { // a big tied ribbon: two loops, a knot and two tails
        const loop = new THREE.Shape(); loop.moveTo(0, 0); loop.bezierCurveTo(0.03, 0.045, 0.1, 0.055, 0.098, 0.012); loop.bezierCurveTo(0.1, -0.03, 0.035, -0.026, 0, 0);
        const hole = new THREE.Path(); hole.moveTo(0.03, 0.006); hole.bezierCurveTo(0.05, 0.026, 0.083, 0.03, 0.082, 0.01); hole.bezierCurveTo(0.082, -0.012, 0.05, -0.01, 0.03, 0.006); loop.holes.push(hole);
        const end = new THREE.Shape(); end.moveTo(-0.008, 0); end.lineTo(0.03, -0.105); end.lineTo(0.045, -0.088); end.lineTo(0.066, -0.098); end.lineTo(0.012, 0.002);
        const ex = s2 => new THREE.ExtrudeGeometry(s2, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 14 }), lg = ex(loop), eg = ex(end), b2 = bm.clone(); b2.side = THREE.DoubleSide;
        for (const sd of [-1, 1]) for (const [ge, z] of [[lg, 0], [eg, -0.006]]) { const w = mesh(ge, b2); w.scale.x = sd; w.position.set(0, 0.19, -0.108 + z); w.rotation.x = -0.35; j.head.add(w); }
      } else [-1, 1].forEach(sd => { const w = mesh(new THREE.SphereGeometry(1, 14, 10), bm); w.scale.set(pro ? 0.075 : 0.055, pro ? 0.046 : 0.032, 0.014); w.position.set(sd * 0.05, 0.185, -0.098); w.rotation.set(-0.5, 0, sd * 0.35); j.head.add(w); });
      const knot = mesh(new THREE.SphereGeometry(0.018, 10, 8), bm); knot.position.set(0, 0.182, -0.1); j.head.add(knot);
    }
    if (opts.cap !== false) {
      const cap = mesh(headGeometry(1.07, dir => dir.y > 0.1 + 0.14 * dir.z), M.cap); j.head.add(cap);
      const brim = mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.008, 32, 1, false, -Math.PI / 2, Math.PI), M.cap); brim.scale.set(1, 1, 0.95); brim.position.set(0, 0.138, 0.072); brim.rotation.x = 0.14; j.head.add(brim);
    }
    this.setGrip('L', 0.3); this.setGrip('R', 0.3);
    this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    this.tmp = { q: new THREE.Quaternion(), m: new THREE.Matrix4() };
  }

  /** Swing the ponytail one step: each link follows the head with weight and drag, and stays off the head and back. */
  tick() {
    const T = this.tail; if (!T) return;
    this.root.updateMatrixWorld(true);
    const a = T.anchor.getWorldPosition(V()), head = this.j.head.getWorldPosition(V()).add(V(0, 0.1, 0)), chest = this.j.chest.getWorldPosition(V()).add(V(0, 0.08, 0));
    if (!T.p.length || T.p[0].distanceTo(a) > 0.6) { T.p = []; T.v = []; for (let i = 0; i <= T.N; i++) { T.p.push(a.clone().add(V(0, -i * T.L, -0.02 * i))); T.v.push(T.p[i].clone()); } }
    for (let it = 0; it < 2; it++) {
      for (let i = 1; i <= T.N; i++) { const p = T.p[i], pv = T.v[i], nx = p.clone().multiplyScalar(1.94).sub(pv.clone().multiplyScalar(0.94)); nx.y -= 0.0022; pv.copy(p); p.copy(nx); }
      T.p[0].copy(a);
      for (let k = 0; k < 4; k++) for (let i = 1; i <= T.N; i++) {
        const p = T.p[i], q = T.p[i - 1], d = p.clone().sub(q), l = d.length() || 1e-6; p.copy(q).add(d.multiplyScalar(T.L / l));
        for (const [c0, r] of [[head, 0.118], [chest, 0.15]]) { const e = p.clone().sub(c0), el = e.length(); if (el < r) p.copy(c0).add(e.multiplyScalar(r / (el || 1e-6))); }
      }
    }
    if (T.tube) { // draw the hair along the chain
      const { g, R, Q } = T.tube, iv = this.root.matrixWorld.clone().invert(), P = T.p.map(p => p.clone().applyMatrix4(iv)), pa = g.attributes.position, cv = new THREE.CatmullRomCurve3(P), side = V(1, 0, 0).applyQuaternion(this.j.head.getWorldQuaternion(new THREE.Quaternion())).transformDirection(iv);
      for (let i = 0; i <= R; i++) {
        const u = i / R, p = cv.getPoint(u), tg = cv.getTangent(u), n = V().crossVectors(tg, side).normalize(), b = V().crossVectors(n, tg).normalize(), r = 0.017 + 0.023 * sstep(0, 0.22, u) - 0.036 * sstep(0.3, 1, u) * u;
        for (let q = 0; q <= Q; q++) { const a = q / Q * Math.PI * 2, k = r * (1 + 0.07 * Math.cos(5 * a + 3 * u)); pa.setXYZ(i * (Q + 1) + q, p.x + b.x * Math.cos(a) * k * 1.12 + n.x * Math.sin(a) * k * 0.86, p.y + b.y * Math.cos(a) * k * 1.12 + n.y * Math.sin(a) * k * 0.86, p.z + b.z * Math.cos(a) * k * 1.12 + n.z * Math.sin(a) * k * 0.86); }
      }
      pa.needsUpdate = true; g.computeVertexNormals(); return;
    }
    const up = V(0, 1, 0), inv = this.root.matrixWorld.clone().invert(), rq = this.root.getWorldQuaternion(new THREE.Quaternion()).invert();
    for (let i = 0; i < T.N; i++) { const m = T.seg[i], d = T.p[i + 1].clone().sub(T.p[i]).normalize(); m.position.copy(T.p[i]).add(T.p[i + 1]).multiplyScalar(0.5).applyMatrix4(inv); m.quaternion.copy(rq).multiply(new THREE.Quaternion().setFromUnitVectors(up, d)); }
  }

  /** Close a hand: 0 = open and flat, 0.3 = relaxed, 0.5 = around a ball, 1 = a fist around a handle. */
  setGrip(side, c) {
    const h = this.fingers[side]; if (!h || h.c === c) return; h.c = c;
    h.k1.forEach((k, i) => { k.rotation.x = -(0.12 + 1.3 * c) - i * 0.06 * c; });
    h.k2.forEach(k => { k.rotation.x = -(0.15 + 1.45 * c); });
    h.thumb.rotation.set(-(0.2 + 0.85 * c), 0, -h.s * (0.75 - 0.5 * c));
  }

  /** Reset every joint to the standing rest pose. */
  rest() { for (const n of JOINTS) { const g = this.j[n === 'pelvis' ? 'torso' : n]; g.quaternion.identity(); } this.j.pelvis.quaternion.identity(); this.j.torso.position.set(0, DIMS.pelvisY, 0); }

  /** pose: {root:[x,y,z] pelvis position (optional), yaw: deg, joints:{name:[a,b,c]}} */
  setFK(pose) {
    const j = this.j;
    // yaw turns the athlete about their own vertical axis, wherever they stand (not about the world origin)
    if (pose.root) { this.root.position.set(pose.root[0], 0, pose.root[2]); j.torso.position.set(0, pose.root[1], 0); }
    this.root.rotation.y = (pose.yaw || 0) * D2R;
    const g = (n, i) => (pose.joints && pose.joints[n] && pose.joints[n][i]) || 0;
    const trunk = (grp, n) => grp.rotation.set(g(n, 0) * D2R, g(n, 1) * D2R, g(n, 2) * D2R);
    trunk(j.torso, 'pelvis'); j.pelvis.rotation.set(0, 0, 0); trunk(j.spine, 'spine'); trunk(j.chest, 'chest');
    j.neck.rotation.set(g('neck', 0) * D2R, g('neck', 1) * D2R, g('neck', 2) * D2R);
    j.head.rotation.set(g('head', 0) * D2R, g('head', 1) * D2R, g('head', 2) * D2R);
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? 1 : -1;
      j['shoulder' + side].rotation.set(-g('shoulder' + side, 0) * D2R, s * g('shoulder' + side, 2) * D2R, s * g('shoulder' + side, 1) * D2R);
      if (this.athlete) { const up = (1 - Math.cos(g('shoulder' + side, 0) * D2R) * Math.cos(g('shoulder' + side, 1) * D2R)) / 2; j['shoulder' + side].position.set(s * (this.shX - 0.012 * up), DIMS.shY + 0.034 * up * up, -0.01); }
      j['elbow' + side].rotation.set(-g('elbow' + side, 0) * D2R, 0, 0);
      j['wrist' + side].rotation.set(-g('wrist' + side, 0) * D2R, s * g('wrist' + side, 2) * D2R, s * g('wrist' + side, 1) * D2R);
      j['hip' + side].rotation.set(-g('hip' + side, 0) * D2R, s * g('hip' + side, 2) * D2R, s * g('hip' + side, 1) * D2R);
      j['knee' + side].rotation.set(g('knee' + side, 0) * D2R, 0, 0);
      j['ankle' + side].rotation.set(-g('ankle' + side, 0) * D2R, 0, 0);
    }
    this.root.updateMatrixWorld(true);
  }

  worldPos(name, out = V()) { return this.j[name].getWorldPosition(out); }

  /** Orient a bone group so its -Y axis points from its origin to `to` (world), with +Z toward `hint`. */
  aimBone(group, from, to, hint) {
    const y = V().subVectors(from, to).normalize();
    let z = hint.clone().sub(y.clone().multiplyScalar(hint.dot(y)));
    if (z.lengthSq() < 1e-8) z = V(0, 0, 1).sub(y.clone().multiplyScalar(y.z));
    z.normalize(); const x = V().crossVectors(y, z);
    const m = this.tmp.m.makeBasis(x, y, z);
    const wq = new THREE.Quaternion().setFromRotationMatrix(m);
    const pq = group.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    group.quaternion.copy(pq.multiply(wq));
    group.updateMatrixWorld(true);
  }

  /** Two-bone IK. side 'L'|'R', limb 'arm'|'leg'. pole: world direction the elbow/knee should point. Returns reach ratio. */
  ik(limbName, side, target, pole) {
    const arm = limbName === 'arm';
    const A = this.j[(arm ? 'shoulder' : 'hip') + side], B = this.j[(arm ? 'elbow' : 'knee') + side], C = this.j[(arm ? 'wrist' : 'ankle') + side];
    const a = arm ? DIMS.upper : DIMS.thigh, b = arm ? DIMS.fore : DIMS.shin;
    this.root.updateMatrixWorld(true);
    const S = A.getWorldPosition(V());
    const toT = V().subVectors(target, S); let dist = toT.length();
    const ratio = dist / (a + b);
    // allow a few percent of stretch so contact points never separate
    let ka = 1; if (dist > (a + b) * 0.999) { ka = Math.min(dist / ((a + b) * 0.999), 1.06); }
    const la = a * ka, lb = b * ka;
    dist = Math.min(Math.max(dist, Math.abs(la - lb) + 1e-4), (la + lb) * 0.9999);
    const u = toT.normalize();
    let w = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u)));
    if (w.lengthSq() < 1e-8) w = V(0, 0, 1); w.normalize();
    const cosA = (la * la + dist * dist - lb * lb) / (2 * la * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const E = S.clone().add(u.clone().multiplyScalar(la * cosA)).add(w.clone().multiplyScalar(la * sinA));
    const T = S.clone().add(u.clone().multiplyScalar(dist));
    B.position.y = -la; C.position.y = -lb;
    this.aimBone(A, S, E, w);
    this.aimBone(B, E, T, w);
    return ratio;
  }

  /** Set a group's world orientation from a basis (x,y,z world vectors). */
  setWorldBasis(group, x, y, z) {
    const wq = new THREE.Quaternion().setFromRotationMatrix(this.tmp.m.makeBasis(x, y, z));
    const pq = group.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    group.quaternion.copy(pq.multiply(wq)); group.updateMatrixWorld(true);
  }

  /** Turn neck + head so the face looks at a world point. */
  lookAt(target, neckShare = 0.4) {
    const j = this.j; this.root.updateMatrixWorld(true);
    j.neck.quaternion.identity(); j.head.quaternion.identity(); j.neck.updateMatrixWorld(true);
    const hp = j.head.getWorldPosition(V()).add(V(0, 0.1, 0));
    const cq = j.chest.getWorldQuaternion(new THREE.Quaternion());
    const up = V(0, 1, 0).applyQuaternion(cq);
    const z = V().subVectors(target, hp).normalize();
    const x = V().crossVectors(up, z).normalize(); const y = V().crossVectors(z, x);
    const D = new THREE.Quaternion().setFromRotationMatrix(this.tmp.m.makeBasis(x, y, z));
    const L = cq.clone().invert().multiply(D);
    j.neck.quaternion.identity().slerp(L, neckShare);
    j.head.quaternion.copy(j.neck.quaternion.clone().invert().multiply(L));
    this.root.updateMatrixWorld(true);
  }
}

/** Box with rounded edges (for shoes and club heads). */
export class RoundedBox extends THREE.BufferGeometry {
  constructor(w, h, d, r = Math.min(w, h, d) * 0.3, seg = 3) {
    super();
    const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
    const p = g.attributes.position, v = new THREE.Vector3(), hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const c = new THREE.Vector3(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z)));
      const n = v.clone().sub(c); if (n.lengthSq() > 0) n.normalize().multiplyScalar(r);
      p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z);
    }
    g.computeVertexNormals(); this.copy(g);
  }
}
