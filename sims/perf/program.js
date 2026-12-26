// Cheer Society performance program: a 4-week plan built from the equipment an athlete has, what they want to
// work on and how many days a week they train. Pure data in, plan out (the Program screen draws it).
import { EXERCISES } from './exercises.js';

// The equipment kits the athlete can tick. Bodyweight is always included.
export const KITS = [
  { id: 'bands-db', label: 'Bands and dumbbells', gives: ['band', 'db'] },
  { id: 'box-mb', label: 'Box and med ball', gives: ['box', 'mb'] },
  { id: 'gym', label: 'Full gym', note: 'barbell, rack, pull-up bar', gives: ['band', 'db', 'box', 'mb', 'bar', 'gym'] },
];
export const FOCI = [
  { id: 'legs', label: 'Legs' },
  { id: 'arms', label: 'Arms and shoulders' },
  { id: 'core', label: 'Back and core' },
  { id: 'mobility', label: 'Flexibility and mobility' },
];

// Each focus is a list of movement slots. A slot lists exercises best first; the first one the athlete has the
// equipment for is used, so every slot works with bodyweight only unless it ends in null (then it is skipped).
const SLOTS = {
  legs: [
    { name: 'Squat', pick: ['back-squat', 'goblet-squat', 'bw-squat'] },
    { name: 'Jump', pick: ['box-jump', 'test:vertical-jump'] },
    { name: 'Single leg', pick: ['reverse-lunge'] },
    { name: 'Knees and ankles', pick: ['lateral-walk', 'calf-raise'] },
    { name: 'Calves', pick: ['calf-raise'] },
    { name: 'Single leg', pick: ['split-squat', 'step-up', 'sl-bridge'] },
    { name: 'Hamstrings', pick: ['nordic', 'sl-bridge'] },
    { name: 'Jump', pick: ['tuck-jump', 'broad-jump'] },
    { name: 'Ankles', pick: ['pogo'] },
  ],
  arms: [
    { name: 'Press', pick: ['push-press', 'db-press', 'push-up'] },
    { name: 'Pull', pick: ['pull-up', 'db-row', 'pull-apart', 'arch'] },
    { name: 'Upside down', pick: ['handstand'] },
    { name: 'Push-up', pick: ['push-up'] },
    { name: 'Shoulder health', pick: ['pull-apart', 'arch'] },
  ],
  core: [
    { name: 'Hinge', pick: ['deadlift', 'db-rdl', 'arch'] },
    { name: 'Hollow', pick: ['hollow'] },
    { name: 'Power', pick: ['med-ball-slam', null] },
    { name: 'Row', pick: ['db-row', 'arch'] },
    { name: 'Arch', pick: ['arch'] },
    { name: 'Plank', pick: ['plank'] },
    { name: 'Side core', pick: ['side-plank'] },
    { name: 'Compression', pick: ['v-up'] },
    { name: 'Control', pick: ['dead-bug'] },
  ],
};
const STRETCHES = ['wrist-rocks', 'bridge', 'straddle', 'pike', 'hip-flexor', 'puppy'];
const TESTS = { 'vertical-jump': { title: 'Squat jump', muscles: 'Jump power', dose: 'power', equip: 'none', route: 'premier-vertical-jump' } };

// Sets and reps by week: build, add reps, add a set, then a lighter week to recover.
export const WEEKS = [
  { n: 1, title: 'Learn it', note: 'Learn every move with good form. Pick weights you could lift 12 times, and stop each set with a couple of reps left.' },
  { n: 2, title: 'Add reps', note: 'Same exercises, a few more reps. Form first: if the last reps get sloppy, stay at week 1 numbers.' },
  { n: 3, title: 'Add a set', note: 'One more set, or a little more weight on the main lifts if week 2 felt easy.' },
  { n: 4, title: 'Lighter week', note: 'Fewer sets so the body recovers and gets stronger. Then start a new 4 weeks a little heavier, or test your vertical jump and sprint.' },
];
const DOSE = {
  reps: [[3, '8'], [3, '10'], [4, '8'], [2, '8']],
  power: [[3, '5'], [4, '5'], [4, '5'], [2, '5']],
  hold: [[3, '20 s'], [3, '25 s'], [3, '30 s'], [2, '20 s']],
  stretch: [[2, '30 s'], [2, '30 s'], [2, '40 s'], [2, '30 s']],
  slow: [[2, '4'], [3, '4'], [3, '5'], [2, '3']],   // slow lowering work (Nordic curls): few reps, full effort
};
const REST = { reps: '60 to 90 s', power: '90 s', hold: '45 s', stretch: '', slow: '2 min' };
const BIG = new Set(['back-squat', 'deadlift', 'push-press']); // barbell lifts rest longer

const byId = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
function resolve(id, have) {
  if (id === null) return null;
  if (id.startsWith('test:')) { const t = TESTS[id.slice(5)]; return { id: id.slice(5), ...t, title: t.title }; }
  const e = byId[id]; if (!e || !have.has(e.equip)) return undefined;
  return { id: e.id, title: e.spec.title, muscles: e.muscles, dose: e.dose, equip: e.equip, perSide: e.perSide, unit: e.unit, route: 'premier-ex-' + e.id };
}
// `alt` takes the second choice the athlete can do (a lighter variation), so heavy barbell lifts are not every day.
const pickSlot = (slot, have, alt = false) => {
  const ok = slot.pick.map(id => resolve(id, have)).filter(r => r !== undefined);
  if (!ok.length) return null;
  return alt && ok[0] && BIG.has(ok[0].id) && ok[1] ? ok[1] : ok[0];
};

/** @param {{kits:string[], focus:string[], days:2|3}} o */
export function buildProgram({ kits = [], focus = [], days = 2 } = {}) {
  const have = new Set(['none']); for (const k of KITS) if (kits.includes(k.id)) k.gives.forEach(g => have.add(g));
  const strength = FOCI.map(f => f.id).filter(f => f !== 'mobility' && focus.includes(f));
  const mobility = focus.includes('mobility') || !focus.length;
  const per = strength.length === 1 ? 4 : strength.length === 2 ? 3 : 2; // about 5 or 6 exercises a day
  const plan = [];
  for (let d = 0; d < days; d++) {
    const main = [], seen = new Set();
    for (const f of strength) {
      const slots = SLOTS[f]; let took = 0;
      // every day keeps the focus's first slot (the main lift); the other slots rotate so days differ
      const order = [0, ...Array.from({ length: slots.length - 1 }, (_, i) => 1 + (i + d * (per - 1)) % (slots.length - 1))];
      for (const si of order) {
        if (took >= per) break;
        const ex = pickSlot(slots[si], have, si === 0 && d === 2); if (!ex || seen.has(ex.id)) continue;
        seen.add(ex.id); main.push({ ...ex, slot: slots[si].name, focus: f }); took++;
      }
    }
    const rank = { power: 0, reps: 1, slow: 1, hold: 2 }; main.sort((a, b) => rank[a.dose] - rank[b.dose]); // fast moves first, while fresh
    const nStretch = strength.length ? (mobility ? 3 : 2) : 4;
    const cool = Array.from({ length: Math.min(nStretch, STRETCHES.length) }, (_, i) => STRETCHES[(i + d) % STRETCHES.length]).map(id => ({ ...resolve(id, have), dose: 'stretch' }));
    plan.push({ day: d + 1, name: dayName(main, strength, d), main, cool });
  }
  const weeks = WEEKS.map((w, wi) => ({ ...w, days: plan.map(p => ({ ...p,
    main: p.main.map(x => withDose(x, wi)), cool: p.cool.map(x => withDose(x, wi)) })) }));
  return { have: [...have], days, focus: [...focus], weeks, warmup: WARMUP };
}
function withDose(x, wi) {
  const [sets, reps] = DOSE[x.dose][wi];
  return { ...x, sets, reps: reps + (x.unit ? ' ' + x.unit : '') + (x.perSide ? ' each side' : ''), rest: BIG.has(x.id) ? '2 min' : REST[x.dose] };
}
function dayName(main, strength, d) {
  if (!main.length) return 'Mobility';
  const fs = strength.filter(f => main.some(m => m.focus === f));
  if (fs.length >= 3) return 'Full body';
  const names = { legs: 'Legs', arms: 'Arms and shoulders', core: 'Back and core' };
  return fs.map(f => names[f]).join(' and ');
}
export const WARMUP = '5 to 8 minutes: easy jog or jumping jacks, 10 bodyweight squats, 10 arm circles each way, 5 inchworms, then 2 easy sets of the first exercise.';

/** The plan as plain text, for a coach to print or text to athletes. */
export function programText(p, kitsLabel, focusLabel) {
  const L = [`Cheer Society performance program`, `${p.days} days a week for 4 weeks. Equipment: ${kitsLabel}. Focus: ${focusLabel}.`, '', `Warm-up every day: ${p.warmup}`, ''];
  for (const w of p.weeks) {
    L.push(`WEEK ${w.n}: ${w.title.toUpperCase()}`, w.note, '');
    for (const d of w.days) {
      L.push(`  Day ${d.day}: ${d.name}`);
      d.main.forEach((x, i) => L.push(`    ${i + 1}. ${x.title}: ${x.sets} x ${x.reps}${x.rest ? `, rest ${x.rest}` : ''}`));
      L.push(`    Cool-down: ${d.cool.map(x => `${x.title} ${x.sets} x ${x.reps}`).join(', ')}`, '');
    }
  }
  L.push('Stop any exercise that causes sharp or joint pain. Learn the barbell lifts and handstands with a coach.');
  return L.join('\n');
}
