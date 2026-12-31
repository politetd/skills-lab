// The Cheer Society lineup. Each entry is a hand-built spec played by the shared spec player, with a
// side panel (lib/panel.js). Premier specs are read-only: chat answers questions, nothing is rebuilt.
// `video` plugs the sim into the shared "Check my skill" screen (motion-video.js); `noVideo` leaves it out
// (a stunt is several people, so one tracked athlete cannot be checked against it).
import { STUNT_DRILLS } from '../cheer/drills-stunt.js';
import { BACK_HANDSPRING_FLOW } from '../cheer/back-handspring-flow.js';
import { PANELS } from './panels.js';
import { BHS_DRILLS } from '../cheer/drills-bhs.js';
import { TUCK_DRILLS } from '../cheer/drills-tuck.js';
import { TOE_DRILLS, WALKOVER_DRILLS } from '../cheer/drills-jump-walkover.js';
import { composePass } from '../cheer/pass.js';
import { flowSolo } from '../cheer/solo-flow.js';
import { composeRoutine } from '../cheer/routine.js';
import { CHEER_MOTIONS } from '../cheer/motions.js';
import { BASIC_MOTIONS, TRANSITIONS, composeCombo } from '../cheer/motions-more.js';
import { BACK_HANDSPRING } from '../cheer/back-handspring.js';
import { EXTENSION } from '../cheer/extension.js';
import { TOE_TOUCH } from '../cheer/toe-touch.js';
import { VERTICAL_JUMP } from '../cheer/vertical-jump.js';
import { LANDING } from '../cheer/landing.js';
import { SPRINT_START } from '../cheer/sprint-start.js';
import { AGILITY_CUT } from '../cheer/agility-cut.js';
import { EXERCISES, EQUIP } from '../perf/exercises.js';
import { TUMBLING, STUNTS, resolveSpec } from '../cheer/levels.js';
import { BASKETS } from '../cheer/baskets.js';
import { JUMPS } from '../cheer/jumps.js';
import { withMore } from '../cheer/drills-more.js';
import { HOME_SETS } from '../cheer/drills-home.js';

// Which lab this page is: the cheer skills lab or the sports performance lab (index.html <meta name="cs:lab">).
export const LAB = (typeof document !== 'undefined' && document.querySelector('meta[name="cs:lab"]')?.content) === 'performance' ? 'performance' : 'cheer';
const LIST = [
  { id: 'back-handspring', spec: BACK_HANDSPRING_FLOW, group: 'cheer', nav: 'Tumbling', sport: 'Cheer', title: 'Standing back handspring', tag: 'Cheer', video: { name: 'back handspring' } },
  { id: 'toe-touch', spec: flowSolo(TOE_TOUCH), group: 'cheer', nav: 'Jumps', sport: 'Cheer', title: 'Toe touch jump', tag: 'Cheer', video: { name: 'toe touch' } },
  { id: 'extension', spec: EXTENSION, group: 'cheer', nav: 'Stunts', sport: 'Cheer', title: 'Extension to cradle', tag: 'Cheer', noVideo: true },
  { id: 'pass', spec: flowSolo(composePass(['ro', 'bhs', 'bhs', 'tuck'])), group: 'cheer', nav: 'Passes', sport: 'Cheer', title: 'Tumbling pass builder', tag: 'Cheer', noVideo: true, builder: 'pass',
    panel: { setup: [{ k: 'How it works', v: 'Pick a start (standing or a step-in round-off), then add back handsprings, a tuck or a layout. Each landing turns straight into the next takeoff.' }, { k: 'Safety', v: 'A pass is only as safe as its weakest connection. Build it skill by skill with a coach and a spot, on a spring floor or tumble track.' }] } },
  { id: 'routine', draft: true, spec: composeRoutine(['motions', 'toetouch', 'bhs'], ['ro', 'bhs', 'tuck']).spec, group: 'cheer', nav: 'Routine', sport: 'Cheer', title: 'Routine builder', tag: 'Cheer', noVideo: true, builder: 'routine',
    panel: { setup: [{ k: 'How it works', v: 'Add blocks in order: motions, jumps, standing tumbling or your saved tumbling pass. Each block starts on count 1 of a new 8-count at 120 beats a minute, and the count runs along the top of the 3D view.' }, { k: 'Coaching', v: 'Use it to walk athletes through the order and the counts before they learn it full out. Spacing, formations and partner work are not modelled.' }] } },
  { id: 'motions', parentRoute: 'motions', spec: CHEER_MOTIONS, group: 'cheer', nav: 'Motions', sport: 'Cheer', title: 'Cheer motions', tag: 'Cheer',
    video: { name: 'motions', sides: { arm: { R: 'Right', L: 'Left' } } } },
  { id: 'vertical-jump', spec: VERTICAL_JUMP, group: 'perf', nav: 'Vertical', sport: 'Performance', title: 'Vertical jump', tag: 'Performance', video: { name: 'vertical jump' } },
  { id: 'landing', spec: LANDING, group: 'perf', nav: 'Landing', sport: 'Performance', title: 'Landing mechanics', tag: 'Performance', video: { name: 'landing' } },
  { id: 'sprint-start', spec: SPRINT_START, group: 'perf', nav: 'Sprint', sport: 'Performance', title: 'Sprint start', tag: 'Performance', video: { name: 'sprint start' } },
  { id: 'agility-cut', spec: AGILITY_CUT, group: 'perf', nav: 'Agility', sport: 'Performance', title: 'Agility cut', tag: 'Performance', video: { name: 'cut' } },
];

// Skill drills: progressions of short drill sims (hidden from the top bar; reached from the Drills screen).
// The last step of a progression can be one of the full skills above.
export const PROGRESSIONS = [
  { id: 'bhs', title: 'Back handspring', blurb: 'From body shapes and bridges to jumping back onto a mat stack, then the full standing handspring.', drills: withMore('bhs', BHS_DRILLS), finish: 'back-handspring', finishTitle: 'Back handspring' },
  { id: 'tuck', title: 'Standing tuck', blurb: 'From pogo jumps and tuck jumps to a mat stack, then the full standing back tuck.', drills: withMore('tuck', TUCK_DRILLS) },
  { id: 'toe', title: 'Toe touch', blurb: 'Flexibility and strength on the floor, easier jumps, then the full toe touch.', drills: withMore('toe', TOE_DRILLS), finish: 'toe-touch', finishTitle: 'Toe touch jump' },
  { id: 'wo', title: 'Back walkover', blurb: 'From shoulder stretches and bridges to a back walkover on the floor.', drills: withMore('wo', WALKOVER_DRILLS) },
  { id: 'stunt', title: 'Stunting basics', blurb: 'The timing every stunt group needs first: load in and hold a prep, pop-tarts, tension squats, then the full extension.', drills: STUNT_DRILLS, finish: 'extension', finishTitle: 'Extension to cradle' },
].filter(g => g.drills.length && LAB === 'cheer');
for (const g of PROGRESSIONS) g.title += ` in ${g.drills.length + (g.finish ? 1 : 0)} steps`;
const drillPanel = d => ({ setup: [{ k: 'Coaching cues', v: d.cues.map((c, i) => `${i + 1}. ${c}.`).join('  ') }, { k: 'Safety', v: 'Work through the progression with a coach. Move to the next step only when this one is clean, and use mats and a spot for anything upside down.' }] });
for (const g of PROGRESSIONS) {
  g.steps = [];
  g.drills.forEach((d, i) => { LIST.push({ id: d.id, spec: d.spec, group: 'drill', prog: g.id, step: i + 1, stepTitle: d.stepTitle, sport: 'Cheer drill', title: d.stepTitle, noVideo: true, panel: drillPanel(d) }); g.steps.push(d.id); });
  if (g.finish) { const f = LIST.find(x => x.id === g.finish), id = g.id + '-skill'; LIST.push({ ...f, id, prog: g.id, step: g.drills.length + 1, stepTitle: g.finishTitle, noVideo: true, panel: PANELS[g.finish] }); g.steps.push(id); }
}
// At-home drills: the same screens, filtered by what the family has (nothing, a folding mat, an air track).
export const HOME_NEED = { none: 'No equipment', mat: 'Folding mat', track: 'Air track' };
export const HOME_PROGRESSIONS = LAB === 'cheer' ? HOME_SETS.map(g => ({ ...g, home: true, steps: [] })) : [];
for (const g of HOME_PROGRESSIONS) g.drills.forEach((d, i) => {
  const id = `${g.id}-${i + 1}`; g.steps.push(id);
  LIST.push({ id, spec: d.spec, group: 'drill', prog: g.id, home: true, need: d.need, ok: d.ok, step: i + 1, stepTitle: d.stepTitle, sport: 'At-home drill', title: d.stepTitle, noVideo: true, panel: { setup: [
    ...(d.ok ? [{ k: 'Ask your coach first', v: 'Do this one at home only after your coach has seen you do it safely at the gym.' }] : []),
    { k: 'What you need', v: { none: 'No equipment. Carpet, a rug or a yoga mat is plenty.', mat: 'A folding panel mat, on a flat floor that is not slippery.', track: 'An air track, fully pumped up, on flat ground with clear space all the way around it.' }[d.need] },
    { k: 'How much', v: d.dose }, { k: 'Coaching cues', v: d.cues.map((c, j) => `${j + 1}. ${c}.`).join('  ') },
    { k: 'At-home safety', v: 'An adult should be watching. Clear the space, warm up first and stop if anything hurts. Save flips and handsprings for the gym.' }] } });
});
// Skills by level (cheer lab): reached from the Tumbling and Stunts screens.
const lvlPanel = (x, kind) => ({ setup: [{ k: 'Level', v: `Level ${x.level}` + (kind ? ` · ${kind}` : '') }, { k: 'Before you try it', v: 'Every skill in a level assumes the skills below it are solid. Learn it with a coach, on the right mats, with spotting.' }, ...(kind === 'stunt' ? [{ k: 'Safety', v: 'Stunts need a trained back spot at prep level and above. Follow your gym\'s and USASF\'s rules for your level and age.' }] : [])] });
if (LAB === 'cheer') {
  const mList = c => c.map((x, i) => `${i + 1}. ${x}.`).join('  ');
  LIST.push({ id: 'combo', spec: composeCombo(Array(8).fill(null)), group: 'lvl', parentRoute: 'motions', sport: 'Cheer', title: 'Build your own 8-count', tag: 'Motions', noVideo: true, builder: 'combo', panel: { setup: [{ k: 'How it works', v: 'Tap a count, then tap a motion. It fills that count and moves to the next one. Leave a count empty and the athlete holds the motion before it.' }, { k: 'Make it look good', v: 'Mix high and low, change the feet once or twice, and leave a count or two empty so the big hits have time to be seen.' }] } });
  for (const x of BASIC_MOTIONS) LIST.push({ id: 'm-' + x.id, spec: x.spec, group: 'lvl', parentRoute: 'motions', sport: 'Cheer', title: x.name, tag: 'Motion', noVideo: true, panel: { setup: [{ k: 'Coaching cues', v: mList(x.cues) }, { k: 'How to practise it', v: 'Face a mirror. Hit it, freeze for two counts, snap back to clean, and hit it again. Then speed it up.' }] } });
  for (const x of TRANSITIONS) LIST.push({ id: 'm-' + x.id, spec: x.spec, group: 'lvl', parentRoute: 'motions', sport: 'Cheer', title: x.name, tag: 'Transition', noVideo: true, panel: { setup: [{ k: 'Counts', v: x.use }, { k: 'Coaching cues', v: mList(x.cues) }, { k: 'Where to use it', v: 'In the dead time between sections, while part of the team is moving to a new formation. Clean it standing still before you add the walking.' }] } });
  for (const x of TUMBLING) LIST.push({ id: 't-' + x.id, spec: resolveSpec(x.spec), group: 'lvl', parentRoute: 'tumbling', sport: 'Cheer', title: x.name, tag: `Level ${x.level}`, noVideo: true, panel: lvlPanel(x, x.kind === 'standing' ? 'standing tumbling' : 'running tumbling') });
  for (const x of STUNTS) LIST.push({ id: 's-' + x.id, spec: resolveSpec(x.spec), group: 'lvl', parentRoute: 'stunts', sport: 'Cheer', title: x.name, tag: `Level ${x.level}`, noVideo: true, panel: lvlPanel(x, 'stunt') });
  for (const x of BASKETS) LIST.push({ id: 'b-' + x.id, spec: resolveSpec(x.spec), group: 'lvl', parentRoute: 'baskets', sport: 'Cheer', title: x.name, tag: `Level ${x.level}`, noVideo: true, panel: lvlPanel(x, 'stunt') });
  for (const x of JUMPS) if (!x.premier) LIST.push({ id: 'j-' + x.id, spec: x.spec, group: 'lvl', parentRoute: 'jumps', sport: 'Cheer', title: x.name, tag: 'Jump', noVideo: true, panel: { setup: [{ k: 'Coaching', v: 'Every jump uses the same prep: high V, clasp, whip and dip, then jump straight up. Only the shape at the top changes. Snap the legs together before you land.' }, { k: 'Before you try it', v: 'Stretch first, and work the shape on the floor and off a panel mat before full jumps.' }] } });
}
// Performance exercises: hidden from the top bar, reached from the Program and Exercises screens.
const DOSE_NOTE = { slow: 'Slow lowering: a few reps, each one lowered as slowly as you can with full effort. Rest fully between sets; muscles will be sore the first week.', reps: 'Strength: controlled reps, about 2 seconds down and 1 up. Stop a set with 1 or 2 good reps left in the tank.', power: 'Power: every rep fast and explosive with full rest between sets. Stop the set as soon as reps slow down or get sloppy.', hold: 'Hold: work up to the time in the plan, breathing the whole way. Stop when the shape breaks.' };
const exPanel = e => ({ setup: [{ k: 'Works', v: e.muscles }, { k: 'Equipment', v: EQUIP[e.equip] + (e.equip === 'none' ? ' (no equipment needed)' : '') }, { k: 'Coaching cues', v: e.cues.map((c, i) => `${i + 1}. ${c}.`).join('  ') }, { k: 'How to do the sets', v: DOSE_NOTE[e.dose] + (e.perSide ? ' Do the reps on one side, then the other.' : '') }, { k: 'Safety', v: (e.coach ? 'Learn this one with a coach watching before doing it alone. ' : '') + 'Warm up first, and stop if anything hurts (sore muscles are fine, sharp or joint pain is not).' }] });
for (const e of EXERCISES) LIST.push({ id: 'ex-' + e.id, spec: e.spec, group: 'ex', sport: 'Exercise', title: e.spec.title, tag: 'Exercise', noVideo: true, panel: exPanel(e) });
const inLab = p => (p.group === 'perf' || p.group === 'ex') === (LAB === 'performance');
export const PREMIER = LIST.filter(inLab).map(p => ({ ...p, panel: p.panel || PANELS[p.id] }));
