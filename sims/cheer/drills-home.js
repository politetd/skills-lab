// At-home drills: what an athlete can safely work on without gym equipment, with a folding panel mat, or with an
// air track. No flips or handsprings here: those stay at the gym with a coach. Most drills reuse moves already in the
// lab, set on home equipment at its real size (a 4 x 8 ft panel mat, a 6 inch air track) instead of the gym floor.
import { K, P, arcY } from './kit.js';
import { TOE_TOUCH, TOE_TIMES as TT } from './toe-touch.js';
import { EXERCISES } from '../perf/exercises.js';
import { HANDSTAND, BACKWARD_ROLL } from './tumbling.js';
import { TUMBLING, resolveSpec } from './levels.js';
import { JUMPS } from './jumps.js';
import { CHEER_FIG, arms, legs, base, feet, hands, lie, lieRoot, bridge, BRIDGE_HANDS, BRIDGE_FEET, BHS_DRILLS } from './drills-bhs.js';
import { TUCK_DRILLS, tuck } from './drills-tuck.js';
import { TOE_DRILLS, WALKOVER_DRILLS } from './drills-jump-walkover.js';

const BLUE = '#2f6bff', GREY = '#d7dce6', WALL = '#e9e4da';
const HOME = { surface: 'wood', lines: [], fixtures: [] }, YARD = { surface: 'grass', lines: [], fixtures: [] };
const FOLD = 0.2; // a 4 x 8 ft panel mat, folded in four: 1.2 x 0.6 m and 20 cm high
const box = (pos, size, color) => ({ type: 'box', pos, size, color });
const ex = id => EXERCISES.find(e => e.id === id).spec, jmp = id => JUMPS.find(j => j.id === id).spec;
const old = id => [...BHS_DRILLS, ...TUCK_DRILLS, ...TOE_DRILLS, ...WALKOVER_DRILLS].find(d => d.id === id).spec;
const up3 = (p, h) => p && [p[0], p[1] + h, p[2]];
/** The same move, standing h metres higher (on top of a mat or an air track). */
const raise = (s, h) => ({ ...s,
  keyframes: s.keyframes.map(k => k.root ? { ...k, root: up3(k.root, h) } : k),
  plants: (s.plants || []).map(p => ({ ...p, y: (p.y || 0) + h })),
  steps: (s.steps || []).map(q => ({ ...q, keys: q.keys.map(k => ({ ...k, pos: up3(k.pos, h) })) })),
  contacts: (s.contacts || []).map(c => Array.isArray(c.at) ? { ...c, at: up3(c.at, h) } : c),
  camera: { ...s.camera, target: up3(s.camera.target, h), ...(s.camera.best ? { best: up3(s.camera.best, h) } : {}), ...(s.camera.bestTarget ? { bestTarget: up3(s.camera.bestTarget, h) } : {}) } });
const floor = s => ({ ...s, environment: HOME });
const zMid = s => { const z = s.keyframes.filter(k => k.root).map(k => k.root[2]); return (Math.min(...z) + Math.max(...z)) / 2; };
const onMat = s => ({ ...raise(s, 0.05), environment: { ...HOME, fixtures: [box([0, 0, zMid(s)], [1.2, 0.05, 2.4], BLUE)] } });
const onTrack = s => ({ ...raise(s, 0.15), environment: { ...YARD, fixtures: [box([0, 0, zMid(s)], [1.5, 0.15, 5], BLUE), box([0, 0.0, zMid(s)], [1.62, 0.09, 5.12], GREY)] } });

// handstand kicked up to a wall: the wall stands just past the hands, so the heels can rest on it
const HZ = 0.82;
const wallHandstand = { ...HANDSTAND, environment: { ...HOME, fixtures: [box([0, 0, HZ + 0.27], [2.6, 2.4, 0.1], WALL)] },
  camera: { ...HANDSTAND.camera, view: 'side', best: [3.8, 1.4, -0.8], bestTarget: [0, 0.95, 0.5], follow: false } };

// bridge with the feet up on the folded mat: moves the stretch from the lower back to the shoulders
const BR = [0, 0.84, 0.0];
const hi = (e = {}) => bridge(0, { pelvis: [-122, 0, 0], ...e });
const feetUp = {
  title: 'Bridge with the feet up', sport: 'Cheer drill', duration: 5.0, environment: { ...HOME, fixtures: [box([0, 0, BRIDGE_FEET + 0.1], [1.2, FOLD, 0.6], BLUE)] },
  keyframes: [K(0, [0, 0.14, 0], lie), K(0.5, [0, 0.14, 0], lie), K(1.3, BR, hi()), K(2.0, [0, 0.86, -0.06], hi({ pelvis: [-126, 0, 0] })), K(3.4, [0, 0.86, -0.06], hi({ pelvis: [-126, 0, 0] })), K(4.2, [0, 0.16, 0], lie), K(5.0, [0, 0.14, 0], lie)],
  plants: feet(BRIDGE_FEET, 0, 5, { y: FOLD }, 0.12), contacts: hands(BRIDGE_HANDS, 0, 5),
  moments: [{ t: 0.4, label: 'Set', note: 'Lie down with the feet flat on the folded mat and the hands by the ears.' }, { t: 1.4, label: 'Push up', note: 'Push through the hands and feet until the arms are straight.' }, { t: 2.6, label: 'Shoulders open', note: 'Press the shoulders over the hands and hold. With the feet up, the stretch moves into the shoulders and out of the lower back.', key: true }, { t: 4.2, label: 'Lower', note: 'Tuck the chin and lower slowly.' }],
  camera: { target: [0, 0.4, 0], distance: 3.8, view: 'side', best: [3.0, 1.4, 1.6], bestTarget: [0, 0.4, 0] },
};

// jump forward onto the folded mat and stick it
const T0 = 0.72, TL = T0 + 0.46, MZ = 0.62, jy = arcY(T0, 1.02, TL, FOLD + 0.9);
const jumpOn = {
  title: 'Jump up and stick', sport: 'Cheer drill', duration: 2.4, environment: { ...HOME, fixtures: [box([0, 0, MZ], [1.2, FOLD, 0.6], BLUE)] },
  keyframes: [...tuck(0).keys.slice(0, 6),
    K(T0 + 0.2, [0, jy(T0 + 0.2), 0.24], P(base, legs(8, 10, -36), arms([178, 4, 0]))), K(T0 + 0.36, [0, jy(T0 + 0.36), 0.46], P(base, legs(28, 34, -10), arms([172, 4, 0]))),
    K(TL, [0, FOLD + 0.88, MZ - 0.04], P(base, { pelvis: [8, 0, 0] }, legs(32, 38, 8), arms([160, 4, 0]))), K(TL + 0.16, [0, FOLD + 0.72, MZ - 0.06], P(base, { pelvis: [24, 0, 0] }, legs(62, 74, 22), arms([150, 6, 0]))),
    K(TL + 0.6, [0, FOLD + 0.95, MZ], P(base, arms([176, 4, 0]))), K(2.4, [0, FOLD + 0.95, MZ], P(base, arms([176, 4, 0])))],
  plants: [...feet(0, 0, 0.6), ...feet(0, 0.6, 0.7, { heel: 0, heelTo: 0.15 }), ...feet(MZ, TL, 2.4, { y: FOLD })],
  moments: [{ t: 0.56, label: 'Dip', note: 'Arms swing back as the knees bend.' }, { t: T0, label: 'Jump', note: 'Arms finish by the ears as the feet leave. Jump up first, then forward.', key: true }, { t: TL + 0.16, label: 'Stick', note: 'Feet together, knees soft, chest up. Freeze the landing for two counts, then step down.', key: true }],
  camera: { target: [0, 1.0, 0.3], distance: 4.4, view: 'side', best: [3.8, 1.5, 1.8], bestTarget: [0, 0.95, 0.3], follow: false },
};

// toe touch from the edge of the folded mat (a 20 cm lift instead of the gym's 40 cm)
const upT = Math.sqrt(2 * TT.RISE / 9.81), downT = Math.sqrt(2 * (TT.RISE + FOLD) / 9.81), AIR = upT + downT, dT = AIR - TT.AIR, FWD = 0.5;
const y0 = TOE_TOUCH.keyframes.find(k => Math.abs(k.t - TT.T_OFF) < 1e-3).root[1], ty = arcY(TT.T_OFF, y0 + FOLD, TT.T_OFF + AIR, y0 - 0.02);
const toeOff = { ...TOE_TOUCH, duration: +(TOE_TOUCH.duration + dT).toFixed(2), environment: { ...HOME, fixtures: [box([0, 0, -0.12], [1.2, FOLD, 0.6], BLUE)] },
  keyframes: TOE_TOUCH.keyframes.map(k => {
    if (k.t <= TT.T_OFF + 1e-3) return { ...k, root: up3(k.root, FOLD) };
    if (k.t < TT.T_LAND - 1e-3) { const u = (k.t - TT.T_OFF) / TT.AIR, t = TT.T_OFF + (u <= 0.5 ? u * 2 * upT : upT + (u - 0.5) * 2 * downT); return { ...k, t: +t.toFixed(3), root: [k.root[0], ty(t), k.root[2] + FWD * (t - TT.T_OFF) / AIR] }; }
    return { ...k, t: +(k.t + dT).toFixed(3), root: [k.root[0], k.root[1], k.root[2] + FWD] }; }),
  plants: TOE_TOUCH.plants.map(p => p.from >= TT.T_LAND - 1e-3 ? { ...p, from: +(p.from + dT).toFixed(3), to: +(p.to + dT).toFixed(3), pos: [p.pos[0], p.pos[1] + FWD] } : { ...p, y: FOLD }),
  moments: TOE_TOUCH.moments.map(m => m.t <= TT.T_OFF ? m : { ...m, t: +(m.t < TT.T_LAND - 0.12 ? TT.T_OFF + upT : m.t + dT).toFixed(3) }),
  camera: { ...TOE_TOUCH.camera, target: [0, 1.25, 0.25], bestTarget: [0, 1.25, 0.25] } };

const DOSE = { hold: '3 holds of 10 to 20 seconds. Stop when the shape breaks.', reps: '3 sets of 8, slow and clean, with a short rest between sets.', jump: '3 sets of 5. Rest between sets and stop when the jumps get tired.', stretch: '30 seconds, twice on each side. It should feel like a stretch, never like pain.', skill: '5 to 8 good ones. Stop while they still look clean.' };
// need: 'none' | 'mat' | 'track'. ok: the athlete's coach should have cleared this one first.
// Leave headroom for the step caption on standing and jumping drills, and centre moves that travel.
const frame = (s) => {
  const ys = s.keyframes.filter(k => k.root).map(k => k.root[1]), tall = Math.max(...ys) > 0.8, c = s.camera, b = c.bestTarget || c.target;
  const t = [b[0], b[1] + (tall ? 0.22 : 0.1), c.follow === false ? zMid(s) : b[2]], k = tall ? 1.38 : 1.08;
  return { ...s, camera: { ...c, target: [c.target[0], c.target[1] + (tall ? 0.2 : 0), t[2]], distance: c.distance * k, ...(c.best ? { best: c.best.map((v, i) => t[i] + (v - b[i]) * k), bestTarget: t } : {}) } };
};
const H = (need, title, spec, dose, cues, summary, ok = false) => ({ need, ok, stepTitle: title, dose: DOSE[dose], cues, spec: { ...frame(spec), title, summary, sport: 'At-home drill', figure: CHEER_FIG } });

const hollow = () => H('none', 'Hollow hold', floor(ex('hollow')), 'hold', ['Lower back glued to the floor', 'Arms by the ears', 'Legs low and squeezed'], 'The tight body shape behind every tumbling skill. Lie on carpet or a towel and hold it until the shape breaks.');
const vups = () => H('none', 'V-ups', floor(ex('v-up')), 'reps', ['Legs straight together', 'Reach past the shins', 'Lower slowly'], 'Fast, strong abs lift the legs in jumps and pull the knees in for a tuck.');
const hipFlex = () => H('none', 'Hip flexor stretch', floor(ex('hip-flexor')), 'stretch', ['Front shin vertical', 'Squeeze the back glute', 'Tuck the tailbone'], 'Loose hips let the legs lift higher. Put a pillow under the back knee on a hard floor.');
const bridgeHold = () => H('none', 'Bridge hold', floor(ex('bridge')), 'hold', ['Straight arms', 'Shoulders over the hands', 'Breathe in the hold'], 'Opens the shoulders and back. Push the shoulders over the hands and hold.');
const arch = () => H('none', 'Arch hold', floor(ex('arch')), 'hold', ['Squeeze the glutes first', 'Arms by the ears', 'Long, not crunched'], 'A long, tight arch with the arms by the ears builds the back strength that holds a skill together.');
const wall = () => H('none', 'Handstand against a wall', wallHandstand, 'hold', ['Hands about a hand-length from the wall', 'Push tall through the shoulders', 'Ribs in, glutes tight'], 'Kick up to a clear, solid wall and hold a straight, stacked handstand. An adult stands to the side the first few times.', true);
const feetBridge = () => H('mat', 'Bridge with the feet up', feetUp, 'hold', ['Feet flat on the folded mat', 'Straight arms', 'Press the shoulders over the hands'], 'Fold the mat and put the feet on it. The stretch moves into the shoulders, which is what a handspring and a walkover need.');

export const HOME_SETS = [
  { id: 'h-bhs', title: 'Back handspring', blurb: 'Build the wrists, shapes and shoulder push a handspring is made of.', gym: 'Jumping back onto a mat stack, walkovers and the handspring itself', drills: [
    H('none', 'Wrist rocks', floor(ex('wrist-rocks')), 'reps', ['Fingers spread wide', 'Rock the shoulders past the hands', 'Slow, no pain'], 'Warm up the wrists first: on hands and knees, rock the shoulders forward past the hands and back.'),
    hollow(), arch(), bridgeHold(),
    H('none', 'Bridge hip drive', floor(old('bhs-2')), 'reps', ['Hands by the ears, fingers to the feet', 'Straight arms at the top', 'Shoulders open over the hands'], 'From lying down, push up to a bridge and drive the hips high, then lower with control.'),
    wall(), feetBridge(),
    H('mat', 'Shoulder blocks', onMat(old('bhs-3')), 'reps', ['Fall in one straight line', 'Locked elbows on the catch', 'Push from the shoulders, not the elbows'], 'Unfold the mat. From a tall kneel, fall forward onto straight arms and pop back up from the shoulders. That pop is the handspring block.'),
    H('track', 'Shoulder blocks on the air track', onTrack(old('bhs-3')), 'reps', ['Fall in one straight line', 'Locked elbows on the catch', 'Feel the track push back'], 'The air track gives some bounce back, so the athlete can feel a fast block.'),
    H('track', 'Handstand snap-down', onTrack(old('bhs-4')), 'skill', ['Tight, stacked handstand', 'Snap from the hips', 'Land and rebound straight up'], 'Kick to a handstand, snap the legs down and rebound. Only for athletes who already hold a solid handstand.', true),
  ] },
  { id: 'h-tuck', title: 'Standing tuck', blurb: 'Build the jump, the fast tuck and the comfort going backward. No flipping at home.', gym: 'The cheese mat roll, the tuck off a panel mat and the standing tuck', drills: [
    H('none', 'Pogo jumps', floor(ex('pogo')), 'jump', ['Balls of the feet', 'Stiff ankles', 'Quick off the floor'], 'Quick, stiff-ankled bounces build the pop off the floor a tuck needs.'),
    H('none', 'Tuck jumps', floor(ex('tuck-jump')), 'jump', ['Jump straight up', 'Knees to the chest at the top', 'Land soft'], 'Jump straight up, then pull the knees to the chest at the very top. Feet always land under the body. Check there is room overhead.'),
    hollow(), vups(),
    H('mat', 'Tuck rocks (candlesticks)', onMat(old('tuck-2')), 'reps', ['Knees to the chest', 'Chin tucked', 'Rock up without the hands'], 'Unfold the mat. Rock back to the shoulders in a tight tuck, then rock up to the feet.'),
    H('mat', 'Jump up and stick', jumpOn, 'jump', ['Arms finish by the ears', 'Jump up, then forward', 'Freeze the landing'], 'Fold the mat and jump up onto it. Same arm swing as a tuck, and a landing you can hold.'),
    H('mat', 'Backward roll', onMat(BACKWARD_ROLL), 'skill', ['Chin tucked', 'Hands by the ears', 'Push the floor away'], 'Unfold the mat. Roll back, push through the hands so the head clears, and finish on the feet.', true),
    H('track', 'Tuck jumps on the air track', onTrack(ex('tuck-jump')), 'jump', ['Stay in the middle of the track', 'Height first, then the knees', 'Land soft and still'], 'The softer landing lets the athlete work on height. Straight up and straight down, one at a time.'),
  ] },
  { id: 'h-toe', title: 'Toe touch and jumps', blurb: 'The best skill to work on at home: flexibility, strong legs and clean arms.', gym: 'Jump combinations and jumps into tumbling', drills: [
    H('none', 'Straddle stretch', floor(ex('straddle')), 'stretch', ['Legs wide and straight', 'Kneecaps up', 'Fold from the hips'], 'Sit wide and fold forward from the hips. Warm muscles stretch better, so do this after moving.'),
    H('none', 'Pike stretch', floor(ex('pike')), 'stretch', ['Fold from the hips', 'Long back, straight knees', 'Sink a little each breath'], 'Hamstring flexibility for straight legs at the top of the jump.'),
    hipFlex(),
    H('none', 'Straddle sit leg lifts', floor(old('toe-1')), 'reps', ['Sit tall, do not lean back', 'Knees and toes to the ceiling', 'Lift and hold two counts'], 'Sit in a straddle with the hands in front and lift both legs. This is the muscle that lifts a toe touch.'),
    H('none', 'Lying toe-touch snaps', floor(old('toe-2')), 'reps', ['Roll the hips so the knees face your head', 'Straight legs, pointed toes', 'Snap back together fast'], 'The toe touch shape lying on the back, with no jumping.'),
    vups(),
    H('none', 'Spread eagle jump', floor(jmp('spread-eagle')), 'jump', ['High V, clasp, whip', 'Legs out to the sides, straight', 'Snap together to land'], 'The first jump to learn: the same prep as a toe touch with the legs out wide.'),
    H('none', 'Tuck jump with the arm whip', floor(old('toe-3')), 'jump', ['Whip on the count', 'Arms still rising at takeoff', 'Chest up'], 'The cheer jump prep, with an easy shape at the top, to get the timing right.'),
    H('mat', 'Toe touch off the folded mat', toeOff, 'jump', ['Same prep as on the floor', 'Hit at the top, then snap down', 'Land feet together'], 'Stand on the folded mat and jump to the floor in front. The little bit of extra air gives time to hit and snap down.'),
    H('track', 'Toe touch on the air track', onTrack(TOE_TOUCH), 'jump', ['Stay in the middle of the track', 'Chest up, legs come to you', 'Land feet together'], 'A softer landing for practicing full toe touches. One jump at a time, and reset before the next.'),
  ] },
  { id: 'h-wo', title: 'Back walkover', blurb: 'Open the shoulders and hips so the walkover comes easier at the gym.', gym: 'The standing backbend, the barrel and the back walkover', drills: [
    H('none', 'Puppy stretch (shoulders)', floor(ex('puppy')), 'stretch', ['Hips over the knees', 'Arms straight', 'Let the chest sink'], 'Opens the shoulders so the arms can reach back to the floor.'),
    hipFlex(), bridgeHold(),
    H('none', 'Bridge rocks', floor(old('wo-1')), 'reps', ['Straight arms', 'Shoulders past the hands', 'Eyes between the hands'], 'From a bridge, rock the shoulders past the hands and back over the feet.'),
    arch(), wall(), feetBridge(),
    H('track', 'Bridge kickover on the air track', onTrack(old('wo-2')), 'skill', ['Shoulders over first', 'Kick a straight leg', 'Land in a lunge'], 'From a bridge, kick over to a lunge on a softer surface. Only for athletes who already do this at the gym.', true),
  ] },
];
