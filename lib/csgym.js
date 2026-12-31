// The Cheer Society gym in 3D: the owner's own facility concept (the "Cheer Society 3D concept" artifact, Upgraded look),
// ported so the athletes train inside it. The model is in feet: x runs from the strength wall (0) to the banner wall (80),
// z from the front lobby (0) to the chalk wall (76). The spring floor is 42 x 54 ft in the middle. The whole gym is scaled
// to metres and moved so the athlete's spot is the origin. Walls hide when the camera is outside them.
import { THREE } from './stage.js';

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.redraw = () => { g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  return t;
}
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function chalkWall() { // the chalk-written goals on the black block wall: skills and dates, the way athletes write them
  const words = ['RO BHS TUCK', 'STANDING TUCK ✓', 'BHS BHS', 'TOE TOUCH BHS', 'RO LAYOUT', 'FULL!!', 'BACK WALKOVER', 'STANDING BHS ✓', 'RO-BHS-BHS', 'AERIAL', 'PUNCH FRONT', 'X-OUT', 'TUCK ✓ 9/14', 'WHIP', 'DOUBLE', 'LAYOUT ✓', 'RO-2-BHS', 'GOAL: FULL'];
  return canvasTex(1536, 330, (g, W, H) => {
    g.fillStyle = '#16181a'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(240,240,235,0.78)';
    for (let i = 0; i < 70; i++) { const s = 14 + rnd() * 12; g.font = `${Math.round(s)}px "Comic Sans MS", "Segoe Print", cursive`; g.save(); g.translate(rnd() * W * 0.95, 20 + rnd() * (H - 30)); g.rotate((rnd() - 0.5) * 0.25); g.fillText(words[(rnd() * words.length) | 0], 0, 0); g.restore(); }
  });
}
export function logo() { // the round Cheer Society logo: CHEER over the top, SOCIETY under, the linked C-S in green to blue, two stars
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

const FT = 0.3048, cache = {};
/** The gym as one group. weights: the athlete stands on the turf beside the strength row; otherwise mid spring floor. */
export function cheerGym({ weights = false } = {}) {
  const key = weights ? 'w' : 'f'; if (cache[key]) return cache[key];
  const scene = new THREE.Group(), W = 80, D = 76, EAVE = 16, RIDGE = 20, G = '#7ee03b', BL = '#3a78ff';
  const removed = [], texs = [];
  function M(c, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0 }, o)); }
  const dual = (today, upgraded, o) => M(upgraded, o);
  function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.redraw = () => { const g = c.getContext('2d'); g.shadowBlur = 0; g.clearRect(0, 0, w, h); f(g, w, h); t.needsUpdate = true; }; texs.push(t); return t; }
  function box(x0, x1, y0, y1, z0, z1, m, parent = scene) { const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); parent.add(me); return me; }
  function decal(t, w, h, x, y, z, face, parent = scene, o = {}) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(Object.assign({ map: t, transparent: true }, o))); p.position.set(x, y, z); p.rotation.y = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[face]; parent.add(p); return p; }
  const onlyB = removed; // the "Today" pieces are built by the shared code below, then dropped
  // ---- the concept model, as drawn in the owner's artifact ----
const grp=()=>{const g=new THREE.Group();scene.add(g);return g};
const B=o=>(onlyB.push(o),o),A=o=>o;
const roofY=x=>x<=W/2?EAVE+(RIDGE-EAVE)*x/(W/2):EAVE+(RIDGE-EAVE)*(W-x)/(W/2);

// textures
const logoT=logo();
const neonT=tex(1024,400,(c,w,h)=>{c.textAlign='center';c.shadowColor=G;c.shadowBlur=36;c.fillStyle='#d9ffbf';c.font='italic 800 170px "Saira Condensed",Impact,sans-serif';c.fillText('CHEER',w/2,170);c.font='150px "Kaushan Script",cursive';c.fillText('Society',w/2+20,330);c.shadowBlur=14;c.fillStyle=G;c.font='italic 800 170px "Saira Condensed",Impact,sans-serif';c.fillText('CHEER',w/2,170);c.font='150px "Kaushan Script",cursive';c.fillText('Society',w/2+20,330)});
const epoxyT=tex(512,512,(c,w,h)=>{c.fillStyle='#061915';c.fillRect(0,0,w,h);const cols=['#19c44a','#2a6cf0','#0f8a6a','#39e75f','#1b3fb8'];for(let i=0;i<70;i++){const x=Math.random()*w,y=Math.random()*h,r=30+Math.random()*120,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cols[i%5]+'aa');g.addColorStop(1,cols[i%5]+'00');c.fillStyle=g;c.fillRect(0,0,w,h)}for(let i=0;i<900;i++){c.fillStyle='rgba(255,255,255,'+Math.random()*.4+')';c.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}});
const springT=tex(1080,840,(c,w,h)=>{c.fillStyle='#5d6066';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){c.fillStyle=Math.random()<.5?'#55585e':'#666a70';c.fillRect(Math.random()*w,Math.random()*h,3,3)}c.fillStyle='#f2f2f2';for(let i=1;i<9;i++)c.fillRect(0,i*h/9-2.5,w,5);c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);c.fillRect(0,0,8,h);c.fillRect(w-8,0,8,h);});
const muralT=tex(512,256,(c,w,h)=>{c.fillStyle='#0b0c0d';c.fillRect(0,0,w,h);const t=(p,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(p[0]*w,p[1]*h);for(let i=2;i<p.length;i+=2)c.lineTo(p[i]*w,p[i+1]*h);c.fill()};t([.3,0,.62,0,.45,.55],G);t([.25,1,.45,.55,.5,1],BL);t([.45,.55,.62,.3,.55,.8],G);t([0,.1,.16,.4,0,.6],G);t([0,.6,.16,.4,.18,1],BL);t([.82,.35,1,.2,1,.8],G);t([.82,.35,.86,1,1,.8],BL);c.fillStyle='#000';c.fillRect(.18*w,0,4,h);c.fillRect(.78*w,0,4,h)});
const chalkT=chalkWall();
const corrT=tex(256,64,(c,w,h)=>{for(let i=0;i<w;i+=16){const g=c.createLinearGradient(i,0,i+16,0);g.addColorStop(0,'#fff');g.addColorStop(.5,'#9a9a9a');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(i,0,16,h)}});
corrT.wrapS=corrT.wrapT=THREE.RepeatWrapping;corrT.repeat.set(12,1);
const blindsT=tex(128,128,(c,w,h)=>{c.fillStyle='#e8e8e2';c.fillRect(0,0,w,h);c.fillStyle='#bdbdb6';for(let y=0;y<h;y+=8)c.fillRect(0,y,w,2)});
const banner=(top,big,col1,col2)=>tex(256,320,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,col1);g.addColorStop(1,col2);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='800 34px "Saira Condensed",sans-serif';c.fillText(top,w/2,60);c.font='800 70px "Saira Condensed",sans-serif';c.fillText(big,w/2,190)});
const champT=tex(1024,140,(c,w,h)=>{c.fillStyle='#0a0c0b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='800 96px "Saira Condensed",sans-serif';c.fillText('CHAMPIONS',w/2,104)});
const wordT=tex(1024,180,(c,w,h)=>{c.textAlign='left';c.fillStyle='#fff';c.font='italic 800 130px "Saira Condensed",sans-serif';const full=c.measureText('STRONGER TOGETHER').width,k=Math.min(1,(w-40)/full);c.save();c.scale(k,1);c.fillText('STRONGER',20,140);const off=c.measureText('STRONGER ').width;c.fillStyle=G;c.fillText('TOGETHER',20+off,140);c.restore()});

// materials
const block=M(0x33373c),steel=dual(0x7b3626,0x202225,{roughness:.6,metalness:.3});
const upperF=dual(0xb9bcbd,0x33373c,{map:corrT,metalness:.4,roughness:.5});
const doorM=dual(0xd8cfb3,0x131516,{map:corrT});
const slab=dual(0x7a7a74,0x222528,{roughness:.55});
const gableF=dual(0xb9bcbd,0x33373c,{map:corrT,side:THREE.DoubleSide,metalness:.4,roughness:.5});
const fanM=dual(0x6b3a22,0x101112,{metalness:.5});
const turfM=M(0x356f30,{roughness:1}),blueM=M(0x1d4aa8,{roughness:1}),blackM=M(0x25282c),darkM=M(0x1d2023);
const counterM=dual(0xcfcfc8,0x0c0c0d,{roughness:.3});
const cabM=dual(0x6b2a1f,0x0f1011);

// slab and floors
box(-1,W+1,-0.4,0,-1,D+1,slab);
const ep=new THREE.Mesh(new THREE.PlaneGeometry(32,16),new THREE.MeshStandardMaterial({map:epoxyT,roughness:.15,metalness:.2}));ep.rotation.x=-Math.PI/2;ep.position.set(28,0.03,8);scene.add(ep);
box(0,12,0,0.15,18,66,turfM);
// tumble track from the front-left bay door into the gym, landing mat where the turf starts
box(0,11.5,0,0.15,0.1,18,turfM);box(7.5,10.5,0.15,2.35,1.5,14,M(0x2a2d31));box(7.4,10.6,2.35,2.65,1.4,13.95,M(0x8a8d90,{roughness:.8}));box(7.4,10.6,0.15,2.15,14,20,M(0x8a8d90,{roughness:.8}));box(7.39,10.61,0.15,0.55,14,20.01,M(0x6f7276));
[34,46].forEach(z=>B(box(0,12,0.15,0.17,z,z+0.12,M(0x24501f,{roughness:1}))));
box(18,60,0,0.35,20,74,[darkM,darkM,new THREE.MeshStandardMaterial({map:springT,roughness:1}),darkM,darkM,darkM]);
// tumble strip
A(box(12,16,0,weights?0.15:0.3,18,66,blueM));
B(box(12,16,0,0.3,18,36,blueM));B(box(12.5,16.5,0,0.3,37,52,blueM)).rotation.y=0.04;B(box(12,16,0,0.3,53,66,blueM));
// tumble zone
A(box(62,W,0,0.25,16,D,blueM));
[[63,71,18,40],[72,79,17,38],[63,79,42,58],[64,78,60,75]].forEach(r=>B(box(r[0],r[1],0,0.25,r[2],r[3],blueM)));
// dark sealed floor strips between zones (after)
A(box(16,18,0,0.12,16,76,M(0x2c2f33,{roughness:.9})));A(box(60,62,0,0.12,16,76,M(0x2c2f33,{roughness:.9})));A(box(12,62,0,0.12,14,20,M(0x2c2f33,{roughness:.9})));
const trackA=M(0xc9d6cf,{roughness:.6}),trackP=M(0xe6c9d2,{roughness:.6});
[[64,67.3],[68.5,71.8],[73,76.3]].forEach((x,i)=>A(box(x[0],x[1],0.25,0.9,28,52,i%2?trackP:trackA)));
[[30,17,1.5,trackA],[52,16,1.35,trackP],[66,30,0.4,trackA],[72,48,-0.2,trackP]].forEach(t=>{const m=B(box(-1.65,1.65,0,0.7,-10,10,t[3]));m.position.set(t[0],0.35,t[1]);m.rotation.y=t[2]});
[[46,15,'#e0559b'],[64,50,'#2257c9'],[40,16,'#e0559b']].forEach(t=>B(box(t[0],t[0]+4,0,0.6,t[1],t[1]+3,M(t[2]))));

// steel frames, purlins, roof liner
const ceil=grp();
const L=Math.hypot(W/2,RIDGE-EAVE),ang=Math.atan2(RIDGE-EAVE,W/2);
for(let z=0;z<=D;z+=19){
 [[W/4,ang],[3*W/4,-ang]].forEach(([cx,r])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(L,1.4,0.6),steel);m.position.set(cx,(EAVE+RIDGE)/2-1.0,Math.min(Math.max(z,0.6),D-0.6));m.rotation.z=r;ceil.add(m)});
}
for(let x=5;x<W;x+=5){if(Math.abs(x-W/2)<1)continue;box(x-0.2,x+0.2,roofY(x)-0.7,roofY(x)-0.25,0,D,steel,ceil)}
function liner(white){const g=new THREE.PlaneGeometry(L,D,32,64);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)+L/2)/L,v=(p.getY(i)+D/2)/D;const bu=(u*8)%1,bv=(v*4)%1;const bay=Math.floor(u*8)+Math.floor(v*4)*8;const amp=white?((bay*37)%7<2?1.8:0):0;p.setZ(i,amp*Math.sin(Math.PI*bu)*Math.sin(Math.PI*bv))}g.computeVertexNormals();g.rotateX(Math.PI/2);const mat=white?M(0xc4c8ca,{map:corrT,metalness:.3,roughness:.6}):M(0x0d0e0f,{roughness:1});[[W/4,ang],[3*W/4,-ang]].forEach(([cx,r])=>{const m=new THREE.Mesh(g,mat);m.position.set(cx,(EAVE+RIDGE)/2-0.05,D/2);m.rotation.z=r;(white?B:A)(m);ceil.add(m)})}
liner(true);liner(false);
// lights
const led=new THREE.MeshBasicMaterial({color:0xf4fbff}),tube=new THREE.MeshBasicMaterial({color:0xbfc6c4});
[12,28,52,68].forEach(x=>{for(let z=8;z<D;z+=12){A(box(x-0.35,x+0.35,roofY(x)-1.5,roofY(x)-1.2,z-3.5,z+3.5,led,ceil))}});
[[14,10],[28,34],[52,24],[68,40],[14,58],[44,66],[68,66]].forEach(([x,z])=>B(box(x-0.35,x+0.35,roofY(x)-1.4,roofY(x)-1.1,z-3,z+3,tube,ceil)));
// loose hanging light (before)
B(box(30.95,31.05,8,roofY(31)-0.7,40,40.1,M(0x111111),ceil));const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.6,12,8),new THREE.MeshBasicMaterial({color:0xfff6d8}));bulb.position.set(31,7.6,40);B(bulb);ceil.add(bulb);

// walls (grouped so the near side hides from outside)
const wS=grp(),wF=grp(),wB=grp(),wL=grp(),wR=grp();
box(-0.8,0,0,EAVE,0,D,block,wL);
for(let z=0;z<=D;z+=19)box(0,0.8,0,EAVE,Math.max(z-0.6,0),Math.min(z+0.6,D),steel,wL);
box(W,W+0.8,0,EAVE,0,D,block,wR);
for(let z=0;z<=D;z+=19)box(W-0.8,W,0,EAVE,Math.max(z-0.6,0),Math.min(z+0.6,D),steel,wR);
box(0,W,0,EAVE,D,D+0.8,block,wB);
const gs=new THREE.Shape();gs.moveTo(0,EAVE);gs.lineTo(W,EAVE);gs.lineTo(W/2,RIDGE);gs.lineTo(0,EAVE);
const gb=new THREE.Mesh(new THREE.ShapeGeometry(gs),new THREE.MeshStandardMaterial({color:0x33373c,side:THREE.DoubleSide}));gb.position.z=D+0.4;wB.add(gb);
[[0,1],[11,64],[74,W]].forEach(s=>{box(s[0],s[1],0,8,-0.8,0,block,wF);box(s[0],s[1],8,EAVE,-0.8,0,upperF,wF)});
[[1,11],[64,74]].forEach(s=>{box(s[0],s[1],11,EAVE,-0.8,0,upperF,wF);box(s[0]+.2,s[1]-.2,0,11,-0.5,-0.1,doorM,wF);A(box(s[0]+.2,s[1]-.2,5.5,5.9,-0.12,0,new THREE.MeshBasicMaterial({color:G}),wF))});
B(box(64.2,73.8,0,0.25,-0.1,0.05,new THREE.MeshBasicMaterial({color:0xfff3c8}),wF));
const gf=new THREE.Mesh(new THREE.ShapeGeometry(gs),gableF);gf.position.z=-0.4;wF.add(gf);
// roll-up door on back wall, right corner
box(66.2,75.8,0,11,D-0.5,D-0.1,doorM,wB);A(box(66.2,75.8,5.5,5.9,D-0.55,D-0.5,new THREE.MeshBasicMaterial({color:G}),wB));

// lobby
box(22,44,0,10,16,16.5,block);
[[24.5,29.5],[34.5,39.5]].forEach(([a,b])=>{decal(blindsT,b-a,4,(a+b)/2,5.5,15.95,'-z',B(new THREE.Group()));});
scene.add(...onlyB.filter(o=>o.isGroup&&!o.parent));
const tint=new THREE.MeshStandardMaterial({color:0x0a1a14,roughness:.1,metalness:.6});
[[24.5,29.5]].forEach(([a,b])=>A(box(a,b,3.5,7.5,15.9,15.95,tint)));
A(decal(neonT,7.5,3,43.9,7.6,4.6,'-x',scene,{color:0xffffff}));
// desk
// desk against the office wall (right side of the lobby), facing into the lobby
// desk runs off the front wall; staff walk out behind it to the office door
box(39,40,0,3.6,0.3,9,blackM);box(39,41.6,0,3.6,8.2,9,blackM);
box(38.8,40.2,3.6,3.8,0.3,9.2,counterM);box(40.2,41.8,3.6,3.8,8,9.2,counterM);
B(box(42.4,43.6,0,3,1,7,cabM));A(box(42.4,43.6,0,3,1,7,blackM));
A(box(38.8,39,0.15,0.35,0.3,9,new THREE.MeshBasicMaterial({color:G})));
// door: lobby to office
box(43.85,44,0,7,10.5,13.5,M(0x2a2d30));box(43.8,43.85,3.3,3.5,10.8,11.1,M(0x999999,{metalness:.8}));
B(box(33,37.5,2.3,2.5,1,3,M(0xf0f0f0)));
// pro shop wall (lobby back wall, gym side)
A(box(32,42,1,9.6,15.45,15.75,M(0x0c0d0e)));
const merchC=[0x111111,0x7ee03b,0x111111,0x3a78ff,0x111111];
for(let i=0;i<4;i++)for(let j=0;j<3;j++)A(box(32.7+i*2.3,34.5+i*2.3,1.8+j*2,3.2+j*2,14.65,15.45,M(merchC[(i+j)%5])));
A(decal(logoT,2.6,2.6,37,8.4,15.4,'-z'));
B(box(31,33,0,5,13.5,14.5,M(0x222222)));[[33.8,6,14,1],[35.2,7,13.6,0],[36.4,5.5,14,1]].forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(0.9,16,12),M(p[3]?0xe8b54a:0xf1e9e0,{roughness:.3}));s.position.set(p[0],p[1],p[2]);B(s);scene.add(s)});

// office block
box(44,63,0,10,0,16,blackM);
decal(logoT,5,5,49,5.6,16.05,'+z');
box(54,60,5.5,9,16,16.3,M(0x050505,{roughness:.2}));
box(60.5,62.5,0,7,15.95,16.05,M(0x2a2d30));
B(box(54.5,59.5,1.2,5.2,16.05,16.15,M(0xaec3cc,{metalness:.9,roughness:.08})));B(box(59.6,60.4,0,2.8,16.1,17.2,M(0xf4f4f4)));B(box(62.7,63.1,3.4,4.9,16.1,16.5,M(0xd02a2a)));B(box(63.2,66.6,0,3,16.1,17.3,M(0x161616)));
A(box(55,59,0,5,16.1,17.6,M(0x0b0c0d)));
// restroom block
box(0,14,0,9,66,D,blackM);
decal(muralT,14,7,7,4,65.95,'-z');
B(box(0,14,9,EAVE,D-0.1,D,M(0x8d8d87)));
// back wall: chalk wall, fans, speakers, whiteboard
decal(chalkT,28,6,36,4.6,D-0.05,'-z',wB);
A(box(21.5,50.5,7.9,8.3,D-0.4,D,new THREE.MeshBasicMaterial({color:G}),wB));
A(box(21.5,50.5,1.3,1.5,D-0.3,D,blackM,wB));A(box(21.5,21.8,1.3,8,D-0.3,D,blackM,wB));A(box(50.2,50.5,1.3,8,D-0.3,D,blackM,wB));
[[47,11.6]].forEach(([x,y])=>{const f=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,0.6,24),fanM);f.rotation.x=Math.PI/2;f.position.set(x,y,D-0.3);wB.add(f)});
B(box(41.4,43.6,0,3,D-2.2,D-0.5,M(0x1a1a1a)));B(box(41,44,5,8.5,D-1.3,D-0.3,M(0x111111)));A(box(30,31.6,9.4,11.8,D-1,D,blackM,wB));A(box(40,41.6,9.4,11.8,D-1,D,blackM,wB));
box(56,62,3,6.5,D-0.15,D,M(0xf4f4f4),wB);A(box(55.7,62.3,6.5,7.5,D-0.3,D,blackM,wB));
A(decal(logoT,0.9,0.9,59,7,D-0.35,'-z',wB));
B(box(53.4,55.4,0,5,D-1.6,D-0.2,M(0x2a2a2a)));A(box(62.6,65.2,0,6,D-1.8,D-0.2,M(0x0c0d0e)));
// mirrors, heavy bags, dummies, heaters in the back-right corner
box(W-0.62,W-0.5,1,7,58,74,M(0xaec3cc,{metalness:.9,roughness:.08}),wR);
[[77.5,62],[77.5,67]].forEach(([x,z])=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,3.6,16),M(0x5d6b78));b.position.set(x,3.6,z);scene.add(b)});
[[77.5,71]].forEach(([x,z])=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.75,5,12),M(0xc9a27a));b.position.set(x,2.5,z);scene.add(b)});
const heat=M(0x2a2a2a,{emissive:0xff3b1a,emissiveIntensity:.9});[[74,0,63],[69,0,73]].forEach(([x,y,z])=>B(box(x,x+1.4,0,2.2,z,z+0.8,heat)));A(box(W-1.2,W-0.8,11,12,60,64,M(0x2a2a2a,{emissive:0xff3b1a,emissiveIntensity:.6}),wR));
// strength row, modeled from the Dec 30 photo and videos. Listed back (rig) to front (bay door).
// Each machine is a group: local x runs out from the wall, local z along the wall.
const silver=M(0xb9bdc1,{metalness:.35,roughness:.4}),frameK=M(0x17191b,{roughness:.6}),shroudK=M(0x25282b,{roughness:.5}),
 padBlue=M(0x1c5fb0,{roughness:.6}),redM=M(0xb3202a,{roughness:.4}),rubber=M(0x1b1c1e,{roughness:1}),signW=M(0xd9dde0),signB=M(0x3346c8),plyM=M(0xc08a4a);
const unit=(x,z)=>{const g=new THREE.Group();g.position.set(x,0.15,z);wS.add(g);return g};
const rod=(g,a,b,r,m)=>{const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p);const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),10),m);t.position.copy(p).addScaledVector(d,.5);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(t);return t};
const path=(g,pts,r,m)=>{for(let i=1;i<pts.length;i++)rod(g,pts[i-1],pts[i],r,m)};
const disc=(g,x,y,z,r,w,m,axis='z')=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,28),m);d.position.set(x,y,z);if(axis==='z')d.rotation.x=Math.PI/2;if(axis==='x')d.rotation.z=Math.PI/2;g.add(d);return d};
// arched weight-stack cover: silver rim, dark face, sign plate and instruction card on both sides
const arch=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h-r);s.quadraticCurveTo(-w/2,h,-w/2+r,h);s.lineTo(w/2-r,h);s.quadraticCurveTo(w/2,h,w/2,h-r);s.lineTo(w/2,0);return s};
const stack=(g,x,z)=>{[[2.3,4.7,.6,.5,silver],[1.8,4.4,.45,.56,shroudK]].forEach(([w,h,r,t,m])=>{const e=new THREE.Mesh(new THREE.ExtrudeGeometry(arch(w,h,r),{depth:t,bevelEnabled:false,curveSegments:8}),m);e.position.set(x,0,z-t/2);g.add(e)});
 box(x-.5,x+.5,3.75,4.1,z-.3,z+.3,silver,g);box(x-.3,x+.3,2.6,3.4,z-.3,z+.3,signW,g);box(x-.35,x+.35,1.6,2.5,z-.31,z+.31,signB,g)};
// seat with its back to the wall, facing out into the gym (+x)
const seat=(g,x,z)=>{box(x-.6,x+.9,1.5,1.8,z-.7,z+.7,padBlue,g);const b=box(x-.95,x-.65,1.8,4.2,z-.6,z+.6,padBlue,g);b.rotation.z=.1;rod(g,[x+.1,0,z],[x+.1,1.5,z],.12,silver);rod(g,[x-1.3,.12,z],[x+1.7,.12,z],.12,silver);rod(g,[x-1.3,.12,z],[x-1,4.4,z],.12,silver);rod(g,[x+1.7,.12,z-.7],[x+1.7,.12,z+.7],.12,silver)}

// 1. seated machine frame with a standing platform
{const g=unit(0,48.4);stack(g,2.6,1);box(2.2,4.6,.1,.4,-2.2,.2,rubber,g);
 path(g,[[1.4,0,-2.2],[1.4,2.6,-2.2],[1.6,3.6,-1.6],[1.6,3.6,-.5],[1.4,2.6,.1],[1.4,0,.1]],.11,silver);rod(g,[1.5,.4,-1],[1.3,3.6,-1],.13,silver);rod(g,[1.4,1.2,-2.2],[1.4,1.2,.8],.1,silver);
 rod(g,[1.6,3.6,-1.6],[3,2.7,-2.2],.09,silver);rod(g,[1.6,3.6,-.5],[3,2.7,.1],.09,silver)}
// 2. red fan rower
{const g=unit(0,43.6);disc(g,4,1.35,0,1.15,.35,frameK);disc(g,4,1.35,0,.95,.5,redM);rod(g,[4,.15,-.8],[4,.15,.8],.14,redM);rod(g,[1,.15,-.6],[1,.15,.6],.12,redM);rod(g,[4,.4,0],[1,.7,0],.13,redM);rod(g,[1,.15,0],[1,.7,0],.12,redM);box(1.1,1.9,.8,1.05,-.45,.45,frameK,g);rod(g,[3,1.6,-.6],[3,1.6,.6],.06,frameK)}
// 3. press machine
{const g=unit(0,40.2);stack(g,2.6,1);seat(g,2.7,-1);rod(g,[1.6,.12,.9],[1.6,.12,-1],.12,silver);rod(g,[3.4,.12,.9],[3.4,.12,-1],.12,silver);rod(g,[1.6,4.8,.9],[1.6,4.8,-2.1],.12,silver);[.1,-2.1].forEach(z=>path(g,[[1.6,4.8,z],[4.3,4.8,z],[4.6,4,z]],.12,silver))}
// 4. treadmill, deck pointing out from the wall
{const g=unit(0,35.6);box(1,7,.15,.65,-1.4,1.4,frameK,g);box(1.6,6.9,.65,.7,-1,1,rubber,g);[-1.25,1.25].forEach(z=>{box(1.2,6.9,.65,.75,z-.12,z+.12,silver,g);rod(g,[1.5,.6,z],[1.1,4.2,z],.12,frameK);rod(g,[1.2,3.5,z],[2.7,3.3,z],.08,frameK)});const c=box(.7,1.6,4.1,4.3,-1.4,1.4,frameK,g);c.rotation.z=-.5;const s=box(.85,1.5,4.32,4.36,-.8,.8,signB,g);s.rotation.z=-.5}
// 5. black spin bike with a screen
{const g=unit(.6,29.6);disc(g,4,1.35,0,1,.3,M(0x27384a,{metalness:.3,roughness:.4}));disc(g,4,1.35,0,.3,.4,silver);[1,4.7].forEach(x=>rod(g,[x,.12,-.9],[x,.12,.9],.13,frameK));path(g,[[1,.15,0],[2.7,1.5,0],[4.7,.15,0]],.16,frameK);rod(g,[2.7,1.3,0],[1.7,3.2,0],.14,frameK);box(1.2,2.2,3.2,3.4,-.35,.35,frameK,g);rod(g,[2.7,1.4,0],[3.8,3.6,0],.16,frameK);rod(g,[4,3.7,-.7],[4,3.7,.7],.09,frameK);rod(g,[3.8,3.6,0],[4.3,4.4,0],.08,frameK);const s=box(4.25,4.4,4.1,5.2,-.9,.9,M(0x3d5a6b,{roughness:.3}),g);s.rotation.z=.2}
// 6. upright fan bike with tall moving arms
{const g=unit(.6,26.2);disc(g,3.7,1.35,0,1.25,.45,frameK);disc(g,3.5,1.35,0,.45,.6,silver);[1,4.4].forEach(x=>rod(g,[x,.12,-.8],[x,.12,.8],.12,silver));rod(g,[1,.15,0],[4.4,.15,0],.12,silver);rod(g,[2,.2,0],[1.6,2.9,0],.12,silver);box(1.1,2.1,2.9,3.15,-.4,.4,frameK,g);rod(g,[3.5,1.35,0],[2,1.2,0],.11,silver);[-.5,.5].forEach(z=>path(g,[[3.3,.9,z],[3.5,3.6,z],[3.3,4.4,z],[2.7,4.6,z]],.08,silver))}
// 7. row and ride squat trainer
{const g=unit(.6,22.9);rod(g,[4.6,.12,-.9],[4.6,.12,.9],.12,silver);rod(g,[.8,.12,-.6],[.8,.12,.6],.12,silver);rod(g,[4.6,.15,0],[3,1.8,0],.13,silver);rod(g,[.8,.15,0],[3.4,1.9,0],.12,silver);rod(g,[1.2,2.1,0],[3.2,1.6,0],.1,silver);box(.7,1.7,2.1,2.35,-.4,.4,frameK,g);rod(g,[3.2,1.7,0],[4.1,3.5,0],.1,silver);path(g,[[3.3,3.6,-.7],[4.1,3.5,-.5],[4.1,3.5,.5],[3.3,3.6,.7]],.07,frameK)}
// 8. second blue-seat machine
{const g=unit(0,19.6);stack(g,2.6,1);seat(g,2.7,-1);rod(g,[1.6,.12,.9],[1.6,.12,-1],.12,silver);rod(g,[3.4,.12,.9],[3.4,.12,-1],.12,silver);[.05,-2.05].forEach(z=>path(g,[[1.8,3,z],[2.3,2.3,z],[3.6,2.5,z],[3.8,3.1,z]],.09,silver));rod(g,[1.6,3,.9],[1.6,3,-2.05],.1,silver)}
// 9. lat pulldown with long raised arms
{const g=unit(0,14.6);stack(g,2.4,1);box(3.9,5.3,1.6,1.9,-1.6,-.4,padBlue,g);rod(g,[4.2,0,-1],[4.2,1.6,-1],.12,silver);rod(g,[3.6,2.5,-1.9],[3.6,2.5,-.1],.3,padBlue);rod(g,[1.2,.12,-1],[4.9,.12,-1],.12,silver);rod(g,[4.9,.12,-1.7],[4.9,.12,-.3],.12,silver);rod(g,[1.6,.12,.9],[1.6,.12,-1],.12,silver);path(g,[[1.4,.1,-1],[1.5,4.7,-1],[2.7,4.2,-1],[3.5,2.5,-1],[3.6,.1,-1]],.12,silver);rod(g,[1.5,4.7,.8],[1.5,4.7,-2.1],.12,silver);[.1,-2.1].forEach(z=>{path(g,[[1.2,4.4,z],[2.2,5.6,z],[4.2,7,z]],.13,silver);rod(g,[4.2,7,z],[4.4,7.1,z<-1?z+.8:z-.8],.09,silver)});rod(g,[2.6,5.9,.1],[2.6,5.9,-2.1],.1,silver)}
// 10. cable trainer tower on a black platform
{const g=unit(.3,9);box(1.2,4.8,.05,.3,-1.4,1.4,rubber,g);box(4.8,5.1,.05,.25,-1,1,silver,g);box(.3,.9,0,6.4,-.7,.7,frameK,g);box(.9,1.05,3.6,5.1,-.5,.5,redM,g);box(1.05,1.1,3.75,4.95,-.38,.38,shroudK,g);disc(g,1,1.1,0,.55,.15,redM,'x');disc(g,1.05,1.1,0,.42,.2,frameK,'x');rod(g,[.7,6.4,-1.1],[.7,6.4,1.1],.2,frameK);[-1,1].forEach(z=>{path(g,[[2.9,.3,z*1.2],[1.1,3.5,z*.75],[.8,3.5,z*.5]],.11,silver);path(g,[[.8,5.2,z*.6],[1.3,4.7,z*1.05],[1.1,3.9,z*.8]],.08,silver);rod(g,[.9,6.3,z],[1.1,5.6,z],.03,frameK);rod(g,[1.1,5.6,z-.2],[1.1,5.6,z+.2],.07,redM)})}
// 11. stair stepper
{const g=unit(.3,4.6);box(.4,2,.1,1.9,-.8,.8,frameK,g);[-1,1].forEach(z=>path(g,[[.3,.1,z],[.7,4.3,z],[2.2,3.9,z],[3.7,3,z],[3.9,.1,z]],.08,frameK));rod(g,[3.9,.12,-1],[3.9,.12,1],.09,frameK);[-.4,.4].forEach((z,i)=>{const s=box(1.9,3.3,1+i*.4,1.15+i*.4,z-.3,z+.3,rubber,g);s.rotation.z=-.1});const c=box(.5,1.3,4.3,4.5,-.8,.8,frameK,g);c.rotation.z=-.5;box(.7,1.1,4.52,4.56,-.4,.4,signW,g).rotation.z=-.5}
// 12. push sled with red posts
{const g=unit(5.8,2.4);[-.9,.9].forEach(x=>{box(x-.12,x+.12,.05,.3,-1.4,2,frameK,g);rod(g,[x,.3,-1],[x,2.4,-1],.12,redM);rod(g,[x,2.4,-1],[x,3.5,-1],.13,frameK)});box(-.9,.9,.2,.4,.4,.8,frameK,g);rod(g,[0,.3,.6],[0,1.7,.6],.13,M(0x5a4030))}

// 13. pull-up rig: blue front posts, black bars back to the wall, two loaded barbells on a black rubber floor
const rigM=M(0x1f4fd0,{metalness:.3,roughness:.4}),plateG=M(0x3c7a5c,{roughness:.7}),plateY=M(0xd9a51e,{roughness:.6}),plateB=M(0x2a5f86,{roughness:.7});
{const g=unit(0,0);box(.3,9,0,.06,50.4,63,rubber,g);
 const posts=[51.4,54.8,58.6,62];posts.forEach(z=>{box(8.4,8.7,.05,9.2,z-.15,z+.15,rigM,g);box(8,9.1,.05,.12,z-.35,z+.35,rigM,g);rod(g,[8.5,9.1,z],[.4,9.1,z],.08,frameK);rod(g,[8.5,7.2,z],[.4,7.2,z],.06,frameK);for(let y=1.2;y<8.8;y+=.5)box(8.7,8.72,y,y+.12,z-.05,z+.05,frameK,g)});
 rod(g,[8.5,9.1,51.2],[8.5,9.1,62.2],.09,frameK);rod(g,[8.5,8.2,51.4],[8.5,8.2,54.8],.07,frameK);rod(g,[8.5,8.2,58.6],[8.5,8.2,62],.07,frameK);
 [[51.4,54.8,plateY],[58.6,62,plateG]].forEach(([a,b,m])=>{const c=(a+b)/2;rod(g,[8.95,4,c-3.3],[8.95,4,c+3.3],.06,silver);[-1,1].forEach(s=>{disc(g,8.95,4,c+s*2.15,.74,.25,m);disc(g,8.95,4,c+s*2.15,.22,.3,frameK)})})}
// plates: leaning along the wall today, on a rack in the upgrade
[[55.2,plateY],[55.6,plateY],[56,plateB],[56.4,plateB],[56.8,plateB],[57.2,plateB],[59.4,plateG],[59.8,plateG]].forEach(([z,m])=>{const g=unit(0,0);B(g);disc(g,1.4,.85,z,.74,.25,m)});
{const g=unit(1.6,57);A(g);box(-.6,.6,0,.2,-2,2,frameK,g);rod(g,[0,.2,-1.9],[0,4.4,-1.9],.12,frameK);rod(g,[0,.2,1.9],[0,4.4,1.9],.12,frameK);[1.1,3.2].forEach((y,i)=>{rod(g,[0,y,-1.9],[0,y,1.9],.1,frameK);[-1.4,-1,-.6,-.2,.2,.6,1,1.4].forEach((z,k)=>disc(g,0,y,z,.74,.24,[plateG,plateB,plateY,plateB][(i*2+(k>>2))%4]))})}
// loose pieces seen in the videos: rolling cart, balance board, balance dome, wedges, leaning boards, foam block
{const g=unit(0,0);B(g);[.3,1.5,2.7].forEach(y=>box(1,2,y,y+.35,32.3,33.7,signW,g));[[1.05,32.35],[1.95,32.35],[1.05,33.65],[1.95,33.65]].forEach(([x,z])=>rod(g,[x,0,z],[x,3,z],.05,signW));
 disc(g,9.6,.2,47.6,.7,.12,plyM,'y');disc(g,9.6,.27,47.6,.2,.04,signW,'y');disc(g,9.6,.35,43.6,1,.45,rubber,'y');
 [56,60].forEach(z=>{box(9.6,10.6,0,.45,z,z+1,M(0x37b9a8),g);box(9.8,10.4,.45,.6,z+.1,z+.9,M(0x7d8083),g)});
 [[27.8,29],[50.1,51.2]].forEach(([a,b])=>{const p=box(.7,.85,0,3,a,b,plyM,g);p.rotation.z=.18});box(5.2,5.6,0,.35,11.4,11.9,plateY,g)}
// block beside the restrooms, same length as the restroom block
box(14,18,0,9,66,D,blackM);box(14,18,9,9.3,66,D,M(0x39e75f,{roughness:.5}));box(18,18.1,0,7,68,71,M(0x2a2d30));box(18.1,18.25,3.3,3.5,70.4,70.7,M(0x999999,{metalness:.8}));
A(decal(wordT,30,5.3,0.86,11,33,'+x',wL));
A(decal(logoT,5,5,0.86,11,51,'+x',wL));
const ladder=(x,z,r)=>{const g=new THREE.Group();const o=M(0xe0592a);[[-1,0],[1,0]].forEach(([dx])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(0.25,11,0.25),o);m.position.set(dx,5.5,0);g.add(m)});for(let y=1;y<11;y+=1.4){const m=new THREE.Mesh(new THREE.BoxGeometry(2,0.15,0.2),o);m.position.set(0,y,0);g.add(m)}g.position.set(x,0,z);g.rotation.y=r;g.rotation.x=-0.12;B(g);scene.add(g)};
ladder(47,17,0);ladder(58,18,1);
// tumble zone: banners, silks, chairs
const bans=[['EMERALD NATIONALS','2ND','#ff5fa2','#ffb347'],['2026','1ST','#14234a','#3a78ff'],['GLOW TOUR','GOLD','#5a1a8a','#e0559b'],['DEEP SOUTH SPIRIT','GOLD','#103b2a','#35c46a'],['WSA','1ST','#0d2a6b','#3a78ff']];
bans.forEach((b,i)=>{const t=banner(b[0],b[1],b[2],b[3]);const z=19+i*6.6;
 B(decal(t,5,6.3,W-0.85,6.5+[0,1.4,-0.5,1.9,0.3][i],z+[0,-0.8,0.6,0,1.1][i],'-x',wR));
 A(decal(t,5.4,6.8,W-0.85,7.4,z,'-x',wR))});
A(decal(champT,30,4,W-0.85,12.9,32.2,'-x',wR));A(box(W-1.1,W-0.8,3.4,3.7,16,48.5,new THREE.MeshBasicMaterial({color:G}),wR));
const silkG=M(0x1f6b4f,{side:THREE.DoubleSide}),strapG=M(0x6fd34a,{side:THREE.DoubleSide}),silkP=M(0x8b3fd8,{side:THREE.DoubleSide});
// today: dark green silk + light green strap; upgraded: green and purple pair
[[70,20,silkG,B,0.6],[71.4,20.4,strapG,B,0.2],[70,20,silkG,A,0.6],[71.4,20.4,silkP,A,0.6]].forEach(([x,z,mat,f,r])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(0.25,r,roofY(x)-3.5,8),mat);m.position.set(x,(roofY(x)-3.5)/2+2.5,z);f(m);scene.add(m)});
[[77,20,0xd83a3a],[77,23,0x2457d6],[77,26,0x2457d6],[77,29,0xd83a3a]].forEach(([x,z,c])=>B(box(x,x+2,0,3,z,z+2,M(c))));
box(64,70,0.25,2.6,66,69,M(0x1a1a1a,{roughness:.4}));
// parent viewing room: front-left section of the front block, window onto the gym
box(12,22,0,3,16,16.5,block);box(12,22,8,10,16,16.5,block);box(11.5,12,0,10,0,3.6,block);box(11.5,12,0,10,12,12.4,block);box(11.5,12,0,10,15.4,16,block);box(11.5,12,7.2,10,12.4,15.4,block);box(11.5,12,0,3.6,3.6,12,block);box(11.5,12,7.6,10,3.6,12,block);
// side door onto the bay-door side, next to the bar stools
box(11.45,12.05,0,7.2,12.4,15.4,M(0x2a2d30));box(12.05,12.2,3.3,3.5,12.7,13,M(0x999999,{metalness:.8}));
box(11.6,11.9,3.6,7.6,3.6,12,new THREE.MeshStandardMaterial({color:0x0a1a14,roughness:.1,metalness:.6,transparent:true,opacity:.35}));
// study ledge under the side window (bar height), 4 bar stools
box(12,13.7,3.4,3.6,3.6,12,M(0x111111));A(box(12,13.7,3.25,3.4,3.6,12,new THREE.MeshBasicMaterial({color:G})));
[4.6,6.7,8.8,10.9].forEach(z=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,2.6,8),M(0x777777,{metalness:.6}));p.position.set(14.6,1.3,z);scene.add(p);const b=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,0.1,16),M(0x777777,{metalness:.6}));b.position.set(14.6,0.05,z);scene.add(b);const s=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.75,0.25,16),M(0x161616));s.position.set(14.6,2.7,z);scene.add(s)});
box(12.5,21.5,3,8,16.15,16.3,new THREE.MeshStandardMaterial({color:0x0a1a14,roughness:.1,metalness:.6,transparent:true,opacity:.35}));
[[12.5,17],[17,21.5]].forEach(([a,b])=>decal(blindsT,b-a,5,(a+b)/2,5.5,16.05,'+z',B(new THREE.Group())));
scene.add(...onlyB.filter(o=>o.isGroup&&!o.parent));
// couch facing the gym window, coffee table in front (today: grey couch, wood table; upgraded: black with green piping)
const couch=(c,t,f)=>{f(box(16.5,24.2,0,1.6,0.2,3.4,M(c)));f(box(16.5,24.2,0,3.2,0.2,1.4,M(c)));f(box(16.5,17.5,0,2.4,0.2,3.4,M(c)));f(box(23.2,24.2,0,2.4,0.2,3.4,M(c)));f(box(18.1,22.6,1.5,1.7,4.6,6.6,M(t)));[[18.3,4.8],[22.1,4.8],[18.3,6.1],[22.1,6.1]].forEach(([x,z])=>f(box(x,x+0.3,0,1.5,z,z+0.3,M(t))))};
couch(0x6b6f75,0x8a6a48,B);couch(0x0e0f10,0x0c0d0e,A);A(box(16.5,24.2,1.6,1.7,3.35,3.45,new THREE.MeshBasicMaterial({color:G})));
A(box(12.5,21.5,2.8,3,15.6,16,new THREE.MeshBasicMaterial({color:G})));


// today, from Dec 22 photos
const todayCyl=(rt,rb,h,x,y,z,c,rx=0)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,20),M(c));m.position.set(x,y,z);m.rotation.x=rx;B(m);scene.add(m);return m};
// fridge, trash can and cubbies against the end of the office block, by the front-right roll-up door
B(box(63.1,65.4,0,5.6,10,12.4,M(0xf2f2ea)));B(box(63.1,64.6,0,3.2,4,9.6,M(0x161616)));todayCyl(0.9,0.8,2.6,64.4,1.3,13.6,0x1a1a1a);
// front-right corner: blue carpet to the wall, stacked mats, air ring, ladder, panel, hanging heater
box(63,W,0,0.25,0.1,16.2,blueM);
B(box(69,73,0,4,1,2.6,M(0xe0559b)));B(box(73.4,79,0,2.2,1.5,6,M(0x2257c9)));B(box(73.4,79,2.2,3.4,1.5,6,M(0xe0559b)));B(box(66,68.5,0,2.4,4,6,M(0x111111)));
todayCyl(2.2,2.2,1.4,72,0.95,11,0xe0559b);B(box(69,70.6,4,7,0.2,0.5,M(0x9a9a9a)));
B(box(66,69.5,11,12.2,1.2,2.6,M(0x8a8a8a)));
ladder(75.8,3.5,0.4);
// right wall: cheese mats, kid chair, rope, wall fans
todayCyl(1.4,1.4,3,78,1.4,17.2,0x8a8d90,Math.PI/2);todayCyl(1.4,1.4,3,75,1.4,17.2,0x8a8d90,Math.PI/2);
B(box(77.3,78.5,0,2,31.5,32.7,M(0x5ccf3a)));todayCyl(1.2,1.2,0.6,77,0.3,35,0x7a6a4a);
[18,34,46].forEach(z=>todayCyl(1.3,1.3,0.5,W-0.9,10,z,0x111111,0).rotation.z=Math.PI/2);
// tumble zone floor: air tracks, panel mats, block
const trackV=M(0xeee6d6,{roughness:.6}),trackT=M(0xbfd8cf,{roughness:.6});
[[69,24,0.9,trackV],[66.5,56,0,trackT],[70.5,56,0,trackT],[74.5,56,0.05,trackP]].forEach(t=>{const m=B(box(-1.65,1.65,0,0.7,-10,10,t[3]));m.position.set(t[0],0.35,t[1]);m.rotation.y=t[2];scene.add(m)});
B(box(64,68,0.25,0.9,30,36,M(0x8a8d90)));B(box(68.4,72.4,0.25,0.9,30,36,M(0x8a8d90)));B(box(72.8,75.8,0.25,2.2,31,34,M(0x6f7276)));B(box(68,72,0.25,3,27,29.5,M(0xd8d8d4)));
// back-right corner: power tower in front of the roll-up door, balance pods
B(box(69,69.3,0,7.5,72.5,72.8,M(0x111111)));B(box(72,72.3,0,7.5,72.5,72.8,M(0x111111)));B(box(69,69.3,0,7.5,75,75.3,M(0x111111)));B(box(72,72.3,0,7.5,75,75.3,M(0x111111)));B(box(69,72.3,7.2,7.5,72.5,75.3,M(0x111111)));
todayCyl(0.6,0.6,1.8,78.5,0.9,56,0xe0559b);todayCyl(0.6,0.6,1.8,78.5,0.9,54,0xe0559b);
// back wall: step stool, dehumidifier, evaporative cooler
B(box(50.5,52,0,2.4,D-1.4,D-0.3,M(0xf4f4f4)));B(box(47.2,48.6,0,2.4,D-1.2,D-0.2,M(0xf4f4f4)));B(box(32.5,34.5,0,3,D-1.6,D-0.2,M(0xf4f4f4)));
// strength row: plyo boxes along the turf edge
[[52,0xb98a52],[56,0x161616],[60,0xb98a52],[64,0x161616]].forEach(([z,c])=>B(box(12.4,14.4,0,2.5,z,z+2,M(c))));
// before: fan + chairs
const drum=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,1,24),M(0x111111));drum.rotation.x=Math.PI/2;drum.position.set(30,2.4,17.5);B(drum);scene.add(drum);
B(box(24,26,0,4,16.6,18.6,M(0x222222)));


  // ---- end of the concept model ----
  removed.forEach(o => o.parent && o.parent.remove(o));
  const out = new THREE.Group();
  // bake every still part into one mesh per material and wall group, so the whole gym draws in a few dozen calls
  const bake = (grp, skip) => {
    const by = new Map(), res = new THREE.Group(); grp.updateMatrixWorld(true);
    const walk = (o) => { if (skip.includes(o)) return; if (o.isMesh) { const multi = Array.isArray(o.material); if (multi) { const c = o.clone(); c.matrix.copy(o.matrixWorld); c.matrix.decompose(c.position, c.quaternion, c.scale); c.receiveShadow = true; res.add(c); } else { const k = matKey(o.material); if (!by.has(k)) by.set(k, { m: o.material, list: [] }); by.get(k).list.push(o); } } o.children.forEach(walk); };
    grp.children.forEach(walk);
    for (const { m, list } of by.values()) {
      const P = [], N = [], U = [];
      for (const o of list) { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld); for (const [arr, name] of [[P, 'position'], [N, 'normal'], [U, 'uv']]) { const a = g.attributes[name].array; for (let i = 0; i < a.length; i++) arr.push(a[i]); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      const me = new THREE.Mesh(g, m); me.castShadow = false; me.receiveShadow = !m.isMeshBasicMaterial; res.add(me);
    }
    return res;
  };
  const matKey = (m) => [m.type, m.color.getHexString(), m.map ? m.map.uuid : '', m.roughness, m.metalness, m.emissive ? m.emissive.getHexString() + m.emissiveIntensity : '', m.transparent, m.opacity, m.side].join('|');
  const walls = { front: wF, back: wB, left: wL, right: wR, ceil, strength: wS }, parts = {};
  out.add(bake(scene, Object.values(walls)));
  for (const k in walls) { parts[k] = bake(walls[k], []); out.add(parts[k]); }
  // the athlete's spot: mid spring floor (its top is 0.35 ft up), or the turf beside the strength row
  const at = weights ? [11, 0.15, 36] : [39, 0.35, 47];
  out.scale.setScalar(FT); out.position.set(-at[0] * FT, -at[1] * FT - 0.001, -at[2] * FT);
  /** Hide whatever stands between an outside camera and the athletes. Called every frame with the camera position. */
  out.userData.look = (cam) => {
    const x = (cam.x - out.position.x) / FT, y = (cam.y - out.position.y) / FT, z = (cam.z - out.position.z) / FT;
    parts.front.visible = z > 0; parts.back.visible = z < D; parts.left.visible = x > 0.5; parts.right.visible = x < W - 1.2; parts.ceil.visible = y < 14.5;
    parts.strength.visible = x > 9.5;
  };
  if (document.fonts && document.fonts.load) Promise.all(['800 60px "Saira Condensed"', 'italic 800 60px "Saira Condensed"', '80px "Kaushan Script"'].map(f => document.fonts.load(f))).then(() => texs.forEach(t => t.redraw())).catch(() => {});
  return cache[key] = out;
}
