// Uniform and bow designer: a drawer from the top bar that dresses every cheer athlete in the lab (the ones that
// wear a bow) in a team's colours. "Practice wear" leaves each sim's own outfits. Teams are kept in this browser.
//
//   initUniform({ SpecScene, reload })   reload() redraws the current sim with SpecScene.team applied

const KEY = 'cs.uniform.v1';
const DEFAULT = { shirt: '#0f1a2e', pants: '#0f1a2e', trim: '#39ff6a', bow: '#39ff6a', skirt: true, mark: 'CS', markColor: '#39ff6a', logo: null };
const SWATCHES = ['#0f1a2e', '#111111', '#f4f4f0', '#2f6bff', '#1b3fa6', '#39ff6a', '#0e7a3e', '#c8102e', '#7a1f2b', '#6b2fb3', '#ff4fa3', '#00a6a6', '#f2b517', '#c0c4cc', '#ff7a1a'];
const PARTS = [['shirt', 'Top'], ['pants', 'Skirt and shorts'], ['trim', 'Skirt trim'], ['bow', 'Bow']];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const okHex = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && Array.isArray(v.teams)) return { active: typeof v.active === 'number' ? v.active : -1, teams: v.teams.filter(t => t && typeof t.name === 'string').map(t => ({ ...DEFAULT, ...t, logo: typeof t.logo === 'string' && t.logo.startsWith('data:image/') ? t.logo : null })) };
  } catch { }
  return { active: -1, teams: [{ name: 'Cheer Society', ...DEFAULT }, { name: 'Storm Surge', ...DEFAULT, mark: 'SS' }, { name: 'Lady Lightning', ...DEFAULT, mark: 'LL' }] };
}
function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } }
// the emblem is drawn once per change into a canvas the 3D figure prints on its chest: an uploaded logo, else the letters
const logoImgs = new Map();
function emblemCanvas(t, onReady) {
  if (!t.logo && !(t.mark || '').trim()) return null;
  const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d');
  if (t.logo) {
    let img = logoImgs.get(t.logo);
    if (!img) { img = new Image(); img.onload = () => onReady && onReady(); img.src = t.logo; logoImgs.set(t.logo, img); }
    if (img.complete && img.naturalWidth) { const k = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight) * 0.96, w = img.naturalWidth * k, h = img.naturalHeight * k; g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h); }
    return c;
  }
  const txt = t.mark.trim().toUpperCase().slice(0, 4); let size = 230; g.textAlign = 'center'; g.textBaseline = 'middle';
  do { g.font = `400 ${size}px Anton, Impact, "Arial Narrow", sans-serif`; size -= 8; } while (g.measureText(txt).width > c.width * 0.92 && size > 40);
  g.lineJoin = 'round'; g.lineWidth = Math.max(6, size * 0.06); g.strokeStyle = t.markColor === t.shirt ? '#ffffff' : 'rgba(0,0,0,.35)'; g.strokeText(txt, c.width / 2, c.height / 2 + size * 0.04);
  g.fillStyle = t.markColor; g.fillText(txt, c.width / 2, c.height / 2 + size * 0.04);
  return c;
}
let redraw = null;
const toTeam = t => ({ shirt: parseInt(t.shirt.slice(1), 16), pants: parseInt(t.pants.slice(1), 16), trim: parseInt(t.trim.slice(1), 16), bow: parseInt(t.bow.slice(1), 16), skirt: !!t.skirt, emblem: emblemCanvas(t, () => redraw && redraw()) });
// a picked logo is shrunk to a small PNG before it is kept, so it fits in this browser's storage
function shrinkLogo(file) {
  return new Promise((res, rej) => { const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, 384 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/png')); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('That file is not an image this browser can read.')); }; img.src = url; });
}

const CSS = `
.unibtn{display:inline-flex;align-items:center;gap:6px;flex:none;margin-left:6px;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:7px 11px;font:600 14px/1 var(--f-body);cursor:pointer}
.unibtn:hover{border-color:var(--cs-green,#39ff6a)}
.unibtn i{width:14px;height:14px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
.unidr{position:fixed;top:0;right:0;bottom:0;z-index:50;width:min(380px,100vw);background:var(--panel);color:var(--ink);border-left:1px solid var(--line);box-shadow:-12px 0 40px rgba(0,0,0,.35);padding:18px 18px calc(18px + env(safe-area-inset-bottom));overflow:auto;display:flex;flex-direction:column;gap:16px;transform:translateX(105%);transition:transform .25s ease}
.unidr.open{transform:none}
.unidr header{display:flex;align-items:center;justify-content:space-between;gap:10px}
.unidr h2{font-family:Anton,var(--f-display),sans-serif;font-weight:400;text-transform:uppercase;font-size:26px;letter-spacing:.01em}
.unidr .x{border:0;background:var(--panel2);color:var(--ink);width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer}
.unidr .note{font-size:14px;color:var(--muted)}
.uteams{display:flex;flex-wrap:wrap;gap:6px}
.uteams button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:999px;padding:7px 12px;font:600 13px/1 var(--f-body);cursor:pointer}
.uteams button[aria-pressed="true"]{background:var(--cs-green,#39ff6a);color:#08120b;border-color:transparent}
.upart{display:grid;gap:8px}
.upart h3{font:600 13px/1 var(--f-body);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.usw{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
.usw button{width:30px;height:30px;border-radius:50%;border:2px solid transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);cursor:pointer;padding:0}
.usw button[aria-pressed="true"]{border-color:var(--ink);outline:2px solid var(--panel);outline-offset:-4px}
.usw label{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted);cursor:pointer}
.usw input[type=color]{width:30px;height:30px;border:0;padding:0;background:none;cursor:pointer}
.useg{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;width:fit-content}
.useg button{border:0;background:none;color:var(--ink);padding:8px 14px;font:600 13px/1 var(--f-body);cursor:pointer}
.useg button[aria-pressed="true"]{background:var(--ink);color:var(--panel)}
.urow{display:flex;gap:8px;flex-wrap:wrap}
.urow input[type=text]{flex:1;min-width:0;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--ink);padding:8px 10px;font:500 14px/1.2 var(--f-body)}
.urow button,.ufile{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:8px 12px;font:600 13px/1 var(--f-body);cursor:pointer;display:inline-flex;align-items:center}
.ufile input{position:absolute;width:1px;height:1px;opacity:0}
.ufile:focus-within{outline:3px solid var(--click);outline-offset:2px}
`;

export function initUniform({ SpecScene, reload }) {
  const st = load();
  const st2 = document.createElement('style'); st2.textContent = CSS; document.head.append(st2);
  const apply = () => { const t = st.teams[st.active]; SpecScene.team = t ? toTeam(t) : null; save(st); reload(); sync(); };
  redraw = apply; // a logo finishes loading after the first draw
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (st.teams[st.active]) apply(); }); // letters drawn before the font arrived get redrawn in it
  SpecScene.team = st.teams[st.active] ? toTeam(st.teams[st.active]) : null;

  const btn = el('button', 'unibtn'); btn.type = 'button'; btn.setAttribute('aria-haspopup', 'dialog');
  const dot = el('i'); btn.append(dot, el('span', null, 'Uniform'));
  const bar = document.querySelector('.appbar'); (bar || document.body).append(btn);

  const dr = el('aside', 'unidr'); dr.setAttribute('aria-label', 'Uniform and bow designer'); dr.setAttribute('aria-hidden', 'true'); document.body.append(dr);
  const open = v => { dr.classList.toggle('open', v); dr.setAttribute('aria-hidden', String(!v)); btn.setAttribute('aria-expanded', String(v)); if (v) render(); };
  btn.onclick = () => open(!dr.classList.contains('open'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && dr.classList.contains('open')) open(false); });

  function sync() { const t = st.teams[st.active]; dot.style.background = t ? `linear-gradient(135deg, ${t.shirt} 50%, ${t.bow} 50%)` : 'var(--muted)'; btn.title = t ? `Uniform: ${t.name}` : 'Uniform: practice wear'; }
  function render() {
    dr.textContent = '';
    const h = el('header'), x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = () => open(false);
    h.append(el('h2', null, 'Uniform & bow'), x); dr.append(h);
    dr.append(el('p', 'note', 'Dress every cheer athlete in the lab in your team\'s colours. It changes the sim on screen right away and stays set in this browser.'));
    const teams = el('div', 'uteams');
    const tb = (label, i) => { const b = el('button', null, label); b.type = 'button'; b.setAttribute('aria-pressed', String(st.active === i)); b.onclick = () => { st.active = i; apply(); render(); }; return b; };
    teams.append(tb('Practice wear', -1)); st.teams.forEach((t, i) => teams.append(tb(t.name, i))); dr.append(teams);
    const t = st.teams[st.active];
    if (!t) { dr.append(el('p', 'note', 'Practice wear keeps each sim\'s own outfits. Pick a team to dress everyone alike.')); }
    else {
      const nm = el('div', 'urow'), inp = el('input'); inp.type = 'text'; inp.value = t.name; inp.maxLength = 32; inp.setAttribute('aria-label', 'Team name');
      inp.onchange = () => { t.name = inp.value.trim().slice(0, 32) || t.name; save(st); render(); sync(); };
      nm.append(inp); dr.append(nm);
      const seg = el('div', 'useg'); for (const [v, l] of [[true, 'Skirt'], [false, 'Shorts']]) { const b = el('button', null, l); b.type = 'button'; b.setAttribute('aria-pressed', String(!!t.skirt === v)); b.onclick = () => { t.skirt = v; apply(); render(); }; seg.append(b); }
      const bottom = el('div', 'upart'); bottom.append(el('h3', null, 'Bottom'), seg); dr.append(bottom);
      for (const [k, label] of PARTS) {
        if (k === 'trim' && !t.skirt) continue;
        const part = el('div', 'upart'), sw = el('div', 'usw'); part.append(el('h3', null, label));
        for (const c of SWATCHES) { const b = el('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `${label} ${c}`); b.setAttribute('aria-pressed', String(t[k].toLowerCase() === c)); b.onclick = () => { t[k] = c; apply(); render(); }; sw.append(b); }
        const lab = el('label'), ci = el('input'); ci.type = 'color'; ci.value = t[k]; ci.oninput = () => { if (okHex(ci.value)) { t[k] = ci.value; apply(); } }; ci.onchange = () => render(); lab.append(ci, document.createTextNode('Custom')); sw.append(lab);
        part.append(sw); dr.append(part);
      }
      // emblem: letters in a colour, or an uploaded logo
      const em = el('div', 'upart'); em.append(el('h3', null, 'Emblem on the top'));
      const er = el('div', 'urow'), mk = el('input'); mk.type = 'text'; mk.maxLength = 4; mk.value = t.mark || ''; mk.placeholder = 'Letters, e.g. CS'; mk.setAttribute('aria-label', 'Emblem letters');
      mk.oninput = () => { t.mark = mk.value.slice(0, 4); apply(); };
      const up = el('label', 'ufile'), fi = el('input'); fi.type = 'file'; fi.accept = 'image/png,image/jpeg,image/webp,image/svg+xml'; up.append(fi, document.createTextNode(t.logo ? 'Change logo' : 'Upload logo'));
      fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; try { t.logo = await shrinkLogo(f); apply(); render(); } catch (e) { msg.textContent = e.message; } };
      er.append(mk, up);
      if (t.logo) { const rm = el('button', null, 'Remove logo'); rm.type = 'button'; rm.onclick = () => { t.logo = null; apply(); render(); }; er.append(rm); }
      const msg = el('p', 'note'); msg.textContent = t.logo ? 'Your logo is printed on the chest. Remove it to use letters instead.' : 'Up to 4 letters, or upload your logo (a PNG with a clear background looks best).';
      em.append(er, msg);
      if (!t.logo) { const sw = el('div', 'usw'); for (const c of SWATCHES) { const b = el('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `Emblem ${c}`); b.setAttribute('aria-pressed', String((t.markColor || '').toLowerCase() === c)); b.onclick = () => { t.markColor = c; apply(); render(); }; sw.append(b); } em.append(sw); }
      dr.append(em);
      const acts = el('div', 'urow');
      const reset = el('button', null, 'Reset colours'); reset.type = 'button'; reset.onclick = () => { Object.assign(t, DEFAULT); apply(); render(); };
      const del = el('button', null, 'Remove team'); del.type = 'button'; del.onclick = () => { st.teams.splice(st.active, 1); st.active = -1; apply(); render(); };
      acts.append(reset, del); dr.append(acts);
    }
    const add = el('div', 'urow'), ni = el('input'); ni.type = 'text'; ni.placeholder = 'New team name'; ni.maxLength = 32; ni.setAttribute('aria-label', 'New team name');
    const ab = el('button', null, 'Add team'); ab.type = 'button'; ab.onclick = () => { const n = ni.value.trim().slice(0, 32); if (!n) { ni.focus(); return; } st.teams.push({ name: n, ...DEFAULT, mark: n.split(/\s+/).map(w => w[0] || '').join('').toUpperCase().slice(0, 3) }); st.active = st.teams.length - 1; apply(); render(); };
    add.append(ni, ab); dr.append(add);
  }
  sync();
}
