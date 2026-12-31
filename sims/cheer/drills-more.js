// More drills for each skill progression (theo asked for at least 10 per skill). Most reuse moves already
// modelled elsewhere in the lab (strength and flexibility exercises, level skills, other jumps), shown in the
// cheer uniform and placed in the order a coach would teach them.
import { EXERCISES } from '../perf/exercises.js';
import { BACKWARD_ROLL, HANDSTAND } from './tumbling.js';
import { TUMBLING, resolveSpec } from './levels.js';
import { JUMPS } from './jumps.js';
import { CHEER_FIG } from './drills-bhs.js';
import { FLOOR } from './toe-touch.js';
import { NEW_JUMP_DRILLS } from './drills-jumps-new.js';

const ex = id => EXERCISES.find(e => e.id === id).spec;
const lvl = id => resolveSpec(TUMBLING.find(t => t.id === id).spec);
const jmp = id => JUMPS.find(j => j.id === id).spec;
const as = (spec, title, summary, env = true) => ({ ...spec, title, summary: summary || spec.summary, sport: 'Cheer drill', figure: CHEER_FIG, ...(env && spec.environment && !spec.environment.fixtures ? { environment: FLOOR } : {}) });
const D = (id, stepTitle, spec, cues, summary) => ({ id, stepTitle, spec: as(spec, stepTitle, summary), cues });

export const MORE = {
  bhs: [
    D('bhs-wrist', 'Wrist rocks', ex('wrist-rocks'), ['Fingers spread wide', 'Rock the shoulders past the hands', 'Slow, no pain'], 'Warm up the wrists before any handspring work: on hands and knees, rock the shoulders forward past the hands and back.'),
    D('bhs-hollow', 'Hollow hold', ex('hollow'), ['Lower back glued to the floor', 'Arms by the ears', 'Legs low and squeezed'], 'The tight body shape a handspring flies through. Hold it until the shape breaks, then rest.'),
    D('bhs-arch', 'Arch hold', ex('arch'), ['Squeeze the glutes first', 'Arms by the ears', 'Long, not crunched'], 'The opposite shape: a long, tight arch with the arms by the ears, the shape of the hands-down phase.'),
    D('bhs-bridge', 'Bridge hold', ex('bridge'), ['Straight arms', 'Shoulders over the hands', 'Breathe in the hold'], 'Shoulder and back flexibility to reach back to the floor. Push the shoulders over the hands and hold.'),
    D('bhs-handstand', 'Handstand hold', HANDSTAND, ['Push tall through the shoulders', 'Ribs in, glutes tight', 'Eyes on the hands'], 'A straight, stacked handstand is the middle of every handspring. Hold it tight before snapping down.'),
    D('bhs-kickover', 'Bridge kickover', lvl('kickover'), ['Shoulders over the hands first', 'Kick a straight leg', 'Land in a lunge'], 'From a bridge, push the shoulders over and kick over to a lunge: the hands-down half of a back walkover.'),
    D('bhs-walkover', 'Back walkover', lvl('back-walkover'), ['Hips forward, arch back', 'Straight arms on the floor', 'Finish in a lunge'], 'A slow back walkover teaches reaching back to the floor with straight arms and open shoulders.'),
  ],
  tuck: [
    D('tuck-pogo', 'Pogo jumps', ex('pogo'), ['Balls of the feet', 'Stiff ankles', 'Quick off the floor'], 'Quick, stiff-ankled bounces build the pop off the floor a standing tuck needs.'),
    D('tuck-tuckjump', 'Tuck jumps', ex('tuck-jump'), ['Jump straight up', 'Knees to the chest at the top', 'Land soft'], 'Jump straight up and pull the knees to the chest at the very top, then land. Height first, tuck second.'),
    D('tuck-box', 'Box jump', ex('box-jump'), ['Swing and jump up', 'Land soft and quiet', 'Step down, never jump down'], 'Explosive leg drive: swing the arms and jump up onto a box. The same arm swing sets the tuck.'),
    D('tuck-hollow', 'Hollow hold', ex('hollow'), ['Lower back on the floor', 'Arms by the ears', 'Legs low'], 'A strong hollow keeps the body tight so the tuck rotates fast.'),
    D('tuck-vup', 'V-ups', ex('v-up'), ['Legs straight together', 'Reach past the shins', 'Lower slowly'], 'Fast, strong abs pull the knees in for the tuck.'),
    D('tuck-backroll', 'Backward roll', BACKWARD_ROLL, ['Chin tucked', 'Hands by the ears', 'Push the floor away'], 'Comfort going backward: roll back, push through the hands and finish on the feet.'),
  ],
  toe: [
    D('toe-straddle', 'Straddle stretch', ex('straddle'), ['Legs wide and straight', 'Kneecaps up', 'Fold from the hips'], 'Toe touches need a wide straddle. Sit wide and fold forward from the hips, holding each stretch.'),
    D('toe-pike', 'Pike stretch', ex('pike'), ['Fold from the hips', 'Long back, straight knees', 'Sink each breath'], 'Hamstring flexibility for straight legs at the top of the jump.'),
    D('toe-hipflexor', 'Hip flexor stretch', ex('hip-flexor'), ['Front shin vertical', 'Squeeze the back glute', 'Tuck the tailbone'], 'Loose hip flexors let the legs lift higher. Hold each side.'),
    D('toe-vup', 'V-ups', ex('v-up'), ['Legs straight together', 'Reach past the shins', 'Lower slowly'], 'Strong hip flexors and abs lift the legs fast at the top of the jump.'),
    D('toe-eagle', 'Spread eagle jump', jmp('spread-eagle'), ['High V, clasp, whip', 'Legs out to the sides, straight', 'Snap together to land'], 'The first jump to learn: same prep as a toe touch, legs out wide without lifting them yet.'),
    D('toe-pikejump', 'Pike jump', jmp('pike'), ['Lift both legs together', 'Chest up to the knees', 'Snap down'], 'Lifting both straight legs up in front builds the hip-flexor pop for a toe touch.'),
    D('toe-herkie', 'Herkie', jmp('herkie-r'), ['One straight leg to the side', 'Bent leg points down', 'Arms in a T'], 'One leg goes up in a straddle at a time: a halfway step to lifting both.'),
    D('toe-boxjump', 'Box jump', ex('box-jump'), ['Swing and jump up', 'Land soft and quiet', 'Step down, never jump down'], 'Leg power for height: swing the arms and jump up onto a box, landing soft. Step down between reps.'),
    ...NEW_JUMP_DRILLS,
  ],
  wo: [
    D('wo-puppy', 'Puppy stretch (shoulders)', ex('puppy'), ['Hips over the knees', 'Arms straight', 'Let the chest sink'], 'Opens the shoulders so the arms can reach back to the floor.'),
    D('wo-bridge', 'Bridge hold', ex('bridge'), ['Straight arms', 'Shoulders over the hands', 'Breathe in the hold'], 'Hold a bridge with straight arms and the shoulders pushed over the hands. Work up to 30 seconds.'),
    D('wo-hipflexor', 'Hip flexor stretch', ex('hip-flexor'), ['Front shin vertical', 'Squeeze the back glute', 'Tuck the tailbone'], 'Split flexibility lets the leg lift high as you go back.'),
    D('wo-arch', 'Arch hold', ex('arch'), ['Squeeze the glutes', 'Lift arms, chest and legs', 'Long back'], 'Back strength to control the arch on the way down and up.'),
    D('wo-handstand', 'Handstand hold', HANDSTAND, ['Push tall through the shoulders', 'Legs split in the air', 'Eyes on the hands'], 'The walkover passes through a split handstand: hold a handstand tight, then try it with the legs split.'),
  ],
};
// where each extra goes: after the drill id named (null = at the start)
export const ORDER = {
  bhs: ['bhs-wrist', 'bhs-hollow', 'bhs-arch', 'bhs-bridge', 'bhs-1', 'bhs-2', 'bhs-handstand', 'bhs-3', 'bhs-kickover', 'bhs-walkover', 'bhs-4'],
  tuck: ['tuck-pogo', 'tuck-1', 'tuck-tuckjump', 'tuck-box', 'tuck-hollow', 'tuck-vup', 'tuck-2', 'tuck-backroll', 'tuck-3', 'tuck-4', 'tuck-5'],
  toe: ['toe-straddle', 'toe-pike', 'toe-hipflexor', 'toe-1', 'toe-vup', 'toe-2', 'toe-tkick', 'toe-plank', 'toe-kneelup', 'toe-boxjump', 'toe-3', 'toe-cowboy', 'toe-eagle', 'toe-pikejump', 'toe-herkie', 'toe-4'],
  wo: ['wo-puppy', 'wo-bridge', 'wo-hipflexor', 'wo-arch', 'wo-1', 'wo-handstand', 'wo-2', 'wo-3', 'wo-4', 'wo-5'],
};
export const withMore = (id, drills) => { const all = [...drills, ...(MORE[id] || [])]; return (ORDER[id] || []).map(k => all.find(d => d.id === k)).filter(Boolean).concat(all.filter(d => !(ORDER[id] || []).includes(d.id))); };
