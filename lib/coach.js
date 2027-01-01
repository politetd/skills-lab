// Coach view: an explainer drawn over the 3D view, like a coach's slow-motion breakdown.
// A phase card (PHASE 02 / 07, the phase name, the coach's line with key words highlighted, a progress bar),
// a skeleton line with joint dots, a tag pinned to the key joint, and curved arrows showing where a body part
// is about to go. Everything is projected from the live 3D figure every frame, so it follows any camera angle.
import { COACH, autoPhases } from '../sims/cheer/coach.js';
import { fixFor } from '../sims/cheer/fixes.js';

const NS = 'http://www.w3.org/2000/svg', RED = '#ff3b5c';
const svgEl = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

// On a phone the 3D view is small, so its buttons (background, Learn it, Coach view) sit in a row above it instead of on top of it.
export function viewBar(slot) {
  if (!window.matchMedia('(max-width: 999px)').matches) return slot;
  let b = slot.previousElementSibling;
  if (!b || !b.classList.contains('viewbar')) { b = document.createElement('div'); b.className = 'viewbar'; slot.before(b); }
  return b;
}
export function initCoach({ stage, spec, clock, THREE }) {
  let on = false; try { on = localStorage.getItem('cs.coach') === '1'; } catch (e) {}
  let phases = null, specRef = null, id = null, cur = -1, paths = {}, slot = null, svg = null, card = null, btn = null, wasSpeed = null, target = null;
  const V = () => new THREE.Vector3();

  function mount(newSlot) {
    if (slot === newSlot && svg && svg.isConnected) return;
    if (card && card.isConnected) card.remove();
    slot = newSlot;
    svg = svgEl('svg', { class: 'coachsvg', 'aria-hidden': 'true' });
    const defs = svgEl('defs'), mk = svgEl('marker', { id: 'coachHead', viewBox: '0 0 10 10', refX: '7', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
    mk.append(svgEl('path', { d: 'M0,0 L10,5 L0,10 z', fill: RED })); defs.append(mk); svg.append(defs);
    card = document.createElement('div'); card.className = 'coachcard'; card.setAttribute('aria-live', 'polite');
    // on a phone the view is small: the card goes under the 3D view instead of over it
    const narrow = window.matchMedia('(max-width: 999px)').matches;
    slot.append(svg); if (narrow) { card.classList.add('below'); slot.after(card); } else slot.append(card);
    if (btn) btn.remove();
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'coachbtn'; btn.textContent = 'Coach view';
    btn.onclick = () => set(!on); viewBar(slot).append(btn);
    reflect();
  }
  function reflect() {
    if (!slot) return;
    slot.classList.toggle('coaching', on); btn && btn.setAttribute('aria-pressed', String(on));
    if (svg) svg.style.display = on ? '' : 'none'; if (card) card.style.display = on ? '' : 'none';
  }
  function set(v) {
    on = v; try { localStorage.setItem('cs.coach', on ? '1' : '0'); } catch (e) {}
    // coach view plays at half speed so the explanations can be read; back to the viewer's speed when it closes
    if (on) { wasSpeed = clock.speed; if (clock.speed > 0.5) clock.setSpeed(0.5); } else if (wasSpeed != null) { clock.setSpeed(wasSpeed); wasSpeed = null; }
    target = null; reflect(); cur = -1; if (on) goFix(0); update(true);
  }
  // Coach view stops on each correction and waits: most phases last well under a second, too short to read while it plays
  function holdAt(k) { const p = phases[k], end = k + 1 < phases.length ? phases[k + 1].t : spec.spec.duration, t = p.at ?? p.t + Math.min(0.2, (end - p.t) * 0.35); return Math.max(p.t, Math.min(t, end - 0.01)); }
  function goFix(k) { if (!phases || !phases[k] || !spec.spec) return; target = null; clock.pause(); clock.seek(holdAt(k)); }
  function nextFix() { if (cur + 1 >= phases.length) return goFix(0); const to = holdAt(cur + 1); if (clock.t >= to) return goFix(cur + 1); target = to; if (clock.speed > 0.5) clock.setSpeed(0.5); clock.play(); }
  const act = (txt, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (cls) b.className = cls; b.onclick = fn; return b; };

  // where a joint goes over the next part of the phase: sample the sim ahead, then put the pose back
  function samplePaths(ph, t0, t1) {
    const out = {}, names = ph.arrows || [], n = 14, end = Math.min(t1, t0 + 0.5);
    if (!names.length || end - t0 < 0.05) return out;
    names.forEach(j => out[j] = []);
    for (let i = 0; i <= n; i++) { const t = t0 + (end - t0) * i / n; spec.update(t); spec.fig.root.updateMatrixWorld(true);
      for (const j of names) { const o = spec.fig.j[j]; if (o) out[j].push(o.getWorldPosition(V())); } }
    spec.update(clock.t);
    return out;
  }
  function phaseAt(t) { let k = 0; for (let i = 0; i < phases.length; i++) if (t >= phases[i].t - 1e-3) k = i; return k; }

  function update(force) {
    if (!on || !slot || !spec.spec || !phases) return;
    const t = clock.t, k = phaseAt(t);
    if (k !== cur || force) {
      cur = k; const ph = phases[k], t1 = k + 1 < phases.length ? phases[k + 1].t : spec.spec.duration;
      paths = samplePaths(ph, ph.t, t1);
      card.textContent = '';
      const top = document.createElement('div'); top.className = 'coachtop';
      top.append(span('coachnum', `CORRECTION ${String(k + 1).padStart(2, '0')} / ${String(phases.length).padStart(2, '0')}`), span('coachbrand', '// CHEER SOCIETY'));
      const bar = document.createElement('div'); bar.className = 'coachbar';
      phases.forEach((_, i) => { const s = document.createElement('i'); if (i <= k) s.className = 'on'; bar.append(s); });
      const say = document.createElement('p'); say.className = 'coachsay';
      String(ph.say || '').split(/(\*[^*]+\*)/).forEach(part => { if (!part) return; if (part.startsWith('*')) say.append(span('hl', part.slice(1, -1))); else say.append(document.createTextNode(part)); });
      // Coach view corrects: the common mistake in this phase, then the fix. (Learn it is the one that teaches the steps.)
      const fix = document.createElement('div'); fix.className = 'coachfix';
      if (ph.wrong && ph.right) { const w = span('coachwrong', ph.wrong), r = span('coachright', ph.right); w.prepend(span('coachtag', 'Common mistake')); r.prepend(span('coachtag', 'The fix')); fix.append(w, r); }
      else { say.prepend(span('coachtag', 'Coach check')); fix.append(say); }
      const row = document.createElement('div'); row.className = 'lessonrow'; if (k) row.append(act('Back', () => goFix(k - 1)));
      if (phases.length > 1) row.append(act(k + 1 < phases.length ? 'Next fix' : 'Start over', nextFix, 'main'));
      card.append(bar, top, span('coachname', ph.name.toUpperCase()), fix, row, span('coachfine', 'Learn every skill with a qualified coach and proper spotting.'));
    }
    draw();
  }
  const span = (c, txt) => { const s = document.createElement('span'); s.className = c; s.textContent = txt; return s; };

  function draw() {
    const ph = phases[cur], cvs = stage.renderer.domElement, cr = cvs.getBoundingClientRect(), sr = slot.getBoundingClientRect();
    if (!cr.width) return;
    svg.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`);
    const cam = stage.camera, ox = cr.left - sr.left, oy = cr.top - sr.top;
    const proj = p => { const v = p.clone().project(cam); return v.z > 1 ? null : [ox + (v.x + 1) / 2 * cr.width, oy + (1 - v.y) / 2 * cr.height]; };
    const jp = j => { const o = spec.fig.j[j]; return o ? proj(o.getWorldPosition(V())) : null; };
    while (svg.childNodes.length > 1) svg.lastChild.remove();
    // skeleton line with joint dots
    const bones = (ph.bones || []).map(jp).filter(Boolean);
    if (bones.length > 1) { svg.append(svgEl('polyline', { points: bones.map(p => p.join(',')).join(' '), fill: 'none', stroke: 'rgba(255,255,255,0.9)', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }));
      bones.forEach(p => svg.append(svgEl('circle', { cx: p[0], cy: p[1], r: 4.2, fill: '#fff', stroke: 'rgba(0,0,0,0.35)', 'stroke-width': 1 }))); }
    // curved arrows along where each joint is heading, set a little off the body so they don't cover it
    const c = jp('pelvis');
    for (const j in paths) {
      let pts = paths[j].map(proj).filter(Boolean); if (pts.length < 3) continue;
      const len = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); if (len < 18) continue;
      if (c) pts = pts.map(p => { const dx = p[0] - c[0], dy = p[1] - c[1], d = Math.hypot(dx, dy) || 1, k = Math.min(16, d * 0.25); return [p[0] + dx / d * k, p[1] + dy / d * k]; });
      for (let pass = 0; pass < 3; pass++) pts = pts.map((p, i) => i === 0 || i === pts.length - 1 ? p : [(pts[i - 1][0] + 2 * p[0] + pts[i + 1][0]) / 4, (pts[i - 1][1] + 2 * p[1] + pts[i + 1][1]) / 4]);
      // a smooth curve through the midpoints
      let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`; }
      d += ` L${pts[pts.length - 1][0].toFixed(1)},${pts[pts.length - 1][1].toFixed(1)}`;
      svg.append(svgEl('path', { d, fill: 'none', stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.append(svgEl('path', { d, fill: 'none', stroke: RED, 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'marker-end': 'url(#coachHead)' }));
    }
    // the tag on the key joint, with a leader line out to the side
    if (ph.label) { const p = jp(ph.label.joint); if (p) {
      const right = !c || p[0] >= c[0] - 4, bx = p[0] + (right ? 70 : -70), by = p[1] + 46;
      svg.append(svgEl('circle', { cx: p[0], cy: p[1], r: 6, fill: RED, stroke: '#fff', 'stroke-width': 2 }));
      svg.append(svgEl('polyline', { points: `${p[0]},${p[1]} ${p[0]},${by} ${bx},${by}`, fill: 'none', stroke: 'rgba(255,255,255,0.9)', 'stroke-width': 1.4 }));
      const txt = ph.label.text, w = 14 + txt.length * 7.9, x = Math.max(6, Math.min(sr.width - w - 6, right ? bx : bx - w));
      svg.append(svgEl('rect', { x, y: by - 12, width: w, height: 24, rx: 3, fill: '#111318', stroke: 'rgba(255,255,255,0.25)' }));
      const tx = svgEl('text', { x: x + w / 2, y: by + 4.5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 12, 'font-weight': 700, 'font-family': 'Barlow, Inter, Arial, sans-serif', 'letter-spacing': '0.04em' }); tx.textContent = txt; svg.append(tx);
    } }
  }

  stage.onFrame(() => { if (on && phases) draw(); });
  clock.on(() => { if (!on || !phases) return; if (target != null && clock.t >= target - 1e-3) { const t = target; target = null; clock.pause(); clock.seek(t); } update(false); });

  return {
    /** Call when a sim is shown: the slot holding its 3D view, its id and its spec. */
    show(newSlot, simId, s) {
      mount(newSlot); const fresh = specRef !== s || id !== simId;
      if (specRef !== s || id !== simId) { specRef = s; id = simId; const kind = /^m-|^motions/.test(simId) ? 'motion' : (s.partners && s.partners.length) ? 'group' : 'solo';
        phases = (COACH[simId] || autoPhases(s)).filter(p => p.t <= s.duration).map(p => (p.wrong && p.right ? p : { ...p, ...(fixFor(p.name, kind) || {}) })); cur = -1; }
      reflect(); if (on) { if (clock.speed > 0.5) { wasSpeed = wasSpeed ?? clock.speed; clock.setSpeed(0.5); } if (fresh) goFix(0); update(true); }
    },
    get on() { return on; },
    set,
  };
}
