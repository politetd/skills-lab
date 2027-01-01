// Skills by level, 1 to 6, for the Tumbling and Stunts screens. A guide based on USASF All Star level rules:
// each level includes every skill from the levels below it. Edit this list to match the gym's own skills chart.
import { BACK_HANDSPRING_FLOW } from './back-handspring-flow.js';
import { composePass } from './pass.js';
import { BACK_HANDSPRING } from './back-handspring.js';
import { WALKOVER_DRILLS } from './drills-jump-walkover.js';
import { FORWARD_ROLL, BACKWARD_ROLL, HANDSTAND, CARTWHEEL, AERIAL, FRONT_WALKOVER, FRONT_HANDSPRING, PUNCH_FRONT } from './tumbling.js';
import { stunt } from './stunts.js';
import { flowStunt } from './stunt-flow-all.js';
import { prepCradleFlow } from './stunt-flow.js';
import { BHS_FULL_FLOW } from './bhs-full-flow.js';
import { flowSolo } from './solo-flow.js';
import { PASS_C0102_FLOW } from './pass-c0102-flow.js';
import { CAPTURE_BHS_FULL } from './capture-bhs-full.js';

const pass = (ids, title, summary) => { const s = composePass(ids); return { ...s, title, summary: summary || s.summary }; };
const wo = id => WALKOVER_DRILLS.find(d => d.id === id).spec;

// t: the tumbling list. kind: standing | running
export const TUMBLING = [
  { level: 1, kind: 'standing', id: 'forward-roll', name: 'Forward roll', spec: FORWARD_ROLL },
  { level: 1, kind: 'standing', id: 'backward-roll', name: 'Backward roll', spec: BACKWARD_ROLL },
  { level: 1, kind: 'standing', id: 'handstand', name: 'Handstand', spec: HANDSTAND },
  { level: 1, kind: 'standing', id: 'kickover', name: 'Bridge kickover', spec: { ...wo('wo-2'), title: 'Bridge kickover' } },
  { level: 1, kind: 'standing', id: 'back-walkover', name: 'Back walkover', spec: { ...wo('wo-5'), title: 'Back walkover' } },
  { level: 1, kind: 'running', id: 'cartwheel', name: 'Cartwheel', spec: CARTWHEEL },
  { level: 1, kind: 'running', id: 'round-off', name: 'Round-off', spec: () => pass(['ro'], 'Round-off', 'A cartwheel with a quarter turn on each hand: the feet come together over the top and snap down to land facing back where you came from. It turns running speed into the backward power every pass needs.') },
  { level: 1, kind: 'running', id: 'front-walkover', name: 'Front walkover', spec: FRONT_WALKOVER },

  { level: 2, kind: 'standing', id: 'standing-bhs', name: 'Standing back handspring', spec: BACK_HANDSPRING_FLOW },
  { level: 2, kind: 'running', id: 'front-handspring', name: 'Front handspring', spec: FRONT_HANDSPRING },
  { level: 2, kind: 'running', id: 'ro-bhs', name: 'Round-off back handspring', spec: () => pass(['ro', 'bhs'], 'Round-off back handspring') },
  { level: 2, kind: 'running', id: 'ro-bhs-bhs', name: 'Round-off back handspring series', spec: () => pass(['ro', 'bhs', 'bhs'], 'Round-off back handspring series') },

  { level: 3, kind: 'standing', id: 'bhs-series', name: 'Standing back handspring series', spec: () => pass(['bhs', 'bhs'], 'Standing back handspring series') },
  { level: 3, kind: 'standing', id: 'bhs-x3', name: 'Three back handsprings', spec: () => pass(['bhs', 'bhs', 'bhs'], 'Three standing back handsprings') },
  { level: 3, kind: 'running', id: 'ro-tuck', name: 'Round-off tuck', spec: () => pass(['ro', 'tuck'], 'Round-off tuck') },
  { level: 3, kind: 'running', id: 'ro-bhs-tuck', name: 'Round-off back handspring tuck', spec: () => pass(['ro', 'bhs', 'tuck'], 'Round-off back handspring tuck') },
  { level: 3, kind: 'running', id: 'punch-front', name: 'Punch front', spec: PUNCH_FRONT },
  { level: 3, kind: 'running', id: 'aerial', name: 'Aerial', spec: AERIAL },

  { level: 4, kind: 'standing', id: 'standing-tuck', name: 'Standing back tuck', spec: () => pass(['tuck'], 'Standing back tuck') },
  { level: 4, kind: 'standing', id: 'bhs-tuck', name: 'Back handspring tuck', spec: () => pass(['bhs', 'tuck'], 'Standing back handspring tuck') },
  { level: 4, kind: 'standing', id: 'bhs-bhs-tuck', name: 'Back handspring series tuck', spec: () => pass(['bhs', 'bhs', 'tuck'], 'Back handspring, back handspring, tuck') },
  { level: 4, kind: 'running', id: 'ro-layout', name: 'Round-off layout', spec: () => pass(['ro', 'layout'], 'Round-off layout') },
  { level: 4, kind: 'running', id: 'ro-bhs-layout', name: 'Round-off back handspring layout', spec: () => pass(['ro', 'bhs', 'layout'], 'Round-off back handspring layout') },
  { level: 4, kind: 'running', id: 'ro-whip-bhs-layout', name: 'Round-off whip back handspring layout', spec: () => pass(['ro', 'whip', 'bhs', 'layout'], 'Round-off whip back handspring layout') },
  { level: 4, kind: 'running', id: 'pf-ro-bhs-layout', name: 'Punch front step out, round-off back handspring layout', spec: () => pass(['pf', 'bhs', 'layout'], 'Punch front step out to layout', 'Punch front step out, round-off, back handspring, layout. The punch front lands on one foot and steps straight into the round-off, so the speed carries through the whole pass.') },

  { level: 5, kind: 'standing', id: 'standing-full', name: 'Standing full', spec: () => pass(['full'], 'Standing full') },
  { level: 5, kind: 'standing', id: 'bhs-full', name: 'Back handspring full', spec: BHS_FULL_FLOW },
  { level: 5, kind: 'standing', id: 'video-bhs-full', name: 'Back handspring full (from video)', spec: CAPTURE_BHS_FULL },
  { level: 5, kind: 'running', id: 'ro-bhs-full', name: 'Round-off back handspring full', spec: () => pass(['ro', 'bhs', 'full'], 'Round-off back handspring full') },
  { level: 5, kind: 'running', id: 'ro-whip-bhs-full', name: 'Round-off whip back handspring full', spec: () => pass(['ro', 'whip', 'bhs', 'full'], 'Round-off whip back handspring full') },
  { level: 5, kind: 'running', id: 'pf-ro-bhs-full', name: 'Punch front step out, round-off back handspring full', spec: () => pass(['pf', 'bhs', 'full'], 'Punch front step out to full', 'Punch front step out, round-off, back handspring, full. The punch front lands on one foot and steps straight into the round-off, so the speed carries through the whole pass.') },

  { level: 6, kind: 'standing', id: 'bhs-double', name: 'Back handspring double full', spec: () => pass(['bhs', 'dfull'], 'Standing back handspring double full') },
  { level: 6, kind: 'running', id: 'ro-bhs-double', name: 'Round-off back handspring double full', spec: () => pass(['ro', 'bhs', 'dfull'], 'Round-off back handspring double full') },
  { level: 6, kind: 'running', id: 'ro-whip-bhs-double', name: 'Round-off whip back handspring double full', spec: () => pass(['ro', 'whip', 'bhs', 'dfull'], 'Round-off whip back handspring double full') },
  { level: 6, kind: 'running', id: 'pf-ro-bhs-double', name: 'Punch front step out, round-off back handspring double full', spec: () => pass(['pf', 'bhs', 'dfull'], 'Punch front step out to double full', 'Punch front step out, round-off, back handspring, double full. The punch front lands on one foot and steps straight into the round-off, so the speed carries through the whole pass.') },
  { level: 6, kind: 'running', id: 'video-ro-arabian-double', name: 'Round off arabian round off back handspring double full', spec: PASS_C0102_FLOW },
];

const S = (o, title, summary) => () => flowStunt({ ...o, title, summary });
export const STUNTS = [
  { level: 1, id: 'prep', name: 'Prep (elevator)', spec: S({ level: 'prep', down: 'step' }, 'Prep', 'The first stunt: a two-foot load, a drive up to prep with the flyer\'s feet at the bases\' chest height, a hold, and a controlled step down to the floor.') },
  { level: 1, id: 'prep-cradle', name: 'Prep to cradle', spec: () => prepCradleFlow() },
  { level: 1, id: 'quarter-up', name: 'Quarter up to prep', spec: S({ level: 'prep', turn: 0.25, down: 'cradle' }, 'Quarter up to prep', 'A two-foot load facing the side. The group drives up and the bases turn the flyer a quarter turn so she hits prep facing the front, then a straight cradle.') },
  { level: 1, id: 'switch-up', name: 'Switch up to liberty', spec: S({ level: 'prep', pose: 'lib', load: 'switch', down: 'cradle' }, 'Switch up to prep liberty', 'One foot loads in with the other on the floor. The bases drive up, the flyer switches feet at the top and hits a liberty at prep on the other leg.') },
  { level: 1, id: 'prep-tic', name: 'Prep to prep tic', spec: S({ level: 'prep', pose: 'heel', tick: 'same', down: 'cradle' }, 'Prep to prep tic (heel stretch)', 'A heel stretch at prep, then the bases dip and pop and the flyer switches legs, caught in a heel stretch on the other foot at the same height.') },

  { level: 2, id: 'extension', name: 'Extension', spec: S({ level: 'ext', down: 'cradle' }, 'Extension to cradle', 'Load, prep, then press to extension with the bases\' arms locked overhead, and a straight cradle down.') },
  { level: 2, id: 'prep-lib', name: 'Prep liberty', spec: S({ level: 'prep', pose: 'lib', down: 'cradle' }, 'Prep liberty', 'Load to prep, then the flyer pulls one leg into a liberty while the bases move both hands under her standing foot.') },
  { level: 2, id: 'prep-heel', name: 'Prep heel stretch', spec: S({ level: 'prep', pose: 'heel', down: 'cradle' }, 'Prep heel stretch', 'A single-leg stunt at prep with the free leg pulled straight up in front by the heel.') },

  { level: 3, id: 'ext-lib', name: 'Extended liberty', spec: S({ level: 'ext', pose: 'lib', down: 'cradle' }, 'Extended liberty', 'Press to extension, then the flyer pulls into a liberty on one locked leg with the bases\' arms locked overhead.') },
  { level: 3, id: 'ext-heel', name: 'Extended heel stretch', spec: S({ level: 'ext', pose: 'heel', down: 'cradle' }, 'Extended heel stretch', 'An extended single-leg stunt with the free leg held straight up in front by the heel.') },
  { level: 3, id: 'ext-arab', name: 'Extended arabesque', spec: S({ level: 'ext', pose: 'arab', down: 'cradle' }, 'Extended arabesque', 'An extended single-leg stunt with the free leg straight behind and the chest lifted.') },
  { level: 3, id: 'full-up-prep', name: 'Full up to prep', spec: S({ level: 'prep', up: 1, down: 'cradle' }, 'Full up to prep', 'The bases toss from the load and the flyer turns one full twist on the way up, caught at prep.') },
  { level: 3, id: 'full-down-ext', name: 'Full down from extension', spec: S({ level: 'ext', down: 'full' }, 'Extension, full down', 'Extension, then a cradle with one full twist on the way down.') },

  { level: 4, id: 'ext-scorp', name: 'Extended scorpion', spec: S({ level: 'ext', pose: 'scorp', down: 'cradle' }, 'Extended scorpion', 'An extended single-leg stunt with the free foot pulled up behind the head with both hands.') },
  { level: 4, id: 'ext-bow', name: 'Extended bow and arrow', spec: S({ level: 'ext', pose: 'bow', down: 'cradle' }, 'Extended bow and arrow', 'An extended single-leg stunt with the free leg straight up to the side, held with the opposite hand.') },
  { level: 4, id: 'tick-up', name: 'Tick tock prep to extended', spec: S({ level: 'prep', pose: 'lib', tick: 'up', down: 'cradle' }, 'Tick tock, prep to extended liberty', 'A liberty at prep, then a pop and switch, caught in a liberty on the other leg at extension.') },
  { level: 4, id: 'full-up-ext', name: 'Full up to extension', spec: S({ level: 'ext', up: 1, down: 'cradle' }, 'Full up to extension', 'A toss from the load with one full twist, caught at extension.') },
  { level: 4, id: 'double-down', name: 'Double down from extension', spec: S({ level: 'ext', down: 'double' }, 'Extension, double down', 'Extension, then a cradle with two full twists on the way down.') },

  { level: 5, id: 'full-up-lib', name: 'Full up to extended liberty', spec: S({ level: 'ext', up: 1, pose: 'lib', down: 'cradle' }, 'Full up to extended liberty', 'A full twist from the load, caught at extension, then straight into a liberty.') },
  { level: 5, id: 'tick-ext', name: 'Extended tick tock', spec: S({ level: 'ext', pose: 'lib', tick: 'same', down: 'cradle' }, 'Extended tick tock (lib to lib)', 'An extended liberty, then a pop and switch to an extended liberty on the other leg.') },
  { level: 5, id: 'lib-double', name: 'Double down from a liberty', spec: S({ level: 'ext', pose: 'lib', down: 'double' }, 'Extended liberty, double down', 'An extended liberty, then two full twists on the way down to the cradle.') },

  { level: 6, id: 'double-up', name: 'Double up to extension', spec: S({ level: 'ext', up: 2, down: 'cradle' }, 'Double up to extension', 'A big toss from the load with two full twists, caught at extension.') },
  { level: 6, id: 'double-up-lib', name: 'Double up to liberty', spec: S({ level: 'ext', up: 2, pose: 'lib', down: 'double' }, 'Double up to liberty, double down', 'Two full twists up to an extended liberty, then two twists down to the cradle.') },
];
export const LEVELS = [1, 2, 3, 4, 5, 6];
export const resolveSpec = s => typeof s === 'function' ? s() : s;
// the tumbling list moves continuously too, except the skills already written that way and the ones tracked from video
for (const s of TUMBLING) if (!['standing-bhs', 'bhs-full'].includes(s.id) && !s.id.startsWith('video-')) { const raw = s.spec; s.spec = () => flowSolo(raw); }
