// Learn it: a guided lesson over the 3D view. The skill plays in slow motion one step at a time; each step stops on its
// moment with one big cue and a step bar, rings mark where the hands and feet meet the floor, and a trail follows the
// hand or foot that matters. It ends with the whole skill at full speed. Lessons are written in sims/cheer/lessons.js.
import { LESSONS } from '../sims/cheer/lessons.js';
import { viewBar } from './coach.js';

const NS = 'http://www.w3.org/2000/svg', GREEN = '#39ff6a', SLOW = 0.35, HOLD = 3.4, TRAIL = 0.5;
const svgEl = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const div = (c, txt) => { const d = document.createElement('div'); d.className = c; if (txt != null) d.textContent = txt; return d; };

const SHOW = /^(\d+\.?\s+)?(step in|high v|clasp|clean|hit again|finish|motions)$/i; // performance extras around the skill: not lesson steps
const sentences = s => String(s || '').match(/[^.!?]+[.!?]+(\s|$)/g) || [String(s || '')];
/** A lesson for any skill, made from its own key moments: up to six steps, each with the first line of its coaching note. */
export function autoLesson(spec) {
  let ms = (spec.moments || []).filter(m => m.t > 0.02 && m.t < spec.duration - 0.02).sort((a, b) => a.t - b.t);
  const core = ms.filter(m => !SHOW.test(m.label)); if (core.length >= 2) ms = core;
  ms = ms.filter((m, i) => !i || m.t - ms[i - 1].t > 0.08);
  if (ms.length > 6) { const key = ms.filter(m => m.key); ms = key.length >= 3 && key.length <= 6 ? key : Array.from({ length: 6 }, (_, i) => ms[Math.round(i * (ms.length - 1) / 5)]); }
  if (ms.length < 2) return null;
  return { auto: true, from: Math.max(0, ms[0].t - 0.6), steps: ms.map(m => {
    const ss = sentences(m.note).map(x => x.trim()).filter(Boolean); let cue = ss[0] || ''; if (cue.length < 48 && ss[1] && cue.length + ss[1].length < 120) cue += ' ' + ss[1];
    return { t: m.t, name: m.label.replace(/^\d+\.?\s+/, ''), cue };
  }) };
}
export function initLesson({ stage, spec, clock, THREE, coach }) {
  let slot = null, btn = null, card = null, svg = null, lesson = null, id = null, specRef = null;
  let state = 'off', step = 0, holdLeft = 0, raf = 0, last = 0, saved = null, rings = [], tracks = {};
  const V = () => new THREE.Vector3();

  function mount(newSlot) {
    if (slot === newSlot && btn && btn.isConnected) return;
    slot = newSlot; if (btn) btn.remove(); if (card) card.remove(); if (svg) svg.remove();
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'lessonbtn'; btn.textContent = 'Learn it';
    btn.onclick = () => (state === 'off' ? start() : stop());
    svg = svgEl('svg', { class: 'lessonsvg', 'aria-hidden': 'true' });
    card = div('lessoncard'); card.setAttribute('aria-live', 'polite');
    slot.append(svg); viewBar(slot).append(btn); slot.after(card); // the cue card sits right under the 3D view, so it never covers the athlete
  }
  function reflect() {
    if (!btn) return;
    btn.hidden = !lesson; const on = state !== 'off';
    btn.textContent = on ? 'Exit lesson' : 'Learn it'; btn.setAttribute('aria-pressed', String(on));
    card.style.display = on ? '' : 'none'; svg.style.display = on ? '' : 'none';
    slot.classList.toggle('lessoning', on);
  }

  // where the joints are over the lesson: sample the skill once, then put the pose back
  function sample() {
    const LIMBS = ['wristL', 'wristR', 'ankleL', 'ankleR'], solo = !(spec.spec.partners && spec.spec.partners.length);
    const names = new Set(lesson.auto ? LIMBS : []); lesson.steps.forEach(s => (s.trail || []).forEach(j => names.add(j)));
    const t0 = lesson.from || 0, t1 = lesson.steps[lesson.steps.length - 1].t, dt = Math.max(0.006, (t1 - t0) / 700), n = Math.ceil((t1 - t0) / dt);
    tracks = {}; names.forEach(j => tracks[j] = []);
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; spec.update(t); spec.fig.root.updateMatrixWorld(true);
      names.forEach(j => tracks[j].push({ t, p: spec.fig.j[j].getWorldPosition(V()) })); }
    if (lesson.auto) { // work out each step's trail (the hand or foot that travels most) and rings (hands or feet that have just met the floor)
      const at = (j, t) => { const a = tracks[j]; return a[Math.max(0, Math.min(a.length - 1, Math.round((t - t0) / (t1 - t0) * n)))].p; };
      lesson.steps.forEach((s, k) => {
        const a = k ? lesson.steps[k - 1].t : t0, len = {};
        for (const j of LIMBS) { let d = 0, prev = null; for (const q of tracks[j]) { if (q.t < a || q.t > s.t) continue; if (prev) d += q.p.distanceTo(prev); prev = q.p; } len[j] = d; }
        const best = ['wristR', 'ankleR'].sort((x, y) => len[y] - len[x]);
        s.trail = best.filter((j, i) => len[j] > 0.35 && (!i || len[j] > 0.6 * len[best[0]]));
        s.rings = [];
        if (solo) {
          if (at('wristL', s.t).y < 0.1 && at('wristR', s.t).y < 0.1) s.rings.push({ joint: 'wristL', t: s.t }, { joint: 'wristR', t: s.t });
          const feetDown = at('ankleL', s.t).y < 0.14 && at('ankleR', s.t).y < 0.14, wereUp = at('ankleL', Math.max(t0, s.t - 0.3)).y > 0.22 || at('ankleR', Math.max(t0, s.t - 0.3)).y > 0.22;
          if (feetDown && (k === 0 || wereUp)) s.rings.push({ joint: 'ankleL', t: s.t }, { joint: 'ankleR', t: s.t });
        }
      });
    }
    clearRings();
    lesson.steps.forEach((s, k) => (s.rings || []).forEach(r => {
      spec.update(r.t); spec.fig.root.updateMatrixWorld(true);
      const p = spec.fig.j[r.joint].getWorldPosition(V()), hand = r.joint.startsWith('wrist');
      const g = new THREE.Group(); g.position.set(p.x, 0.012, p.z + (hand ? 0 : 0.05)); g.rotation.x = -Math.PI / 2;
      const mat = () => new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
      const a = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.165, 48), mat()), b = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.165, 48), mat());
      g.add(a, b); g.visible = false; stage.scene.add(g); rings.push({ g, a, b, t: r.t, step: k });
    }));
    spec.update(clock.t);
  }
  function clearRings() { rings.forEach(r => { stage.scene.remove(r.g); r.a.geometry.dispose(); r.b.geometry.dispose(); r.a.material.dispose(); r.b.material.dispose(); }); rings = []; }

  function start() {
    if (!spec.spec) return;
    if (spec.spec !== specRef) { specRef = spec.spec; lesson = LESSONS[id] || autoLesson(specRef); } // the skill was rebuilt in place (pass builder)
    if (!lesson) return;
    saved = { speed: clock.speed, loop: clock.loop, coach: !!(coach && coach.on) };
    if (saved.coach) coach.set(false);
    sample();
    clock.loop = false; state = 'run'; step = 0;
    clock.pause(); clock.seek(lesson.from || 0); clock.setSpeed(SLOW); clock.play();
    reflect(); renderCard(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function stop() {
    if (state === 'off') return;
    state = 'off'; cancelAnimationFrame(raf); clearRings();
    if (saved) { clock.loop = saved.loop; clock.setSpeed(saved.speed); if (saved.coach && coach) coach.set(true); saved = null; }
    while (svg && svg.firstChild) svg.firstChild.remove();
    reflect(); stage.invalidate(3);
  }
  function next() {
    if (state === 'run') { clock.pause(); clock.seek(lesson.steps[step].t); }
    if (state === 'run' || state === 'hold') {
      if (step + 1 < lesson.steps.length) { step++; state = 'run'; clock.setSpeed(SLOW); clock.play(); }
      else { state = 'full'; clock.pause(); clock.seek(0); clock.setSpeed(1); clock.play(); }
    } else if (state === 'full') { state = 'done'; clock.pause(); }
    renderCard();
  }
  function tick(now) {
    if (state === 'off') return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!slot.isConnected || spec.spec !== specRef) { stop(); return; }
    if (state === 'run' && clock.t >= lesson.steps[step].t - 1e-3) { clock.pause(); clock.seek(lesson.steps[step].t); state = 'hold'; holdLeft = HOLD; renderCard(); }
    else if (state === 'run' && !clock.running) clock.play(); // the viewer paused it: the lesson keeps going (Exit lesson stops it)
    else if (state === 'hold') { holdLeft -= dt; const f = card.querySelector('.lessonwait i'); if (f) f.style.width = (100 * (1 - Math.max(0, holdLeft) / HOLD)).toFixed(1) + '%'; if (holdLeft <= 0) next(); }
    else if (state === 'full' && !clock.running) { state = 'done'; renderCard(); }
    draw(now); stage.invalidate(2);
    raf = requestAnimationFrame(tick);
  }

  function renderCard() {
    card.textContent = ''; card.className = 'lessoncard ' + state;
    const n = lesson.steps.length, bar = div('lessonbar');
    const doneAll = state === 'full' || state === 'done';
    lesson.steps.forEach((_, i) => { const s = document.createElement('i'); if (doneAll || i < step || (i === step && state === 'hold')) s.className = 'on'; else if (i === step) s.className = 'now'; bar.append(s); });
    const row = div('lessonrow');
    const go = (txt, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (cls) b.className = cls; b.onclick = fn; return b; };
    if (doneAll) {
      card.append(bar, div('lessonnum', 'ALL TOGETHER'), div('lessonname', state === 'full' ? 'Now at full speed' : 'Your turn'));
      const p = document.createElement('p'); p.className = 'lessoncue';
      p.textContent = state === 'full' ? `The same ${n} steps, one smooth skill.` : 'Work it with your coach and a spot until every step feels the same each time.';
      card.append(p);
      if (state === 'done') { row.append(go('Learn it again', start, 'main'), go('Done', stop)); card.append(row); }
      return;
    }
    const s = lesson.steps[step];
    card.append(bar, div('lessonnum', `STEP ${step + 1} OF ${n}`), div('lessonname', s.name));
    const p = document.createElement('p'); p.className = 'lessoncue';
    String(s.cue).split(/(\*[^*]+\*)/).forEach(part => { if (!part) return; if (part.startsWith('*')) { const b = document.createElement('b'); b.textContent = part.slice(1, -1); p.append(b); } else p.append(document.createTextNode(part)); });
    card.append(p);
    const wait = div('lessonwait'); wait.append(document.createElement('i'));
    row.append(go(step + 1 < n ? 'Next step' : 'Put it together', next, 'main'), wait); card.append(row);
  }

  function draw(now) {
    const cvs = stage.renderer.domElement, cr = cvs.getBoundingClientRect(), sr = slot.getBoundingClientRect();
    while (svg.firstChild) svg.firstChild.remove();
    const stepping = state === 'run' || state === 'hold', t = clock.t;
    // floor rings: each one lands with its step and pulses; they all stay for the full speed replay
    rings.forEach(r => {
      const vis = stepping ? (r.step < step || (r.step === step && t >= r.t - 0.12)) : t >= r.t - 0.02;
      r.g.visible = vis; if (!vis) return;
      const ph = (now / 1000 * 0.9 + r.step * 0.3) % 1, live = stepping && r.step === step;
      r.b.scale.setScalar(live ? 1 + ph * 0.9 : 1); r.b.material.opacity = live ? 0.85 * (1 - ph) : 0;
      r.a.material.opacity = live ? 0.95 : 0.55;
    });
    if (!stepping || !cr.width) return;
    svg.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`);
    const cam = stage.camera, ox = cr.left - sr.left, oy = cr.top - sr.top;
    const proj = p => { const v = p.clone().project(cam); return v.z > 1 ? null : [ox + (v.x + 1) / 2 * cr.width, oy + (1 - v.y) / 2 * cr.height]; };
    // motion trails: the last half second of the hand or foot that this step is about, fading out behind it
    for (const j of lesson.steps[step].trail || []) {
      const pts = (tracks[j] || []).filter(s => s.t <= t + 1e-3 && s.t >= t - TRAIL).map(s => proj(s.p)).filter(Boolean);
      const o = spec.fig.j[j]; if (o) { const p = proj(o.getWorldPosition(V())); if (p) pts.push(p); }
      if (pts.length < 3) continue;
      const bands = 6;
      for (let b = 0; b < bands; b++) {
        const i0 = Math.floor((pts.length - 1) * b / bands), i1 = Math.floor((pts.length - 1) * (b + 1) / bands); if (i1 <= i0) continue;
        const seg = pts.slice(i0, i1 + 1).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '), k = (b + 1) / bands;
        svg.append(svgEl('polyline', { points: seg, fill: 'none', stroke: GREEN, 'stroke-opacity': (0.12 + 0.78 * k * k).toFixed(2), 'stroke-width': (2 + 5 * k).toFixed(1), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      }
      const e = pts[pts.length - 1];
      svg.append(svgEl('circle', { cx: e[0], cy: e[1], r: 6.5, fill: GREEN, stroke: '#06210f', 'stroke-width': 2 }));
    }
  }

  return {
    /** Call when a sim is shown: the slot holding its 3D view, its id and its spec. */
    show(newSlot, simId, s) {
      if (state !== 'off' && (s !== specRef || simId !== id || newSlot !== slot)) stop();
      mount(newSlot); specRef = s; id = simId; lesson = LESSONS[simId] || autoLesson(s); reflect();
    },
    leave() { stop(); },
    start, stop, next,
    get state() { return state; }, get step() { return step; },
  };
}
