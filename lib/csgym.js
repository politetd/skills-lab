// The Cheer Society gym in Pensacola, from the owner's photos: a steel warehouse with rust-red I-beam rafters
// under a corrugated silver roof (skylights, fluorescent tubes, round high-bay lights), walls of black-painted
// cinder block with black metal siding above, a gray carpet-bonded 9-panel cheer floor with white tape lines,
// a bright blue strip and green turf along one side with blue squat racks, the black office box with the
// round Cheer Society logo, competition banners, the chalk wall with the big exhaust fan, air tracks and mats.
// Walls and ceiling face inward and are one-sided, so a camera that orbits outside still sees the athletes.
import { THREE, mat, mesh, surfaceTexture } from './stage.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.redraw = () => { g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  return t;
}
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------- textures ----------
const blockWall = () => canvasTex(512, 512, (g, w, h) => { // painted cinder block: 16 x 8 in blocks, half-bond
  g.fillStyle = '#1c1c1f'; g.fillRect(0, 0, w, h);
  const bw = w / 4, bh = h / 8;
  for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) {
    const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh, v = 22 + rnd() * 10;
    g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`; g.fillRect(x + rnd() * bw, y + rnd() * bh, 8 + rnd() * 30, 3 + rnd() * 10); }
  }
}, null);
const siding = () => canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#18191c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * w / 8; g.fillStyle = '#26272b'; g.fillRect(x, 0, w / 16, h); g.fillStyle = '#0f1012'; g.fillRect(x + w / 16, 0, 3, h); } }, null);
const roof = () => canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const y = i * h / 16; g.fillStyle = i % 2 ? '#9aa1a8' : '#c4c9ce'; g.fillRect(0, y, w, h / 16); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y + h / 16 - 2, w, 2); } }, null);
const carpet = (color) => { const t = surfaceTexture('plain', color); return t; };
function chalkWall(w, h) { // the chalk-written goals on the black block wall: skills and dates, the way athletes write them
  const words = ['RO BHS TUCK', 'STANDING TUCK ✓', 'BHS BHS', 'TOE TOUCH BHS', 'RO LAYOUT', 'FULL!!', 'BACK WALKOVER', 'STANDING BHS ✓', 'RO-BHS-BHS', 'AERIAL', 'PUNCH FRONT', 'X-OUT', 'TUCK ✓ 9/14', 'WHIP', 'DOUBLE', 'LAYOUT ✓', 'RO-2-BHS', 'GOAL: FULL'];
  return canvasTex(1024, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(240,240,235,0.78)';
    for (let i = 0; i < 70; i++) { const s = 14 + rnd() * 12; g.font = `${Math.round(s)}px "Comic Sans MS", "Segoe Print", cursive`; g.save(); g.translate(rnd() * W * 0.95, 20 + rnd() * (H - 30)); g.rotate((rnd() - 0.5) * 0.25); g.fillText(words[(rnd() * words.length) | 0], 0, 0); g.restore(); }
  });
}
function banner(top, mid, bottom, c1, c2, dark) {
  return canvasTex(256, 360, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = dark ? '#ffffff' : '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 26px Barlow, Inter, Arial, sans-serif'; g.fillText(top, w / 2, 50);
    g.font = '64px Anton, Impact, sans-serif'; mid.split('\n').forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 66));
    g.font = '600 24px Barlow, Inter, Arial, sans-serif'; g.fillText(bottom, w / 2, h - 44);
  });
}
function logo() { // the round Cheer Society logo: CHEER over the top, SOCIETY under, the linked C-S in green to blue, two stars
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2, R = 240; g.clearRect(0, 0, w, h);
    g.fillStyle = '#121316'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f2f2f2'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R - 10, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R - 92, 0, Math.PI * 2); g.stroke();
    const arcText = (txt, top) => { g.save(); g.font = '600 64px Barlow, Inter, Arial, sans-serif'; g.fillStyle = '#f2f2f2'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const r = R - 52, span = top ? 1.25 : 1.45, n = txt.length;
      for (let i = 0; i < n; i++) { const a = (top ? -Math.PI / 2 : Math.PI / 2) + (top ? 1 : -1) * (i - (n - 1) / 2) * span / (n - 1); g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + (top ? Math.PI / 2 : -Math.PI / 2)); g.fillText(txt[i], 0, 0); g.restore(); }
      g.restore(); };
    arcText('CHEER', true); arcText('SOCIETY', false);
    const star = (x, y, r, c) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = c; g.fill(); };
    star(cx - R + 50, cy, 20, '#46d36a'); star(cx + R - 50, cy, 20, '#2f8bff');
    const gr = g.createLinearGradient(cx - 90, cy - 80, cx + 90, cy + 80); gr.addColorStop(0, '#6ee06a'); gr.addColorStop(0.5, '#2fb7c9'); gr.addColorStop(1, '#2f6bff');
    g.strokeStyle = gr; g.lineWidth = 30; g.lineCap = 'round';
    g.beginPath(); g.arc(cx - 22, cy, 70, Math.PI * 0.28, Math.PI * 1.72); g.stroke(); // C
    g.beginPath(); g.moveTo(cx + 90, cy - 62); g.lineTo(cx + 10, cy - 62); g.arc(cx + 10, cy - 28, 34, -Math.PI / 2, Math.PI / 2, true); g.lineTo(cx + 40, cy + 6); g.arc(cx + 40, cy + 38, 32, -Math.PI / 2, Math.PI / 2); g.lineTo(cx - 40, cy + 70); g.stroke(); // S
  });
}

// ---------- the room ----------
export function cheerGym({ weights = false } = {}) {
  const g = new THREE.Group(), PW = 1.8288, PL = 12.8016, NP = 9, FW = PW * NP, FL = PL;
  const W = FW + 11, D = FL + 10, H = 5.6, PEAK = 7.2; // walls 5.6 m, the roof rises to 7.2 m along the middle
  const add = (o) => { g.add(o); return o; };
  const plane = (w, h, m, pos, ry = 0, rx = 0, rz = 0) => { const q = mesh(new THREE.PlaneGeometry(w, h), m, { cast: false, receive: true }); q.position.set(...pos); q.rotation.set(rx, ry, rz, 'YXZ'); return add(q); };
  const box = (w, h, d, m, pos, cast = true, ry = 0) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, { cast, receive: true }); b.position.set(...pos); b.rotation.y = ry; return add(b); };
  const cyl = (r, h, m, pos, rot = [0, 0, 0], seg = 16) => { const c = mesh(new THREE.CylinderGeometry(r, r, h, seg), m, { cast: false, receive: false }); c.position.set(...pos); c.rotation.set(...rot); return add(c); };
  const M = (c, rough = 0.85, metal = 0) => mat(c, { rough, metal });

  // --- floors: the gray competition floor with tape lines, a black edge, the blue strip and turf to the +X side, gray carpet elsewhere
  const outer = M(0xffffff, 1); outer.map = carpet(0x55585d); outer.map.repeat.set(W / 2, D / 2); plane(W, D, outer, [0, -0.012, 0], 0, -Math.PI / 2);
  const fm = M(0xffffff, 1); fm.map = carpet(0x6c6f74); fm.map.repeat.set(FW / 2, FL / 2);
  plane(FW + 0.3, FL + 0.3, M(0x101114, 1), [0, 0.0005, 0], 0, -Math.PI / 2); // the black edge of the floor
  plane(FW, FL, fm, [0, 0.003, 0], 0, -Math.PI / 2);
  const tape = M(0xe8e8e4, 0.7);
  for (let i = 1; i < NP; i++) plane(0.05, FL, tape, [(i - NP / 2) * PW, 0.005, 0], 0, -Math.PI / 2);
  for (let i = 0; i < NP; i++) for (const z of [-FL / 4, FL / 4]) if ((i + (z > 0 ? 1 : 0)) % 3 === 1) plane(0.6, 0.05, tape, [(i - NP / 2 + 0.5) * PW, 0.005, z], 0, -Math.PI / 2);
  const blueM = M(0xffffff, 1); blueM.map = carpet(0x17a3e0); blueM.map.repeat.set(1, 8); plane(2.2, FL + 2, blueM, [FW / 2 + 1.3, 0.002, 0], 0, -Math.PI / 2);
  const turfM = M(0xffffff, 1); turfM.map = carpet(0x3f7d2c); turfM.map.repeat.set(2, 10); plane(3.2, FL + 2, turfM, [FW / 2 + 4.0, 0.002, 0], 0, -Math.PI / 2);
  for (const z of [-3, 0, 3]) for (const x of [-FW / 2 + 1, FW / 2 - 1]) { const cone = mesh(new THREE.ConeGeometry(0.09, 0.06, 16, 1, true), M(0xf2c418, 0.6), { cast: false }); cone.position.set(x + z * 0.2, 0.03, z * 1.3); add(cone); }

  // --- walls: black block up to 3.4 m, black metal siding above; one-sided, facing in
  const blockM = M(0xffffff, 0.95); blockM.map = blockWall(); blockM.map.wrapS = blockM.map.wrapT = THREE.RepeatWrapping;
  const sideM = M(0xffffff, 0.8); sideM.map = siding(); sideM.map.wrapS = sideM.map.wrapT = THREE.RepeatWrapping;
  const walls = [[W, [0, 0, -D / 2], 0], [W, [0, 0, D / 2], Math.PI], [D, [W / 2, 0, 0], -Math.PI / 2], [D, [-W / 2, 0, 0], Math.PI / 2]];
  for (const [w, [x, , z], ry] of walls) {
    const bm = blockM.clone(); bm.map = blockM.map.clone(); bm.map.needsUpdate = true; bm.map.repeat.set(w / 1.6, 3.4 / 1.6);
    plane(w, 3.4, bm, [x, 1.7, z], ry);
    const sm = sideM.clone(); sm.map = sideM.map.clone(); sm.map.needsUpdate = true; sm.map.repeat.set(w / 1.6, 1);
    plane(w, PEAK - 3.4, sm, [x, 3.4 + (PEAK - 3.4) / 2, z], ry);
  }
  const at = (wall, u, y, off = 0.04) => { // a point on a wall: u along it from its centre, y up, a little in front
    const [w, [x, , z], ry] = walls[wall]; const ax = Math.cos(ry), az = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
    return { pos: [x + ax * u + nx * off, y, z + az * u + nz * off], ry };
  };
  const onWall = (wall, u, y, w, h, m, off) => { const p = at(wall, u, y, off); return plane(w, h, m, p.pos, p.ry); };

  // --- roof: corrugated silver panels on a shallow gable, skylights, rust-red I-beam rafters and purlins, lights
  const roofM = M(0xffffff, 0.6, 0.2); roofM.map = roof(); roofM.emissive = new THREE.Color(0xffffff); roofM.emissiveIntensity = 0.55; roofM.emissiveMap = roofM.map; roofM.map.wrapS = roofM.map.wrapT = THREE.RepeatWrapping; roofM.map.repeat.set(W / 6, D / 2);
  const pitch = Math.atan2(PEAK - H, W / 2), slope = Math.hypot(W / 2, PEAK - H);
  const roofs = [-1, 1].map(s => { const grp = new THREE.Group(); grp.position.set(s * W / 4, (H + PEAK) / 2, 0); grp.rotation.z = -s * pitch; add(grp);
    const r = mesh(new THREE.PlaneGeometry(slope + 0.1, D), roofM, { cast: false, receive: false }); r.rotation.x = Math.PI / 2; grp.add(r); return grp; });
  const sky = new THREE.MeshBasicMaterial({ color: 0xf4f6f8, toneMapped: false, side: THREE.DoubleSide });
  const beamM = M(0x6e2f1f, 0.7, 0.2);
  const roofY = x => PEAK - (PEAK - H) * Math.abs(x) / (W / 2);
  for (const z of [-D / 2 + 3, -D / 2 + 3 + (D - 6) / 2, D / 2 - 3]) { // main I-beam rafters across the room
    for (const s of [-1, 1]) { const len = slope, b = box(len, 0.42, 0.2, beamM, [s * W / 4, (H + PEAK) / 2 - 0.3, z], false); b.rotation.z = -s * pitch; }
    for (const s of weights ? [-1] : [-1, 1]) box(0.25, H - 0.2, 0.35, beamM, [s * (W / 2 - 0.3), (H - 0.2) / 2, z], true); // columns (none beside the weight area, so the camera's view stays clear)
  }
  for (let i = -5; i <= 5; i++) { const x = i * W / 11, y = roofY(x) - 0.2; box(0.12, 0.2, D, beamM, [x, y, 0], false); } // purlins along the room
  for (const [u, z, side] of [[-1.5, -6, 0], [2, -2, 1], [0.5, 4, 0], [-2.5, 5, 1], [1.5, -8, 1], [-2, 1, 0]]) { const sk = mesh(new THREE.PlaneGeometry(1.6, 2.6), sky, { cast: false }); sk.rotation.x = Math.PI / 2; sk.position.set(u, -0.03, z); roofs[side].add(sk); }
  const tubeM = new THREE.MeshBasicMaterial({ color: 0xfffbf0, toneMapped: false });
  for (const [x, z] of [[-8, -5], [-2, -7], [4, -4], [9, -6], [-6, 2], [1, 1], [7, 3], [-3, 7], [5, 8]]) box(1.5, 0.05, 0.08, tubeM, [x, roofY(x) - 0.6, z], false, 0.3);
  for (const [x, z] of [[-4, -3], [3, 0], [-1, 6], [8, -1]]) { const d = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), tubeM, { cast: false }); d.position.set(x, roofY(x) - 0.9, z); add(d); }

  // --- back wall (-Z): the black office box with the round logo, a mirrored window and a TV; the roll-up door beside it
  const black = M(0x141518, 0.9);
  box(7.5, 2.9, 2.4, black, [-1.5, 1.45, -D / 2 + 1.25]);
  const logoM = new THREE.MeshStandardMaterial({ map: logo(), transparent: true, roughness: 0.8 });
  plane(1.9, 1.9, logoM, [-0.3, 1.6, -D / 2 + 2.46]);
  plane(1.5, 1.1, M(0xf5f5f2, 0.6), [-3.0, 1.55, -D / 2 + 2.455]); plane(1.36, 0.96, M(0x6d7c88, 0.15, 0.5), [-3.0, 1.55, -D / 2 + 2.46]); // window frame and mirror glass
  plane(0.9, 0.52, new THREE.MeshBasicMaterial({ color: 0x3c88c8, toneMapped: false }), [1.4, 2.35, -D / 2 + 2.46]);
  const door = (wall, u, w, h) => { onWall(wall, u, h / 2, w, h, new THREE.MeshBasicMaterial({ color: 0xf3ead6, toneMapped: false }), 0.02); onWall(wall, u, h + 0.15, w + 0.3, 0.3, M(0xe6e6e6, 0.5), 0.06); };
  door(0, 6.5, 3.0, 3.0);
  box(0.75, 1.7, 0.7, M(0xf1f0ea, 0.5), [3.0, 0.85, -D / 2 + 1.0]); // the fridge

  // --- front wall (+Z): competition banners above the black wainscot, wall fans, another roll-up door
  const bans = [['', '1ST PLACE\nCHAMPION', '', '#1f6fe0', '#1450b4'], ['', '2ND PLACE\nCHAMPION', '', '#1f6fe0', '#1450b4'], ['', '2026', 'PARTICIPANT', '#151515', '#2a2a2a'],
    ['NATIONALS', '2ND\nPLACE', '', '#ff7a3c', '#e0389b'], ['BEACH NATIONALS', 'CHAMPION', '', '#56d0ff', '#ff3c8c'], ['BEACH NATIONALS', '2ND', 'PLACE', '#ff6aa8', '#ff3c6c'], ['GLOW TOUR', 'GOLD\nCHAMPION', '2025-2026', '#2b1056', '#9b2cff']];
  bans.forEach(([a, b, c, c1, c2], i) => { const bt = banner(a, b, c, c1, c2); onWall(1, -6 + i * 1.75, 3.0, 1.4, 1.9, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: 0.25 })); });
  door(1, 8.5, 3.0, 3.0);
  const fanM = M(0x2a2b2e, 0.6, 0.4);
  const wallFan = (wall, u, y, r) => { const p = at(wall, u, y, 0.25); const f = cyl(r, 0.12, fanM, p.pos, [Math.PI / 2, 0, 0], 24); f.rotation.set(Math.PI / 2, 0, 0); f.rotation.order = 'YXZ'; f.rotation.y = p.ry; };
  for (const u of [-9, 7.5]) wallFan(1, u, 2.9, 0.38);

  // --- left wall (-X): the chalk wall with the big exhaust fan, speakers and the whiteboard
  const chalk = new THREE.MeshBasicMaterial({ map: chalkWall(), transparent: true, toneMapped: false, color: 0xbfbfbf });
  onWall(3, 0, 1.55, 7.5, 1.6, chalk, 0.03);
  const fanBox = onWall(3, -1.2, 4.2, 2.0, 2.0, M(0x3a3836, 0.8, 0.3), 0.05);
  const blades = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3a3836'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a6460'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20, 20 + i * 27); c.lineTo(236, 20 + i * 27); c.stroke(); }
    c.fillStyle = '#b5552e'; for (let i = 0; i < 6; i++) { c.save(); c.translate(w / 2, h / 2); c.rotate(i * Math.PI / 3); c.beginPath(); c.ellipse(0, -55, 18, 52, 0.3, 0, Math.PI * 2); c.fill(); c.restore(); } c.fillStyle = '#8a8580'; c.beginPath(); c.arc(w / 2, h / 2, 26, 0, Math.PI * 2); c.fill(); });
  onWall(3, -1.2, 4.2, 1.8, 1.8, new THREE.MeshStandardMaterial({ map: blades, roughness: 0.7 }), 0.07);
  for (const u of [-0.3, 0.3]) { const p = at(3, u, 2.6, 0.25); box(0.5, 0.8, 0.4, black, p.pos, false, p.ry); }
  onWall(3, 5.5, 1.6, 2.4, 1.3, M(0xf6f6f4, 0.4), 0.04); onWall(3, 5.5, 1.6, 2.2, 1.1, new THREE.MeshStandardMaterial({ map: chalkWall(), transparent: true, color: 0x40506a }), 0.05);

  // --- right side (+X): blue squat racks on the turf with bars and plates, plyo boxes, a wood vault box
  const rackM = M(0x1f4fd6, 0.5, 0.3), barM = M(0x9aa0a6, 0.3, 0.8), plateC = [0xe0b018, 0x2e7d4a, 0x1d2a6a];
  for (const z of weights ? [-8.0, -10.2] : [-4.5, 0.5]) {
    const x = weights ? W / 2 - 0.75 : W / 2 - 1.4;
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) box(0.08, 2.6, 0.08, rackM, [x + dx, 1.3, z + dz]);
    for (const dz of [-0.6, 0.6]) box(1.3, 0.08, 0.08, black, [x, 2.6, z + dz]);
    box(0.08, 0.08, 1.3, black, [x - 0.6, 2.6, z]); box(0.08, 0.08, 1.3, black, [x + 0.6, 2.6, z]);
    cyl(0.025, 2.2, barM, [x - 0.4, 1.35, z], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) cyl(0.225, 0.05, M(plateC[(z > 0) + 0], 0.6), [x - 0.4, 1.35, z + s * 0.85], [Math.PI / 2, 0, 0], 24);
  }
  if (!weights) { box(0.6, 0.5, 0.75, black, [FW / 2 + 1.0, 0.25, -6.2]); box(0.6, 0.5, 0.75, black, [FW / 2 + 1.0, 0.25, -5.3]); }
  else { // a dumbbell rack and plyo boxes against the wall, clear of the training spot
    const dz = -D / 2 + 0.5; box(2.2, 0.7, 0.5, M(0x1b1c20, 0.6, 0.3), [W / 2 - 3.6, 0.35, dz]);
    for (let i = 0; i < 6; i++) for (const s2 of [-1, 1]) cyl(0.07, 0.09, M(0x2b2b2e, 0.5, 0.4), [W / 2 - 4.5 + i * 0.36, 0.78, dz + s2 * 0.12], [Math.PI / 2, 0, 0], 12);
  }
  const wood = M(0xb9844a, 0.8); if (!weights) { box(1.0, 0.7, 0.6, wood, [FW / 2 + 1.2, 0.35, 5.0]); box(1.0, 0.08, 0.6, M(0x3a3a3a, 1), [FW / 2 + 1.2, 0.74, 5.0]); }

  // --- around the floor: air tracks (pink, mint), panel mats, an incline mat, the round air spot
  const airTrack = (x, z, len, stripe, ry = 0) => { const t = new THREE.Group(); const top = mesh(new THREE.BoxGeometry(1.0, 0.2, len), M(0xe4e1d6, 0.8), { cast: true, receive: true }); top.position.y = 0.1; t.add(top);
    const s = mesh(new THREE.BoxGeometry(1.02, 0.08, len + 0.02), M(stripe, 0.7), { cast: false }); s.position.y = 0.04; t.add(s); t.position.set(x, 0, z); t.rotation.y = ry; return add(t); };
  airTrack(-FW / 2 - 1.6, -1.5, 6, 0xe0458c); airTrack(-FW / 2 - 2.8, -1.0, 6, 0x5fd6b4);
  for (const [z, c] of [[5.6, 0x3b78d6], [6.8, 0x3b78d6], [8.0, 0xe0569a]]) box(1.2, 0.08, 1.15, M(c, 0.8), [-FW / 2 - 1.6, 0.04, z]);
  if (!weights) { const inc = mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 3, 1, false), M(0x8f949a, 0.8), { cast: true, receive: true }); inc.rotation.set(0, 0, Math.PI / 2); inc.position.set(FW / 2 + 1.1, 0.21, 2.6); add(inc); }
  cyl(0.55, 0.25, M(0xe0458c, 0.7), [-FW / 2 - 2.0, 0.125, 3.0], [0, 0, 0], 32); cyl(0.5, 0.01, M(0xe4e1d6, 0.8), [-FW / 2 - 2.0, 0.255, 3.0], [0, 0, 0], 32);

  // the weight area: the athlete trains on the turf next to the blue strip, the cheer floor off to the side
  if (weights) g.position.set(-(FW / 2 + 3.0), 0, 5);
  // the room's own light: daylight from the skylights and the overhead fixtures, so the inside isn't lit only by the sun
  const amb = new THREE.HemisphereLight(0xf4f6ff, 0x3a3b40, 0.9); add(amb);
  // keep the brand fonts: redraw text textures once the page's fonts arrive
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => g.traverse(o => { const m = o.material; if (m && m.map && m.map.redraw) m.map.redraw(); }));
  return g;
}
