// The Showcase stage: an outdoor beachside bandshell, modelled on the user's competition photo.
// A tan stucco facade with a big arch (orange and cream trim) opening onto a shell, crenellated
// battlements, two towers with windows and little turrets, a raised stage under a full blue
// 9-panel spring floor, side podiums with Cheer Society banners, a pale plaza, palms and a tall
// hotel behind. No real event branding: only Cheer Society's own name and logo.
//
// The stage top is y = 0, where the athlete stands; the plaza sits 1.2 m below.
// The shell is on the -X side, opening toward +X (where the side camera stands). Everything on the
// shell is one-sided and faces the floor, so a camera that orbits behind it still sees the athlete.
import { THREE, mat, mesh, surfaceTexture } from './stage.js';
import { logo } from './csgym.js';

const DECK = 1.2; // stage height
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// sun-bleached tan stucco; ShapeGeometry UVs are in metres, so one tile covers 4 m
const stucco = (base = [205, 180, 138]) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const k = (rnd() - 0.5) * 34; g.fillStyle = `rgba(${base.map(v => Math.round(v + k))},0.5)`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); }
  for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(120,90,50,${0.03 + rnd() * 0.04})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 40, 6 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }
}, [0.25, 0.25]);

function banner(lines, bg, fg, withLogo) {
  return canvasTex(512, 400, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.06, w, 10); g.fillRect(0, h * 0.94 - 10, w, 10);
    if (withLogo) { const L = logo().image; g.drawImage(L, w / 2 - 80, 34, 160, 160); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(([txt, size, font], i) => { g.font = `${font || ''} ${size}px Anton, Impact, sans-serif`; g.fillText(txt, w / 2, (withLogo ? 232 : 120) + i * (size + 14)); });
  });
}
// Cheer Society's star-and-swoosh mark in a red field, for the podium cubes
const podium = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d7263d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(14, 14, w - 28, h - 28);
  g.drawImage(logo().image, 40, 22, 176, 176);
  g.fillStyle = '#12306b'; g.font = '30px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('SHOWCASE', w / 2, 226);
});
const windows = (cols, rows) => canvasTex(128, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c + 0.25) * w / cols, y = (r + 0.18) * h / rows, ww = w / cols * 0.5, hh = h / rows * 0.6;
    g.fillStyle = '#eadfca'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8);
    const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#5b7fae'); gr.addColorStop(1, '#2a3f63'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + ww * 0.15, y + 4, 3, hh - 8);
  }
});
const hotel = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#eef0f2'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 30; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 5 ? '#9fb2c6' : '#c9d6e2'; g.fillRect(c * 32 + 6, r * 17 + 4, 22, 10); g.fillStyle = '#ffffff'; g.fillRect(c * 32 + 3, r * 17 + 14, 28, 2); }
}, [1, 1]);

// the arch outline (legs + semicircle), as points from bottom-left round to bottom-right
function archPts(r, spring, bottom, seg = 40) {
  const p = [new THREE.Vector2(-r, bottom), new THREE.Vector2(-r, spring)];
  for (let i = 1; i < seg; i++) { const a = Math.PI - i * Math.PI / seg; p.push(new THREE.Vector2(Math.cos(a) * r, spring + Math.sin(a) * r)); }
  p.push(new THREE.Vector2(r, spring), new THREE.Vector2(r, bottom)); return p;
}
// a top edge with battlements, from x0 to x1 at height y
function crenels(x0, x1, y, step = 1.0, up = 0.6) {
  const p = []; const n = Math.max(2, Math.round((x1 - x0) / step)), d = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const a = x0 + i * d; if (i % 2 === 0) p.push(new THREE.Vector2(a, y + up), new THREE.Vector2(a + d, y + up)); else p.push(new THREE.Vector2(a, y), new THREE.Vector2(a + d, y)); }
  return p;
}

export function showcaseStage({ floorW, floorL }) {
  const g = new THREE.Group(), add = (o) => { g.add(o); return o; };
  const M = (c, rough = 0.85, extra = {}) => mat(c, { rough, extra });
  const one = (m) => { m.side = THREE.FrontSide; return m; };
  const FW = floorW, FL = floorL; // FW: back to front (42 ft, along X). FL: side to side (54 ft, along Z), the side that faces the crowd

  // ---------- the spring floor: 9 light-blue panels with darker seams and a white edge, on a raised deck
  const floorTex = canvasTex(1024, 1024, (g2, w, h) => {
    g2.fillStyle = '#1c68c4'; g2.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g2.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,30,80,0.06)'; g2.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g2.fillStyle = '#123f86'; for (let i = 1; i < 9; i++) g2.fillRect(0, i * h / 9 - 2, w, 4); // panel seams run back to front, toward the crowd
    g2.fillStyle = '#f4f6f8'; g2.fillRect(0, 0, w, 6); g2.fillRect(0, h - 6, w, 6); g2.fillRect(0, 0, 6, h); g2.fillRect(w - 6, 0, 6, h);
  });
  const fl = mesh(new THREE.PlaneGeometry(FW, FL), M(0xffffff, 0.92, { map: floorTex }), { cast: false, receive: true });
  fl.rotation.x = -Math.PI / 2; fl.position.y = 0.003; add(fl);
  const DW = FW + 3.2, DL = FL + 4; // the deck runs back into the shell
  const deckTop = mesh(new THREE.PlaneGeometry(DW, DL), M(0x2c3a52, 0.9), { cast: false, receive: true }); deckTop.rotation.x = -Math.PI / 2; deckTop.position.set(-0.9, 0.0005, 0); add(deckTop);
  const skirtM = M(0x1d2a44, 0.8);
  const skirt = mesh(new THREE.BoxGeometry(DW, DECK, DL), skirtM, { cast: false, receive: true }); skirt.position.set(-0.9, -DECK / 2 - 0.002, 0); add(skirt);
  const trim = mesh(new THREE.BoxGeometry(0.04, 0.16, DL), M(0xd7263d, 0.6), { cast: false }); trim.position.set(-0.9 + DW / 2 + 0.02, -0.1, 0); add(trim); // red edge board along the front
  for (const s of [-1, 1]) { const t2 = trim.clone(); t2.geometry = new THREE.BoxGeometry(DW, 0.16, 0.04); t2.position.set(-0.9, -0.1, s * (DL / 2 + 0.02)); add(t2); }

  // ---------- the plaza
  const pz = M(0xffffff, 1); pz.map = surfaceTexture('plain', 0xc9bfae); pz.map.repeat.set(60, 60);
  const plaza = mesh(new THREE.PlaneGeometry(400, 400), pz, { cast: false, receive: true }); plaza.rotation.x = -Math.PI / 2; plaza.position.y = -DECK; add(plaza);

  // ---------- the bandshell (in a local frame: u across the face, v up from the plaza; then turned to face +X)
  const shell = new THREE.Group(); shell.rotation.y = Math.PI / 2; shell.position.set(-FW / 2 - 2.4, -DECK, 0); add(shell);
  // local +Z faces +X in the world; local +X points to world -Z
  const R = 9.2, SPRING = DECK + 3.6, HALF = 16.5, TOP = 14.4;
  const stuccoM = one(M(0xffffff, 0.95, { map: stucco() }));
  // facade: a wall with the arch cut out and battlements along the top
  const clean = (pts) => pts.filter((p, i, a) => i === 0 || !p.equals(a[i - 1]));
  const archIn = archPts(R + 0.95, SPRING, 0); // left leg bottom, round the top, right leg bottom
  const face = new THREE.Shape(clean([new THREE.Vector2(-HALF, 0), ...archIn, new THREE.Vector2(HALF, 0), new THREE.Vector2(HALF, TOP), ...crenels(-HALF, HALF, TOP, 1.0).reverse(), new THREE.Vector2(-HALF, TOP)]));
  const fm = mesh(new THREE.ShapeGeometry(face, 24), stuccoM, { cast: false, receive: true }); shell.add(fm);
  // the arch trim: an orange band, then a thin cream band (each a U-shaped strip)
  const band = (r0, r1, color, z) => { const s = new THREE.Shape(clean([...archPts(r1, SPRING, 0), ...archPts(r0, SPRING, 0).reverse()])); const m = mesh(new THREE.ShapeGeometry(s, 48), one(M(color, 0.7)), { cast: false, receive: true }); m.position.z = z; shell.add(m); };
  band(R, R + 0.75, 0xe08a3c, 0.02); band(R + 0.75, R + 0.95, 0xf1dcae, 0.03);
  // the keystone and the Art Deco relief lines on each side of the arch
  const ks = mesh(new THREE.PlaneGeometry(1.4, 1.6), one(M(0xe9b25a, 0.7)), { cast: false }); ks.position.set(0, SPRING + R + 0.4, 0.05); shell.add(ks);
  const reliefM = one(M(0xb79a6c, 0.95));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const ln = mesh(new THREE.PlaneGeometry(0.14, 3.2 - i * 0.22), reliefM, { cast: false }); ln.position.set(s * (6.2 + i * 0.75), SPRING + 6.4 - i * 0.2, 0.02); ln.rotation.z = s * 0.35; shell.add(ln); }
  // inside the shell: a half-cylinder below the spring line and a quarter dome above it, seen only from the front
  const inner = new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.95, side: THREE.BackSide });
  const cylS = mesh(new THREE.CylinderGeometry(R, R, SPRING, 48, 1, true, Math.PI / 2, Math.PI), inner, { cast: false, receive: true }); cylS.position.y = SPRING / 2; shell.add(cylS);
  const dome = mesh(new THREE.SphereGeometry(R, 48, 16, Math.PI, Math.PI, 0, Math.PI / 2), inner, { cast: false, receive: true }); dome.position.y = SPRING; shell.add(dome);
  // ribs inside the shell
  const ribM = new THREE.MeshStandardMaterial({ color: 0x7f6340, roughness: 0.9 });
  for (let i = 1; i < 5; i++) { const rib = mesh(new THREE.TorusGeometry(R - 0.05, 0.06, 6, 48, Math.PI), ribM, { cast: false }); rib.position.y = SPRING; rib.rotation.x = -i * Math.PI / 10; shell.add(rib); }
  // the stage carries on into the shell
  const inFloor = mesh(new THREE.CircleGeometry(R, 48, 0, Math.PI), M(0x2c3a52, 0.9), { cast: false, receive: true }); inFloor.rotation.x = Math.PI / 2; inFloor.position.y = DECK + 0.0005; shell.add(inFloor);

  // towers at each end: a front face with windows and battlements, a turret on top
  const towerTex = windows(2, 3);
  for (const s of [-1, 1]) {
    const x0 = s * HALF, x1 = s * (HALF + 5.4), lo = Math.min(x0, x1), hi = Math.max(x0, x1), TT = 19.5;
    const sh = new THREE.Shape([new THREE.Vector2(lo, 0), new THREE.Vector2(hi, 0), new THREE.Vector2(hi, TT), ...crenels(lo, hi, TT, 0.75, 0.55).reverse(), new THREE.Vector2(lo, TT)].filter((p, i, a) => i === 0 || !p.equals(a[i - 1])));
    const t = mesh(new THREE.ShapeGeometry(sh), one(M(0xffffff, 0.95, { map: stucco([214, 190, 148]) })), { cast: false, receive: true }); t.position.z = 1.2; shell.add(t);
    // the tower's inner side, facing the arch, so the tower reads as a block in front of the wall
    const side = mesh(new THREE.PlaneGeometry(1.2, TT), one(M(0xffffff, 0.95, { map: stucco([190, 165, 122]) })), { cast: false }); side.position.set(x0, TT / 2, 0.6); side.rotation.y = s * -Math.PI / 2; shell.add(side);
    const win = mesh(new THREE.PlaneGeometry(4.2, 9), one(new THREE.MeshStandardMaterial({ map: towerTex, transparent: true, roughness: 0.4 })), { cast: false }); win.position.set((x0 + x1) / 2, 9.2, 1.22); shell.add(win);
    const cornice = mesh(new THREE.BoxGeometry(5.8, 0.35, 0.3), M(0xd9c294, 0.9), { cast: false }); cornice.position.set((x0 + x1) / 2, TT - 1.0, 1.35); shell.add(cornice);
    const bal = mesh(new THREE.BoxGeometry(2.4, 0.9, 0.7), M(0xcbb184, 0.9), { cast: false }); bal.position.set((x0 + x1) / 2, 4.8, 1.55); shell.add(bal);
    const tur = mesh(new THREE.CylinderGeometry(0.9, 1.0, 2.4, 8), M(0xcdb68c, 0.9), { cast: false }); tur.position.set(x0 + s * 1.1, TT + 1.5, 0.2); shell.add(tur);
    const cap = mesh(new THREE.ConeGeometry(1.05, 0.9, 8), M(0x4a4c52, 0.7), { cast: false }); cap.position.set(x0 + s * 1.1, TT + 3.15, 0.2); shell.add(cap);
  }

  // ---------- the banners: a big Cheer Society backdrop at the back of the floor and two podium cubes
  const bigM = one(new THREE.MeshStandardMaterial({ map: banner([['CHEER SOCIETY', 64], ['SHOWCASE', 52]], '#12306b', '#ffffff', true), roughness: 0.8 }));
  const big = mesh(new THREE.PlaneGeometry(6.2, 4.85), bigM, { cast: false }); big.rotation.y = Math.PI / 2; big.position.set(-FW / 2 - 1.2, 2.45, 0); add(big);
  const frame = mesh(new THREE.PlaneGeometry(6.5, 5.15), one(M(0xd7263d, 0.7)), { cast: false }); frame.rotation.y = Math.PI / 2; frame.position.set(-FW / 2 - 1.22, 2.45, 0); add(frame);
  const podM = M(0xffffff, 0.8, { map: podium() });
  for (const z of [-5.4, 5.4]) { const b = mesh(new THREE.BoxGeometry(1.5, 1.7, 1.5), podM, { cast: true, receive: true }); b.position.set(-FW / 2 - 1.2, 0.85, z); add(b); }

  // ---------- around it: palms and a tall hotel behind, as in the photo
  const palm = (x, z, h) => {
    const p = new THREE.Group(); p.position.set(x, -DECK, z);
    const trunk = mesh(new THREE.CylinderGeometry(0.16, 0.26, h, 8), M(0x8a7254, 1), { cast: false }); trunk.position.y = h / 2; trunk.rotation.z = 0.05; p.add(trunk);
    const leafM = new THREE.MeshStandardMaterial({ color: 0x3f7a35, roughness: 0.9, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) { const lf = mesh(new THREE.PlaneGeometry(0.7, 3.2), leafM, { cast: false }); lf.geometry.translate(0, 1.6, 0); lf.position.y = h; lf.rotation.set(1.1 + rnd() * 0.3, i * Math.PI * 2 / 9, 0, 'YXZ'); p.add(lf); }
    add(p);
  };
  for (const [x, z, h] of [[-4, -22, 9], [3, -24, 10.5], [-6, 23, 9.5], [2, 25, 8.5], [1, -31, 9], [0, 32, 10]]) palm(x, z, h);
  const hm = M(0xffffff, 0.9, { map: hotel() });
  const ht = mesh(new THREE.BoxGeometry(16, 46, 18), hm, { cast: false }); ht.position.set(-FW / 2 - 18, -DECK + 23, -30); add(ht);
  // ---------- out front on the plaza: audience chairs, the judges' table and the DJ
  const P0 = -DECK, front = -0.9 + DW / 2; // plaza height, the stage's front edge
  // simple stand-in people (not athletes): capsule body, round head, seated or standing
  const skin = [0x8d5a3b, 0xc68e64, 0xe2b48f, 0x5e3a26];
  const person = (shirt, seated, k = 0) => {
    const p = new THREE.Group(), sm = M(shirt, 0.8), pm = M(0x23262d, 0.8), hm = M(skin[k % skin.length], 0.7);
    const torso = mesh(new THREE.CapsuleGeometry(0.19, 0.42, 4, 10), sm, { cast: true }); torso.position.y = seated ? 0.82 : 1.2; p.add(torso);
    const head = mesh(new THREE.SphereGeometry(0.12, 16, 12), hm, { cast: true }); head.position.y = seated ? 1.36 : 1.74; p.add(head);
    const hair = mesh(new THREE.SphereGeometry(0.125, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M([0x1b1410, 0x3a2414, 0x6b4a2b][k % 3], 0.9)); hair.position.y = head.position.y + 0.01; p.add(hair);
    for (const sd of [-1, 1]) {
      if (seated) { const th = mesh(new THREE.BoxGeometry(0.42, 0.14, 0.15), pm); th.position.set(0.17, 0.5, sd * 0.1); p.add(th); const sh = mesh(new THREE.BoxGeometry(0.13, 0.46, 0.13), pm); sh.position.set(0.36, 0.23, sd * 0.1); p.add(sh); }
      else { const lg = mesh(new THREE.CapsuleGeometry(0.07, 0.72, 4, 8), pm); lg.position.set(0, 0.45, sd * 0.1); p.add(lg); }
      const arm = mesh(new THREE.CapsuleGeometry(0.055, 0.42, 4, 8), sm); arm.position.set(0.12, seated ? 0.86 : 1.22, sd * 0.24); arm.rotation.z = -0.7; p.add(arm);
    }
    return p; // faces +X
  };
  // folding chairs, drawn as instanced parts so a few hundred cost almost nothing
  const seats = [];
  for (let x = front + 5.2; x < front + 15; x += 1.05) for (let z = -9.3; z <= 9.31; z += 0.62) if (Math.abs(z) > 1.4) seats.push([x, z]);
  const chairM = M(0x2b2f38, 0.6, { metalness: 0.4 });
  const part = (geo, off) => { const im = new THREE.InstancedMesh(geo, chairM, seats.length); const m4 = new THREE.Matrix4(); seats.forEach(([x, z], i) => { m4.makeTranslation(x + off[0], P0 + off[1], z + off[2]); im.setMatrixAt(i, m4); }); im.castShadow = false; im.receiveShadow = true; add(im); };
  part(new THREE.BoxGeometry(0.44, 0.04, 0.44), [0, 0.46, 0]); // seat
  part(new THREE.BoxGeometry(0.04, 0.4, 0.44), [0.22, 0.7, 0]); // back (the chairs face the stage, -X)
  part(new THREE.BoxGeometry(0.03, 0.46, 0.4), [-0.2, 0.23, 0]); part(new THREE.BoxGeometry(0.03, 0.9, 0.4), [0.2, 0.45, 0]); // legs
  // a few spectators in the seats
  const shirts = [0xd7263d, 0xffffff, 0x2f6bff, 0x46d36a, 0xf2c418, 0x12306b, 0xe0458c, 0x9aa0a6];
  seats.forEach(([x, z], i) => { if ((i * 7919) % 5 !== 0) return; const sp = person(shirts[i % shirts.length], true, i); sp.position.set(x + 0.05, P0, z); sp.rotation.y = Math.PI; add(sp); });

  // the judges' table: a long skirted table facing the floor, four judges with score sheets and lamps
  const jx = front + 2.4, jW = 6.4;
  const top = mesh(new THREE.BoxGeometry(0.9, 0.05, jW), M(0xf2f2f2, 0.6), { cast: true, receive: true }); top.position.set(jx, P0 + 0.76, 0); add(top);
  const jskirt = canvasTex(1024, 128, (g2, w, h) => { g2.fillStyle = '#12306b'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#d7263d'; g2.fillRect(0, h - 16, w, 16); g2.fillStyle = '#ffffff'; g2.font = '64px Anton, Impact, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('JUDGES', w / 2, h / 2 - 6); });
  for (const sd of [-1, 1]) { const sk = mesh(new THREE.PlaneGeometry(jW, 0.74), new THREE.MeshStandardMaterial({ map: jskirt, roughness: 0.9 }), { cast: false }); sk.position.set(jx + sd * 0.451, P0 + 0.38, 0); sk.rotation.y = sd * Math.PI / 2; add(sk); }
  for (let i = 0; i < 4; i++) {
    const z = -jW / 2 + 0.8 + i * (jW - 1.6) / 3;
    const ch = mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), M(0x1d1f24, 0.7)); ch.position.set(jx + 0.75, P0 + 0.23, z); add(ch);
    const jb = person([0x12306b, 0x1d1f24, 0x2b2f38, 0x12306b][i], true, i + 1); jb.position.set(jx + 0.85, P0, z); jb.rotation.y = Math.PI; add(jb); // facing the floor
    const sheet = mesh(new THREE.PlaneGeometry(0.3, 0.22), M(0xffffff, 0.9), { cast: false }); sheet.rotation.x = -Math.PI / 2; sheet.position.set(jx + 0.1, P0 + 0.79, z); add(sheet);
    const lamp = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), M(0x1d1f24, 0.4)); lamp.position.set(jx - 0.25, P0 + 0.93, z + 0.35); add(lamp);
  }

  // the DJ: a booth on the plaza by the stage's front corner, two big speakers on stands at the stage corners
  const djx = front + 2.0, djz = DL / 2 + 1.8;
  const booth = mesh(new THREE.BoxGeometry(1.0, 1.05, 2.2), M(0x15171c, 0.6), { cast: true, receive: true }); booth.position.set(djx, P0 + 0.525, djz); add(booth);
  const djFace = canvasTex(512, 256, (g2, w, h) => { g2.fillStyle = '#0d0f14'; g2.fillRect(0, 0, w, h); const gr = g2.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#46d36a'); gr.addColorStop(1, '#2f8bff'); g2.fillStyle = gr; g2.fillRect(0, h - 22, w, 10); g2.fillStyle = '#ffffff'; g2.font = '86px Anton, Impact, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('DJ', w / 2, h / 2 - 14); });
  const df = mesh(new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshStandardMaterial({ map: djFace, roughness: 0.7, emissive: 0xffffff, emissiveMap: djFace, emissiveIntensity: 0.35 }), { cast: false }); df.position.set(djx + 0.505, P0 + 0.52, djz); df.rotation.y = Math.PI / 2; add(df);
  for (const dz of [-0.55, 0.55]) { const tt = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24), M(0x0a0a0a, 0.3)); tt.position.set(djx, P0 + 1.07, djz + dz); add(tt); }
  const mixer = mesh(new THREE.BoxGeometry(0.35, 0.05, 0.3), M(0x2b2f38, 0.4, { metalness: 0.4 })); mixer.position.set(djx, P0 + 1.08, djz); add(mixer);
  const dj = person(0x111111, false, 3); dj.position.set(djx - 0.8, P0, djz); add(dj); // behind the decks, facing out front
  const phones = mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 20, Math.PI), M(0x46d36a, 0.4)); phones.position.set(djx - 0.8, P0 + 1.78, djz); phones.rotation.y = Math.PI / 2; add(phones);
  const spk = (x, z) => { const st2 = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), M(0x2b2f38, 0.4, { metalness: 0.6 })); st2.position.set(x, P0 + 0.8, z); add(st2);
    const box = mesh(new THREE.BoxGeometry(0.5, 0.9, 0.55), M(0x15171c, 0.6), { cast: true }); box.position.set(x, P0 + 2.05, z); add(box);
    for (const [y, r] of [[1.85, 0.16], [2.32, 0.07]]) { const cone = mesh(new THREE.CircleGeometry(r, 20), M(0x2b2f38, 0.5), { cast: false }); cone.position.set(x + 0.252, P0 + y, z); cone.rotation.y = Math.PI / 2; add(cone); } };
  spk(front + 0.6, DL / 2 + 0.6); spk(front + 0.6, -DL / 2 - 0.6);
  // bleachers for friends and family on both sides, angled in toward the floor
  const benchM = M(0xb9c0c8, 0.35, { metalness: 0.7 }), riserM = M(0x5d636b, 0.6, { metalness: 0.5 });
  const bleacher = (cx, cz) => {
    const b = new THREE.Group(), L = 11, T = 7;
    for (let t = 0; t < T; t++) {
      const y = 0.42 + t * 0.42, x = t * 0.78; // tiers rise away from the floor (local +X)
      const seat = mesh(new THREE.BoxGeometry(0.32, 0.05, L), benchM, { cast: true, receive: true }); seat.position.set(x, y, 0); b.add(seat);
      const foot = mesh(new THREE.BoxGeometry(0.3, 0.04, L), benchM, { cast: false, receive: true }); foot.position.set(x - 0.36, y - 0.22, 0); b.add(foot);
      const riser = mesh(new THREE.BoxGeometry(0.04, y, L), riserM, { cast: false }); riser.position.set(x + 0.2, y / 2, 0); b.add(riser);
      for (let k = 0; k < 9; k++) { if (((t * 31 + k * 17) % 5) > 1) continue; const zz = -L / 2 + 0.7 + k * (L - 1.4) / 8 + ((t % 2) * 0.3); const pp = person(shirts[(t * 3 + k) % shirts.length], true, t + k); pp.position.set(x - 0.05, y - 0.46, zz); pp.rotation.y = Math.PI; b.add(pp); }
    }
    const back = mesh(new THREE.BoxGeometry(0.05, 1.0, L), riserM, { cast: false }); back.position.set((T - 1) * 0.78 + 0.3, T * 0.42 + 0.5, 0); b.add(back);
    b.position.set(cx, P0, cz); b.rotation.y = Math.atan2(-cz, cx); // local -X (the low front row) faces the middle of the floor
    add(b);
  };
  bleacher(front + 4.5, DL / 2 + 7.5); bleacher(front + 4.5, -DL / 2 - 7.5);
  return g;
}
