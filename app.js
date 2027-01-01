// Cheer Society Skills Lab (built on Sportifacts 3D): cheer and sports-performance sims, Check my skill and Build-with-Claude screens.
// Navigation is hierarchical: every screen has a parent, the Back button and
// Esc go up exactly one level, and the breadcrumb links every ancestor.
import { Stage, THREE } from './lib/stage.js';
import { Clock } from './lib/timeline.js';
import { PlaybackBar } from './lib/playback.js';
import { SpecScene, sanitizeSpec, specPrompt, SPEC_FORMAT, openSide } from './lib/specplayer.js';
import { SimChat, RESEARCH_CHIP } from './lib/chat.js';
import { renderRows, renderPositions, renderBlocks, renderSources, panelText } from './lib/panel.js';
import { buildMeta, bareSpec, packSim, packFailure, unpackSim, exportName, parseReply, modelRecord, versionsOf, withVersion, showVersion, simKey, groupSims, versionModel, HOW } from './lib/simio.js';
import { MODELS, EFFORTS, DEFAULT_PREFS, claudePrefs, setClaudePrefs, claudeAsk, modelOptions, prefsLabel } from './lib/claudeprefs.js';
import { GolfScene } from './sims/golf/scene.js';
import { CLUBS, TERRAINS, SLOPES, SEVERITY, PLAYERS, POSITIONS, CLUB_SETUP, SLOPE_SETUP, SHAPES, SWINGS, PART_TERRAINS, SOURCES, swingFor, trajFor, shapingAllowed, carryFor, carryRange, clubById, terrainById, YD, IN } from './sims/golf/data.js';
import { baseLaunch, expected, layout, reference } from './sims/golf/physics.js';
import { EXAMPLE, EXAMPLE_REQUEST } from './sims/custom/examples.js';
import { PREMIER, PROGRESSIONS, HOME_PROGRESSIONS, HOME_NEED, LAB } from './sims/premier/index.js';
import { EXERCISES, EQUIP } from './sims/perf/exercises.js';
import { KITS, FOCI, buildProgram, programText } from './sims/perf/program.js';
import { TUMBLING, STUNTS, LEVELS } from './sims/cheer/levels.js';
import { BASKETS } from './sims/cheer/baskets.js';
import { JUMPS } from './sims/cheer/jumps.js';
import { BASIC_MOTIONS, TRANSITIONS, COMBO_MOTIONS, COMBO_FEET, composeCombo, validCombo, comboTime } from './sims/cheer/motions-more.js';
import { composePass, PASS_NAMES } from './sims/cheer/pass.js';
import { flowSolo } from './sims/cheer/solo-flow.js';
import { composeRoutine, BLOCKS, BEAT } from './sims/cheer/routine.js';
import { initUniform } from './lib/uniform.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const icon = d => `<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;

// ---------- shared stage, clock, playback bar ----------
const stageHost = el('div'); stageHost.id = 'stageHost';
// The scene is drawn only when something changes (see lib/stage.js). Under browser automation it is drawn
// every frame, so the dev screenshot scripts can change the scene directly and capture it.
const stage = new Stage(stageHost, { label: '3D view of the athlete. Drag to turn it around.', onDemand: !navigator.webdriver });
const golf = new GolfScene(stage);
const spec = new SpecScene(stage);
const clock = new Clock();
const bar = new PlaybackBar($('#barSlot'), clock, {
  format: (t, m) => (between(t, m) ? between(t, m)[1] + ' · ' : m ? (m.short || m.id || m.label) + ' · ' : '') + `${t.toFixed(2)}s` // "Name · time": the bar shows the name whole, in a fixed width
});
let active = null; // 'golf' | 'spec'
import { initCoach, viewBar } from './lib/coach.js';
import { initLesson } from './lib/lesson.js';
const coach = initCoach({ stage, spec, clock, THREE });
const lesson = initLesson({ stage, spec, clock, THREE, coach });
window.__sf = { lesson, seek: t => { clock.pause(); clock.seek(t); }, spec, golf, clock, bar, stage, THREE, mvSubject: b => mvSubject(b), hit: () => { swingEntered = null; showSwing(null); } }; // test hook (dev screenshots)
let lastT = -1, posedT = -1, glide = 0;
stage.onFrame(dt => {
  clock.tick(dt);
  const t = clock.t, moved = t !== posedT;
  // The athlete is only posed while the 3D view is on screen and the clock moves: the hub, a paused sim, or a stage
  // scrolled out of sight costs nothing. The golf Auto camera glides after the ball on its own, so it gets about
  // three more seconds of steps after the clock stops or the viewer does something, enough for it to settle.
  if (moved || stage.need > 0) glide = 180;
  if (stage.visible && (moved || glide > 0 && active === 'golf' && golf.camMode === 'auto')) {
    if (active === 'golf' && golf.setup) golf.update(t);
    if (active === 'spec' && spec.spec) spec.update(t);
    if (active === 'video') vctx.updateVideo(t);
    if (active === 'mvideo' && mv) mv.update(t);
    if (moved) stage.invalidate();
    posedT = t; glide--;
  }
  if (t !== lastT) { lastT = t; onTime(t); }
});
function useScene(which) {
  stage.invalidate(); posedT = -1;
  if (which === 'golf' && active !== 'golf' && golf.setup) golf.setPresets();
  if (which === 'spec' && active !== 'spec' && spec.spec) spec.load(spec.spec);
  active = which; golf.root.visible = which === 'golf' || which === 'video'; spec.root.visible = which === 'spec' || which === 'mvideo';
}
function mountStage(slotName) {
  const slot = document.querySelector(`[data-slot="${slotName}"]`); if (slot && stageHost.parentElement !== slot) slot.prepend(stageHost);
  stage.resize(); stage.show();
}

// ---------- state ----------
// What an earlier visit saved may come from an older version of the page, so only values that still exist are kept.
function savedSetup() {
  const s = { club: '7i', terrain: 'fairway', slope: 'flat', sev: 2, shape: 'straight', traj: 'normal', swing: 'full' };
  const v = store.get('sf.setup', null), has = (list, x) => list.some(o => o.id === x);
  if (!v || typeof v !== 'object') return s;
  if (has(CLUBS, v.club) && has(TERRAINS, v.terrain) && terrainById(v.terrain).clubs.includes(v.club)) { s.club = v.club; s.terrain = v.terrain; }
  if (has(SLOPES, v.slope) && terrainById(s.terrain).slopes !== false) s.slope = v.slope;
  if (has(SEVERITY, v.sev)) s.sev = v.sev;
  if (has(SHAPES, v.shape)) s.shape = v.shape;
  const tf = trajFor(clubById(s.club)); if (tf && has(tf.opts, v.traj)) s.traj = v.traj;
  if (has(SWINGS, v.swing)) s.swing = v.swing;
  return s;
}
function savedSims() { // [raw, clean] pairs, so the two lists below always line up
  const g = groupSims(store.get('sf.sims', [])), out = []; // copies of one request made before versions existed become one sim with versions
  for (const raw of g.sims) { try { out.push([raw, sanitizeSpec(raw)]); } catch { /* no longer a valid sim */ } }
  if (g.merged) store.set('sf.sims', out.map(x => x[0]));
  return out;
}
const saveSims = () => store.set('sf.sims', S.rawSims.slice(-8));
const _saved = savedSims();
const S = {
  setup: Object.assign(savedSetup(), { player: 'tour' }), // one player model
  loadedKey: null, tab: 'setup', sims: [sanitizeSpec(EXAMPLE), ..._saved.map(x => x[1])],
  rawSims: _saved.map(x => x[0])
};
const PREMIER_SPECS = {}; // id -> sanitized spec (read-only: never stored)
for (const p of PREMIER) if (p.spec) { try { PREMIER_SPECS[p.id] = sanitizeSpec(p.spec); } catch (e) { console.warn('premier spec', p.id, e.message); } }
// ---------- tumbling pass builder: the "pass" sim is rebuilt from the viewer's list of skills (kept in this browser) ----------
const PASS_KEY = 'cs.pass', PASS_MAX = 5;
let PASS = (() => { try { const v = JSON.parse(localStorage.getItem(PASS_KEY) || 'null'); if (Array.isArray(v) && v.length && v.every(x => PASS_NAMES[x])) return v.slice(0, PASS_MAX); } catch { } return ['ro', 'bhs', 'bhs', 'tuck']; })();
const rebuildPass = () => { try { PREMIER_SPECS.pass = sanitizeSpec(flowSolo(composePass(PASS))); } catch (e) { console.warn('pass', e.message); } };
rebuildPass();
function setPass(list) { PASS = list.slice(0, PASS_MAX); try { localStorage.setItem(PASS_KEY, JSON.stringify(PASS)); } catch { } rebuildPass(); rebuildRoutine(); premierEntered = null; render(); }
// ---------- motion builder: the viewer's own 8-count, one [motion, feet] or null (hold) per count (kept in this browser) ----------
const COMBO_KEY = 'cs.combo', H = null;
const COMBO_IDEAS = [
  ['Classic', [['high-v', 'stand'], H, ['low-v', 'stand'], H, ['t', 'stand'], ['daggers', 'stand'], ['touchdown', 'stand'], ['clean', 'stand']]],
  ['Side to side', [['left-diagonal', 'lungeL'], H, ['daggers', 'wide'], ['right-diagonal', 'lungeR'], H, ['broken-t', 'wide'], ['t', 'wide'], ['clean', 'stand']]],
  ['Big finish', [['clasp', 'stand'], ['hips', 'wide'], H, ['punch-right', 'wide'], ['daggers', 'squat'], ['touchdown', 'squat'], H, ['high-v', 'stand']]]];
let COMBO = (() => { try { const v = JSON.parse(localStorage.getItem(COMBO_KEY) || 'null'); if (validCombo(v)) return v; } catch { } return COMBO_IDEAS[0][1].slice(); })(), comboSel = 0, comboFeet = 'stand';
const rebuildCombo = () => { try { PREMIER_SPECS.combo = sanitizeSpec(composeCombo(COMBO)); } catch (e) { console.warn('combo', e.message); } };
if (PREMIER_SPECS.combo) rebuildCombo();
const comboName = id => COMBO_MOTIONS.find(m => m.id === id).name;
/** Save, rebuild and show the edited count frozen on its hit; play = start the whole 8-count instead. */
function setCombo(list, at, play) {
  COMBO = list; try { localStorage.setItem(COMBO_KEY, JSON.stringify(COMBO)); } catch { } rebuildCombo();
  const y = scrollY; render(); scrollTo(0, y);
  if (play) playCombo(); else { clock.pause(); clock.seek(comboTime(at + 1) + 0.2); }
}
function playCombo() { clock.pause(); clock.seek(0); clock.setSpeed(1); clock.play(); }
function comboBuilder() {
  const box = el('div', 'passb combob'), filled = COMBO.filter(Boolean).length;
  const top = el('div', 'combotop'); top.append(el('h3', null, 'Your 8-count'), el('span', 'passct', `${filled} of 8 counts filled`)); box.append(top);
  const row = el('ol', 'combocounts');
  COMBO.forEach((p, i) => { const li = el('li'), b = el('button', 'cc' + (p ? '' : ' empty')), ft = p && p[1] !== 'stand' ? COMBO_FEET.find(f => f.id === p[1]).name : ''; b.type = 'button'; b.dataset.n = i; b.setAttribute('aria-pressed', String(i === comboSel));
    b.append(el('b', null, String(i + 1)), el('span', null, p ? comboName(p[0]) : COMBO.slice(0, i).some(Boolean) ? 'Hold' : 'Empty')); if (ft) b.append(el('small', null, ft));
    b.onclick = () => { comboSel = i; if (p) comboFeet = p[1]; const y = scrollY; renderPremierPanel('combo'); scrollTo(0, y); clock.pause(); clock.seek(comboTime(i + 1) + 0.2); }; li.append(b); row.append(li); });
  const stick = el('div', 'combostick'); stick.append(row); box.append(stick);
  const acts = el('div', 'comboacts'), go1 = el('button', 'btn cta', 'Play my 8-count'); go1.type = 'button'; go1.disabled = !filled; go1.onclick = playCombo;
  const clr = el('button', 'btn', 'Clear all'); clr.type = 'button'; clr.disabled = !filled; clr.onclick = () => { comboSel = 0; comboFeet = 'stand'; setCombo(Array(8).fill(null), 0); }; acts.append(go1, clr); stick.append(acts);
  const cur = COMBO[comboSel], feet = el('div', 'passadd'), fc = el('div', 'chips'); feet.append(el('span', 'eyebrow', `Count ${comboSel + 1}: feet`));
  for (const f of COMBO_FEET) { const b = el('button', 'chip', f.name); b.type = 'button'; b.setAttribute('aria-pressed', String(f.id === comboFeet)); b.onclick = () => { comboFeet = f.id; if (cur) setCombo(COMBO.map((x, j) => j === comboSel ? [x[0], f.id] : x), comboSel); else { const y = scrollY; renderPremierPanel('combo'); scrollTo(0, y); } }; fc.append(b); }
  feet.append(fc); box.append(feet);
  const add = el('div', 'passadd'), mc = el('div', 'chips'); add.append(el('span', 'eyebrow', `Count ${comboSel + 1}: motion`));
  const put = v => { const at = comboSel, n = COMBO.map((x, j) => j === at ? v : x); comboSel = Math.min(7, at + 1); if (n[comboSel] && comboSel !== at) comboFeet = n[comboSel][1]; setCombo(n, at); };
  const hold = el('button', 'chip', 'Hold (leave empty)'); hold.type = 'button'; hold.setAttribute('aria-pressed', String(!cur)); hold.onclick = () => put(null); mc.append(hold);
  for (const m of COMBO_MOTIONS) { const b = el('button', 'chip', m.name); b.type = 'button'; b.setAttribute('aria-pressed', String(!!cur && cur[0] === m.id)); b.onclick = () => put([m.id, comboFeet]); mc.append(b); }
  add.append(mc); box.append(add);
  const pre = el('div', 'passadd'), pc = el('div', 'chips'); pre.append(el('span', 'eyebrow', 'Start from an idea'));
  for (const [label, list] of COMBO_IDEAS) { const b = el('button', 'chip', label); b.type = 'button'; b.setAttribute('aria-pressed', String(JSON.stringify(list) === JSON.stringify(COMBO))); b.onclick = () => { comboSel = 0; comboFeet = list[0][1]; setCombo(list.slice(), 0, true); }; pc.append(b); }
  pre.append(pc); box.append(pre);
  return box;
}
let comboLit = -1;
clock.on(() => { // light up the count being played
  const row = document.querySelector('.combocounts'); if (!row) return; const n = clock.running ? Math.min(7, Math.floor((clock.t - comboTime(1) + 0.1) / 0.5)) : -1;
  if (n === comboLit && row._lit === n) return; comboLit = row._lit = n; row.querySelectorAll('.cc').forEach((b, i) => b.classList.toggle('lit', i === n));
});
// ---------- routine builder: blocks on the count; a "pass" block uses the pass from the pass builder ----------
const ROUTINE_KEY = 'cs.routine', ROUTINE_MAX = 8;
let ROUTINE = (() => { try { const v = JSON.parse(localStorage.getItem(ROUTINE_KEY) || 'null'); if (Array.isArray(v) && v.length && v.every(x => BLOCKS[x])) return v.slice(0, ROUTINE_MAX); } catch { } return ['motions', 'toetouch', 'bhs']; })();
let ROUTINE_BLOCKS = [];
function rebuildRoutine() { try { const r = composeRoutine(ROUTINE, PASS); PREMIER_SPECS.routine = sanitizeSpec(r.spec); ROUTINE_BLOCKS = r.blocks; } catch (e) { console.warn('routine', e.message); } }
rebuildRoutine();
function setRoutine(list) { ROUTINE = list.slice(0, ROUTINE_MAX); try { localStorage.setItem(ROUTINE_KEY, JSON.stringify(ROUTINE)); } catch { } rebuildRoutine(); premierEntered = null; render(); }
const ROUTINE_PRESETS = [['Motions, jump, handspring', ['motions', 'toetouch', 'bhs']], ['Jumps section', ['motions', 'toetouch', 'tuckjump', 'toetouch']], ['Standing tumbling', ['hold', 'bhs', 'tuck']], ['Full: motions, jump, pass', ['motions', 'toetouch', 'pass']]];
function routineBuilder() {
  const box = el('div', 'passb'), row = el('ol', 'passrow');
  ROUTINE.forEach((id, i) => {
    const li = el('li', 'passchip'), b = ROUTINE_BLOCKS[i];
    const up = el('button', 'passx', '‹'); up.type = 'button'; up.disabled = !i; up.setAttribute('aria-label', `Move ${BLOCKS[id].name} earlier`);
    up.onclick = () => { const n = ROUTINE.slice(); [n[i - 1], n[i]] = [n[i], n[i - 1]]; setRoutine(n); };
    const x = el('button', 'passx', '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${BLOCKS[id].name}`);
    x.onclick = () => { const n = ROUTINE.filter((_, j) => j !== i); setRoutine(n.length ? n : ['motions']); };
    const seek = el('button', 'passname', BLOCKS[id].name); seek.type = 'button'; seek.title = 'Jump to this block';
    seek.onclick = () => { if (b) { clock.pause(); clock.seek(b.start); } };
    li.append(el('b', null, String(i + 1)), seek, el('span', 'passct', b ? `${b.counts}×8` : ''), up, x); row.append(li);
  });
  const total = ROUTINE_BLOCKS.length ? ROUTINE_BLOCKS[ROUTINE_BLOCKS.length - 1].n : 0;
  box.append(el('h3', null, `Your routine · ${total} eight-counts`), row);
  const add = el('div', 'passadd'); add.append(el('span', 'eyebrow', ROUTINE.length >= ROUTINE_MAX ? `Up to ${ROUTINE_MAX} blocks` : 'Add a block'));
  const btns = el('div', 'chips');
  for (const id of Object.keys(BLOCKS)) { const b = el('button', 'chip', '+ ' + (id === 'pass' ? `Pass (${PASS.map(p => PASS_NAMES[p]).join(', ')})` : BLOCKS[id].name)); b.type = 'button'; b.disabled = ROUTINE.length >= ROUTINE_MAX; b.onclick = () => setRoutine([...ROUTINE, id]); btns.append(b); }
  add.append(btns); box.append(add);
  const pre = el('div', 'passadd'); pre.append(el('span', 'eyebrow', 'Starting points')); const pc = el('div', 'chips');
  for (const [label, list] of ROUTINE_PRESETS) { const b = el('button', 'chip', label); b.type = 'button'; b.setAttribute('aria-pressed', String(list.join() === ROUTINE.join())); b.onclick = () => setRoutine(list); pc.append(b); }
  pre.append(pc); box.append(pre);
  const note = el('p', 'note'); note.textContent = 'Change the tumbling pass on the Passes tab; a Pass block here uses it.'; box.append(note);
  return box;
}
// the count along the top of the 3D view while a routine plays: "5" big, "8-count 2 · Toe touch" small
function countCap(id) {
  const slot = document.querySelector('[data-slot="sim"]'); let cap = slot.querySelector('.countcap');
  if (id !== 'routine') { if (cap) cap.remove(); return; }
  if (!cap) { cap = el('div', 'countcap'); cap.append(el('b'), el('span')); slot.append(cap); }
  const t = Math.max(0, clock.t), n = Math.floor(t / BEAT + 1e-6), blk = ROUTINE_BLOCKS.find(b => t >= b.start - 1e-6 && t < b.start + b.counts * 8 * BEAT) || ROUTINE_BLOCKS[ROUTINE_BLOCKS.length - 1];
  cap.firstChild.textContent = String((n % 8) + 1); cap.lastChild.textContent = `8-count ${Math.floor(n / 8) + 1}${blk ? ' · ' + blk.name : ''}`;
}
clock.on(() => { const info = routeInfo(route); if (info && info.premier === 'routine') countCap('routine'); });
const PASS_PRESETS = [['Standing handspring', ['bhs']], ['Standing tuck', ['tuck']], ['Round-off handspring tuck', ['ro', 'bhs', 'tuck']], ['Round-off 2 handsprings tuck', ['ro', 'bhs', 'bhs', 'tuck']], ['Round-off handspring layout', ['ro', 'bhs', 'layout']], ['Round-off handspring full', ['ro', 'bhs', 'full']], ['Round-off whip handspring double', ['ro', 'whip', 'bhs', 'dfull']]];
function passBuilder() {
  const box = el('div', 'passb'), row = el('ol', 'passrow');
  PASS.forEach((id, i) => { const li = el('li', 'passchip'), x = el('button', 'passx', '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${PASS_NAMES[id]}`);
    x.onclick = () => { const n = PASS.filter((_, j) => j !== i); setPass(n.length ? (n[0] === 'ro' || !n.includes('ro') ? n : n.filter(v => v !== 'ro')) : ['bhs']); };
    li.append(el('b', null, String(i + 1)), el('span', null, PASS_NAMES[id]), x); row.append(li); });
  box.append(el('h3', null, 'Your pass'), row);
  const add = el('div', 'passadd'); add.append(el('span', 'eyebrow', PASS.length >= PASS_MAX ? `Up to ${PASS_MAX} skills` : 'Add a skill'));
  const btns = el('div', 'chips');
  for (const id of ['bhs', 'whip', 'tuck', 'layout', 'full', 'dfull']) { const b = el('button', 'chip', '+ ' + PASS_NAMES[id]); b.type = 'button'; b.disabled = PASS.length >= PASS_MAX; b.onclick = () => setPass([...PASS, id]); btns.append(b); }
  const ro = el('button', 'chip', PASS[0] === 'ro' ? 'Start standing' : 'Start with a round-off'); ro.type = 'button';
  ro.onclick = () => setPass(PASS[0] === 'ro' ? (PASS.length > 1 ? PASS.slice(1) : ['bhs']) : ['ro', ...PASS].slice(0, PASS_MAX)); btns.append(ro);
  add.append(btns); box.append(add);
  const pre = el('div', 'passadd'); pre.append(el('span', 'eyebrow', 'Common passes')); const pc = el('div', 'chips');
  for (const [label, list] of PASS_PRESETS) { const b = el('button', 'chip', label); b.type = 'button'; b.setAttribute('aria-pressed', String(list.join() === PASS.join())); b.onclick = () => setPass(list); pc.append(b); }
  pre.append(pc); box.append(pre);
  return box;
}
const setupKey = () => JSON.stringify(S.setup);
// The viewer's own full-swing carry per club (yd), kept on this device. setup.carry is the number for the club in hand.
S.own = store.get('sf.carry', {}); if (!S.own || typeof S.own !== 'object') S.own = {};
function syncCarry() { S.setup.carry = carryFor(clubById(S.setup.club), S.own); }
syncCarry();
function setupLabel(s = S.setup) {
  const c = clubById(s.club), t = terrainById(s.terrain);
  const lie = s.slope === 'flat' ? '' : `, ${SLOPES.find(x => x.id === s.slope).name.toLowerCase()}`;
  const sh = shapingAllowed(s) && s.shape !== 'straight' ? ', ' + SHAPES.find(x => x.id === s.shape).name.toLowerCase() : '';
  const tf = shapingAllowed(s) && trajFor(c), tr = tf && s.traj !== 'normal' && tf.opts.find(o => o.id === s.traj);
  const part = swingFor(s);
  return `${c.name}${part.id === 'full' ? '' : ' ' + part.name.toLowerCase()}, ${t.name.toLowerCase()}${lie}${sh}${tr ? ', ' + tr.name.toLowerCase() : ''}`;
}

// ---------- routing ----------
const ROUTES = {
  hub: { title: 'Cheer Society', parent: null, screen: 'hub' },
  build: { title: 'Build a sim with Claude', parent: null, screen: 'build' },
  drills: { title: 'Skill drills', parent: null, screen: 'drills' },
  'drills-home': { title: 'At-home drills', parent: null, screen: 'drills', home: true },
  program: { title: 'Training program', parent: null, screen: 'program' },
  tumbling: { title: 'Tumbling by level', parent: null, screen: 'levels', kind: 'tumbling' },
  stunts: { title: 'Stunts by level', parent: null, screen: 'levels', kind: 'stunts' },
  baskets: { title: 'Baskets by level', parent: null, screen: 'levels', kind: 'baskets' },
  jumps: { title: 'Jumps', parent: null, screen: 'levels', kind: 'jumps' },
  motions: { title: 'Motions', parent: null, screen: 'levels', kind: 'motions' },
  exercises: { title: 'Exercises', parent: null, screen: 'exercises' },
};
if (LAB !== 'performance') { delete ROUTES.program; delete ROUTES.exercises; } else { delete ROUTES.tumbling; delete ROUTES.stunts; delete ROUTES.baskets; delete ROUTES.jumps; delete ROUTES.motions; }
// Fix my swing loads on demand: its code is fetched the first time one of its screens is opened
// (and the pose model later still, when a clip is analysed), so the hub and the labs start without it.
const VID_ROUTE = /^golf-video(-play|-pos-\w+)?$/;
let vid = null, vidLoad = null;
function loadVideo() {
  if (!vidLoad) vidLoad = import('./video-screen.js').then(m => { vid = m.initVideo(vctx); }, e => { vidLoad = null; throw e; });
  return vidLoad;
}
function showVideoWait(info) {
  const st = $('#vidWaitStatus'), retry = $('#vidWaitRetry'), name = info.title, here = info.mv ? MV_ROUTE : VID_ROUTE;
  $('#vidWaitTitle').textContent = name;
  clock.pause(); st.className = 'status'; st.textContent = `Loading ${name}…`; retry.hidden = true; retry.onclick = () => showVideoWait(info);
  (info.mv ? loadMotionVideo() : loadVideo()).then(() => { if (here.test(route)) render(); },
    e => { console.error(e); st.className = 'status err'; st.textContent = `${name} did not load. Check your connection and try again.`; retry.hidden = false; });
}
// The same for every sim the spec player shows (premier sims and sims built with Claude): one shared screen,
// loaded on demand like the golf one. The sim hands over what it is called and its key moments (mvSubject).
const MV_ROUTE = /^(premier-[\w-]+?|sim-\d+)-video(|-play|-pos-\d+)$/;
let mv = null, mvLoad = null;
function loadMotionVideo() {
  if (!mvLoad) mvLoad = import('./motion-video.js').then(m => { mv = m.initMotionVideo(mvctx); window.__sf.mv = mv; }, e => { mvLoad = null; throw e; });
  return mvLoad;
}
const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = (h * 33 ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
/** What the shared video screen needs to know about a sim. base: 'premier-<id>' or 'sim-<n>'. Null when there is no such sim. */
function mvSubject(base) {
  const pm = /^premier-([\w-]+)$/.exec(base), sm = /^sim-(\d+)$/.exec(base);
  if (pm && PREMIER_SPECS[pm[1]] && !premierEntry(pm[1]).noVideo) {
    const e = premierEntry(pm[1]), s = PREMIER_SPECS[pm[1]], v = e.video || {};
    return { base, key: 'premier:' + pm[1], spec: s, title: s.title, sport: s.sport, name: v.name || 'motion', sides: v.sides, core: v.core, limits: v.limits, cam: v.cam || (s.camera.best ? 'best' : s.camera.view),
      positions: premierPositions(pm[1]).map(p => ({ t: p.t, name: p.name, note: p.note || '' })) };
  }
  if (sm && S.sims[+sm[1]]) {
    const s = S.sims[+sm[1]];
    return { base, key: 'sim:' + hash(s.title + JSON.stringify(s.keyframes)), spec: s, title: s.title, sport: s.sport, name: 'motion', builtByClaude: true, cam: s.camera.best ? 'best' : openSide(s),
      positions: s.moments.map(m => ({ t: m.t, name: m.label, note: m.note || '' })) };
  }
  return null;
}
/** The "have a video of your own?" box on a sim's panel. */
function videoBox(base) {
  const sub = mvSubject(base), box = el('div', 'again');
  box.append(el('p', 'note', `Have a video of your own ${sub.name}? It is rebuilt in 3D beside this one, lined up at each key moment, and Claude explains the differences and what to drill. The video stays on your device.`));
  const b = el('a', 'btn', `Check my ${sub.name} with a video`); b.href = `#${base}-video`;
  box.append(b); return box;
}
/** The "Fix my … with a video" link, as a pill in the top right of the 3D view. */
function stageVideoLink(base) {
  const slot = document.querySelector('[data-slot="sim"]'), old = slot && slot.querySelector('#stageVideo'), sub = mvSubject(base);
  if (!sub) { if (old) old.remove(); return; } if (!slot) return;
  let a = slot.querySelector('#stageVideo');
  if (!a) { a = el('a', 'stagevid'); a.id = 'stageVideo'; slot.append(a); }
  a.href = `#${base}-video`;
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>';
  a.append(document.createTextNode(`Check my ${sub.name}`));
  a.title = 'Your video is rebuilt in 3D beside this one, lined up at each key moment, and Claude explains the differences. It stays on your device.';
}
function routeInfo(r) {
  if (ROUTES[r]) return ROUTES[r];
  const mm = MV_ROUTE.exec(r);
  if (mm) { const sub = mvSubject(mm[1]); return !sub ? null : mv ? mv.routes(sub, mm[2]) : { title: `Check my ${sub.name}`, parent: mm[1], screen: 'vidwait', mv: { base: mm[1] } }; }
  const pp = /^premier-([\w-]+)-pos-(\d+)$/.exec(r);
  if (pp && PREMIER_SPECS[pp[1]] && premierPositions(pp[1])[+pp[2] - 1]) return { title: premierPositions(pp[1])[+pp[2] - 1].name, parent: 'premier-' + pp[1], screen: 'sim', premier: pp[1], pos: +pp[2] - 1 };
  const pr = /^premier-([\w-]+)$/.exec(r);
  if (pr && PREMIER_SPECS[pr[1]]) { const e = premierEntry(pr[1]); return { title: e.home ? e.stepTitle : e.prog ? `Step ${e.step}: ${e.stepTitle}` : PREMIER_SPECS[pr[1]].title, parent: e.home ? 'drills-home' : e.prog ? 'drills' : e.group === 'ex' ? 'exercises' : e.parentRoute || null, screen: 'sim', premier: pr[1] }; }
  if (LAB === 'performance') {
    if (r === 'team' && TEAM) return { title: 'Team', parent: null, screen: 'team' };
    const wo = /^workout-([1-4])-([1-3])$/.exec(r); if (wo) return { title: `Week ${wo[1]}, day ${wo[2]}`, parent: 'program', screen: 'workout', w: +wo[1], d: +wo[2] };
    const pc = /^plan-([\w-]{3,22})$/.exec(r); if (pc) { useCode(pc[1]); return ROUTES.program; }
  }
  const sm = /^sim-(\d+)$/.exec(r);
  if (sm && S.sims[+sm[1]]) return { title: S.sims[+sm[1]].title, parent: 'build', screen: 'sim', sim: +sm[1] };
  return null;
}
const FIRST = LAB === 'performance' ? 'program' : 'tumbling'; // no landing page: the app opens on the first sim
let route = FIRST;
function go(r) { if (location.hash.slice(1) !== r) location.hash = r; else render(); }
window.addEventListener('hashchange', render);
function up() { const info = routeInfo(route); if (info && info.parent) go(info.parent); }
$('#backBtn').onclick = up;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.target.closest('textarea,input')) up(); });

// the app bar: one tab per sim plus the two tools, the current one marked
function markNav(r) {
  const hit = PREMIER.find(p => r === 'premier-' + p.id || r.startsWith('premier-' + p.id + '-'));
  const k = /^(build|sim-)/.test(r) ? 'build' : r === 'drills' || r === 'drills-home' || (hit && hit.prog) ? 'drills' : r === 'program' ? 'program' : r === 'team' ? 'team' : r === 'tumbling' || (hit && hit.parentRoute === 'tumbling') ? 'tumbling' : r === 'stunts' || (hit && hit.parentRoute === 'stunts') ? 'stunts' : r === 'baskets' || (hit && hit.parentRoute === 'baskets') ? 'baskets' : r === 'motions' || (hit && hit.parentRoute === 'motions') ? 'motions' : r === 'jumps' || (hit && hit.parentRoute === 'jumps') || (hit && hit.id === 'toe-touch') ? 'jumps' : r === 'exercises' || (hit && hit.group === 'ex') ? 'exercises' : ((hit || {}).id || '');
  document.querySelectorAll('#appNav a').forEach(a => { if (a.dataset.k === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
// ---------- sport picker: the screen title opens a menu of every sim ----------
function simList() {
  return PREMIER.filter(p => !p.draft && !p.prog && p.group !== 'ex' && p.group !== 'lvl' && (p.route || PREMIER_SPECS[p.id]))
    .map(p => ({ id: p.route || 'premier-' + p.id, sport: p.sport, title: (p.route ? ROUTES[p.route].title : PREMIER_SPECS[p.id].title).split(':')[0] })); // the short name: "Tennis serve", not "Tennis serve: flat first serve"
}
function simPicker(cur, isHere) {
  const list = simList(), me = list.find(x => x.id === cur);
  const d = el('details', 'simpick'), sum = el('summary');
  const name = el('span', 'home here', me.title);
  if (isHere) { name.setAttribute('role', 'heading'); name.setAttribute('aria-level', '1'); }
  const chev = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chev.setAttribute('viewBox', '0 0 24 24'); chev.setAttribute('class', 'chev'); chev.setAttribute('aria-hidden', 'true');
  chev.innerHTML = '<path d="M6 9l6 6 6-6"/>';
  sum.append(name, chev); sum.setAttribute('aria-label', me.title + ': choose a sport');
  const menu = el('div', 'simmenu'); menu.setAttribute('role', 'menu');
  list.forEach(x => {
    const a = el('a'); a.href = '#' + x.id; a.setAttribute('role', 'menuitem');
    if (x.id === cur) a.setAttribute('aria-current', 'true');
    a.append(el('span', 'tt', x.title));
    a.onclick = () => { d.open = false; if (x.id === route) render(); };
    menu.append(a);
  });
  d.append(sum, menu);
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; sum.focus(); e.stopPropagation(); } });
  return d;
}
document.addEventListener('click', e => { document.querySelectorAll('details.simpick[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
function render() {
  if (!window.__sfUp) { window.__sfUp = true; delete document.documentElement.dataset.boot; } // the page is live: the loading states in index.html step aside
  let r = location.hash.slice(1) || FIRST;
  if (r === 'hub' || !routeInfo(r)) { r = FIRST; history.replaceState(null, '', '#' + FIRST); }
  markNav(r);
  const moved = r !== route;
  route = r; const info = routeInfo(r);
  document.querySelectorAll('[data-screen]').forEach(s => s.hidden = s.dataset.screen !== info.screen);
  // breadcrumb
  const chain = []; let c = r; while (c) { chain.unshift(c); c = routeInfo(c).parent; }
  const cr = $('#crumbs'); cr.textContent = '';
  chain.forEach((id, i) => {
    if (!i && simList().some(x => x.id === id)) { cr.append(simPicker(id, chain.length === 1)); return; } // the title doubles as the sport picker
    const t = routeInfo(id).title; const txt = typeof t === 'function' ? t() : t;
    if (i) cr.append(el('span', 'sep', '›'));
    const home = i ? '' : ' home'; // the first crumb is the product name, set like the headlines
    if (i < chain.length - 1) { const a = el('a', home.trim() || null, txt); a.href = '#' + id; cr.append(a); }
    else { const here = el('span', 'here' + home, txt); here.setAttribute('aria-current', 'page'); if (i) { here.setAttribute('role', 'heading'); here.setAttribute('aria-level', '1'); } cr.append(here); } // inner screens: the current crumb is the page's top heading (the hub has its own)
  });
  const parent = info.parent && routeInfo(info.parent);
  $('#backBtn').hidden = !parent;
  if (parent) { const t = parent.title, name = typeof t === 'function' ? t() : t; $('#backBtn').setAttribute('aria-label', 'Back to ' + name); $('#backBtn').title = 'Back to ' + name; }
  if (!info.screen.startsWith('vid')) vctx.leaveVideo();
  if (mv && !info.screen.startsWith('mv')) mv.leave();
  if (info.premier) setTimeout(() => { bgToggle(); const sl = document.querySelector('section[data-screen]:not([hidden]) .stageslot'); if (sl && spec.spec) { coach.show(sl, info.premier, spec.spec); lesson.show(sl, info.premier, spec.spec); } }, 0);
  else lesson.leave();
  if (!info.premier) premierEntered = null; // coming back to a premier sim later plays it from the top again
  if (info.screen === 'vidup' || info.screen === 'vidplay') vid.show(info);
  else if (info.screen === 'vidwait') showVideoWait(info);
  else if (info.screen === 'mvup' || info.screen === 'mvplay') mv.show(info, mvSubject(info.mv.base));
  else if (info.screen === 'golf') showSetup();
  else if (info.screen === 'swing') showSwing(info.pos);
  else if (info.screen === 'build') showBuild();
  else if (info.screen === 'drills') showDrills(!!info.home);
  else if (info.screen === 'levels') showLevels(info.kind);
  else if (info.screen === 'program') showProgram();
  else if (info.screen === 'workout') showWorkout(info.w, info.d);
  else if (info.screen === 'team') showTeam();
  else if (info.screen === 'exercises') showExercises();
  else if (info.screen === 'sim') { if (info.premier) showPremier(info.premier, info.pos); else showSim(info.sim); }
  else if (info.screen === 'hub') { clock.pause(); renderCarousel(); }
  else { clock.pause(); }
  if (moved) window.scrollTo({ top: 0 }); // setup chips re-render in place; only a new screen starts at the top
}

// ---------- hub ----------
// Premier carousel: one slide in the centre with its neighbours peeking in from the sides, and a
// caption under the stage that names the centre slide. It turns by itself until the viewer takes
// over, pauses it, or asks for reduced motion.
const ART = {
  golf: '<path d="M0 150h400" stroke="#2F7D3B" stroke-width="5"/><circle cx="286" cy="146" r="6" fill="#fff"/><path d="M170 48l19 28 3 40-14 34M192 116l14 34M189 76l-30 22 54-72" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="181" cy="34" r="12" fill="#fff"/><path d="M213 26 268 144" stroke="#cfd8d2" stroke-width="3"/><path d="M100 110C130 0 310 0 350 96" stroke="#F2B517" stroke-width="3" stroke-dasharray="6 6" fill="none"/>',
  tennis: '<path d="M0 150h400" stroke="#3a6ea5" stroke-width="5"/><path d="M230 150v-40h170" stroke="#e8eef2" stroke-width="2" fill="none" opacity=".6"/><circle cx="170" cy="52" r="12" fill="#fff"/><path d="M172 66l6 42-12 42M178 108l18 40M174 74l-26-30M174 74l30-36 8-22" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="216" cy="2" rx="9" ry="13" fill="none" stroke="#d0392b" stroke-width="4" transform="rotate(18 216 2)"/><circle cx="238" cy="14" r="6" fill="#d8f03a"/><path d="M246 18C300 40 340 80 372 128" stroke="#F2B517" stroke-width="3" stroke-dasharray="6 6" fill="none"/>',
  baseball: '<path d="M0 152h400" stroke="#2F7D3B" stroke-width="5"/><path d="M60 151C110 128 230 128 290 151z" fill="#a8703f"/><rect x="146" y="131" width="26" height="5" rx="2" fill="#fff"/><circle cx="196" cy="50" r="12" fill="#fff"/><path d="M196 66l-6 44-38 24M190 110l34 14 12 22M196 72l-30-6-6-28M196 72l28 8-2 22" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="222" cy="104" r="9" fill="#2b4f9e"/><circle cx="158" cy="30" r="6" fill="#fff"/><path d="M166 26C240 8 330 40 384 96" stroke="#F2B517" stroke-width="3" stroke-dasharray="6 6" fill="none"/><path d="M372 84h20v26h-20z" stroke="#e8eef2" stroke-width="2" fill="none" opacity=".7"/>',
  basketball: '<path d="M0 150h400" stroke="#c99a62" stroke-width="5"/><path d="M318 18v52M300 70h36" stroke="#e8eef2" stroke-width="3" fill="none" opacity=".7"/><ellipse cx="302" cy="72" rx="16" ry="4" fill="none" stroke="#e2561c" stroke-width="3"/><path d="M288 74l6 22h16l6-22" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/><circle cx="118" cy="62" r="11" fill="#fff"/><path d="M118 76l-2 38-6 34M116 114l12 34M118 82l22-18 6-30M118 84l18-12 2-22" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="156" cy="20" r="9" fill="#e2761c"/><path d="M166 16C210 -6 262 10 296 60" stroke="#F2B517" stroke-width="3" stroke-dasharray="6 6" fill="none"/>'
};
let carousel = null;
function renderCarousel() {
  if (carousel) { carousel.wake(); return; }
  const stage = $('#premTrack'), dots = $('#premDots'), caps = $('#premCap'), box = stage.closest('.prem'), playBtn = $('#premPlay');
  const items = PREMIER.filter(p => !p.draft && !p.prog && p.group !== 'ex' && p.group !== 'lvl' && (p.route || PREMIER_SPECS[p.id])), n = items.length;
  carousel = { wake() { } }; if (!n) { box.hidden = true; return; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const open = p => go(p.route || 'premier-' + p.id);
  let cur = 0, auto = n > 1 && !calm.matches, held = false, seen = false, timer = 0, dragged = false;
  // each slide's place relative to the centre: 0 is the centre, -1 and 1 peek in, the rest wait out of sight
  const fold = (d, dir) => dir >= 0 ? ((d + 1) % n + n) % n - 1 : -(((1 - d) % n + n) % n - 1);
  const place = items.map((_, i) => fold(i, 1));
  const slides = items.map((p, i) => {
    const b = el('button', 'pcard'); b.type = 'button'; b.dataset.art = p.art || '';
    const art = el('div', 'part'); art.innerHTML = `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ART[p.art] || ''}</svg>`;
    if (p.img) {
      const im = el('img'); im.alt = ''; im.loading = i ? 'lazy' : 'eager'; im.decoding = 'async'; im.draggable = false; im.onerror = () => im.remove(); im.src = p.img; art.append(im);
    }
    b.append(art); b.onclick = () => { if (dragged) return; if (place[i] === 0) open(p); else turn(place[i], true); };
    stage.append(b);
    const cap = el('div', 'pcap'), text = el('div', 'pctext'), side = el('div', 'pcside'), facts = el('div', 'pfacts'), cta = el('button', 'btn');
    (p.facts || []).forEach(f => facts.append(el('span', null, f)));
    cta.type = 'button'; cta.innerHTML = `<span></span>${icon('M9 6l6 6-6 6')}`; cta.firstChild.textContent = p.cta || 'Open'; cta.onclick = () => open(p);
    text.append(el('span', 'ptag', `${p.sport} · ${p.tag}`), el('h3', 'ptitle', p.title), el('p', null, p.blurb)); side.append(facts, cta); cap.append(text, side); caps.append(cap);
    const d = el('button'); d.type = 'button'; d.setAttribute('aria-label', `Show ${p.title}`); d.onclick = () => { let k = ((i - cur) % n + n) % n; if (k > n / 2) k -= n; turn(k, true); }; dots.append(d);
    return b;
  });
  const paint = () => slides.forEach((b, i) => {
    const d = place[i], p = items[i];
    b.style.setProperty('--d', d); b.classList.toggle('is-cur', d === 0); b.classList.toggle('is-near', Math.abs(d) === 1);
    b.tabIndex = d === 0 ? 0 : -1; b.setAttribute('aria-label', d === 0 ? `${p.cta || 'Open'}: ${p.title}` : `Show ${p.title}`);
    caps.children[i].classList.toggle('on', d === 0); dots.children[i].setAttribute('aria-current', String(d === 0));
  });
  // move a slide to a new place without the glide (it is out of sight when this happens)
  const jump = (i, d) => { if (place[i] === d) return; const b = slides[i]; place[i] = d; b.classList.add('snap'); b.style.setProperty('--d', d); void b.offsetWidth; b.classList.remove('snap'); };
  let settle = 0;
  function turn(k, byUser) {
    if (!k || n < 2) return;
    if (byUser) setAuto(false);
    const dir = Math.sign(k); slides.forEach((_, i) => jump(i, fold(place[i], dir))); // incoming slides line up on the side they arrive from
    place.forEach((d, i) => { place[i] = d - k; }); cur = ((cur + k) % n + n) % n; paint();
    clearTimeout(settle); settle = setTimeout(() => slides.forEach((_, i) => jump(i, fold(place[i], 1))), 600);
    caps.setAttribute('aria-live', byUser ? 'polite' : 'off');
    arm();
  }
  // turning by itself: only on the hub, in view, with nobody pointing at it
  function arm() { clearTimeout(timer); if (auto && !held && seen && !document.hidden) timer = setTimeout(() => { if (route === 'hub') turn(1); }, 7200); }
  function setAuto(on) {
    auto = on && n > 1; arm(); playBtn.hidden = n < 2;
    playBtn.setAttribute('aria-label', auto ? 'Pause the carousel' : 'Play the carousel');
    playBtn.firstElementChild.innerHTML = auto ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M8 5.5v13l11-6.5z"/>';
  }
  playBtn.onclick = () => { held = false; setAuto(!auto); }; // pressing play means go, even while the pointer or focus is still on the carousel
  $('#premPrev').onclick = () => turn(-1, true); $('#premNext').onclick = () => turn(1, true);
  $('#premPrev').hidden = $('#premNext').hidden = dots.hidden = n < 2;
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') turn(-1, true); else if (e.key === 'ArrowRight') turn(1, true); });
  const hold = on => { held = on; arm(); };
  box.addEventListener('pointerenter', () => hold(true)); box.addEventListener('pointerleave', () => hold(false));
  box.addEventListener('focusin', () => hold(true)); box.addEventListener('focusout', () => hold(false));
  document.addEventListener('visibilitychange', arm);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; arm(); }, { threshold: 0.5 }).observe(stage);
  // the slides are placed by transform alone, so the stage itself must never scroll (older browsers without overflow:clip can)
  stage.addEventListener('scroll', () => { if (stage.scrollLeft || stage.scrollTop) stage.scrollTo(0, 0); });
  // swipe or drag sideways to turn; a sideways two-finger scroll does the same
  let px = null, dx = 0;
  stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.premarrow')) return; px = e.clientX; dx = 0; dragged = false; });
  stage.addEventListener('pointermove', e => {
    if (px == null) return; dx = e.clientX - px;
    if (!dragged && Math.abs(dx) > 8) { dragged = true; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch { } }
    if (dragged) stage.style.setProperty('--drag', dx + 'px');
  });
  const drop = () => {
    if (px == null) return; px = null; stage.classList.remove('drag'); stage.style.removeProperty('--drag');
    if (dragged && Math.abs(dx) > 48) turn(dx < 0 ? 1 : -1, true);
    setTimeout(() => { dragged = false; }, 0); // the click that ends a drag must not open the sim
  };
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
  let wsum = 0, wlock = 0;
  stage.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
    const now = performance.now(); if (now < wlock) { wsum = 0; return; }
    wsum += e.deltaX; if (Math.abs(wsum) > 50) { turn(wsum > 0 ? 1 : -1, true); wsum = 0; wlock = now + 800; }
  }, { passive: false });
  carousel.wake = () => { arm(); };
  paint(); setAuto(auto);
}
$('#goGolf').onclick = () => go('golf');
// Credits: the notices and license texts are published beside the page and shown in place, so they can be read wherever the page is embedded.
$('#creditsMore').onclick = async () => {
  const b = $('#creditsMore'), pre = $('#creditsText'), files = ['THIRD_PARTY_NOTICES.md', 'lib/vendor/THREE-LICENSE.txt', 'lib/vendor/MEDIAPIPE-NOTICE.txt', 'lib/vendor/MEDIAPIPE-LICENSE.txt'];
  b.disabled = true;
  const texts = await Promise.all(files.map(f => fetch(f).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status))).catch(() => '(this file could not be loaded)')));
  pre.textContent = texts.map((t, i) => `===== ${files[i]} =====\n\n${t.trim()}`).join('\n\n\n'); pre.hidden = false; b.hidden = true;
};
// Claude settings (footer): one model and effort for every Claude call on the page.
function claudeSettings() {
  const p = claudePrefs(), set = q => { setClaudePrefs(q); claudeSettings(); };
  $('#claudeSetNow').textContent = prefsLabel(p) + (p.model === DEFAULT_PREFS.model && p.effort === DEFAULT_PREFS.effort ? ' (recommended)' : '');
  const fill = (id, list, cur, key) => { const box = $(id); box.textContent = ''; list.forEach(o => box.append(chip(o.name, o.id === DEFAULT_PREFS[key] ? 'recommended' : o.note || '', o.id === cur, () => set({ [key]: o.id })))); };
  fill('#claudeModels', MODELS, p.model, 'model'); fill('#claudeEfforts', EFFORTS, p.effort, 'effort');
}
claudeSettings();
{ const sv = $('#setupVideo'); if (sv) sv.remove(); } // Fix my swing from a video is removed

// ---------- golf setup ----------
function chip(label, sub, pressed, onClick, opts = {}) {
  const b = el('button', 'chip'); b.type = 'button'; b.textContent = label;
  if (sub) b.append(el('small', null, sub));
  b.setAttribute('aria-pressed', String(!!pressed)); b.onclick = onClick;
  if (opts.disabled) { b.disabled = true; b.title = opts.title || ''; }
  else if (opts.title) b.title = opts.title;
  return b;
}
const CLUB_SHORT = { D: 'Driver', '3W': '3W', '5W': '5W', H: 'Hybrid' };
function naturalTerrain(club) { return club.type === 'driver' ? 'tee' : 'fairway'; }
function fixSetup(changed) {
  const s = S.setup, ter = terrainById(s.terrain), club = clubById(s.club);
  let note = '';
  if (!ter.clubs.includes(s.club)) {
    if (changed === 'club') { s.terrain = naturalTerrain(club); note = `${club.name}: moved to the ${terrainById(s.terrain).name.toLowerCase()}, since it is not played from ${ter.name.toLowerCase()}.`; }
    else { const pick = s.terrain === 'gsbunker' ? 'SW' : s.terrain === 'tee' ? 'D' : ter.clubs.includes('7i') ? '7i' : ter.clubs[0]; s.club = pick; note = `Switched to the ${clubById(pick).name.toLowerCase()}: ${club.name.toLowerCase()} is not a real option from ${ter.name.toLowerCase()}.`; }
  }
  if (terrainById(s.terrain).slopes === false) s.slope = 'flat';
  if (s.swing && s.swing !== 'full' && swingFor(s).id === 'full') { // the part swing does not exist with this club or lie
    const w = SWINGS.find(x => x.id === s.swing); s.swing = 'full';
    if (w) note = (note ? note + ' ' : '') + `Back to a full swing: a ${w.name.toLowerCase()} is not played ${PART_TERRAINS.includes(s.terrain) ? 'with the ' + clubById(s.club).name.toLowerCase() : 'from ' + terrainById(s.terrain).name.toLowerCase()}.`;
  }
  return note;
}
let setupNote = '', swingMoved = null, hinted = false;
function showSetup() {
  useScene('golf'); mountStage('golf'); clock.pause();
  buildSetupUI();
  loadGolf(false);
  golf.camMode = 'fixed'; clock.seek(0);
  stage.goTo(stage.userMoved ? null : 'face', { instant: true });
  if (!stage.userMoved) { stage.goTo(setupView(), { instant: true }); curCam = 'tq'; } // the setup screen opens on its three-quarter view, preselected in the camera menu // look a little toward the ball, so the clubhead and ball sit clear of the label in the corner
  golf.update(0);
  camRow($('#setupCams'), ['tq', 'face', 'dtl', 'target', 'overhead'], false);
}
/** The setup screen's default view: three-quarter, looking a little toward the ball so the clubhead and ball sit clear. */
function setupView() { const tq = threeQuarter(), tg = stage.presets.face.target.map((v, i) => v + (golf.ball.position.getComponent(i) - v) * 0.2); return { pos: tq.map((v, i) => tg[i] + (v - tg[i]) * 1.06), target: tg }; }
function threeQuarter() { const f = stage.presets.face.pos, d = stage.presets.dtl.pos; return [f[0] * 0.45 + d[0] * 0.55, 1.5, f[2] * 0.55 + d[2] * 0.45]; }
// The golf lab's reference list (sims/golf/data.js SOURCES), shown under "Sources" on the setup screen.
function buildSources() {
  const ol = $('#golfSourceList'); if (!ol || ol.children.length) return;
  for (const src of SOURCES) {
    const li = el('li', null, src.cite);
    if (src.url && src.url.startsWith('https://')) { const a = el('a', null, src.url.replace(/^https:\/\/(www\.)?/, '').split('/')[0]); a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; li.append(' ', a); }
    li.append(el('span', null, 'Used for: ' + src.use)); ol.append(li);
  }
}
function buildSetupUI() {
  buildSources();
  const s = S.setup, club = clubById(s.club), ter = terrainById(s.terrain);
  const cc = $('#clubChips'); cc.textContent = '';
  // the club is a dropdown: name and carry on each line
  const sel = el('select', 'clubsel'); sel.id = 'clubSel'; sel.setAttribute('aria-label', 'Club');
  CLUBS.forEach(c => { const o = el('option', null, `${c.name}  ·  ${carryFor(c, S.own)} yd`); o.value = c.id; o.selected = c.id === s.club; sel.append(o); });
  sel.onchange = () => { s.club = sel.value; setupNote = fixSetup('club'); changed(); };
  cc.append(sel);
  // the viewer's own distance for the club in hand
  const [lo, hi] = carryRange(club), mine = S.own[club.id] > 0, any = Object.keys(S.own).length > 0, v = carryFor(club, S.own), inp = $('#carryIn');
  const setOwn = y => { if (!(y > 0)) { inp.value = v; return; } S.own[club.id] = Math.min(hi, Math.max(lo, Math.round(y))); store.set('sf.carry', S.own); changed(); };
  $('#carryTitle').textContent = 'Carry'; $('#carryIn').setAttribute('aria-label', `Your ${club.name.replace(/ \(.*/, '').toLowerCase()} carry in yards`);
  inp.min = lo; inp.max = hi; inp.value = v; inp.onchange = () => setOwn(+inp.value);
  $('#carryDown').disabled = v <= lo; $('#carryDown').onclick = () => setOwn(v - 5);
  $('#carryUp').disabled = v >= hi; $('#carryUp').onclick = () => setOwn(v + 5);
  $('#carryReset').hidden = !any; $('#carryReset').onclick = () => { S.own = {}; store.set('sf.carry', S.own); changed(); };
  $('#carryNote').textContent = mine ? 'Your number for a full swing from a flat lie. Every shot with this club is now played to it.'
    : any ? 'Scaled from the clubs you have set. Change it if this club goes a different distance for you.'
    : 'A typical club golfer, not a tour pro. Enter how far you carry this club; the others scale to match until you set them too.';
  const tc = $('#terChips'); tc.textContent = '';
  TERRAINS.forEach(t => tc.append(chip(t.name, null, t.id === s.terrain, () => { s.terrain = t.id; setupNote = fixSetup('terrain'); changed(); })));
  $('#terNote').textContent = ter.blurb; $('#terNote').dataset.notice = setupNote || '';
  const sc = $('#slopeChips'); sc.textContent = '';
  const flatOnly = ter.slopes === false;
  SLOPES.forEach(sl => sc.append(chip(sl.name, null, sl.id === s.slope, () => { s.slope = sl.id; changed(); }, { disabled: flatOnly && sl.id !== 'flat', title: flatOnly ? 'Tee boxes are flat' : '' })));
  const sv = $('#sevChips'); sv.textContent = '';
  if (s.slope !== 'flat') SEVERITY.forEach(v => sv.append(chip(v.name, `${v.deg}°`, v.id === s.sev, () => { s.sev = v.id; changed(); })));
  // swing length: full, half, pitch, chip. Picking one the club or lie cannot play moves you to one that can.
  const part = swingFor(s), wc = $('#swingChips'); wc.textContent = '';
  SWINGS.forEach(w => wc.append(chip(w.name, w.sub || null, w.id === part.id, () => {
    s.swing = w.id; setupNote = ''; swingMoved = null;
    if (w.id !== 'full') {
      const moved = [];
      if (!w.clubs.includes(s.club)) { s.club = w.id === 'pitch' ? 'SW' : 'PW'; moved.push(`switched to the ${clubById(s.club).name.toLowerCase()}`); }
      if (!PART_TERRAINS.includes(s.terrain)) { s.terrain = 'fairway'; moved.push('moved to the fairway'); }
      swingMoved = moved.length ? { key: s.swing + s.club + s.terrain, text: `${w.name}: ${moved.join(' and ')}.` } : null;
    }
    changed();
  })));
  $('#swingNote').textContent = part.blurb || 'The stock shot: a full turn and the full distance for the club.'; $('#swingNote').dataset.notice = swingMoved && swingMoved.key === s.swing + s.club + s.terrain ? swingMoved.text : '';
  // shot shape and trajectory: full swings only; the trajectory options depend on the club
  const can = shapingAllowed(s), tf = can && trajFor(club);
  $('#shapeGroup').hidden = !can; $('#trajGroup').hidden = !tf;
  if (tf && !tf.opts.some(o => o.id === s.traj)) s.traj = 'normal';
  const shc = $('#shapeChips'); shc.textContent = '';
  SHAPES.forEach(x => shc.append(chip(x.name, null, x.id === s.shape, () => { s.shape = x.id; changed(); })));
  const shp = SHAPES.find(x => x.id === s.shape) || SHAPES[0];
  $('#shapeNote').textContent = shp.how || 'Face square to the target and a neutral path. Pick a shape to see how to curve it on purpose.';
  if (tf) {
    $('#trajTitle').textContent = tf.label;
    const trc = $('#trajChips'); trc.textContent = '';
    tf.opts.forEach(o => trc.append(chip(o.name, null, o.id === s.traj, () => { s.traj = o.id; changed(); })));
    const tr = tf.opts.find(o => o.id === s.traj); $('#trajNote').textContent = (tr && tr.how ? tr.how + ' ' : '') + tf.note;
  }
  ['#terChips', '#slopeChips', '#sevChips', '#swingChips', '#shapeChips', '#trajChips'].forEach(q => chipsToSelect($(q)));
  notesToTips($('[data-screen="golf"] .panel'));
  $('#watchBtn').onclick = () => go('golf-swing');
}
// Every setup row is a dropdown: the chips stay in the page, hidden, and the select presses the matching one,
// so each row keeps its own rules (disabled lies, moves to a playable club or terrain).
function chipsToSelect(box) {
  if (!box) return;
  const btns = [...box.querySelectorAll('button.chip')];
  box.classList.add('as-select'); box.querySelector('select.optsel')?.remove();
  if (!btns.length) return;
  const sel = el('select', 'clubsel optsel'); sel.setAttribute('aria-label', box.getAttribute('aria-label') || 'Choose');
  btns.forEach((b, i) => {
    const label = b.firstChild ? b.firstChild.textContent : b.textContent, sub = b.querySelector('small');
    const o = el('option', null, sub ? `${label}  ·  ${sub.textContent}` : label); o.value = String(i);
    o.disabled = b.disabled; o.selected = b.getAttribute('aria-pressed') === 'true'; sel.append(o);
  });
  sel.onchange = () => btns[+sel.value].click();
  box.prepend(sel);
}
// Each row's explanation moves into an (i) beside its label; a change the lab made for you (data-notice) stays in view.
function notesToTips(panel) {
  if (!panel) return;
  panel.querySelectorAll('.group').forEach(g => {
    const h = g.querySelector(':scope > h3'), n = g.querySelector(':scope > p.note');
    if (!h || !n) return;
    n.classList.add('tipsrc');
    let tip = h.querySelector('.info');
    const txt = n.textContent.trim();
    if (!txt) { tip?.remove(); } else {
      if (!tip) { tip = el('button', 'info'); tip.type = 'button'; tip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span class="tip" role="tooltip"></span>'; h.append(tip); }
      tip.setAttribute('aria-label', 'About ' + (h.firstChild ? h.firstChild.textContent : h.textContent).trim().toLowerCase());
      tip.querySelector('.tip').textContent = txt;
    }
    let nb = g.querySelector(':scope > p.notice');
    const notice = n.dataset.notice || '';
    if (notice) { if (!nb) { nb = el('p', 'notice'); nb.setAttribute('role', 'status'); n.after(nb); } nb.textContent = notice; }
    else nb?.remove();
  });
}
function changed() { syncCarry(); store.set('sf.setup', S.setup); buildSetupUI(); loadGolf(false); golf.update(0); updateSetupHud(); render(); }
function loadGolf(force) {
  const k = setupKey(); if (!force && S.loadedKey === k) return;
  golf.load(S.setup); S.loadedKey = k; vctx.onGolfLoad && vctx.onGolfLoad();
  clock.setRange(0, golf.duration);
  updateSetupHud();
}
function updateSetupHud() {
  const lay = golf.lay, h = $('#setupHud'); if (!lay) return;
  const P = golf.sw.P;
  const dist = swingFor(S.setup).id === 'chip' ? `Pin ${Math.round(lay.pin / YD)} yd, green starts 2 yd away` : lay.kind === 'fairway' ? `Fairway target ${Math.round(lay.pin / YD)} yd` : `Pin ${Math.round(lay.pin / YD)} yd`;
  h.innerHTML = ''; h.append(el('b', null, setupLabel())); h.append(el('div', null, dist + (Math.abs(Math.tan(P.bodyAim * Math.PI / 180) * lay.pin / YD) >= 0.5 ? ` · body aimed ${Math.abs(Math.round(Math.tan(P.bodyAim * Math.PI / 180) * lay.pin / YD))} yd ${P.bodyAim > 0 ? 'right' : 'left'}` : '')));
}

// ---------- camera + overlay buttons ----------
const CAM_LABEL = { tq: 'Three-quarter', auto: 'Auto', face: 'Face-on', dtl: 'Down the line', target: 'From target', overhead: 'Overhead', impact: 'Impact cam', side: 'Left side', right: 'Right side', front: 'Front', behind: 'Behind', best: 'Best angle', stage: 'Stage front' };
function camRow(host, names, withAuto, onChange) {
  host.textContent = '';
  const btns = [];
  const sync = () => btns.forEach(([n, b]) => b.setAttribute('aria-pressed', String(n === 'auto' ? golf.camMode === 'auto' && active === 'golf' : curCam === n && !(active === 'golf' && golf.camMode === 'auto'))));
  (withAuto ? ['auto', ...names] : names).forEach(n => {
    const b = el('button', null, CAM_LABEL[n]); b.type = 'button';
    b.onclick = () => { if (n === 'auto') { golf.camMode = 'auto'; } else { if (active === 'golf') golf.camMode = 'fixed'; curCam = n; stage.goTo(n === 'tq' ? setupView() : n); } sync(); onChange && onChange(n); };
    btns.push([n, b]); host.append(b);
  });
  host._sync = sync; sync();
}
let curCam = null;
golf.onCamMode = () => { curCam = null; document.querySelectorAll('.camrow').forEach(h => h._sync && h._sync()); };
function overlayRow() {
  const host = $('#ovRow'); host.textContent = '';
  [['plane', 'Swing plane'], ['trail', 'Club path'], ['tracer', 'Ball tracer'], ['aim', 'Alignment']].forEach(([k, lab]) => {
    const b = el('button', null, lab); b.type = 'button'; b.setAttribute('aria-pressed', String(golf.overlays[k]));
    b.onclick = () => { golf.overlays[k] = !golf.overlays[k]; b.setAttribute('aria-pressed', String(golf.overlays[k])); golf.update(clock.t); };
    host.append(b);
  });
}

// ---------- golf swing screen ----------
const POS_CAM = { P1: 'face', P2: 'dtl', P3: 'face', P4: 'dtl', P5: 'face', P6: 'dtl', P7: 'face', P8: 'dtl', P9: 'face', P10: 'target', top: 'dtl' };
let swingEntered = null;
function showSwing(pos) {
  useScene('golf'); mountStage('swing'); $('#barSlot').append(bar.el);
  const fresh = S.loadedKey !== setupKey();
  loadGolf(false);
  bar.clock.setRange(0, golf.duration);
  bar.setWarp(golf.warp()); bar.setMarks(golf.marks());
  camRow($('#swingCams'), ['face', 'dtl', 'target', 'overhead', 'impact'], true);
  overlayRow();
  const m = pos && golf.marks().find(x => x.id === pos); // a position this swing does not have (P3 of a chip) shows the swing instead
  if (m) {
    clock.pause(); clock.seek(m.t);
    golf.camMode = 'fixed'; curCam = POS_CAM[pos] || 'face'; stage.goTo(curCam);
    $('#swingCams')._sync();
    renderPosition(pos);
  } else {
    if (fresh || swingEntered !== S.loadedKey) { golf.camMode = 'auto'; golf.snapCam = true; clock.seek(0); clock.setSpeed(1); clock.play(); swingEntered = S.loadedKey; $('#swingCams')._sync(); }
    renderSwingPanel();
  }
  const hint = $('#dragHint'); hint.style.opacity = hinted ? 0 : 1; if (!hinted) setTimeout(() => hint.style.opacity = 0, 1200); hinted = true; // shown once, and gone before the club moves far: on a phone it sits over the golfer
}
function renderSwingPanel() {
  const p = $('#swingPanel'); p.textContent = '';
  const head = el('div', 'headedit'), ht = el('div'); ht.append(el('span', 'eyebrow', 'The ideal swing for'), el('h2', null, setupLabel()));
  const edit = el('a', 'editbtn'); edit.href = '#golf'; edit.title = 'Change setup'; edit.setAttribute('aria-label', 'Change setup');
  edit.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  head.append(ht, edit); p.append(head);
  const tabs = el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
  const body = el('div'); body.id = 'tabBody';
  if (S.tab === 'ask') S.tab = 'setup';
  [['setup', 'Setup'], ['positions', 'Positions'], ['shot', 'Shot']].forEach(([id, lab]) => {
    const b = el('button', null, lab); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(S.tab === id));
    b.onclick = () => { S.tab = id; renderSwingPanel(); }; tabs.append(b);
  });
  p.append(tabs, body);
  if (S.tab === 'setup') renderSetupTab(body);
  if (S.tab === 'positions') renderPositionsTab(body);
  if (S.tab === 'shot') renderShotTab(body);
  if (S.tab === 'ask') { const c = golfChat(); c.setKey(setupKey()); body.append(c.el); }
  const row = el('div', 'btnrow');
  const again = el('button', 'btn cta'); again.type = 'button'; again.innerHTML = icon('M12 5a7 7 0 1 1-6.6 4.7') + 'Watch again';
  again.onclick = () => { swingEntered = null; showSwing(null); };
  const change = el('button', 'btn'); change.type = 'button'; change.textContent = 'Change setup'; change.onclick = () => go('golf');
  // changing the setup is the pencil beside the heading; replaying lives in the playback bar
}
function setupItems() {
  const s = S.setup, P = golf.sw.P, club = P.club, part = P.part, fam = part ? { ...CLUB_SETUP[club.type], ...part.setup } : CLUB_SETUP[club.type], ter = P.ter, ts = ter.setup || {};
  const items = [];
  const add = (k, v, why) => items.push({ k, v, why });
  const bp = P.ballPos * 39.37;
  const bpTxt = Math.abs(bp) < 0.4 ? 'Centre of the stance' : `${Math.abs(bp).toFixed(1)} in ${bp > 0 ? 'forward of' : 'behind'} centre`;
  const bpWhy = [ts.ballPosAdd ? (ts.ballPosAdd > 0 ? 'Moved forward for this lie.' : ter.fx?.attackAdd > 0 ? `Moved back a touch so the club meets the ball before the ${ter.id === 'fwbunker' ? 'sand' : 'ground'}.` : 'Moved back for a cleaner, descending strike.') : '', s.slope === 'up' ? 'Slightly forward on an upslope.' : s.slope === 'down' ? (s.terrain === 'gsbunker' ? 'A little less so on a downslope, so the club still enters the sand behind the ball.' : 'Back on a downslope so you catch the ball first.') : ''].filter(Boolean).join(' ');
  add('Ball', Math.abs(bp) < 0.4 && /^Centre of the stance/.test(fam.ball) ? `${fam.ball}.` : `${fam.ball}. Here: ${bpTxt[0].toLowerCase() + bpTxt.slice(1)}.`, bpWhy); // do not say centre twice
  add('Stance', `${fam.stance} (${Math.round(P.stance * 39.37)} in between the heels)${P.stanceOpen + (P.feetOpen || 0) ? `, ${P.feetOpen ? 'feet ' : ''}open about ${P.stanceOpen + (P.feetOpen || 0)}° to the target` : ''}.`, s.slope === 'below' ? 'Wider for balance with the ball below your feet.' : ts.dig ? 'Wiggle the feet into the sand for a stable base.' : '');
  add('Weight', ts.weightLead ? `${Math.round(ts.weightLead * 100)}% on the lead foot, and keep it there.` : part && s.slope !== 'up' ? fam.weight + '.' : s.slope === 'up' ? 'More on the trail (downhill) foot, matching the slope.' : s.slope === 'down' ? 'More on the lead (downhill) foot.' : fam.weight, ts.weightLead || s.slope === 'up' ? 'Changed for this lie.' : s.slope === 'down' ? (part ? 'The downslope adds to it.' : 'Changed for this lie.') : '');
  add('Posture', `${fam.posture}. Spine tilted about ${Math.round(P.tau)}° forward.`, s.slope === 'above' ? 'Stand taller: the ball is closer to your hands.' : s.slope === 'below' ? 'Bend more from the hips and knees to get down to the ball.' : s.slope === 'up' || s.slope === 'down' ? 'Shoulders tilted to match the slope.' : '');
  const choke = P.gripDown > 0.004;
  add('Grip', choke ? (/^Choke down an inch /.test(ts.grip || '') ? `Choke down about ${(P.gripDown / IN).toFixed(1)} in ${ts.grip.replace(/^Choke down an inch /, '')}` : `Choke down about ${(P.gripDown / IN).toFixed(1)} in.${ts.grip ? ' ' + ts.grip : ''}`) : ts.grip || 'Neutral grip, light-to-medium pressure.', choke ? (part && !ter.setup?.gripDown ? 'A shorter club is easier to control on a short swing.' : ter.setup?.gripDown ? 'Shortens the club to match the lie.' : 'Changed for the trajectory you picked.') : '');
  { const a = clubAt('P1'); if (a) add('Hands', `${Math.abs(a.ahead) < 0.3 ? 'Level with the ball' : `${Math.abs(a.ahead).toFixed(1)} in ${a.ahead > 0 ? 'ahead of' : 'behind'} the ball`}, ${a.high < a.hip - 3.5 ? 'in front of the thighs' : 'in front of the belt'}. ${Math.abs(a.lean) < 0.8 ? 'The shaft does not lean either way.' : `The shaft leans ${Math.round(Math.abs(a.lean))}° ${a.lean > 0 ? 'toward' : 'away from'} the target.`}`, ''); }
  const ydAt = d => Math.abs(Math.tan(d * Math.PI / 180) * golf.lay.pin / YD).toFixed(0), sideOf = d => d > 0 ? 'right' : 'left';
  const slopeWhy = s.slope === 'flat' ? '' : `The ${s.slope === 'above' ? 'face points left with the ball above your feet' : s.slope === 'below' ? 'face points right with the ball below your feet' : 'slope pushes the ball off line'}.`;
  if (shapingAllowed(s) && s.shape !== 'straight') { // body along the swing path, face between the body line and the pin
    const between = P.faceAim * P.bodyAim > 0 && Math.abs(P.faceAim) < Math.abs(P.bodyAim), pin = golf.lay.kind === 'fairway' ? 'target' : 'pin';
    add('Aim', `Feet, hips and shoulders about ${ydAt(P.bodyAim)} yd ${sideOf(P.bodyAim)} of the ${pin} (the white stick shows your body line). Clubface about ${ydAt(P.faceAim)} yd ${sideOf(P.faceAim)} of the ${pin}${between ? `, between your body line and the ${pin}` : ''}.`, (`The ball starts close to where the face points and curves back toward the ${pin}. ` + slopeWhy).trim());
  } else if (+ydAt(P.aim) >= 1) add('Aim', `About ${ydAt(P.aim)} yd ${sideOf(P.aim)} of the pin (the white stick shows your body line).`, slopeWhy);
  else add('Aim', part && P.feetOpen ? 'Feet a little open to the target line (white stick). Shoulders, swing and clubface stay square to it (yellow stick). The open feet make room for the arms to swing through.' : P.stanceOpen ? 'Body open to the left, clubface open to the right. The face sends the ball at the pin.' : 'Feet, hips and shoulders parallel to the target line (yellow stick).', '');
  const lowTraj = shapingAllowed(s) && ((trajFor(club) || { opts: [] }).opts.find(o => o.id === s.traj) || {}).swingLen < 1, punch = ts.finishLen < 1, lenLie = ((ts.swingLen || 1) < 1 && !punch) || s.slope !== 'flat';
  const lenWhy = [lenLie ? 'for balance' : '', punch ? 'to punch the ball out' : lowTraj ? 'to keep the flight down' : ''].filter(Boolean).join(' and ') || 'for balance'; // why the swing is shorter: balance on the lie, a punch out of a divot, a low shot, or two of them
  add('Swing', part ? fam.thought + '.' + (ts.swing ? ' From this lie: ' + ts.swing : '') : ts.swing || fam.thought + '.', [ts.steep ? 'Steeper swing.' : '', P.swingLen < 0.97 ? `About ${Math.round(P.swingLen * 100)}% length ${lenWhy}.` : ''].filter(Boolean).join(' '));
  add('Tempo', part ? `Shorter and smoother than a full swing: back ${golf.sw.Tb.toFixed(2)} s, down ${golf.sw.Td.toFixed(2)} s (${(golf.sw.Tb / golf.sw.Td).toFixed(1)}:1). Never slow down into the ball.` : `3:1 tempo, back to down. Backswing ${golf.sw.Tb.toFixed(2)} s, downswing ${golf.sw.Td.toFixed(2)} s.`, part ? 'Short-game tempo is nearer 2:1 than the 3:1 of a full swing.' : '');
  if (part) { try { const e = expected(s); add('Distance', part.id === 'chip' ? `Carries about ${Math.max(1, Math.round(e.carry / YD))} yd, then rolls the rest of the ${Math.round(e.total / YD)} yd to the hole. Less loft means less air and more roll.` : `Carries about ${Math.round(e.carry / YD)} yd and finishes about ${Math.round(e.total / YD)} yd away${part.id === 'half' ? `, roughly ${Math.round(100 * part.carryFrac)}% of the full ${club.name.toLowerCase()}` : ''}.`, 'From the launch model for this club and swing length.'); } catch {} }
  if (s.terrain === 'gsbunker' || s.terrain === 'fwbunker') add('Rule', 'Hover the club above the sand at address: touching the sand in a bunker before the stroke is a penalty (Rule 12.2b).', '');
  if (club.type === 'driver' && fam.tee) { const lowTee = shapingAllowed(s) && s.traj === 'low'; add('Tee', lowTee ? 'About half an inch lower than usual, so less of the ball sits above the crown.' : fam.tee + '.', lowTee ? 'Changed for the trajectory you picked.' : ''); }
  if (shapingAllowed(s)) {
    const shp = SHAPES.find(x => x.id === s.shape) || SHAPES[0], tf = trajFor(club), tr = tf && tf.opts.find(o => o.id === s.traj);
    const mine = (() => { try { return expected({ ...s, aim: P.aim }); } catch { return null; } })();
    if (shp.id !== 'straight') add('Shape', shp.how + (mine ? ` Starts about ${Math.abs(Math.round(Math.tan(mine.launch.dir * Math.PI / 180) * mine.carry / YD))} yd ${mine.launch.dir > 0 ? 'right' : 'left'} of the target line and curves back.` : ''), 'Changed for the shape you picked.');
    // say what the carry does and what the total does: a low shot carries shorter but can finish level or longer
    const refOf = st => { try { return reference(st); } catch { return null; } }, rm = refOf(s), rs = refOf({ ...s, shape: 'straight', traj: 'normal' }); // the same numbers the Shot tab shows
    const dCar = rm && rs ? (rm.carry - rs.carry) / YD : 0, dRun = rm && rs ? (rm.total - rs.total) / YD : 0, far = d => `${Math.round(Math.abs(d))} yd ${d < 0 ? 'shorter' : 'longer'}`;
    const dist = Math.abs(dCar) >= 3 ? ` Carries about ${far(dCar)} than the stock shot` + (Math.abs(dRun - dCar) < 3 ? '.' : Math.abs(dRun) < 3 ? ', then runs out to about the same total.' : `, then runs out to finish about ${far(dRun)}.`) : Math.abs(dRun) >= 3 ? ` Finishes about ${far(dRun)} than the stock shot.` : '';
    if (tr && tr.id !== 'normal') add(tf.label, tr.how + dist, 'Changed for the trajectory you picked.');
  }
  if (s.terrain !== 'gsbunker' && (s.slope === 'up' || s.slope === 'down' || ter.fx?.speedMul < 0.98 || ter.fx?.launchAdd)) {
    try {
      // the pin sits where a clean strike from this lie finishes, so its distance against the flat-fairway total is how the lie plays
      const flat = { ...s, slope: 'flat', terrain: s.terrain === 'tee' ? 'tee' : 'fairway' }, here = golf.lay.pin, ref = layout(flat).pin, dy = (here - ref) / YD;
      // off a downslope or out of a divot the ball flies shorter and then runs past the flat-lie spot: say both, as the Shot tab gives the carry
      const dc = (reference(s).carry - reference(flat).carry) / YD, far = d => `${Math.round(Math.abs(d))} yd ${d < 0 ? 'shorter' : 'longer'}`;
      if (Math.abs(dy) >= 4) { const n = Math.abs(dy) / 11; add('Distance', `${Math.abs(dc) >= 3 && dc * dy < 0 ? `Carries about ${far(dc)} than from a flat fairway lie, then runs out to finish about ${far(dy)}` : `Plays about ${far(dy)} than from a flat fairway lie`}: ${n < 0.75 ? `half a club ${dy < 0 ? 'more' : 'less'}` : `take ${Math.round(n)} club${Math.round(n) > 1 ? 's' : ''} ${dy < 0 ? 'more' : 'less'}`}.`, 'From the launch model for this lie.'); }
    } catch (e) { /* model unavailable */ }
  }
  const sl = SLOPE_SETUP[s.slope];
  if (sl) add('Expect', sl.flight, '');
  else if (ter.id === 'firstcut' || ter.id === 'rough') add('Expect', 'Less spin than from the fairway, because grass gets between the face and the ball. It stops less quickly when it lands.', '');
  else if (ter.id === 'divot') add('Expect', 'Lower flight with less spin and more run.', '');
  return items;
}
function renderSetupTab(body) {
  const ul = el('ul', 'check');
  const items = setupItems();
  items.forEach(it => { const li = el('li', it.why ? 'adj' : ''); li.append(el('b', null, it.k)); const d = el('div', null, it.v); if (it.why) d.append(el('span', 'why', it.why)); li.append(d); ul.append(li); });
  body.append(ul);
  if (items.some(it => it.why)) body.append(el('p', 'note', 'Highlighted rows change because of the lie or the shot you picked.'));
}
function renderPositionsTab(body) {
  const ul = el('ul', 'pos');
  golf.marks().filter(m => m.id && m.id !== 'land' && m.id !== 'rest').forEach(m => {
    const li = el('li'); const b = el('button'); b.type = 'button';
    b.append(el('span', 'pid', m.id === 'top' ? 'Top' : m.id), el('span', 'pn', m.label), el('span', 'muted', `${m.t.toFixed(2)}s`));
    b.onclick = () => go('golf-pos-' + m.id); li.append(b); ul.append(li);
  });
  body.append(ul);
  body.append(el('p', 'note', 'Open a position to freeze it and see the numbers. Shift + arrow keys also jump between positions.'));
}
function measures(t, id) {
  const s = golf.sw.sample(t); const o = [], c = clubAt(id), P = golf.sw.P;
  if (c) {
    const top = id === 'P4' || id === 'top', near = id === 'P1' || id === 'P7', ball = ['P1', 'P6', 'P7', 'P8'].includes(id) || (id === 'top' && Math.abs(c.ahead) < 9);
    o.push(['Hands', handsHigh(c) + (ball ? `, ${Math.abs(c.ahead) < 0.3 ? 'level with the ball' : `${Math.abs(c.ahead).toFixed(1)} in ${c.ahead > 0 ? 'ahead of' : 'behind'} the ball`}` : top && c.overTrail > 2 ? `, about ${Math.round(c.overTrail)} in above the trail shoulder` : '')]);
    const toward = Math.abs(c.point) < 90;
    o.push(['Shaft', near ? (Math.abs(c.lean) < 0.8 ? 'Upright seen from the front: no lean' : `Leans ${Math.round(Math.abs(c.lean))}° ${c.lean > 0 ? 'toward' : 'away from'} the target`)
      : Math.abs(c.up) <= 7 ? `Parallel to the ground, pointing ${toward ? 'toward' : 'away from'} the target`
      : c.up > 0 ? (top && toward ? `${Math.round(c.up)}° short of parallel` : `Points up, ${Math.round(c.up)}° above level`) : `Points down, ${Math.round(-c.up)}° below level`]);
    if (id !== 'P9' && id !== 'P10') o.push(['Wrists', `${Math.round(c.armShaft / 5) * 5}° between the lead arm and the shaft${c.armShaft > 150 ? ' (nearly in line)' : c.armShaft < 100 ? ' (fully hinged)' : ''}`]);
    const fo = `${Math.abs(P.faceOpen).toFixed(1).replace('.0', '')}° ${P.faceOpen > 0 ? 'open' : 'closed'}`, set = !P.faceOpen ? '' : ` Set ${fo} for this shot.`;
    let face;
    if (near) { const r = id === 'P7' ? plan() : null, aim = lineOff(), f = r ? r.face + aim : P.bodyAim - P.stanceOpen + P.faceOpen, pth = r ? r.path + aim : P.bodyAim - P.stanceOpen;
      const ftp = f - pth, to = id === 'P7' ? 'the swing path' : 'your body line';
      face = (Math.abs(f) < 0.5 ? 'Square to the target line' : `Points ${Math.abs(f).toFixed(1)}° ${f > 0 ? 'right' : 'left'} of the target`) + (Math.abs(ftp) < 0.5 ? '' : `, ${Math.abs(ftp).toFixed(1)}° ${ftp > 0 ? 'open' : 'closed'} to ${to}`) + '.'
        + (id === 'P1' && P.ter.id === 'rough' && P.faceOpen > 0 ? ' Opened a touch because the grass will shut it on the way through.' : ''); }
    else if (id === 'P10') face = '';
    else if (!top && Math.abs(c.up) <= 12) face = `Toe ${c.toeUp > 0 ? 'up' : 'down'}${Math.abs(c.toeUp) < 75 ? `, tipped about ${Math.round((90 - Math.abs(c.toeUp)) / 5) * 5}° from vertical` : ''}: flat to the back of the lead hand.` + set;
    else face = `Tilted about ${Math.round(Math.abs(c.faceUp) / 5) * 5}° toward the ${c.faceUp > 0 ? 'sky' : 'ground'}, flat to the back of the lead hand and forearm.` + set;
    if (face) o.push(['Clubface', face]);
  }
  o.push(['Shoulder turn', `${Math.round(Math.abs(s.chest))}° ${s.chest < -1 ? 'away from' : s.chest > 1 ? 'toward' : 'square to'} target`]); o.push(['Hip turn', `${Math.round(Math.abs(s.hip))}° ${s.hip < -1 ? 'closed' : s.hip > 1 ? 'open' : 'square'}`]); // the rows are measured along the slope; at address say what the slope itself does to the weight
    const low = P.rigTilt > 0 ? 'trail' : 'lead', onSlope = id === 'P1' && P.rigTilt;
    o.push(['Weight shift', Math.abs(s.sway) < 0.005 ? 'Centred' + (onSlope ? ` between the feet, which on this slope puts more weight on the ${low} (downhill) foot` : '')
      : `${(Math.abs(s.sway) * 39.37).toFixed(1)} in ${s.sway > 0 ? 'toward' : 'away from'} the target` + (!onSlope ? '' : (s.sway > 0) === (P.rigTilt < 0) ? ', and the slope adds to it' : `, though the slope still leaves more weight on the ${low} (downhill) foot`)]);
  const ti = golf.trailTimes; const i = Math.round((t - ti[0]) * 240); // the trail is sampled 240 times a second
  if (i > 1 && i < ti.length - 1) { const pts = golf.trail.geometry.attributes.position; const a = new THREE.Vector3().fromBufferAttribute(pts, i - 1), b = new THREE.Vector3().fromBufferAttribute(pts, i + 1); const mph = a.distanceTo(b) / (ti[i + 1] - ti[i - 1]) / 0.44704; const k = golf.animSpeed > 1 ? plan().cs / golf.animSpeed : 1; o.push(['Clubhead speed', mph * k < 5 ? 'Nearly still (changing direction)' : `${Math.round(mph * k)} mph`]); } // the animation's speed profile, scaled so impact reads the club speed of a clean strike
  return o;
}
function renderPosition(id) {
  const p = $('#swingPanel'); p.textContent = '';
  const ms = golf.marks().filter(m => m.id && m.id !== 'land' && m.id !== 'rest');
  const i = ms.findIndex(m => m.id === id), m = ms[i];
  const head = el('div'); head.append(el('span', 'eyebrow', setupLabel()), el('h2', null, `${id === 'top' ? '' : id + ' '}${m.label}`)); p.append(head);
  p.append(el('p', null, m.note || ''));
  const extra = positionExtra(id); if (extra) p.append(el('p', 'note', extra));
  const ul = el('ul', 'check'); measures(m.t, id).forEach(([k, v]) => { const li = el('li'); li.append(el('b', null, k), el('div', null, v)); ul.append(li); }); p.append(ul);
  const row = el('div', 'btnrow');
  const prev = el('button', 'btn'); prev.type = 'button'; prev.innerHTML = icon('M15 18l-6-6 6-6') + 'Previous'; prev.disabled = i <= 0; prev.onclick = () => go('golf-pos-' + ms[i - 1].id);
  const next = el('button', 'btn'); next.type = 'button'; next.innerHTML = 'Next' + icon('M9 6l6 6-6 6'); next.disabled = i >= ms.length - 1; next.onclick = () => go('golf-pos-' + ms[i + 1].id);
  const play = el('button', 'btn cta'); play.type = 'button'; play.textContent = 'Play from here'; play.onclick = () => { clock.setSpeed(0.25); clock.play(); };
  row.append(prev, next, play); p.append(row);
  p.append(el('p', 'kbd', 'Back returns to the full swing. Drag the 3D view to see this position from any side.'));
}
function positionExtra(id) {
  const P = golf.sw.P, c = P.club;
  if (id === 'P1') return `With the ${c.name.toLowerCase()}, the golfer stands ${Math.round(golf.sw.dz * 39.37)} in from the ball line with the spine tilted ${Math.round(P.tau)}°.`;
  if (id === 'P4') { // say what the picture shows: a shortened swing or a shorter club stops short of parallel
    const c4 = clubAt('P4'), full = c4 && Math.abs(c4.up) <= 7, kind = { driver: 'the driver', wood: 'a fairway wood', hybrid: 'a hybrid' }[c.type];
    if (full) return `With ${kind || 'this club'} the shaft reaches about parallel to the ground and points at the target.`;
    if (P.swingLen < 0.97) return 'This setup shortens the swing, so the shaft stops well short of parallel.';
    return c.type === 'wedge' ? 'Wedges stop short of parallel: control matters more than speed.' : c.type === 'iron' ? 'Irons stop a little short of parallel.' : `With ${kind || 'this club'} the shaft stops a little short of parallel.`;
  }
  if (id === 'P7' && S.setup.terrain === 'gsbunker') return 'The club enters the sand an inch or two behind the ball and keeps moving under it. The low point is under the ball, not in front of it, and the face never touches the ball.';
  if (id === 'P7' && P.part) return `The club is still travelling down at about ${Math.round(Math.abs(plan().attack))}° when it meets the ball, so the low point is just in front of it.` + slopeAttackNote(' Here the angle is measured along the %s.');
  if (id === 'P7') { const a = plan().attack, dn = `${Math.abs(a).toFixed(1)}° ${a < 0 ? 'down' : 'up'}`, stock = Math.abs(a - c.tour[4]) < 0.05, lie = (terrainById(S.setup.terrain).fx || {}).attackAdd || 0;
    return c.type === 'driver' ? (a > 0.3 ? `Teed forward, the driver meets the ball just after the low point, travelling ${dn}.` : `The driver sweeps the ball off the tee with a nearly level strike, ${dn} here.`) + (stock ? ' That is the Tour average.' : ` The Tour average for a stock drive is ${Math.abs(c.tour[4])}° down.`)
      : `The club is still travelling ${dn} when it meets the ball, so the low point is in front of it.` + (stock ? ' That is the Tour average with this club.'
        : lie ? ` That is about ${Math.abs(lie)}° ${lie < 0 ? 'steeper' : 'shallower'} than the Tour average for a stock shot with this club (${Math.abs(c.tour[4])}° down): from this lie ${lie < 0 ? 'the club has to get down to the ball before the ground or the grass gets in the way' : 'the ball is picked clean off the surface'}.`
          : ` The Tour average for a stock shot with this club is ${Math.abs(c.tour[4])}° down.`) + slopeAttackNote(' Here the angle is measured along the %s.'); }
  return '';
}
// On an uphill or downhill lie the swing follows the ground, so the attack angle is given along the slope. A launch
// monitor measures from level, so its reading differs by up to the angle of the slope.
function slopeAttackNote(lead) {
  const sl = S.setup.slope, up = sl === 'up'; if (!up && sl !== 'down') return '';
  const deg = (SEVERITY.find(v => v.id === S.setup.sev) || SEVERITY[1]).deg;
  return lead.replace('%s', `${deg}° ${up ? 'upslope' : 'downslope'}`) + ` A launch monitor measures from level, so on this lie it reads more ${up ? 'upward' : 'downward'}, by up to ${deg}°.`;
}
function fmtYd(m) { return `${Math.round(m / YD)}`; }
function renderShotTab(body) {
  const sh = golf.shot, P = golf.sw.P, lay = golf.lay;
  const wrap = el('div', 'shot'); body.append(wrap);
  const sec = (...kids) => { const s = el('div', 'sec'); s.append(...kids); wrap.append(s); return s; };
  const short = ['pitch', 'chip'].includes(swingFor(S.setup).id);
  // the ideal shot for this setup: where it finishes, then the four headline numbers
  const outcome = el('div', 'result'), fin = el('div');
  fin.append(el('span', 'lab', 'Finishes'), el('span', 'pill good', lay.kind === 'fairway' ? 'In the fairway, at the marker' : 'On the green, beside the hole')); outcome.append(fin);
  const big = el('div', 'big');
  const cell = (v, l) => { const d = el('div'); d.append(el('b', null, v), el('span', 'lab', l)); return d; };
  const cv = sh.curve / YD;
  big.append(cell(fmtYd(sh.carry), 'carry yd'), cell(fmtYd(sh.total), 'total yd'), cell(`${Math.round(sh.apex / 0.3048)}`, 'peak ft'), cell(Math.abs(cv) < 0.5 ? '0' : `${Math.round(Math.abs(cv))}${cv > 0 ? 'R' : 'L'}`, 'curve yd'));
  sec(outcome, big, el('p', 'note', 'The ideal shot for this setup. Every swing in the lab goes to plan, so the same setup always plays the same shot.'));
  // strike: where on the face the ball meets the club
  const sand = lay.kind === 'bunker', type = P.club.type;
  const card = el('div', 'strike'), txt = el('div', 'txt'), keys = el('div', 'keys');
  const key = (cls, label) => { const k = el('span'); k.append(el('i', cls), document.createTextNode(label)); keys.append(k); };
  key('k-sweet', 'Sweet spot'); if (sand) key('k-sand', 'Sand');
  txt.append(el('span', 'lab', 'Strike on the clubface'), el('b', null, sand ? 'Sand first' : 'Middle of the face'), el('p', null, strikeNote(sand, specialShot(S.setup), terrainById(S.setup.terrain).fx)), keys);
  card.append(clubface(type, sand), txt);
  wrap.append(card);
  const x = sh.shot, aim = lineOff(); // face and path are reported from the target line, as a launch monitor does
  const side = (v, pos = 'right', neg = 'left') => Math.abs(v) < 0.05 ? '0°' : `${Math.abs(v).toFixed(1)}° ${v > 0 ? pos : neg}`;
  // clubface at impact: where the face points, where the club travels, and what the ball does with the difference
  const face = x.face + aim, path = x.path + aim, ftp = x.face - x.path, start = x.dir;
  const dcard = el('div', 'strike'), dtxt = el('div', 'txt'), dkeys = el('div', 'keys');
  [['k-path', 'Club path'], ['k-face', 'Clubface'], ['k-flight', 'Ball flight']].forEach(([c, l]) => { const k = el('span'); k.append(el('i', c), document.createTextNode(l)); dkeys.append(k); });
  dtxt.append(el('span', 'lab', 'Clubface at impact'), el('b', null, Math.abs(ftp) < 0.75 ? 'Square to the swing path' : `${Math.abs(ftp).toFixed(1)}° ${ftp > 0 ? 'open' : 'closed'} to the swing path`),
    el('p', null, sand ? 'The club swings left along the open stance with the face open to it. The sand throws the ball out between the two, close to the target line.' : `The ball starts ${Math.abs(start) < 0.5 ? 'at the target' : side(start) + ' of the target'}, ${Math.abs(ftp) < 0.05 ? 'where the face points, and flies straight' : Math.abs(ftp) < 0.75 ? 'where the face points, and flies nearly straight' : `between the face and the path but nearer the face, then curves ${ftp > 0 ? 'right' : 'left'}`}.`), dkeys);
  dcard.append(delivery(face, path, start, Math.atan2(sh.offline, Math.max(1, sh.total)) * 180 / Math.PI), dtxt);
  const s1 = sec(dcard, cmpTable([['Face angle', side(face)], ['Club path', side(path)], ['Face to path', side(ftp, 'open', 'closed')], ['Attack angle', side(x.attack, 'up', 'down')]]));
  s1.append(el('p', 'note', 'Right and left are measured from the target line, the way a launch monitor reports them. A path to the right is in-to-out.' + slopeAttackNote(' The attack angle here is measured along the %s.')));
  // hands: where they are when the club meets the ball, against where they started
  const a1 = clubAt('P1'), a7 = clubAt('P7');
  if (a1 && a7) {
    const ahead = v => Math.abs(v) < 0.3 ? 'Level with it' : `${Math.abs(v).toFixed(1)} in ${v > 0 ? 'ahead' : 'behind'}`, lean = v => Math.abs(v) < 0.8 ? 'None' : `${Math.round(Math.abs(v))}° ${v > 0 ? 'toward' : 'away from'} target`, dh = a7.high - a1.high;
    const hh = el('h3', null, 'Hands at impact');
    sec(hh, cmpTable([['Hands to the ball', ahead(a1.ahead), ahead(a7.ahead)], ['Shaft lean', lean(a1.lean), lean(a7.lean)], ['Hands height', handsHigh(a1), Math.abs(dh) < 0.4 ? 'Same' : `${Math.abs(dh).toFixed(1)} in ${dh > 0 ? 'higher' : 'lower'}`]], ['Address', 'Impact']),
      el('p', 'note', sand ? 'Less forward lean than the same wedge from grass, so the club keeps its loft and bounce and slides through the sand under the ball.' : a7.lean > 5 ? 'The hands lead the clubhead into the ball. That takes loft off the face and puts the low point of the swing in front of the ball.' : 'The hands are only just ahead of the clubhead, so the club sweeps the ball away with its full loft.'));
  }
  // launch and flight numbers to practise toward with a shot tracker
  const th = el('h3', null, 'Numbers for a shot tracker'), ft = m => `${Math.round(m / 0.3048)} ft`, rpm = v => `${(Math.round(v / 10) * 10).toLocaleString()} rpm`;
  const s2 = sec(th, cmpTable([
    ['Club speed', `${Math.round(x.cs)} mph`], ['Ball speed', `${Math.round(x.ball)} mph`], ...(sand ? [] : [['Smash factor', (x.ball / x.cs).toFixed(2)]]), ['Launch angle', `${x.launch.toFixed(1)}°`],
    ['Spin', rpm(x.spin)], ['Carry', `${fmtYd(sh.carry)} yd`], ['Total', `${fmtYd(sh.total)} yd`], ['Peak height', ft(sh.apex)], ['Landing angle', `${Math.round(sh.landAngle)}°`],
  ]));
  s2.append(el('p', 'note', `What this setup produces when the swing goes to plan${S.setup.carry && !short && !sand ? `, scaled to your ${S.setup.carry} yd ${P.club.name.toLowerCase()}` : ''}. Compare the numbers with your own readings.` + (lay.carryRef && !short ? (() => { const diff = (sh.carry - lay.carryRef) / YD, dr = Math.round(diff) || 0; const dt = Math.round((sh.total - layout({ ...S.setup, slope: 'flat', terrain: S.setup.terrain === 'tee' ? 'tee' : 'fairway' }).pin) / YD) || 0; return Math.abs(dr) < 2 ? '' : ` From this lie it carries ${Math.abs(dr)} yd ${dr < 0 ? 'less' : 'more'} than from a flat fairway${dr * dt < 0 && Math.abs(dt) >= 4 ? `, then runs out to finish ${Math.abs(dt)} yd ${dt < 0 ? 'shorter' : 'longer'}` : ''}.${dr < -6 && S.setup.slope === 'up' ? ' That is why you take more club on an upslope.' : ''}`; })() : '')));
}
// The launch numbers for the loaded setup (sims/golf/physics.js reference), and how far the target line is from the
// line the launch model measures face and path from: the golfer's aim plus the turn an up or downslope gives both.
function plan() { if (S.planKey !== S.loadedKey || !S.plan) { S.plan = reference({ ...S.setup, aim: golf.sw.P.aim }); S.planKey = S.loadedKey; } return S.plan; }
function lineOff() { return golf.lay.kind === 'bunker' ? 0 : golf.sw.P.aim + (plan().dir || 0); }
// A table of numbers: one value a row, or two side by side under headings (address and impact).
function cmpTable(rows, heads) {
  const t = el('div', heads ? 'cmp' : 'cmp one');
  if (heads) { const h = el('div', 'head'); h.append(el('span'), el('span', 'lab', heads[0]), el('span', 'lab', heads[1])); t.append(h); }
  rows.forEach(([k, a, b]) => { const r = el('div'); r.append(el('span', null, k), el('b', null, a)); if (heads) r.append(el('b', null, b)); t.append(r); });
  return t;
}
// Hands, shaft and clubface of the 3D golfer at a named position, as plain numbers (inches and degrees).
// ahead: hands toward the target from the ball. lean: shaft toward the target seen face-on. up: clubhead above the hands.
// point: where the shaft points seen from above (0 = at the target). faceUp / toeUp: tilt of the face and of the toe.
function clubAt(id) {
  const c = golf.posData && golf.posData[id]; if (!c) return null;
  const D = 180 / Math.PI, arm = c.hands.clone().sub(c.shL).normalize(), toe = c.cd.clone().cross(c.f);
  return { ahead: c.hands.x / IN, high: c.hands.y / IN, hip: c.hip.y / IN, sho: (c.shL.y + c.shR.y) / 2 / IN, top: c.top.y / IN, overTrail: (c.hands.y - c.shR.y) / IN,
    lean: Math.atan2(-c.cd.x, -c.cd.y) * D, up: Math.asin(c.cd.y) * D, point: Math.atan2(c.cd.z, c.cd.x) * D, armShaft: 180 - Math.acos(arm.dot(c.cd)) * D, faceUp: Math.asin(c.f.y) * D, toeUp: Math.asin(toe.y) * D };
}
function handsHigh(c) { const y = c.high; return y > c.top + 11 ? 'Above the head' : y >= c.top + 1 ? 'Head high' : y >= c.sho - 2 ? 'Shoulder high' : y >= c.hip + 5 ? 'Chest high' : y >= c.hip - 3.5 ? 'Hip high' : y >= c.hip - 10 ? 'Thigh high' : 'Knee high'; }
// Club delivery seen from above, target at the top: the club's path through the ball, the face, and the ball's flight.
// Real angles are a few degrees, so they are drawn larger (the caption says by how much).
function delivery(face, path, start, end) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), fig = el('figure', 'deliv');
  const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.append(e); return e; };
  const k = Math.max(1, Math.min(5, Math.floor(36 / Math.max(1, Math.abs(face), Math.abs(path), Math.abs(start), Math.abs(end))))), bx = 90, by = 118;
  const at = (deg, len) => { const a = deg * k * Math.PI / 180; return [bx + Math.sin(a) * len, by - Math.cos(a) * len]; }, pt = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  svg.setAttribute('viewBox', '0 0 180 150'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Seen from above with the target at the top: the club travels ${Math.abs(path).toFixed(1)}° ${path >= 0 ? 'right' : 'left'} of the target line, the face points ${Math.abs(face).toFixed(1)}° ${face >= 0 ? 'right' : 'left'} of it.`);
  add('line', { x1: bx, y1: 146, x2: bx, y2: 16, stroke: 'var(--muted)', 'stroke-width': 1.2, 'stroke-dasharray': '3 4' });
  const tg = add('text', { x: bx, y: 10, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10, 'font-weight': 600, 'letter-spacing': '.08em', style: 'font-family:var(--f-label)' }); tg.textContent = 'TARGET';
  const p0 = at(path + 180 / k, 30), p1 = at(path, 34);
  add('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: 'var(--click)', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  { const a = path * k * Math.PI / 180, w = 5.5, l = 9, tx = Math.sin(a), ty = -Math.cos(a); add('path', { d: `M${pt(p1)}L${(p1[0] - tx * l - ty * w).toFixed(1)} ${(p1[1] - ty * l + tx * w).toFixed(1)}M${pt(p1)}L${(p1[0] - tx * l + ty * w).toFixed(1)} ${(p1[1] - ty * l - tx * w).toFixed(1)}`, stroke: 'var(--click)', 'stroke-width': 2.5, 'stroke-linecap': 'round', fill: 'none' }); }
  add('path', { d: `M${bx} ${by}Q${pt(at(start, 62))} ${pt(at(end, 100))}`, stroke: 'var(--cta)', 'stroke-width': 2.5, 'stroke-linecap': 'round', fill: 'none' });
  { const a = face * k * Math.PI / 180, nx = Math.sin(a), ny = -Math.cos(a), cx = bx - nx * 9, cy = by - ny * 9; add('line', { x1: cx - ny * 17, y1: cy + nx * 17, x2: cx + ny * 17, y2: cy - nx * 17, stroke: 'var(--ink)', 'stroke-width': 4.5, 'stroke-linecap': 'round' }); }
  add('circle', { cx: bx, cy: by, r: 5, fill: '#fff', stroke: 'var(--muted)', 'stroke-width': 1.2 });
  fig.append(svg, el('figcaption', 'note', k > 1 ? `From above. Angles drawn ${k}× larger.` : 'From above.'));
  return fig;
}
// A shaped or flighted shot is still struck in the middle of the face: what changes is how the face arrives.
// Returns the sentences that replace the stock "spin its loft is built for" line, or '' for the stock shot.
function specialShot(s) {
  if (!shapingAllowed(s)) return '';
  const shp = SHAPES.find(x => x.id === s.shape), tf = trajFor(clubById(s.club)), tr = tf && s.traj !== 'normal' && tf.opts.find(o => o.id === s.traj);
  let out = '';
  if (shp && shp.id !== 'straight') {
    const left = shp.face < shp.path, side = left ? 'left' : 'right', d = Math.abs(shp.face - shp.path);
    out += ` A ${shp.name.toLowerCase()} is not struck off-centre. The curve comes from the face pointing about ${d % 1 ? d.toFixed(1) : d}° ${side} of the swing path at impact, which tilts the ball's spin so it bends ${side}.`;
    if (shp.id === 'hook' && !tr) out += ' The closed face also takes loft off, so it flies lower with less backspin.';
    if (shp.id === 'slice' && !tr) out += ' The open face also adds loft, so it flies higher with more backspin and a little less speed.';
  }
  if (tr) {
    const up = (tr.launch || 0) > 0, sp = tr.spin || 1, spin = sp > 1.02 ? 'more spin' : sp < 0.98 ? 'less spin' : 'about the same spin';
    out += ` ${out ? 'The' : 'The middle is still the target for this shot: the'} ${up ? 'higher' : 'lower'} flight comes from how the club arrives (ball position, hands and angle of attack deliver ${up ? 'more' : 'less'} loft), so it launches ${up ? 'higher' : 'lower'} with ${spin}${(tr.ball || 1) < 0.99 ? ' and a little less speed' : ''}.`;
  }
  return out;
}
function strikeNote(sand, special, fx = {}) {
  // from grass, sand or a divot the same strike leaves with less spin: do not promise the fairway's numbers
  const lie = (fx.spinMul || 1) < 0.95 ? ` From this lie it leaves with less spin${(fx.speedMul || 1) < 0.98 ? ' and a little less speed' : ''} than the same strike from the fairway.` : '';
  return sand ? 'Sand first, on purpose. The club enters the sand behind the ball and the sand throws the ball out, so the face never touches it.'
    : 'The ball meets the sweet spot.' + (special || (lie ? ' It is still the strike you want.' : ' It gets all of the speed the club has to give and the spin its loft is built for.')) + lie;
}
// The clubface as the ball sees it (right-handed: toe on the left, heel and shaft on the right), with the sweet
// spot ringed. From greenside sand the face is drawn with the sand that sits between it and the ball.
function clubface(type, sand) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  const add = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
  const kind = type === 'driver' || type === 'wood' || type === 'hybrid' ? 'wood' : 'iron';
  const G = {
    iron: { face: 'M40 114C23 114 13 102 15 85L20 46C22 30 35 23 50 27L139 51C150 54 157 62 157 73L157 97C157 107 149 114 139 114Z', neck: 'M140 60L150 5L167 8L157 96Z', sweet: [88, 83] },
    wood: { face: 'M32 104C13 98 11 62 30 46C54 27 122 26 147 42C164 53 166 86 151 100C140 109 54 111 32 104Z', neck: 'M143 56L154 5L170 8L160 74Z', sweet: [88, 68] },
  }[kind];
  svg.setAttribute('viewBox', '0 0 180 132'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `The clubface seen from the ball, toe on the left. The sweet spot is in the middle of the face.${sand ? ' From sand the club hits the sand, not the ball.' : ' The ball is struck there.'}`);
  add('path', { d: G.face }, add('clipPath', { id: 'cfClip' }));
  add('path', { d: G.neck, fill: 'var(--line)', stroke: 'var(--muted)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  add('path', { d: G.face, fill: 'var(--panel2)', stroke: 'var(--muted)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  const [sx, sy] = G.sweet;
  if (kind === 'iron') for (let y = 62; y <= 104; y += 7) add('line', { x1: 44, x2: 132, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1.5 });
  if (kind === 'wood') for (let y = 52; y <= 84; y += 8) { add('line', { x1: 34, x2: 62, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1.5 }); add('line', { x1: 114, x2: 142, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1.5 }); }
  if (sand) { // sand between the face and the ball
    const clip = add('g', { 'clip-path': 'url(#cfClip)' });
    add('rect', { x: 0, y: 58, width: 180, height: 132, fill: 'var(--warn)', opacity: 0.28 }, clip);
    for (let i = 0; i < 46; i++) add('circle', { cx: 18 + (i * 37) % 140, cy: 64 + (i * 23) % 54, r: 1.2, fill: 'var(--warn)', opacity: 0.75 }, clip);
  }
  add('circle', { cx: sx, cy: sy, r: 14, fill: 'none', stroke: 'var(--good)', 'stroke-width': 1.8, 'stroke-dasharray': '4 3' });
  if (sand) add('circle', { cx: sx, cy: sy, r: 1.8, fill: 'var(--good)' });
  else add('circle', { cx: sx, cy: sy, r: 9.5, fill: 'var(--click)', opacity: 0.85, stroke: 'var(--panel)', 'stroke-width': 1.5 }); // the ball mark, on the sweet spot
  const tag = (x, anchor, t) => { const e = add('text', { x, y: 128, 'text-anchor': anchor, fill: 'var(--muted)', 'font-size': 10, 'font-weight': 600, 'letter-spacing': '.08em', style: 'font-family:var(--f-label)' }); e.textContent = t; };
  tag(14, 'start', 'TOE'); tag(166, 'end', 'HEEL');
  return svg;
}
// A marked position is a single instant. Once the motion has left address, the top or impact (which can be a long
// stretch on a chip, which marks only those), and once the golfer has finished and the ball is still in the air or rolling,
// the label names what is happening instead of the position already passed.
const BETWEEN = { P1: ['Backswing', 'Back', 0.04], P4: ['Downswing', 'Down', 0.04], top: ['Downswing', 'Down', 0.04], P7: ['Follow-through', 'Through', 0.04], P10: ['Ball in flight', 'In flight', 0.2], land: ['Ball rolling', 'Rolling', 0.3] };
function between(t, m) { const b = m && BETWEEN[m.id]; return b && active === 'golf' && t > m.t + b[2] ? b : null; }
function speedName() { return clock.speed === 1 ? 'Real speed' : (clock.speed + 'x') + ' speed'; }
clock.on(() => onTime(clock.t)); // speed changes while paused still update the HUD
function onTime(t) {
  if (active === 'golf' && golf.setup && route.startsWith('golf-')) {
    const h = $('#swingHud'); const m = bar.currentMark();
    h.textContent = ''; h.append(el('b', null, between(t, m) ? between(t, m)[0] : m ? m.label : 'Address'));
    const speeds = speedName();
    h.append(el('div', null, speeds + (t > golf.impactT ? ` · ball ${Math.round(golf.shot.shot.ball)} mph` : '')));
  }
  if (active === 'video') vid.onTime(t);
  if (active === 'mvideo' && mv) mv.onTime(t);
  if (active === 'spec' && (route.startsWith('sim-') || route.startsWith('premier-'))) {
    const h = $('#simHud'); const m = bar.currentMark(); h.textContent = ''; h.append(el('b', null, m ? m.label : spec.spec.title)); h.append(el('div', null, speedName()));
  }
}

// ---------- build with Claude ----------
let samplePromise = null, abortCtl = null;
function sampler() { if (!samplePromise) samplePromise = (window.claude && window.claude.use) ? window.claude.use('sample').catch(() => null) : Promise.resolve(null); return samplePromise; }
// Example requests: none repeats a premier sim, and several are everyday jobs rather than sports.
const EXAMPLES = LAB === 'performance'
  ? [['💪', 'Lateral skater bounds, three each side'], ['📦', 'Box jump onto a 50 cm box with a soft landing'], ['🏋️', 'Kettlebell swing with a hip hinge'], ['🏃', 'Broad jump with a stuck landing'], ['🦵', 'Single-leg hop and stick'], ['🪜', 'Ladder drill: two feet in each square'], ['🏋️', 'Trap-bar deadlift with a flat back'], ['🔁', 'Pro agility shuttle, 5-10-5']]
  : [['🤸', 'Standing back tuck on a spring floor'], ['🤸', 'Round-off from a short run, landing in a rebound'], ['⭐', 'Herkie jump with the right leg up'], ['⭐', 'Pike jump from a standard cheer prep'], ['🌉', 'Back walkover from standing'], ['🤸', 'Front walkover from standing'], ['⭐', 'Double toe touch on the count'], ['🙌', 'Cartwheel to a stuck lunge']];
function showBuild() {
  clock.pause(); useScene('spec');
  const ex = $('#askEx'); ex.textContent = '';
  EXAMPLES.forEach(([icon, t]) => { const b = chip('', null, false, () => { $('#ask').value = t; $('#ask').focus(); }); b.classList.add('ex'); const i = el('span', 'ico', icon); i.setAttribute('aria-hidden', 'true'); b.append(i, t); ex.append(b); });
  renderSimList();
  sampler().then(s => { $('#askAvail').textContent = s ? `Claude is available here. Building uses your own Claude usage, with ${prefsLabel()}. Change that under Claude settings at the foot of the page.` : 'Claude is not reachable from this view (it needs the page open in claude.ai). You can still play the built-in sims.'; $('#askBtn').disabled = !s; if (!s) $('#askStatus').textContent = 'Building needs Claude, which isn\'t reachable from this view. Open the page in claude.ai to build new sims.'; });
}
function renderSimList() {
  const l = $('#simList'); l.textContent = '';
  S.sims.forEach((s, i) => { const b = el('button'); b.type = 'button'; b.append(el('span', 'pid', s.sport || 'Sim'), el('span', 'pn', s.title), el('span', 'muted', i === 0 ? 'Example, built with Claude' : (simMeta(i) && simMeta(i).importedAt ? 'Imported' : 'Built with Claude') + (versionsOf(rawSim(i)).length > 1 ? ` · ${versionsOf(rawSim(i)).length} versions` : ''))); b.onclick = () => go('sim-' + i); const li = el('li'); li.append(b); l.append(li); });
}
let lastFail = null; // the last build that gave no usable sim, kept so its raw answer can be copied for debugging
/**
 * Ask Claude for a sim and store it, reporting progress in `st`. Resolves to {index} of the sim, or {fail} (a failed-build
 * export, or null) when nothing usable came back. A request that already has a sim gets a new version of that sim, not a
 * second copy: `into` names the sim being rebuilt, otherwise the one with the same request is found.
 */
async function buildSim(q, st, { into = null, how = 'again' } = {}) {
  const sample = await sampler(); if (!sample) { st.className = 'status'; st.textContent = 'Claude is not reachable from this view.'; return { fail: null }; }
  abortCtl = new AbortController();
  st.className = 'status'; st.textContent = 'Thinking… Claude is working out the biomechanics.';
  const prompt = specPrompt(q), asked = claudeAsk(); let reply = '', raw, result = null;
  try {
    // a plain sample call, not sample.json: only its result says which model answered
    result = await sample(prompt, { ...modelOptions(asked), cache: false, signal: abortCtl.signal, onText: ({ text }) => { reply = text; st.textContent = `Writing the keyframes… ${text.length.toLocaleString()} characters so far.`; } });
    reply = (result && result.text) || reply;
    if (result && result.truncated) throw { code: 'invalid_json', message: 'The answer was cut short.', text: reply };
    raw = parseReply(reply);
    const clean = sanitizeSpec(raw);
    raw._meta = buildMeta({ request: q, prompt, asked, result, replyChars: reply.length });
    const key = simKey(raw); let i = into != null && S.sims[into] ? into : S.rawSims.findIndex(r => key != null && simKey(r) === key) + 1;
    if (i > 0) { S.rawSims[i - 1] = withVersion(S.rawSims[i - 1], raw, how); S.sims[i] = clean; }
    else { raw._meta.v = 1; raw._meta.how = 'build'; S.rawSims.push(raw); S.sims.push(clean); i = S.sims.length - 1; }
    saveSims(); const vs = versionsOf(rawSim(i)); st.textContent = `Built "${clean.title}"${vs.length > 1 ? `, version ${vs.find(x => x.current).v} of this sim` : ''}.`;
    renderSimList(); return { index: i };
  } catch (e) {
    st.className = e && e.code === 'refused' ? 'status' : 'status err';
    st.textContent = e && e.code === 'not_granted' ? 'Claude was not allowed for this page, so nothing was built.' : e && e.code === 'cancelled' ? 'Stopped.' : e && e.code === 'rate_limited' ? 'Claude is busy. Wait a minute and try again.' : e && e.code === 'invalid_json' ? 'Claude\'s answer was not a usable sim. Try again, or describe the motion more simply.' : (e && e.message) || 'Something went wrong building the sim.';
    const text = (e && typeof e.text === 'string' && e.text) || reply;
    return { fail: (text || raw !== undefined) && !(e && ['refused', 'cancelled', 'not_granted', 'rate_limited'].includes(e.code)) ? packFailure({ request: q, prompt, asked, result, error: st.textContent, reply: text, raw }) : null };
  }
}
$('#askBtn').onclick = async () => {
  const q = $('#ask').value.trim(); const st = $('#askStatus');
  if (!q) { st.textContent = 'Describe a motion first, or tap an example.'; return; }
  $('#askBtn').disabled = true; $('#stopBtn').hidden = false; $('#askDebug').hidden = true; lastFail = null;
  const r = await buildSim(q, st);
  $('#askBtn').disabled = false; $('#stopBtn').hidden = true;
  if (r.index != null) go('sim-' + r.index);
  else if (r.fail) { lastFail = r.fail; $('#askDebug').hidden = false; $('#askRawBtn').textContent = 'Copy what Claude wrote'; }
};
$('#askRawBtn').onclick = async () => { if (!lastFail) return; $('#askRawBtn').textContent = (await copyText(JSON.stringify(lastFail, null, 1))) ? 'Copied' : 'Copying is blocked in this view'; };
$('#stopBtn').onclick = () => abortCtl && abortCtl.abort();

// ---------- premier sims: the same tabbed panel as the Golf Swing Lab ----------
// A premier entry's `panel` (see lib/panel.js) supplies the Setup checklist, the Positions and the
// detail tab. Without one, the spec's own summary and moments fill Setup and Positions.
const premierEntry = id => PREMIER.find(p => p.id === id);
function premierPositions(id) {
  const e = premierEntry(id), s = PREMIER_SPECS[id];
  const own = e && e.panel && e.panel.positions;
  return own && own.length ? own : s.moments.map(m => ({ t: m.t, name: m.label, note: m.note, measures: [] }));
}
function cutTo(cam) { // a preset name, or a close-up {pos, target}
  if (!cam) return;
  if (typeof cam === 'string') { if (stage.presets[cam]) { curCam = cam; stage.goTo(cam); } }
  else if (Array.isArray(cam.pos) && Array.isArray(cam.target)) { stage.presets._cut = { label: 'Close-up', pos: cam.pos, target: cam.target }; curCam = null; stage.goTo('_cut'); }
  $('#simCams')._sync && $('#simCams')._sync();
}
let premierEntered = null;
const premierCam = s => stage.presets.stage ? 'stage' : stage.presets.best ? 'best' : s.camera.view; // a sim can name its own opening angle
// ---------- skill drills: progressions of short drill sims, played one step at a time or straight through ----------
// At home the steps depend on what the family has: { mat, track }. No-equipment drills always show.
const HOMEKIT = (() => { try { return { mat: false, track: false, ...JSON.parse(localStorage.getItem('cs.homekit') || '{}') }; } catch (e) { return { mat: false, track: false }; } })();
const homeSteps = g => g.steps.filter(sid => { const n = premierEntry(sid).need; return n === 'none' || HOMEKIT[n]; });
const progOf = e => { if (!e.home) return PROGRESSIONS.find(g => g.id === e.prog); const g = HOME_PROGRESSIONS.find(x => x.id === e.prog), steps = homeSteps(g); return { ...g, steps: steps.includes(e.id) ? steps : g.steps }; };
const needTag = e => el('em', 'needtag need-' + e.need, HOME_NEED[e.need]);
let drillAuto = false, drillTimer = 0;
function drillSteps(e) {
  const g = progOf(e), ol = el('ol', 'drillsteps');
  g.steps.forEach((sid, i) => { const se = premierEntry(sid), li = el('li'), a = el('a', sid === e.id ? 'on' : null); a.href = '#premier-' + sid; a.append(el('b', null, String(i + 1)), el('span', null, se.stepTitle)); if (sid === e.id) a.setAttribute('aria-current', 'step'); li.append(a); ol.append(li); });
  return ol;
}
/** The caption over the 3D view on a drill step: STEP n OF 5 and the drill's name, with back, next and play-all. */
function drillCap(id) {
  const slot = document.querySelector('[data-slot="sim"]'); let cap = slot.querySelector('.drillcap');
  const e = premierEntry(id); if (!e.prog) { if (cap) cap.remove(); drillAuto = false; return; }
  const g = progOf(e), i = g.steps.indexOf(id), n = g.steps.length;
  if (!cap) { cap = el('div', 'drillcap'); slot.append(cap); } cap.textContent = '';
  const txt = el('div', 'dctext'); txt.append(el('span', 'dcstep', `Step ${i + 1} of ${n}`), el('span', 'dctitle', e.stepTitle)); cap.append(txt);
  const nav = el('div', 'dcnav');
  const btn = (label, href, cls) => { const a = el('a', 'dcbtn' + (cls ? ' ' + cls : ''), label); if (href) a.href = href; else a.setAttribute('aria-disabled', 'true'); return a; };
  nav.append(btn('‹ Back', i ? '#premier-' + g.steps[i - 1] : null), btn(i < n - 1 ? 'Next ›' : 'Done', i < n - 1 ? '#premier-' + g.steps[i + 1] : g.home ? '#drills-home' : '#drills'));
  const auto = el('button', 'dcbtn dcauto' + (drillAuto ? ' on' : '')); auto.type = 'button'; auto.textContent = drillAuto ? 'Playing all steps' : 'Play all steps';
  auto.onclick = () => { drillAuto = !drillAuto; drillCap(id); if (drillAuto) { clock.seek(0); clock.play(); } };
  nav.append(auto); cap.append(nav);
}
clock.on(() => { // in play-all, the end of a step moves on to the next one
  if (!drillAuto || drillTimer) return; const info = routeInfo(route); const e = info && info.premier && premierEntry(info.premier);
  if (!e || !e.prog || clock.running || clock.t < clock.t1 - 1e-3) return;
  drillTimer = setTimeout(() => { drillTimer = 0; const r2 = routeInfo(route), e2 = r2 && r2.premier && premierEntry(r2.premier); if (!drillAuto || !e2 || e2.id !== e.id) return;
    const g = progOf(e), i = g.steps.indexOf(e.id); if (i < g.steps.length - 1) go('premier-' + g.steps[i + 1]); else { drillAuto = false; drillCap(e.id); } }, 1100);
});
function drillCard(host, g, steps, title) {
  const card = el('article', 'drillcard'), h = el('div', 'dchead');
  h.append(el('span', 'eyebrow', `${steps.length} ${g.home ? 'drills' : 'steps'}`), el('h2', null, title)); card.append(h, el('p', 'muted', g.blurb));
  const ol = el('ol', 'drillsteps'); steps.forEach((sid, i) => { const e = premierEntry(sid), li = el('li'), a = el('a'); a.href = '#premier-' + sid; const tx = el('span', null, e.stepTitle); if (e.home && (e.need !== 'none' || e.ok)) { const tg = el('small', 'dtags'); if (e.need !== 'none') tg.append(needTag(e)); if (e.ok) tg.append(el('em', 'needtag need-ok', 'Ask your coach first')); tx.append(tg); } a.append(el('b', null, String(i + 1)), tx); li.append(a); ol.append(li); });
  card.append(ol); if (g.gym) { const n = el('p', 'savegym'); n.append(el('b', null, 'Save for the gym: '), document.createTextNode(g.gym + '.')); card.append(n); }
  const play = el('a', 'btn cta', g.home ? 'Play all drills' : 'Play all steps'); play.href = '#premier-' + steps[0]; play.onclick = () => { drillAuto = true; };
  card.append(play); host.append(card);
}
function showDrills(home) {
  clock.pause(); drillAuto = false; const host = $('#drillList'), pick = $('#drillWhere'); host.textContent = ''; pick.textContent = '';
  $('#drillsTitle').textContent = home ? 'At-home drills' : 'Skill drills';
  $('#drillsSub').textContent = home ? 'Drills families can do at home. Tell us what you have, and we show only the drills that fit.' : 'Step-by-step progressions in 3D. Work through each drill in order; move on only when the step before is clean and safe. Learn new skills with a coach and a spot.';
  const seg = el('div', 'whereseg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Where are you training?');
  [['drills', 'At the gym', 'Full equipment', !home], ['drills-home', 'At home', 'Little or no equipment', home]].forEach(([r, t, sub, on]) => { const a = el('a', on ? 'on' : null); a.href = '#' + r; if (on) a.setAttribute('aria-current', 'true'); a.append(el('b', null, t), el('small', null, sub)); seg.append(a); });
  pick.append(seg);
  if (!home) { PROGRESSIONS.forEach(g => drillCard(host, g, g.steps, g.title)); return; }
  const kit = el('div', 'homekit'); kit.append(el('h2', null, 'What do you have at home?'), el('p', 'muted', 'Tap everything you have. Drills with no equipment always show.'));
  const row = el('div', 'kitrow');
  [['mat', 'Folding mat', 'A panel mat, folded or flat'], ['track', 'Air track', 'Any blow-up tumbling track']].forEach(([k, t, sub]) => { const b = el('button', 'kitbtn'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', String(!!HOMEKIT[k])); b.append(el('i', 'kitbox'), el('span')); b.lastChild.append(el('b', null, t), el('small', null, sub));
    b.onclick = () => { HOMEKIT[k] = !HOMEKIT[k]; try { localStorage.setItem('cs.homekit', JSON.stringify(HOMEKIT)); } catch (e) {} const y = scrollY; showDrills(true); scrollTo(0, y); $(`.kitbtn[data-k="${k}"]`).focus({ preventScroll: true }); }; row.append(b); });
  const safe = el('p', 'homesafe'); safe.append(el('b', null, 'For parents: '), document.createTextNode('keep an adult watching, clear the space, and use a soft, non-slip floor. An air track or mat does not replace a coach, so save flips and handsprings for the gym.'));
  kit.append(row, safe); pick.append(kit);
  HOME_PROGRESSIONS.forEach(g => drillCard(host, g, homeSteps(g), g.title));
}
// Gym / Studio: show the athlete in the Cheer Society gym or on a plain light backdrop
function bgToggle() {
  const slot = document.querySelector('section[data-screen]:not([hidden]) .stageslot'); if (!slot) return;
  const vb = viewBar(slot); let t = vb.querySelector('.bgtoggle');
  const inf = routeInfo(route), atHome = !!(inf && inf.premier && premierEntry(inf.premier).home); if (atHome) { if (t) t.remove(); return; } // at-home drills have their own setting
  if (!t) { t = el('div', 'bgtoggle'); t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Background');
    for (const [v, lab] of [['gym', 'Gym'], ['showcase', 'Showcase']]) { /* Studio is set aside for now; the engine still supports it */ const b = el('button', null, lab); b.type = 'button'; b.dataset.v = v;
      b.onclick = () => { if (SpecScene.backdrop === v) return; SpecScene.backdrop = v; try { localStorage.setItem('cs.backdrop', v); } catch (e) {} spec.spec = null; render(); }; t.append(b); }
    vb.prepend(t); }
  t.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === SpecScene.backdrop)));
}
// ---------- Tumbling and Stunts by level (cheer lab) ----------
let LVL = (() => { try { const v = +localStorage.getItem('cs.level'); return v >= 1 && v <= 6 ? v : 1; } catch (e) { return 1; } })();
function showLevels(kind) {
  clock.pause();
  const host = $('#lvlHost'); if (!host) return; host.textContent = '';
  if (kind === 'jumps') return showJumps(host);
  if (kind === 'motions') return showMotions(host);
  const tum = kind === 'tumbling', bsk = kind === 'baskets', list = tum ? TUMBLING : bsk ? BASKETS : STUNTS;
  if (bsk && LVL < 2) LVL = 2;
  const head = el('div', 'drillintro'); head.append(el('h1', null, tum ? 'Tumbling by level' : bsk ? 'Baskets by level' : 'Stunts by level'),
    el('p', 'muted', bsk ? 'Basket tosses start at Level 2. Pick your level to see its baskets, with two bases, a back spot and a flyer. Tap any basket to watch it in 3D from any angle, slowed down, with coaching notes.' : tum ? 'Pick your level to see its tumbling skills. Tap any skill to watch it in 3D from any angle, slowed down, with coaching notes.' : 'Pick your level to see its stunts, with two bases, a back spot and a flyer. Tap any stunt to watch it in 3D from any angle, slowed down, with coaching notes.'));
  host.append(head);
  const tabs = el('div', 'lvltabs'); tabs.setAttribute('role', 'tablist');
  LEVELS.filter(n => !bsk || n >= 2).forEach(n => { const b = el('button', null); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', n === LVL ? 'true' : 'false'); b.append(el('small', null, 'Level'), el('b', null, String(n)));
    b.onclick = () => { LVL = n; try { localStorage.setItem('cs.level', String(n)); } catch (e) {} showLevels(kind); }; tabs.append(b); });
  host.append(tabs);
  const card = x => { const a = el('a', 'lvlcard'); a.href = `#premier-${tum ? 't' : bsk ? 'b' : 's'}-${x.id}`; a.append(el('b', null, x.name), el('span', null, 'Watch in 3D →')); return a; };
  const mine = list.filter(x => x.level === LVL);
  const body = el('div', 'lvlbody');
  if (tum) for (const k of ['standing', 'running']) { const col = el('section', 'lvlcol'); col.append(el('h2', null, k === 'standing' ? 'Standing tumbling' : 'Running tumbling'));
    const g = el('div', 'lvlgrid'); mine.filter(x => x.kind === k).forEach(x => g.append(card(x))); col.append(g); body.append(col); }
  else { const col = el('section', 'lvlcol wide'); col.append(el('h2', null, `Level ${LVL} ${bsk ? 'baskets' : 'stunts'}`)); const g = el('div', 'lvlgrid'); mine.forEach(x => g.append(card(x))); col.append(g); body.append(col); }
  host.append(body);
  if (LVL > (bsk ? 2 : 1)) { const lower = list.filter(x => x.level < LVL), d = el('details', 'lvllower'); d.append(el('summary', null, `Also part of Level ${LVL}: every skill from Level${bsk ? (LVL > 3 ? 's 2 to ' + (LVL - 1) : ' 2') : LVL > 2 ? 's 1 to ' + (LVL - 1) : ' 1'} (${lower.length})`));
    const g = el('div', 'lvlgrid small'); lower.forEach(x => { const c = card(x); c.querySelector('span').textContent = 'Level ' + x.level; g.append(c); }); d.append(g); host.append(d); }
  if (tum) { const pb = el('a', 'btn cta lvlpass', 'Build your own pass →'); pb.href = '#premier-pass'; host.append(pb); }
  host.append(el('p', 'muted lvlnote', 'Levels follow the USASF All Star level rules as a guide: each level includes every skill below it. Gyms and competitions can differ, so check the current USASF rules and your coach. Always train new skills with a coach and proper spotting.'));
}
function showJumps(host) {
  const head = el('div', 'drillintro'); head.append(el('h1', null, 'Jumps'), el('p', 'muted', 'Every cheer jump from the same prep: high V, clasp, whip and dip, jump. Tap any jump to watch it in 3D from any angle, slowed down, with coaching notes.'));
  host.append(head);
  const g = el('div', 'lvlgrid'); JUMPS.forEach(x => { const a = el('a', 'lvlcard'); a.href = x.premier ? '#premier-' + x.id : '#premier-j-' + x.id; a.append(el('b', null, x.name), el('span', null, 'Watch in 3D →')); g.append(a); });
  const col = el('section', 'lvlcol wide'); col.append(el('h2', null, 'All jumps'), g); const body = el('div', 'lvlbody'); body.append(col); host.append(body);
  host.append(el('p', 'muted lvlnote', 'Stretch before jumping, and land with the feet together and knees soft. Left and right versions are named for the leg that goes straight.'));
}
function showMotions(host) {
  const head = el('div', 'drillintro'); head.append(el('h1', null, 'Motions'), el('p', 'muted', 'Every basic cheer motion on its own, and transition combos to fill the dead time in a routine. Tap one to watch it in 3D from any angle, slowed down, with coaching notes.'));
  const body = el('div', 'lvlbody'), sec = (title, note, cards) => { const c = el('section', 'lvlcol wide'), g = el('div', 'lvlgrid'); c.append(el('h2', null, title)); if (note) c.append(el('p', 'muted mnote', note)); cards.forEach(([href, name, sub]) => { const a = el('a', 'lvlcard'); a.href = href; a.append(el('b', null, name), el('span', null, sub)); g.append(a); }); c.append(g); body.append(c); };
  const mine = el('a', 'lvlcard combocta'); mine.href = '#premier-combo'; mine.append(el('b', null, 'Build your own 8-count'), el('span', null, 'Pick a motion for each count and watch it play \u2192')); body.append(mine);
  sec('Transition combos', 'Short full-body hits for when the team is moving between sections.', TRANSITIONS.map(x => ['#premier-m-' + x.id, x.name, x.use]));
  sec('Put them together', null, [['#premier-motions', 'Motions 8-count', 'Eight motions, one on every count']]);
  sec('Basic motions', null, BASIC_MOTIONS.map(x => ['#premier-m-' + x.id, x.name, 'Watch in 3D \u2192']));
  host.append(head, body, el('p', 'muted lvlnote', 'Left and right are the athlete\u2019s own left and right. From the front they look flipped, like facing your coach.'));
}
// ---------- performance program and exercise library (Performance Lab) ----------
const PROG_DEFAULT = { kits: [], focus: ['legs', 'arms', 'core', 'mobility'], days: 2, week: 1, coach: null };
const pstore = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let PROG = (() => { const v = pstore.get('cs.program'); return v && Array.isArray(v.kits) && Array.isArray(v.focus) ? { ...PROG_DEFAULT, ...v } : { ...PROG_DEFAULT }; })();
const saveProg = () => pstore.set('cs.program', PROG);
const toggle = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
const kitsLabel = () => ['Bodyweight', ...KITS.filter(k => PROG.kits.includes(k.id)).map(k => k.label.toLowerCase())].join(', ');
const focusLabel = () => FOCI.filter(f => PROG.focus.includes(f.id)).map(f => f.label.toLowerCase()).join(', ') || 'flexibility and mobility';
function chipRow(items, isOn, onClick, locked) {
  const row = el('div', 'progchips');
  items.forEach(it => { const b = el('button', 'chip'); b.type = 'button'; b.disabled = !!locked; b.setAttribute('aria-pressed', isOn(it) ? 'true' : 'false'); b.append(el('span', null, it.label)); if (it.note) b.append(el('small', null, it.note)); b.onclick = () => onClick(it); row.append(b); });
  return row;
}

// Coach codes: the whole plan fits in 3 characters (equipment, focus, days), plus an optional team name.
// e.g. 7F3-SURGE = full gym, all four focus areas, 3 days a week, for "SURGE". Nothing is stored online.
function planCode(o = PROG) {
  const k = KITS.reduce((m, x, i) => m | (o.kits.includes(x.id) ? 1 << i : 0), 0), f = FOCI.reduce((m, x, i) => m | (o.focus.includes(x.id) ? 1 << i : 0), 0);
  return `${k}${f.toString(16).toUpperCase()}${o.days}`;
}
function readCode(raw) {
  const m = /^\s*([0-7])([0-9A-F])([23])(?:-([A-Z0-9]{1,16}))?\s*$/i.exec(String(raw || ''));
  if (!m) return null; const k = +m[1], f = parseInt(m[2], 16);
  return { kits: KITS.filter((x, i) => k & (1 << i)).map(x => x.id), focus: FOCI.filter((x, i) => f & (1 << i)).map(x => x.id), days: +m[3], label: m[4] ? m[4].toUpperCase() : '' };
}
const cleanLabel = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
function useCode(raw) { const c = readCode(raw); if (!c) return false; PROG = { ...PROG, kits: c.kits, focus: c.focus, days: c.days, week: 1, coach: { code: planCode(c) + (c.label ? '-' + c.label : ''), label: c.label } }; saveProg(); return true; }

// Workout log, kept on this device: [{plan, w, d, date, sets: {exerciseId: [{done, wt}]}}]
let LOG = (() => { const v = pstore.get('cs.log.v1'); return Array.isArray(v) ? v : []; })();
const saveLog = () => pstore.set('cs.log.v1', LOG);
const doneFor = (plan, w, d) => LOG.filter(x => x.plan === plan && x.w === w && x.d === d).pop();
const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
function streak(goal) {
  // weeks in a row (Monday to Sunday) with at least `goal` workouts; this week counts once it reaches the goal
  const per = new Map(); LOG.forEach(x => { const k = weekStart(x.date); per.set(k, (per.get(k) || 0) + 1); });
  const WK = 7 * 864e5; let wk = weekStart(Date.now()), n = 0;
  if ((per.get(wk) || 0) < goal) wk -= WK;
  for (let guard = 0; guard < 200 && (per.get(wk) || 0) >= goal; guard++, wk -= WK) n++;
  // a week is about 7 days but daylight saving shifts it by an hour; weekStart() rounds both ends to midnight
  return n;
}
function gains() { // an exercise logged heavier than the first time it was logged
  const first = {}; let up = false;
  for (const x of LOG) for (const [id, sets] of Object.entries(x.sets || {})) { const top = Math.max(0, ...sets.filter(s => s.done).map(s => +s.wt || 0)); if (!top) continue; if (first[id] == null) first[id] = top; else if (top > first[id]) up = true; }
  return up;
}
function badges(p, plan) {
  const n = LOG.length, wkDone = w => p.weeks[w - 1].days.every(d => doneFor(plan, w, d.day));
  return [
    { icon: '⭐', name: 'First workout', on: n >= 1 },
    { icon: '🔥', name: '5 workouts', on: n >= 5 },
    { icon: '💪', name: '10 workouts', on: n >= 10 },
    { icon: '🏆', name: '25 workouts', on: n >= 25 },
    { icon: '📅', name: 'Full week done', on: [1, 2, 3, 4].some(wkDone) },
    { icon: '⚡', name: '3 weeks in a row', on: streak(PROG.days) >= 3 },
    { icon: '📈', name: 'Lifted heavier', on: gains() },
    { icon: '🎓', name: 'Program complete', on: [1, 2, 3, 4].every(wkDone) },
  ];
}
function lastWeight(id) { for (let i = LOG.length - 1; i >= 0; i--) { const s = (LOG[i].sets || {})[id]; if (s) { const top = Math.max(0, ...s.filter(x => x.done).map(x => +x.wt || 0)); if (top) return top; } } return 0; }
const fmtDate = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

// ---------- Team mode (only on a page with <meta name="cs:team" content="1">) ----------
// Athletes' logged workouts go to the artifact's database so coaches (Editors and the owner) can see them.
// Rules (declared at publish): team/plan is read by everyone and written by coaches; athletes/<id> is written by
// that athlete and read by that athlete and coaches only.
const TEAM = (document.querySelector('meta[name="cs:team"]') || {}).content === '1';
const T = { db: null, user: null, uid: null, coach: false, plan: null, planReady: false, athletes: null, unsubAth: null, err: '', syncNote: '' };
if (TEAM) (async () => {
  const c = window.claude; if (!c || !c.use) return;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  T.db = db; T.user = user; if (!db) { T.err = 'Sign in to Claude to use team mode.'; rerenderTeam(); return; }
  T.uid = user ? await user.id() : null; T.coach = user ? !!(await user.canEdit()) : false;
  document.documentElement.classList.toggle('is-coach', T.coach);
  db.doc('team/plan').onSnapshot(snap => {
    T.plan = snap.exists ? snap.data() : null; T.planReady = !snap.metadata.fromCache || !!T.plan;
    if (T.plan && readCode(T.plan.code) && !T.coach && !PROG.ownPlan && (!PROG.coach || PROG.coach.code !== T.plan.code)) { useCode(T.plan.code); PROG.teamPlan = true; saveProg(); }
    rerenderTeam();
  }, () => {});
  if (T.uid) { // bring in workouts logged on other devices
    try { const snap = await db.doc('athletes/' + T.uid).get(); const w = snap.exists ? (snap.data().workouts || []) : [];
      const have = new Set(LOG.map(x => x.date)); let added = 0; for (const x of w) if (x && !have.has(x.date)) { LOG.push(x); added++; }
      if (added) { LOG.sort((a, b) => a.date - b.date); saveLog(); rerenderTeam(); } } catch (e) {}
  }
})();
function rerenderTeam() { const r = (location.hash || '').slice(1); if (r === 'program' || r === '' ) showProgram(); else if (r === 'team') showTeam(); }
async function syncMyLog() {
  if (!TEAM || !T.db || !T.uid) return 'local';
  const p = buildProgram(PROG), plan = planCode();
  const body = { updatedAt: Date.now(), plan: PROG.coach ? PROG.coach.code : plan, goal: PROG.days, count: LOG.length, streak: streak(PROG.days),
    badges: badges(p, plan).filter(b => b.on).map(b => b.name), workouts: LOG.slice(-150) };
  try { await T.db.doc('athletes/' + T.uid).set(body); return 'shared'; }
  catch (e) { if (e && e.code === 'unavailable') { await new Promise(r => setTimeout(r, 800 + Math.random() * 800)); try { await T.db.doc('athletes/' + T.uid).set(body); return 'shared'; } catch (e2) {} } return 'failed'; }
}
async function assignTeamPlan(code) { if (!T.db || !T.coach) return false; try { await T.db.doc('team/plan').set({ code, setAt: Date.now() }); return true; } catch (e) { return false; } }
async function clearTeamPlan() { if (!T.db || !T.coach) return; try { await T.db.doc('team/plan').delete(); } catch (e) {} }

// Coach dashboard: every athlete who has logged a workout here.
let teamOpen = null;
function showTeam() {
  clock.pause();
  const host = $('#teamHost'); if (!host) return; host.textContent = '';
  const head = el('div', 'drillintro'); head.append(el('h1', null, 'Team'), el('p', 'muted', 'Every athlete who logs workouts in this lab, with what they did and the weights they used. Only coaches (Editors and the owner of this page) can see this.'));
  host.append(head);
  if (!TEAM) return;
  if (T.err || !T.db) { host.append(el('p', 'muted', T.err || 'Connecting…')); return; }
  if (!T.coach) { host.append(el('p', 'muted', 'Only coaches can see the team page.')); return; }
  const pl = el('div', 'teamplan');
  if (T.plan && readCode(T.plan.code)) { const c = readCode(T.plan.code), stop = el('button', 'btn', 'Stop team plan'); stop.type = 'button'; stop.onclick = async () => { await clearTeamPlan(); };
    pl.append(el('span', 'eyebrow', 'Team plan'), el('b', null, `${T.plan.code}${c.label ? '' : ''}`), el('span', 'muted', `${c.days} days a week · set ${fmtDate(T.plan.setAt || Date.now())}. Athletes get it automatically.`), stop); }
  else pl.append(el('span', 'eyebrow', 'Team plan'), el('span', 'muted', 'None yet. On the Program page, set up the plan and press "Assign to the whole team".'));
  host.append(pl);
  if (!T.unsubAth) {
    const timer = setTimeout(() => { if (!T.athletes) { T.athErr = 'The team list can\'t be reached yet.'; rerenderTeam(); } }, 10000);
    T.unsubAth = T.db.collection('athletes').onSnapshot(snap => { if (!snap.metadata.fromCache) { clearTimeout(timer); T.athErr = ''; } T.athletes = snap.docs.map(d => ({ id: d.id, ...d.data() })); rerenderTeam(); },
      e => { clearTimeout(timer); T.athErr = 'The team list couldn\'t load.'; rerenderTeam(); });
  }
  if (T.athErr) host.append(el('p', 'muted', T.athErr));
  if (!T.athletes) { host.append(el('p', 'muted', 'Loading athletes…')); return; }
  if (!T.athletes.length) { host.append(el('p', 'muted', 'No athlete has logged a workout yet. When they finish one on the Program page, they show up here.')); return; }
  const list = el('div', 'teamlist'); host.append(list);
  const names = {};
  const draw = () => {
    list.textContent = '';
    const hdr = el('div', 'teamrow teamhdr'); ['Athlete', 'Last workout', 'This week', 'Streak', 'Total', 'Badges'].forEach(t => hdr.append(el('span', null, t))); list.append(hdr);
    const wk0 = weekStart(Date.now());
    [...T.athletes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).forEach(a => {
      const w = Array.isArray(a.workouts) ? a.workouts : [], last = w[w.length - 1], thisWk = w.filter(x => x && weekStart(x.date) === wk0).length, goal = +a.goal || 2;
      const row = el('button', 'teamrow' + (teamOpen === a.id ? ' open' : '')); row.type = 'button';
      const nm = el('span', 'teamname'); nm.append(el('b', null, names[a.id] || 'Athlete'), el('small', null, 'Plan ' + String(a.plan || '').slice(0, 22)));
      row.append(nm, el('span', null, last ? fmtDate(last.date) : '—'), el('span', thisWk >= goal ? 'teamok' : null, `${thisWk} of ${goal}`), el('span', null, `${+a.streak || 0} wk`), el('span', null, String(+a.count || w.length)), el('span', null, String(Array.isArray(a.badges) ? a.badges.length : 0)));
      row.onclick = () => { teamOpen = teamOpen === a.id ? null : a.id; draw(); };
      list.append(row);
      if (teamOpen === a.id) {
        const det = el('div', 'teamdet');
        w.slice(-10).reverse().forEach(x => { if (!x) return;
          const item = el('div', 'teamwo'); const sets = Object.entries(x.sets || {});
          const done = sets.reduce((n, [, s]) => n + (Array.isArray(s) ? s.filter(y => y && y.done).length : 0), 0), tot = sets.reduce((n, [, s]) => n + (Array.isArray(s) ? s.length : 0), 0);
          item.append(el('b', null, `${fmtDate(x.date)} · Week ${+x.w || '?'}, day ${+x.d || '?'}`), el('span', 'muted', `${done} of ${tot} sets done`));
          const lifts = sets.map(([id, s]) => { const top = Math.max(0, ...(Array.isArray(s) ? s : []).filter(y => y && y.done).map(y => +y.wt || 0)); const e = EXERCISES.find(q => q.id === id); return top && e ? `${e.spec.title} ${top} lb` : null; }).filter(Boolean);
          if (lifts.length) item.append(el('span', 'teamlifts', lifts.join(' · ')));
          det.append(item); });
        if (Array.isArray(a.badges) && a.badges.length) det.append(el('p', 'muted', 'Badges: ' + a.badges.join(', ')));
        list.append(det);
      }
    });
  };
  draw();
  if (T.user && T.user.profiles) T.user.profiles(T.athletes.map(a => a.id)).then(ps => { for (const a of T.athletes) names[a.id] = (ps && ps[a.id] && ps[a.id].name) || 'Athlete'; draw(); }).catch(() => {});
}

function showProgram() {
  clock.pause();
  const coach = PROG.coach, host = $('#progSetup'); host.textContent = '';
  if (coach) {
    const c = el('div', 'progcoach'); c.append(el('span', 'eyebrow', 'Plan from your coach'), el('h3', null, coach.label || 'Coach plan'), el('p', 'muted', `${kitsLabel()} · ${focusLabel()} · ${PROG.days} days a week`));
    const mine = el('button', 'btn', 'Make my own plan instead'); mine.type = 'button'; mine.onclick = () => { PROG.coach = null; PROG.ownPlan = !!(TEAM && T.plan); PROG.teamPlan = false; saveProg(); showProgram(); };
    if (PROG.teamPlan) c.querySelector('.eyebrow').textContent = 'Team plan from your coach';
    c.append(mine); host.append(c);
  } else {
    const q1 = el('div', 'progq'); q1.append(el('h3', null, 'What equipment do you have?'), el('p', 'muted', 'Bodyweight moves are always in. Tick everything you can use.'),
      chipRow(KITS, k => PROG.kits.includes(k.id), k => { PROG.kits = toggle(PROG.kits, k.id); saveProg(); showProgram(); }));
    const q2 = el('div', 'progq'); q2.append(el('h3', null, 'What do you want to work on?'),
      chipRow(FOCI, f => PROG.focus.includes(f.id), f => { PROG.focus = toggle(PROG.focus, f.id); saveProg(); showProgram(); }));
    const q3 = el('div', 'progq'); q3.append(el('h3', null, 'Days a week'),
      chipRow([{ id: 2, label: '2 days' }, { id: 3, label: '3 days' }], d => PROG.days === d.id, d => { PROG.days = d.id; saveProg(); showProgram(); }));
    // coaches: share this exact plan as a short code
    const share = el('details', 'progq progshare'); share.append(el('summary', null, 'Coaches: share this plan'));
    const nm = el('input'); nm.placeholder = 'Team or group name (optional)'; nm.maxLength = 16; nm.value = PROG.shareLabel || '';
    const out = el('input'); out.readOnly = true; out.className = 'progcodeout';
    const setOut = () => { const l = cleanLabel(nm.value); out.value = planCode() + (l ? '-' + l : ''); };
    nm.oninput = () => { PROG.shareLabel = nm.value; saveProg(); setOut(); }; setOut();
    const cp = el('button', 'btn', 'Copy code'); cp.type = 'button';
    cp.onclick = async () => { out.select(); let ok = false; try { await navigator.clipboard.writeText(out.value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (e2) {} } cp.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => { cp.textContent = 'Copy code'; }, 2000); };
    const row = el('div', 'progcoderow'); row.append(out, cp);
    share.append(el('p', 'muted', 'Athletes type this code into "Have a code from your coach?" and get the same plan on their own phone.'), nm, row);
    if (TEAM && T.coach) { const as = el('button', 'btn cta', 'Assign to the whole team'); as.type = 'button'; const am = el('p', 'muted progmsg');
      as.onclick = async () => { as.disabled = true; const ok = await assignTeamPlan(out.value); as.disabled = false; am.textContent = ok ? 'Done. Every athlete on this page now gets this plan.' : 'Couldn\'t save the team plan. Try again.'; };
      share.append(as, am, el('p', 'muted progmsg', T.plan ? `Current team plan: ${T.plan.code}. Athletes get it automatically.` : 'No team plan yet.')); share.open = true; }
    if (TEAM && T.plan && PROG.ownPlan) { const back = el('button', 'btn', 'Go back to the team plan'); back.type = 'button'; back.onclick = () => { PROG.ownPlan = false; useCode(T.plan.code); PROG.teamPlan = true; saveProg(); showProgram(); }; host.append(back); }
    host.append(q1, q2, q3, share);
  }
  // athletes: enter a coach code
  const enter = el('div', 'progq progenter'); enter.append(el('h3', null, 'Have a code from your coach?'));
  const inp = el('input'); inp.placeholder = 'e.g. 7F3-SURGE'; inp.maxLength = 22; inp.autocapitalize = 'characters';
  const go = el('button', 'btn', 'Use code'); go.type = 'button'; const msg = el('p', 'muted progmsg');
  go.onclick = () => { if (useCode(inp.value)) showProgram(); else msg.textContent = 'That code doesn\'t look right. It\'s 3 characters like 7F3, sometimes with a team name after a dash.'; };
  inp.onkeydown = e => { if (e.key === 'Enter') go.onclick(); };
  const r2 = el('div', 'progcoderow'); r2.append(inp, go); enter.append(r2, msg); host.append(enter);

  const p = buildProgram(PROG), plan = planCode(), out = $('#progPlan'); out.textContent = '';
  // progress: workouts, streak, badges
  const prog = el('div', 'progstats'), bs = badges(p, plan), st = streak(PROG.days);
  const nums = el('div', 'progstatnums');
  [[LOG.length, LOG.length === 1 ? 'workout logged' : 'workouts logged'], [st, st === 1 ? 'week in a row' : 'weeks in a row'], [bs.filter(b => b.on).length + '/' + bs.length, 'badges']].forEach(([v, l]) => { const d = el('div'); d.append(el('b', null, String(v)), el('span', null, l)); nums.append(d); });
  const brow = el('div', 'progbadges'); bs.forEach(b => { const d = el('div', 'badge' + (b.on ? ' on' : '')); d.title = b.name + (b.on ? '' : ' (not yet)'); d.append(el('i', null, b.icon), el('span', null, b.name)); brow.append(d); });
  prog.append(nums, brow); out.append(prog);
  const wk = Math.min(4, Math.max(1, PROG.week | 0)), W = p.weeks[wk - 1];
  const tabs = el('div', 'progweeks'); tabs.setAttribute('role', 'tablist');
  p.weeks.forEach(w => { const b = el('button', null); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', w.n === wk ? 'true' : 'false'); const nd = w.days.filter(d => doneFor(plan, w.n, d.day)).length; b.append(el('b', null, 'Week ' + w.n + (nd === w.days.length ? ' ✓' : '')), el('span', null, nd ? `${nd} of ${w.days.length} done` : w.title)); b.onclick = () => { PROG.week = w.n; saveProg(); showProgram(); }; tabs.append(b); });
  const head = el('div', 'proghead'), save = el('button', 'btn', 'Download plan'); save.type = 'button';
  save.onclick = async () => { const txt = programText(p, kitsLabel(), focusLabel()); await downloader(); try { await saveFile('cheer-society-program.txt', txt); } catch (e) { save.textContent = 'Download not available here'; setTimeout(() => { save.textContent = 'Download plan'; }, 2500); } };
  head.append(el('p', 'muted', W.note), save);
  out.append(tabs, head, el('p', 'progwarm', 'Warm-up every day: ' + p.warmup));
  const grid = el('div', 'progdays');
  W.days.forEach(d => {
    const card = el('article', 'progday'), h = el('div', 'dchead'); h.append(el('span', 'eyebrow', `Day ${d.day}`), el('h2', null, d.name));
    const ol = el('ol', 'progex');
    const row = (x, i) => { const li = el('li'), a = el('a'); a.href = '#' + x.route; a.title = 'Open in 3D';
      const t = el('span', 'pxname'); t.append(el('b', null, x.title), el('small', null, x.muscles + (x.equip !== 'none' ? ' · ' + EQUIP[x.equip] : '')));
      a.append(el('i', null, i == null ? '' : String(i + 1)), t, el('span', 'pxdose', `${x.sets} × ${x.reps}`)); li.append(a); if (x.rest) li.append(el('span', 'pxrest', 'rest ' + x.rest)); return li; };
    d.main.forEach((x, i) => ol.append(row(x, i)));
    const cool = el('ol', 'progex cool'); d.cool.forEach(x => cool.append(row(x, null)));
    const done = doneFor(plan, wk, d.day), start = el('a', 'btn cta progstart', done ? 'Do it again' : 'Start workout'); start.href = `#workout-${wk}-${d.day}`;
    const foot = el('div', 'progfoot'); if (done) foot.append(el('span', 'progdone', '✓ Done ' + fmtDate(done.date))); foot.append(start);
    card.append(h, ol, el('span', 'eyebrow', d.main.length ? 'Cool-down stretches' : 'Stretches'), cool, foot); grid.append(card);
  });
  out.append(grid, el('p', 'muted progsafe', (TEAM && T.uid ? 'Team mode: the workouts you log here are shared with your coaches. ' : '') + 'Tap any exercise to watch it in 3D with coaching cues. ' + (TEAM && T.uid ? 'Your workouts are saved to your account.' : 'Your workouts are saved on this device only.') + ' Learn the barbell lifts and handstands with a coach, and stop anything that causes sharp or joint pain.'));
  if (LOG.length) { const clr = el('button', 'linkbtn', 'Clear my workout log'); clr.type = 'button'; let armed = false;
    clr.onclick = () => { if (!armed) { armed = true; clr.textContent = 'Tap again to delete every logged workout on this device'; setTimeout(() => { armed = false; clr.textContent = 'Clear my workout log'; }, 4000); return; } LOG = []; saveLog(); showProgram(); };
    out.append(clr); }
}

// Workout logger: tick each set, write the weight used, finish to save it.
let DRAFT = pstore.get('cs.draft') || null;
function showWorkout(w, dn) {
  clock.pause();
  const p = buildProgram(PROG), plan = planCode(), W = p.weeks[w - 1], d = W && W.days.find(x => x.day === dn), host = $('#woHost'); host.textContent = '';
  if (!d) { host.append(el('p', 'muted', 'That workout isn\'t in your current plan.')); return; }
  const key = `${plan}/${w}/${dn}`;
  if (!DRAFT || DRAFT.key !== key) DRAFT = { key, sets: {} };
  const keep = () => pstore.set('cs.draft', DRAFT);
  const all = [...d.main, ...d.cool];
  all.forEach(x => { if (!DRAFT.sets[x.id]) DRAFT.sets[x.id] = Array.from({ length: x.sets }, () => ({ done: false, wt: '' })); });
  const head = el('div', 'wohead'); head.append(el('span', 'eyebrow', `Week ${w} · Day ${dn}`), el('h1', null, d.name), el('p', 'muted', 'Warm up first: ' + p.warmup));
  host.append(head);
  const list = el('div', 'wolist');
  const card = (x, i) => {
    const c = el('article', 'woex'), top = el('div', 'wotop'), a = el('a', null); a.href = '#' + x.route; a.append(el('b', null, (i != null ? i + 1 + '. ' : '') + x.title), el('small', null, 'Watch in 3D'));
    top.append(a, el('span', 'pxdose', `${x.sets} × ${x.reps}`)); c.append(top);
    if (x.rest) c.append(el('span', 'pxrest', 'Rest ' + x.rest + ' between sets'));
    const loaded = ['db', 'gym', 'mb'].includes(x.equip) && x.dose !== 'stretch' && x.dose !== 'hold', lw = loaded ? lastWeight(x.id) : 0;
    if (lw) c.append(el('span', 'wolast', `Last time: ${lw} lb`));
    const sets = el('div', 'wosets');
    DRAFT.sets[x.id].forEach((st, si) => {
      const s = el('div', 'woset' + (st.done ? ' done' : '')), tick = el('button', 'wotick'); tick.type = 'button';
      tick.setAttribute('aria-pressed', st.done ? 'true' : 'false'); tick.setAttribute('aria-label', `Set ${si + 1} done`);
      tick.append(el('span', null, st.done ? '✓' : String(si + 1)));
      tick.onclick = () => { st.done = !st.done; keep(); s.classList.toggle('done', st.done); tick.setAttribute('aria-pressed', st.done ? 'true' : 'false'); tick.firstChild.textContent = st.done ? '✓' : String(si + 1); };
      s.append(tick);
      if (loaded) { const wt = el('input'); wt.type = 'number'; wt.inputMode = 'decimal'; wt.min = '0'; wt.max = '999'; wt.placeholder = lw ? String(lw) : 'lb'; wt.value = st.wt; wt.setAttribute('aria-label', `Set ${si + 1} weight in pounds`); wt.oninput = () => { st.wt = wt.value; keep(); }; s.append(wt); }
      sets.append(s);
    });
    c.append(sets); return c;
  };
  d.main.forEach((x, i) => list.append(card(x, i)));
  if (d.cool.length) list.append(el('h2', 'wosub', 'Cool-down stretches'));
  d.cool.forEach(x => list.append(card(x, null)));
  host.append(list);
  const bar = el('div', 'wobar'), fin = el('button', 'btn cta', 'Finish workout'), cancel = el('a', 'btn', 'Back to plan'); fin.type = 'button'; cancel.href = '#program';
  fin.onclick = () => {
    const ticked = Object.values(DRAFT.sets).reduce((n, a) => n + a.filter(s => s.done).length, 0);
    if (!ticked) { fin.textContent = 'Tick the sets you did first'; setTimeout(() => { fin.textContent = 'Finish workout'; }, 2200); return; }
    const before = badges(p, plan).filter(b => b.on).map(b => b.name);
    const sets = {}; for (const [id, a] of Object.entries(DRAFT.sets)) sets[id] = a.map(s => ({ done: !!s.done, wt: Math.min(999, Math.max(0, +s.wt || 0)) }));
    LOG.push({ plan, w, d: dn, date: Date.now(), sets }); if (LOG.length > 500) LOG = LOG.slice(-500); saveLog();
    const synced = syncMyLog();
    DRAFT = null; pstore.set('cs.draft', null);
    const fresh = badges(p, plan).filter(b => b.on && !before.includes(b.name));
    host.textContent = '';
    const done = el('div', 'wodone'); done.append(el('div', 'wobig', '🎉'), el('h1', null, 'Workout done!'), el('p', null, `${ticked} sets logged. That's ${LOG.length} workout${LOG.length === 1 ? '' : 's'} so far. ` + (streak(PROG.days) ? `${streak(PROG.days)} week${streak(PROG.days) === 1 ? '' : 's'} in a row at your goal of ${PROG.days} a week.` : `Do ${PROG.days} workouts this week to start a streak.`)));
    if (fresh.length) { done.append(el('h3', null, fresh.length === 1 ? 'New badge' : 'New badges')); const br = el('div', 'progbadges'); fresh.forEach(b => { const x = el('div', 'badge on'); x.append(el('i', null, b.icon), el('span', null, b.name)); br.append(x); }); done.append(br); }
    const back = el('a', 'btn cta', 'Back to my plan'); back.href = '#program';
    if (TEAM) { const sn = el('p', 'muted', 'Sending to your coach…'); done.append(sn); synced.then(r => { sn.textContent = r === 'shared' ? '✓ Shared with your coach' : r === 'failed' ? 'Saved on this device. It couldn\'t reach your coach right now and will go with your next workout.' : 'Saved on this device. Sign in to share it with your coach.'; }); }
    done.append(back); host.append(done); window.scrollTo(0, 0);
  };
  bar.append(cancel, fin); host.append(bar);
}
let exFilter = 'all';
function showExercises() {
  clock.pause();
  const host = $('#exList'); host.textContent = '';
  const f = $('#exFilter'); f.textContent = '';
  f.append(chipRow([{ id: 'all', label: 'All' }, ...FOCI], x => exFilter === x.id, x => { exFilter = x.id; showExercises(); }));
  FOCI.filter(g => exFilter === 'all' || exFilter === g.id).forEach(g => {
    const sec = el('section', 'exgroup'); sec.append(el('h2', null, g.label));
    const grid = el('div', 'exgrid');
    EXERCISES.filter(e => e.focus[0] === g.id || (exFilter === g.id && e.focus.includes(g.id))).forEach(e => {
      const a = el('a', 'excard'); a.href = '#premier-ex-' + e.id;
      a.append(el('b', null, e.spec.title), el('span', 'muted', e.muscles), el('span', 'extag' + (e.equip === 'none' ? ' bw' : ''), EQUIP[e.equip]));
      grid.append(a);
    });
    sec.append(grid); host.append(sec);
  });
}
function showPremier(id, pos) {
  const s = PREMIER_SPECS[id];
  useScene('spec'); mountStage('sim'); $('#barSlot2').append(bar.el);
  if (spec.spec !== s) spec.load(s);
  clock.setRange(0, s.duration); bar.setWarp(spec.warp());
  bar.setMarks(premierPositions(id).map(p => ({ t: p.t, label: p.name, kind: 'major', note: p.note, key: spec.keyMoment(p.t) })));
  camRow($('#simCams'), [...(stage.presets.stage ? ['stage'] : []), ...(stage.presets.best ? ['best'] : []), 'side', 'right', 'front', 'behind', 'overhead'], false);
  if (premierEntered !== id) { // first time in: play from the top at 0.5x so the shapes can be seen. Tabs and positions keep the clock where it is.
    premierEntered = id; S.ptab = 'setup';
    curCam = premierCam(s); stage.goTo(curCam, { instant: true });
    if (pos == null) { clock.seek(0); clock.setSpeed(1); clock.play(); }
  }
  $('#simCams')._sync(); stageVideoLink('premier-' + id); drillCap(id); countCap(id);
  if (pos != null) {
    const p = premierPositions(id)[pos];
    clock.pause(); clock.seek(p.t); cutTo(p.cam);
    renderPremierPosition(id, pos);
  } else renderPremierPanel(id);
}
function renderPremierPanel(id) {
  const s = PREMIER_SPECS[id], e = premierEntry(id), panel = e.panel || {};
  const p = $('#simPanel'); p.textContent = '';
  const head = el('div'); head.append(el('span', 'eyebrow', e.prog ? `${progOf(e).title} · step ${e.step} of ${progOf(e).steps.length}` : `${s.sport} · Cheer Society`), el('h2', null, e.prog ? e.stepTitle : s.title)); p.append(head);
  if (e.prog) p.append(drillSteps(e));
  if (e.builder === 'pass') p.append(passBuilder());
  if (e.builder === 'combo') p.append(comboBuilder());
  document.querySelector('section[data-screen="sim"]').classList.toggle('building', e.builder === 'combo');
  if (e.builder === 'routine') p.append(routineBuilder());
  const tabs = el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
  const body = el('div'); body.id = 'ptabBody';
  const list = [['setup', 'Setup'], ['positions', 'Positions'], ...(panel.detail ? [['detail', panel.detail.label || 'Detail']] : []), ...((window.claude && window.claude.use) ? [['chat', 'Ask Claude']] : [])];
  if (!list.some(([k]) => k === S.ptab)) S.ptab = 'setup';
  list.forEach(([k, lab]) => {
    const b = el('button', null, lab); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(S.ptab === k));
    b.onclick = () => { S.ptab = k; renderPremierPanel(id); $('#simPanel').scrollTop = 0; }; tabs.append(b);
  });
  p.append(tabs, body);
  if (S.ptab === 'setup') {
    if (s.summary) body.append(el('p', null, s.summary));
    if (panel.setup && panel.setup.length) body.append(renderRows(panel.setup));
    if (panel.sources && panel.sources.length) body.append(renderSources(panel.sources));
    else if (s.sources.length) body.append(el('p', 'note', 'Based on: ' + s.sources.join('; ')));
    if (panel.assumptions) body.append(el('p', 'note', panel.assumptions));
    if (mvSubject('premier-' + id)) body.append(videoBox('premier-' + id));
    body.append(el('p', 'note', e.prog ? 'Built by hand for Cheer Society. A drill model shows the shape and timing to aim for; it does not replace a coach and a spot.' : 'Built by hand for Cheer Society. Coaching points follow the sources above; numbers marked as modelled are estimates for a trained athlete.'));
    body.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  } else if (S.ptab === 'positions') {
    body.append(renderPositions(premierPositions(id), i => go(`premier-${id}-pos-${i + 1}`)));
    body.append(el('p', 'note', 'Open a position to freeze it and see the numbers. Shift + arrow keys also jump between positions.'));
  } else if (S.ptab === 'detail') {
    renderBlocks(body, panel.detail.blocks, { seek: (t, cam) => { clock.pause(); clock.seek(t); cutTo(cam); } });
  } else { const c = premierChat(); c.setKey('premier-' + id); body.append(c.el); }
  const row = el('div', 'btnrow');
  const again = el('button', 'btn cta'); again.type = 'button'; again.innerHTML = icon('M12 5a7 7 0 1 1-6.6 4.7') + 'Play from the start';
  again.onclick = () => { curCam = premierCam(s); stage.goTo(curCam); $('#simCams')._sync(); clock.seek(0); clock.setSpeed(1); clock.play(); };
  const slow = el('button', 'btn'); slow.type = 'button'; slow.textContent = 'Watch at real speed'; slow.onclick = () => { clock.seek(0); clock.setSpeed(1); clock.play(); };
  // play from the start and slow motion live in the playback bar, so the panel no longer repeats them
}
function renderPremierPosition(id, i) {
  const s = PREMIER_SPECS[id], ps = premierPositions(id), m = ps[i];
  const p = $('#simPanel'); p.textContent = ''; p.scrollTop = 0;
  const head = el('div'); head.append(el('span', 'eyebrow', s.title), el('h2', null, `${i + 1}. ${m.name}`)); p.append(head);
  if (m.note) p.append(el('p', null, m.note));
  if (m.measures && m.measures.length) p.append(renderRows(m.measures.map(([k, v]) => ({ k, v }))));
  const row = el('div', 'btnrow');
  const prev = el('button', 'btn'); prev.type = 'button'; prev.innerHTML = icon('M15 18l-6-6 6-6') + 'Previous'; prev.disabled = i <= 0; prev.onclick = () => go(`premier-${id}-pos-${i}`);
  const next = el('button', 'btn'); next.type = 'button'; next.innerHTML = 'Next' + icon('M9 6l6 6-6 6'); next.disabled = i >= ps.length - 1; next.onclick = () => go(`premier-${id}-pos-${i + 2}`);
  const play = el('button', 'btn cta'); play.type = 'button'; play.textContent = 'Play from here'; play.onclick = () => { clock.setSpeed(0.25); clock.play(); };
  row.append(prev, next, play); p.append(row);
  p.append(el('p', 'kbd', 'Back returns to the full motion. Drag the 3D view to see this position from any side.'));
}
function showSim(i) {
  const s = S.sims[i];
  useScene('spec'); mountStage('sim'); $('#barSlot2').append(bar.el);
  if (spec.spec !== s) spec.load(s);
  clock.setRange(0, s.duration); bar.setWarp(spec.warp()); bar.setMarks(spec.marks());
  const best = [...(stage.presets.stage ? ['stage'] : []), ...(stage.presets.best ? ['best'] : [])]; // the Showcase stage view first, then a sim's own opening angle
  camRow($('#simCams'), [...best, 'side', 'right', 'front', 'behind', 'overhead'], false);
  curCam = best[0] || openSide(s); stage.goTo(curCam, { instant: true }); $('#simCams')._sync(); // a Claude-built side view opens on the athlete's chest side
  clock.seek(0); clock.setSpeed(1); clock.play();
  if (S.openView) { applyView(S.openView); S.openView = null; }
  const p = $('#simPanel'); p.textContent = '';
  const here = $('#crumbs .here'); if (here && route === 'sim-' + i) here.textContent = s.title; // a chat rebuild or its undo re-renders in place, so the breadcrumb follows the new title
  const head = el('div'); head.append(el('span', 'eyebrow', s.sport || 'Sim'), el('h2', null, s.title)); p.append(head);
  if (s.summary) p.append(el('p', null, s.summary));
  const ul = el('ul', 'pos');
  s.moments.forEach(m => { const li = el('li'); const b = el('button'); b.type = 'button'; b.append(el('span', 'pid', `${m.t.toFixed(2)}s`), el('span', 'pn', m.label), el('span')); const note = el('p', 'note', m.note); b.onclick = () => { clock.pause(); clock.seek(m.t); }; li.append(b, note); ul.append(li); });
  if (s.moments.length) { p.append(el('h3', null, 'Key moments')); p.append(ul); }
  if (s.sources.length) p.append(s.sources.some(x => x.length > 80) ? renderSources(s.sources.map(cite => ({ cite }))) : el('p', 'note', 'Based on: ' + s.sources.join('; '))); // full references (after a research rebuild) get the numbered list
  p.append(el('p', 'note', (i === 0 ? 'This example is one unedited Build with Claude answer, so it shows what you can expect. ' : '') + 'Built by Claude from its own knowledge. Treat the numbers as a well-informed sketch, not measured data. Enhance this sim has Claude research how the motion is really performed, fix what is off and rebuild it.'));
  const exp = exportBox(i); p.append(exp);
  const c = simChat(); c.setKey('sim-' + i); p.insertBefore(c.el, p.children[s.summary ? 2 : 1] || null);
  const vall = i > 0 ? versionsOf(rawSim(i)) : [], latest = !vall.length || vall[vall.length - 1].current;
  const again = i > 0 && latest ? againBox(i) : null; // the example is fixed; a stored sim built with older instructions can be built again (offered on its latest version only)
  if (again) p.insertBefore(again, p.children[1] || null); // say so up front: what looks wrong may already be fixed
  const vers = i > 0 ? versionBox(i) : null; if (vers) p.insertBefore(vers, p.children[1] || null);
  p.append(simActions(exp));
}
/**
 * The two things to do with a Claude-built sim stay pinned under its panel while the rest scrolls, like the
 * golf setup's actions. Enhance runs the Ask Claude research rebuild; Export opens the export section.
 */
let _enhanceBtn = null, _noClaude = false;
function syncEnhance() {
  const b = _enhanceBtn; if (!b) return; const busy = !!(_simChat && _simChat.busy);
  b.disabled = busy || _noClaude; b.lastChild.textContent = busy ? 'Claude is working…' : 'Enhance this sim';
  b.title = _noClaude ? 'Needs Claude, which isn\'t reachable from this view' : 'Claude researches how this motion is really performed, fixes what is off and rebuilds the sim';
}
function simActions(exp) {
  const row = el('div', 'setup-actions row');
  const enh = _enhanceBtn = el('button', 'btn cta'); enh.type = 'button'; enh.innerHTML = icon('M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z'); enh.append('Enhance this sim');
  enh.onclick = () => { const c = simChat(); c.research(); c.el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const ex = el('button', 'btn', 'Export'); ex.type = 'button'; ex.setAttribute('aria-expanded', 'false');
  ex.onclick = () => { exp.open = !exp.open; ex.setAttribute('aria-expanded', String(exp.open)); if (exp.open) exp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  sampler().then(sm => { _noClaude = !sm; syncEnhance(); });
  row.append(enh, ex); syncEnhance();
  return row;
}
/**
 * A stored sim never picks up later improvements to the build instructions, so when it was built with
 * instructions that differ from today's (or has no record of them) offer to build its request again.
 * The new answer becomes the sim's next version and the old one stays in its version list. Returns null for an up-to-date sim.
 */
function againBox(i) {
  const m = simMeta(i) || {}, q = (typeof m.request === 'string' && m.request.trim()) || S.sims[i].title;
  const stale = typeof m.prompt !== 'string' ? 'none' : m.prompt !== specPrompt(q) ? 'old' : null;
  if (!stale || m.chatEdits) return null; // a sim Claude has since rebuilt from chat was rewritten under today's format
  const box = el('div', 'again stale');
  box.append(el('p', 'note', stale === 'old' ? 'This sim was built with older build instructions. They have been improved since, so building it again may fix what looks wrong.'
    : 'There is no record of the build instructions behind this sim, so it may predate improvements. Building it again uses the latest ones.'));
  const b = el('button', 'btn', 'Rebuild with the latest instructions'), stop = el('button', 'btn', 'Stop'); b.type = stop.type = 'button'; stop.hidden = true;
  const st = el('div', 'status'); st.setAttribute('aria-live', 'polite');
  const row = el('div', 'btnrow'); row.append(b, stop);
  box.append(row, el('p', 'note', `Request: "${q}". The rebuild becomes the next version of this sim, and this one stays under Versions so you can switch back.`), st);
  sampler().then(sm => { if (!sm) { b.disabled = true; st.textContent = 'Building needs Claude, which isn\'t reachable from this view.'; } });
  b.onclick = async () => {
    b.disabled = true; stop.hidden = false;
    const r = await buildSim(q, st, { into: i, how: 'rebuild' });
    b.disabled = false; stop.hidden = true;
    if (r.index != null && route === 'sim-' + i) showSim(i); // if the viewer has moved on, the new version just waits in the sim
  };
  stop.onclick = () => abortCtl && abortCtl.abort();
  return box;
}
/**
 * The versions of a sim: every rebuild, enhancement and chat change is kept, newest first, with when and how it
 * was made and which model wrote it. Any version can be shown again; none is lost by switching. Null for a sim
 * that has only ever had one version.
 */
let _versOpen = null; // the sim whose version list the viewer opened, so it stays open while they flip between versions
const whenText = at => { const d = new Date(at); return at && !isNaN(d) ? d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''; };
function versionBox(i) {
  const all = versionsOf(rawSim(i)); if (all.length < 2) return null;
  const cur = all.find(x => x.current), d = el('details', 'vers'); d.open = _versOpen === i;
  d.addEventListener('toggle', () => { _versOpen = d.open ? i : _versOpen === i ? null : _versOpen; });
  const sum = el('summary'); sum.append(el('span', 'vn', `Version ${cur.v}`), el('span', 'muted', ` of ${all.length}${cur.v === all[all.length - 1].v ? ', the latest' : ''}. ${HOW[cur.how]}${whenText(cur.at) ? ', ' + whenText(cur.at) : ''}.`)); d.append(sum);
  const ul = el('ul', 'verlist');
  for (const x of [...all].reverse()) {
    const b = el('button'); b.type = 'button'; if (x.current) { b.className = 'on'; b.setAttribute('aria-current', 'true'); }
    b.append(el('span', 'pid', 'v' + x.v), el('span', 'pn', HOW[x.how]), el('span', 'muted', [whenText(x.at), versionModel(x.meta), x.current ? 'showing' : ''].filter(Boolean).join(' · ')));
    b.onclick = () => {
      if (x.current) return; const next = showVersion(rawSim(i), x.v); if (!next) return;
      let clean; try { clean = sanitizeSpec(next); } catch { b.lastChild.textContent = 'This version can no longer be played.'; return; }
      S.rawSims[i - 1] = next; S.sims[i] = clean; saveSims(); _versOpen = i; renderSimList(); showSim(i);
    };
    const li = el('li'); li.append(b); ul.append(li);
  }
  d.append(ul, el('p', 'note', 'Each rebuild, enhancement or chat change adds a version here. Pick one to show it; the others stay.'));
  return d;
}

// ---------- export / import (debugging a sim that looks wrong) ----------
async function copyText(text, ta) {
  try { await navigator.clipboard.writeText(text); return true; } catch { }
  try { // sandboxed frames often block the async clipboard; the old selection copy still works there
    const t = ta || Object.assign(el('textarea'), { value: text }); if (!ta) { t.style.cssText = 'position:fixed;opacity:0;pointer-events:none'; document.body.append(t); }
    t.focus(); t.select(); const ok = document.execCommand('copy'); if (!ta) t.remove(); return ok;
  } catch { return false; }
}
// Saving a file from inside claude.ai goes through the page's "downloads" capability; a plain page uses a normal browser download.
const hosted = !!(window.claude && window.claude.use); let downloads; // undefined = not asked yet, null = unavailable here
const downloader = () => downloads !== undefined ? Promise.resolve(downloads) : (hosted ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null)).then(d => (downloads = d || null));
async function saveFile(filename, text) {
  if (downloads) { await downloads.save({ filename, data: text }); return; }
  if (hosted) throw Object.assign(new Error('unavailable'), { code: 'unavailable' });
  const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const r3 = v => v.toArray().map(n => +n.toFixed(3));
/** Where the viewer is right now, so whoever opens the export sees the same instant from the same angle. */
function viewNow() { const m = bar.currentMark(); return { time: +clock.t.toFixed(3), speed: clock.speed, moment: m ? m.label : null, camera: curCam, cameraPos: r3(stage.camera.position), cameraTarget: r3(stage.controls.target) }; }
function applyView(v) {
  const t = Number(v.time); if (Number.isFinite(t)) { clock.pause(); clock.seek(Math.min(Math.max(0, t), spec.duration)); }
  const ok = a => Array.isArray(a) && a.length === 3 && a.every(n => Number.isFinite(n) && Math.abs(n) < 1e4);
  if (ok(v.cameraPos) && ok(v.cameraTarget)) { stage.goTo({ pos: v.cameraPos, target: v.cameraTarget }, { instant: true }); curCam = typeof v.camera === 'string' && stage.presets[v.camera] && String(v.cameraPos) === String(stage.presets[v.camera].pos.map(n => +n.toFixed(3))) ? v.camera : null; $('#simCams')._sync(); }
}
function exportBox(i) {
  const d = el('details', 'io pinned'); d.append(el('summary', null, 'Export this sim')); // opened by the pinned Export button; the summary is hidden
  const note = el('p', 'note', 'For debugging a sim that looks wrong. The export is the JSON Claude wrote, unedited, with the request and the full prompt that produced it, plus the moment and camera angle you are on now. It also records the model and effort the page asked for and whether that model answered.');
  const ta = el('textarea'); ta.readOnly = true; ta.rows = 7; ta.spellcheck = false; ta.setAttribute('aria-label', 'Sim export, JSON');
  const st = el('div', 'status'); st.setAttribute('aria-live', 'polite');
  const fill = () => (ta.value = JSON.stringify(packSim(rawSim(i), { view: viewNow(), meta: simMeta(i) }), null, 1));
  const copy = el('button', 'btn', 'Copy JSON'), save = el('button', 'btn', 'Download .json'); copy.type = save.type = 'button'; save.hidden = hosted;
  downloader().then(dl => { save.hidden = hosted && !dl; });
  copy.onclick = async () => { const t = fill(); if (await copyText(t, ta)) st.textContent = `Copied ${t.length.toLocaleString()} characters. Paste it wherever you report the problem.`; else { ta.focus(); ta.select(); st.textContent = 'Copying is blocked in this view. The text below is selected: press Ctrl+C (or ⌘C) to copy it.'; } };
  save.onclick = async () => { const t = fill(); try { await saveFile(exportName(S.sims[i].title), t); st.textContent = 'Saved.'; } catch (e) { st.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Saving a file is not available in this view. Use Copy JSON instead.'; } };
  d.addEventListener('toggle', () => { if (d.open) fill(); });
  const row = el('div', 'btnrow'); row.append(copy, save);
  const body = el('div', 'iobody'); body.append(el('h3', null, 'Export this sim'), note, row, st, ta); d.append(body);
  return d;
}
function importSim(text) {
  const st = $('#impStatus');
  try {
    const { raw, view } = unpackSim(text); const clean = sanitizeSpec(raw);
    S.rawSims.push(raw); saveSims(); S.sims.push(clean);
    st.className = 'status'; st.textContent = `Loaded "${clean.title}".`; $('#impText').value = '';
    renderSimList(); S.openView = view; go('sim-' + (S.sims.length - 1));
  } catch (e) { st.className = 'status err'; st.textContent = e.code === 'refused' ? 'That file holds a declined request, not a sim.' : e.message; }
}
$('#impBtn').onclick = () => importSim($('#impText').value);
$('#impFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 1e6) { $('#impStatus').className = 'status err'; $('#impStatus').textContent = 'That file is too large to be a sim export.'; return; } importSim(await f.text()); };

// ---------- Ask Claude chat (one per scene type; history resets when the scene changes) ----------
let _golfChat = null, _simChat = null;
const lines = rows => rows.map(([k, v]) => `- ${k}: ${v}`).join('\n');
function golfNow() {
  const t = clock.t, m = bar.currentMark();
  return `${t.toFixed(2)} s, ${m ? m.label : 'address'}${t < golf.impactT ? '' : t < golf.impactT + golf.shot.restT ? ' (ball in flight)' : ' (ball has stopped)'}. Measurements here:\n${lines(measures(Math.min(t, golf.sw.swingEnd)))}`;
}
function golfContext() {
  const sh = golf.shot;
  const res = `Shot result (the ideal shot for this setup; nothing is random, so the same setup always plays the same shot): face ${(sh.shot.face + lineOff()).toFixed(1)}° and path ${(sh.shot.path + lineOff()).toFixed(1)}° from the target line (+ right), carry ${fmtYd(sh.carry)} yd, total ${fmtYd(sh.total)} yd, curves ${Math.abs(Math.round(sh.curve / YD))} yd ${sh.curve > 0 ? 'right' : 'left'} in the air, finishes on the target line on ${sh.surface}, ${Math.round(sh.toPin / 0.3048)} ft short of the ${golf.lay.kind === 'fairway' ? 'marker' : 'hole'}.`;
  return `Golf Swing Lab: the ideal swing for ${setupLabel()}.
${S.setup.carry ? `Distances are the viewer's, not tour distances: a full swing with this club carries ${S.setup.carry} yd (${S.own[S.setup.club] > 0 ? 'the number they entered' : 'the lab\'s default for a typical club golfer; they can enter their own on the setup screen'}).\n` : ''}Setup checklist shown to the viewer:
${setupItems().map(it => `- ${it.k}: ${it.v}${it.why ? ' (' + it.why + ')' : ''}`).join('\n')}
Timeline: ${golf.sw.P.part ? 'part swing, short-game tempo' : '3:1 backswing to downswing tempo'}, backswing ${golf.sw.Tb.toFixed(2)} s, downswing ${golf.sw.Td.toFixed(2)} s; impact at ${golf.impactT.toFixed(2)} s. Positions ${golf.sw.P.part ? 'address, top, impact and finish' : 'P1-P10'} are marked.
${impactLine()}
${res}
Current moment: ${golfNow()}
Model notes: swing-plane model with IK arms and legs, ball flight with drag and lift fitted to tour launch monitor averages; the figure has no fingers.
Sources behind the numbers (cite these when asked where a number comes from, and say plainly when something is the lab's own estimate):
${SOURCES.map(x => `[${x.id}] ${x.cite} Used for: ${x.use}`).join('\n')}`;
}
// The planned delivery for this setup, for Claude's answers: the same numbers the Shot tab shows.
function impactLine() {
  try {
    const r = plan(), aim = lineOff(), a1 = clubAt('P1'), a7 = clubAt('P7'), d = v => `${Math.abs(v).toFixed(1)}° ${v >= 0 ? 'right' : 'left'}`;
    return `Planned impact: face ${d(r.face + aim)} of the target line, club path ${d(r.path + aim)}, attack angle ${r.attack.toFixed(1)}°, club speed ${Math.round(r.cs)} mph, ball speed ${Math.round(r.ball)} mph, launch ${r.launch.toFixed(1)}°, spin ${Math.round(r.spin / 10) * 10} rpm, carry ${fmtYd(r.carry)} yd, total ${fmtYd(r.total)} yd.` + (a1 && a7 ? ` Hands on the 3D golfer: ${a1.ahead.toFixed(1)} in ahead of the ball at address and ${a7.ahead.toFixed(1)} in at impact (negative = behind); shaft lean ${Math.round(a1.lean)}° at address and ${Math.round(a7.lean)}° at impact (positive = toward the target). Away from impact the clubface stays flat to the back of the lead hand: toe up when the shaft is level, about 35-45° to the sky at the top.` : '');
  } catch { return ''; }
}
function golfChat() {
  if (!_golfChat) _golfChat = new SimChat({ sampler, canEdit: () => false, context: golfContext, now: golfNow,
    suggestions: () => ['Why is the ball there in my stance?', 'What starts the downswing?', 'How does this lie change my swing?', 'What should I feel at the top?'] });
  return _golfChat;
}
const curSim = () => { const i = +(route.match(/^sim-(\d+)$/) || [])[1]; return Number.isFinite(i) ? i : null; };
const rawSim = i => i === 0 ? EXAMPLE : S.rawSims[i - 1];
const EXAMPLE_META = { request: EXAMPLE_REQUEST, note: 'Built-in example: one unedited Build with Claude answer to this request.' };
const simMeta = i => i === 0 ? EXAMPLE_META : (rawSim(i) && rawSim(i)._meta) || null;
function simNow() { const m = bar.currentMark(); return `${clock.t.toFixed(2)} s${m ? `, at or after "${m.label}"` : ''}`; }
function simContext() {
  const i = curSim(), s = S.sims[i];
  return `A sim built by Claude: "${s.title}" (${s.sport || 'sport'}). Duration ${s.duration} s. The viewer is at ${simNow()}.
CURRENT SIM JSON:
${JSON.stringify(bareSpec(rawSim(i)))}`;
}
function setSim(i, raw) {
  const clean = sanitizeSpec(raw);
  if (i === 0) { S.rawSims.push(raw); S.sims.push(clean); i = S.sims.length - 1; }
  else { S.rawSims[i - 1] = raw; S.sims[i] = clean; }
  saveSims(); renderSimList();
  return i;
}
function simChat() {
  if (!_simChat) _simChat = new SimChat({ sampler, canEdit: () => true, context: simContext, now: simNow, format: () => SPEC_FORMAT,
    suggestions: () => ['What should I notice at this moment?', RESEARCH_CHIP, 'Show it in slower, more detailed steps'],
    onBusy: () => syncEnhance(),
    onSim: (raw, how) => {
      const i = curSim(); if (i == null) return { ok: false, error: 'no sim open' };
      const prev = rawSim(i), pm = simMeta(i);
      if (raw && typeof raw === 'object') raw._meta = { ...(pm || {}), chatEdits: ((pm && pm.chatEdits) || 0) + 1, editedAt: new Date().toISOString(), ...(how ? { lastEdit: modelRecord(how, how) } : {}) }; // keep how it was built, and say chat has changed it since
      if (raw && typeof raw === 'object' && i > 0) raw = withVersion(prev, raw, how && how.deep ? 'enhance' : 'chat'); // a chat rebuild is the sim's next version; the one it replaced stays in the version list
      else if (raw && typeof raw === 'object') Object.assign(raw._meta, { v: 1, how: how && how.deep ? 'enhance' : 'chat' }); // made from the built-in example: a sim of its own
      let ni; try { ni = setSim(i, raw); } catch (e) { return { ok: false, error: e.message }; }
      _simChat.key = 'sim-' + ni; // keep the conversation going on the rebuilt sim
      if (ni !== i) go('sim-' + ni); else showSim(i);
      return { ok: true, undo: ni === i ? () => { setSim(i, prev); _simChat.key = 'sim-' + i; showSim(i); } : () => { S.rawSims.pop(); S.sims.pop(); saveSims(); renderSimList(); _simChat.key = 'sim-0'; go('sim-0'); } };
    } });
  return _simChat;
}

// Premier specs: questions only. No onSim, canEdit is false, and nothing is written to storage.
let _premChat = null;
const curPremier = () => (route.match(/^premier-([\w-]+?)(?:-pos-\d+)?$/) || [])[1] || null;
function premierChat() {
  if (!_premChat) _premChat = new SimChat({ sampler, canEdit: () => false, now: simNow,
    readOnlyNote: 'This is one of the Cheer Society sims, built by hand, and cannot be changed from chat. If the viewer wants a different skill or a variation, tell them to use "Build a sim with Claude" (the sparkle button in the top bar).',
    context: () => { const id = curPremier(), p = PREMIER.find(x => x.id === id), s = PREMIER_SPECS[id];
      return `A premier (hand-researched, read-only) sim: "${s.title}" (${s.sport}). Duration ${s.duration} s. The viewer is at ${simNow()}.\nSources it was checked against: ${s.sources.join('; ')}\nWHAT THE SIDE PANEL TELLS THE VIEWER\n${panelText(p.panel) || '(summary and key moments only)'}\nSIM JSON (joint angles in degrees, positions in metres):\n${JSON.stringify(p.spec)}`; },
    suggestions: () => ['What should I notice at this moment?', 'What do athletes most often get wrong here?', 'Give me a drill that builds this', 'How do I spot or coach this safely?'] });
  return _premChat;
}

// ---------- fix my swing (video -> 3D) ----------
const vctx = {
  $, el, chip, go, stage, golf, clock, bar, camRow, mountStage, store, sampler, useScene,
  invalidate: () => { S.loadedKey = null; },
  curCam: () => curCam, setCam: n => { curCam = n; document.querySelectorAll('.camrow').forEach(h => h._sync && h._sync()); },
  route: () => route, leaveVideo: () => {},
};
// ---------- fix my motion (video -> 3D) for premier sims and sims built with Claude ----------
const mvctx = {
  $, el, chip, go, stage, spec, clock, bar, camRow, mountStage, store, sampler, useScene,
  curCam: () => curCam, setCam: n => { curCam = n; document.querySelectorAll('.camrow').forEach(h => h._sync && h._sync()); },
  route: () => route,
};

if (LAB === 'cheer') initUniform({ SpecScene, reload: () => { spec.spec = null; render(); } }); // the uniform drawer redraws the sim on screen in the team's colours
render();
