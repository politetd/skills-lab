// Stunt builder: one flyer, two bases and a back spot, put together from parts:
//   level: 'prep' | 'ext'            where the stunt is held
//   pose:  'two' | 'lib' | 'heel' | 'arab' | 'scorp' | 'bow'   the flyer's body position (one-leg poses stand on the left foot)
//   up:    0 | 1 | 2                  twists on the way up (a full up, a double up)
//   tick:  null | 'same' | 'up'       a tick tock: switch legs at the same level, or from prep up to extended
//   down:  'cradle' | 'full' | 'double' | 'step'   the dismount
// Frame as in extension.js: the flyer faces +Z at x = 0; base L stands on her left (+X), base R on her right,
// the back spot behind her. Twists are whole turns, so she always ends facing front.
import { K, P, STAND, squatY, arcY } from './kit.js';
import { FLOOR } from './toe-touch.js';

const FZ = -0.02, LOAD = 0.62, PREP = 1.4, EXT = 2.06, ROOT = s => s + 0.94;
const tight = P(STAND, { hipL: [0, 2, 0], hipR: [0, 2, 0], ankleL: [-6, 0, 0], ankleR: [-6, 0, 0] });
const fArms = (sh, el = 0, shR = sh, elR = el) => ({ shoulderL: sh, shoulderR: shR, elbowL: [el, 0, 0], elbowR: [elR, 0, 0] });
const onShoulders = fArms([76, 30, 0], 34), highV = fArms([18, 138, 0]), TARMS = fArms([6, 92, 0]), IN = fArms([40, 8, 0], 132);
const pike = P(tight, { pelvis: [-42, 0, 0], spine: [8, 0, 0], chest: [10, 0, 0], neck: [14, 0, 0], hipL: [72, 4, 0], hipR: [72, 4, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] });

// body positions, written for standing on the left foot (F = the free right leg); mirrored for the right foot
const POSES = {
  two: { j: {}, arms: highV, hold: [] },
  lib: { j: { hipF: [78, 22, 0], kneeF: [128, 0, 0], ankleF: [-36, 0, 0] }, arms: highV, hold: [] },
  heel: { j: { hipF: [146, 26, 0], kneeF: [0, 0, 0], ankleF: [-30, 0, 0], chest: [-4, 0, 0] }, arms: fArms([150, 40, 0], 0, [150, 8, 0], 10), hold: [['F', 'ankleF', [0, 0.03, 0.02]]] },
  arab: { j: { pelvis: [24, 0, 0], spine: [-12, 0, 0], chest: [-10, 0, 0], neck: [-12, 0, 0], hipS: [24, 2, 0], hipF: [-52, 6, 0], kneeF: [0, 0, 0], ankleF: [-36, 0, 0] }, arms: fArms([96, 30, 0], 0, [70, 90, 0], 0), hold: [] },
  scorp: { j: { pelvis: [30, 0, 0], spine: [-24, 0, 0], chest: [-28, 0, 0], neck: [-20, 0, 0], hipS: [30, 2, 0], hipF: [-110, 14, 0], kneeF: [110, 0, 0], ankleF: [-40, 0, 0] }, arms: fArms([178, 10, 0], 60), hold: [['S', 'ankleF', [0, 0.04, 0]], ['F', 'ankleF', [0, 0.04, 0]]] },
  bow: { j: { hipF: [150, 52, 0], kneeF: [0, 0, 0], ankleF: [-30, 0, 0], chest: [-4, 0, 0] }, arms: fArms([150, -10, 0], 6, [92, 20, 0], 120), hold: [['S', 'ankleF', [0, 0.02, 0]]] },
};
function mapSide(joints, sup) {
  const F = sup === 'L' ? 'R' : 'L', out = {};
  for (const [k, v] of Object.entries(joints)) {
    let n = k.replace(/F$/, F).replace(/S$/, sup);
    if (sup === 'R' && /^(pelvis|spine|chest|neck)$/.test(k)) out[n] = [v[0], -v[1], -v[2]];
    else out[n] = v;
  }
  return out;
}
const mirrorArms = a => ({ shoulderL: a.shoulderR, shoulderR: a.shoulderL, elbowL: a.elbowR, elbowR: a.elbowL });
function flyer(pose, sup) { const p = POSES[pose]; return P(tight, mapSide(p.j, sup), sup === 'R' ? mirrorArms(p.arms) : p.arms); }

// base and back spot: [knee bend, arms] by state
const bArms = (sh, el) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const BS = {
  set: [86, bArms([40, 20, 0], 70)], loaddip: [92, bArms([36, 20, 0], 70)], load: [96, bArms([34, 22, 0], 72)], load2: [92, bArms([36, 22, 0], 76)],
  rise: [30, bArms([40, 24, 0], 110)], prep: [8, bArms([52, 26, 0], 128)], prepdip: [46, bArms([48, 26, 0], 126)], ext: [4, bArms([168, 12, 0], 4)],
  extdip: [40, bArms([150, 14, 0], 50)], toss: [2, bArms([172, 12, 0], 2)], tossdip: [64, bArms([36, 22, 0], 80)], air: [10, bArms([70, 30, 0], 20)],
  catch: [26, bArms([50, 30, 0], 40)], catch2: [48, bArms([40, 30, 0], 50)], end: [30, bArms([42, 30, 0], 48)], low: [60, bArms([40, 24, 0], 90)],  half: [6, bArms([104, 20, 0], 92)], halfsq: [80, bArms([104, 20, 0], 92)], clean: [2, bArms([4, 8, 0], 6)],
};
const SS = {
  set: [20, bArms([60, 22, 0], 50)], loaddip: [40, bArms([50, 22, 0], 70)], load: [30, bArms([60, 22, 0], 60)], load2: [30, bArms([60, 22, 0], 60)],
  rise: [12, bArms([90, 18, 0], 60)], prep: [4, bArms([110, 16, 0], 50)], prepdip: [30, bArms([100, 16, 0], 60)], ext: [2, bArms([170, 10, 0], 4)],
  extdip: [26, bArms([150, 12, 0], 40)], toss: [2, bArms([168, 10, 0], 6)], tossdip: [44, bArms([70, 20, 0], 60)], air: [10, bArms([110, 20, 0], 30)],
  catch: [24, bArms([90, 24, 0], 40)], catch2: [40, bArms([80, 24, 0], 50)], end: [26, bArms([82, 24, 0], 48)], low: [40, bArms([70, 20, 0], 60)],  half: [4, bArms([140, 14, 0], 30)], halfsq: [50, bArms([150, 14, 0], 16)], clean: [2, bArms([4, 8, 0], 6)],
};

export function stunt({ level = 'prep', pose = 'two', up = 0, tick = null, down = 'cradle', title = 'Stunt', summary = '', drill = null, turn = 0, load = 'two', pro = false } = {}) {
  const FK = [], BK = [], feet = { L: [[]], R: [[]] }, held = [], moments = [];
  let tw = turn ? 90 : 0, sup = 'L', handsOff = 0.98;
  const rad = () => tw * Math.PI / 180, fpos = (side, back = 0) => { const a = rad(), d = side === 'L' ? 0.1 : -0.1; return [+(d * Math.cos(a) - back * Math.sin(a)).toFixed(3), +(FZ - d * Math.sin(a) - back * Math.cos(a)).toFixed(3)]; };
  const fk = (t, y, j) => { const jj = { ...j, pelvis: [(j.pelvis || [0, 0, 0])[0], (j.pelvis || [0, 0, 0])[1] + tw, (j.pelvis || [0, 0, 0])[2]] }; FK.push(K(+t.toFixed(3), [0, +y.toFixed(3), FZ], jj)); };
  const bk = st => t => BK.push([+t.toFixed(3), st]);
  const foot = (side, t, y, heel = 0) => { const segs = feet[side]; segs[segs.length - 1].push({ t: +t.toFixed(3), pos: [fpos(side)[0], +y.toFixed(3), fpos(side)[1]], heel }); };
  const lift = side => { if (feet[side][feet[side].length - 1].length) feet[side].push([]); }; // this foot leaves the bases' hands
  const both = (t, y) => { foot('L', t, y); foot('R', t, y); };
  const lvl = l => l === 'ext' ? EXT : PREP;

  // 1. load in: two feet into the bases' hands at waist height, or (switch up) one foot in with the other still on the floor
  let hold0 = 0.98;
  if (load === 'switch') {
    const legUp = { hipR: [84, 2, 0], kneeR: [96, 0, 0] };
    fk(0, 0.95, P(tight, onShoulders)); fk(0.5, 0.95, P(tight, onShoulders));
    fk(0.98, 0.95, P(tight, legUp, onShoulders)); fk(1.3, 0.95, P(tight, legUp, onShoulders));
    fk(1.48, 0.87, P(tight, legUp, { hipL: [30, 2, 0], kneeL: [38, 0, 0], ankleL: [14, 0, 0] }, onShoulders));
    feet.R[0].push({ t: 0.5, pos: [-0.1, 0.02, -0.2], heel: 0 }, { t: 0.74, pos: [-0.1, 0.4, -0.12], heel: 0.04 }, { t: 0.98, pos: [-0.1, LOAD, FZ], heel: 0 }, { t: 1.3, pos: [-0.1, LOAD, FZ], heel: 0 }, { t: 1.48, pos: [-0.1, LOAD - 0.06, FZ], heel: 0 });
    bk('set')(0); bk('set')(0.5); bk('load')(0.98); bk('load2')(1.3); bk('loaddip')(1.48);
    moments.push({ t: 1.1, label: 'One foot in', note: 'Switch up load: the flyer puts one foot in the bases\' hands and keeps the other on the floor, weight up through her arms on their shoulders. Bases hold that foot at waist height, heel and toe.' });
    // drive up off the loaded foot, then switch: the bases catch the other foot at prep
    const upT = 1.8, catchT = 2.1; handsOff = 1.52;
    fk(upT, ROOT(1.02), P(tight, { hipL: [20, 2, 0], kneeL: [30, 0, 0] }, fArms([30, 70, 0], 10))); foot('R', upT, 1.02); bk('rise')(upT);
    held.push([0.98, upT]); lift('R'); bk('toss')(upT + 0.06);
    fk((upT + catchT) / 2, ROOT(PREP) - 0.08, P(tight, { hipL: [40, 4, 0], kneeL: [60, 0, 0], hipR: [6, 2, 0] }, fArms([20, 110, 0], 20)));
    feet.L[0].push({ t: catchT - 0.03, pos: [0.1, PREP + 0.02, FZ], heel: 0 });
    fk(catchT, ROOT(PREP), flyer(pose === 'two' ? 'lib' : pose, 'L')); foot('L', catchT, PREP); bk('prep')(catchT - 0.04); hold0 = catchT - 0.04;
    fk(catchT + 0.14, ROOT(PREP - 0.08), flyer(pose === 'two' ? 'lib' : pose, 'L')); foot('L', catchT + 0.14, PREP - 0.08); bk('prepdip')(catchT + 0.14);
    fk(catchT + 0.4, ROOT(PREP), flyer(pose === 'two' ? 'lib' : pose, 'L')); foot('L', catchT + 0.4, PREP); bk('prep')(catchT + 0.4);
    fk(catchT + 1.5, ROOT(PREP), flyer(pose === 'two' ? 'lib' : pose, 'L')); foot('L', catchT + 1.5, PREP); bk('prep')(catchT + 1.5);
    moments.push({ t: catchT, label: 'Switch up', note: 'Bases dip and drive the loaded foot up; the flyer pushes off the floor, stands up tall and switches feet at the top. Bases catch the new foot at prep with both hands and she hits her body position on a locked leg.', key: true });
    var tSwitch = catchT + 1.5;
  } else {
    fk(0, 0.95, P(tight, onShoulders)); fk(0.56, 0.95, P(tight, onShoulders));
    fk(0.74, squatY(54), P(tight, { pelvis: [14, 0, 0], hipL: [44, 2, 0], hipR: [44, 2, 0], kneeL: [54, 0, 0], kneeR: [54, 0, 0], ankleL: [20, 0, 0], ankleR: [20, 0, 0] }, fArms([66, 34, 0], 60)));
    fk(0.84, 1.12, P(tight, fArms([80, 32, 0], 16)));
    fk(1.02, ROOT(LOAD) - 0.06, P(tight, { hipL: [10, 2, 0], hipR: [10, 2, 0], kneeL: [16, 0, 0], kneeR: [16, 0, 0] }, fArms([70, 34, 0], 30)));
    fk(1.14, ROOT(LOAD), P(tight, fArms([60, 36, 0], 16)));
    for (const s of ['L', 'R']) { const segs = feet[s]; const a = fpos(s, 0.14), b = fpos(s, 0.02); segs[0].push({ t: 0.84, pos: [a[0], 0.02, a[1]], heel: 0.16 }, { t: 0.94, pos: [b[0], LOAD + 0.1, b[1]], heel: 0.02 }); }
    both(1.02, LOAD); both(1.14, LOAD);
    bk('set')(0); bk('set')(0.56); bk('loaddip')(0.74); bk('load')(1.02); bk('load2')(1.14);
    moments.push({ t: 1.02, label: 'Load in', note: 'Two-foot load: the flyer jumps both feet into the bases\' hands with her weight up through her arms on their shoulders. Bases catch heel and ball of each foot at waist height.' });
  }
  let t = load === 'switch' ? tSwitch : 1.14, cur = load === 'switch' ? PREP : LOAD;

  // 2. up to the stunt
  if (load === 'switch') { /* already at prep */ } else if (up) {
    const target = lvl(level), tossT = 1.4, catchT = tossT + (level === 'ext' ? 0.62 : 0.5), apex = ROOT(target) + 0.18;
    bk('loaddip')(1.26); fk(1.26, ROOT(LOAD) - 0.08, P(tight, fArms([60, 36, 0], 16))); both(1.26, LOAD - 0.08);
    bk('toss')(tossT); fk(tossT, ROOT(LOAD) + 0.5, P(tight, IN)); both(tossT, LOAD + 0.5);
    held.push([hold0, tossT]); lift('L'); lift('R');
    const y = arcY(tossT, ROOT(LOAD) + 0.5, catchT, ROOT(target));
    // the twist runs through the air, arms pulled in tight
    const steps = 6; for (let i = 1; i < steps; i++) { const ti = tossT + (catchT - 0.06 - tossT) * i / steps; tw += 360 * up / steps; fk(ti, Math.min(apex, y(ti)), P(tight, IN)); }
    tw = Math.round(tw / 360 + 0.2) * 360; // whole turns: she is caught facing the front
    bk('air')(tossT + 0.2); bk(level === 'ext' ? 'ext' : 'prep')(catchT - 0.04);
    fk(catchT, ROOT(target), P(tight, highV)); both(catchT, target);
    bk(level === 'ext' ? 'extdip' : 'prepdip')(catchT + 0.14); fk(catchT + 0.14, ROOT(target - 0.1), P(tight, highV)); both(catchT + 0.14, target - 0.1);
    bk(level)(catchT + 0.4); fk(catchT + 0.4, ROOT(target), P(tight, highV)); both(catchT + 0.4, target);
    hold0 = catchT - 0.02; t = catchT + 0.4; cur = target;
    moments.push({ t: (tossT + catchT) / 2, label: up === 2 ? 'Double up' : 'Full up', note: `Bases dip and toss straight up from the load; the flyer pulls her arms in and turns ${up === 2 ? 'two full twists' : 'one full twist'} as she rises, eyes spotting the front. Bases catch her feet at ${level === 'ext' ? 'extension' : 'prep'} and lock out.`, key: true });
  } else {
    if (turn) tw = 50;
    fk(1.42, ROOT(1.04), P(tight, fArms([30, 70, 0], 10))); both(1.42, 1.04); bk('rise')(1.42);
    if (turn) tw = 0;
    fk(1.62, ROOT(PREP), P(tight, highV)); both(1.62, PREP); bk('prep')(1.62); t = 1.62; cur = PREP;
    // the group settles: a small give as the weight arrives, then lock
    t += 0.13; fk(t, ROOT(PREP - 0.05), P(tight, highV)); both(t, PREP - 0.05); bk('prepdip')(t);
    t += 0.25; fk(t, ROOT(PREP), P(tight, highV)); both(t, PREP); bk('prep')(t);
    if (turn) moments.push({ t: 1.4, label: 'Quarter up', note: 'The flyer loads in facing the side. As everyone drives up, the bases turn her feet a quarter turn so she arrives at prep facing the front. She stays tight and lets the bases do the turning.', key: true });
    moments.push({ t: 1.62, label: 'Prep', note: 'All three drive with their legs and the flyer rides up to prep: her feet at the bases\' chests, shoulder width apart. The bases step in close under her, elbows tucked to their ribs and hands right at the collarbone, so her weight sits over their legs and not out on their arms. She hits a high V and stays tight.', key: level === 'prep' });
    if (level === 'ext') {
      t += 0.66; fk(t, ROOT(PREP), P(tight, highV)); both(t, PREP); bk('prep')(t);
      t += 0.14; fk(t, ROOT(1.18), P(tight, highV)); both(t, 1.18); bk('prepdip')(t);
      t += 0.44; fk(t, ROOT(EXT), P(tight, highV)); both(t, EXT); bk('ext')(t); cur = EXT;
      moments.push({ t, label: 'Extension', note: 'Bases dip with their legs and press until their elbows lock overhead. The flyer stays locked and pulls up through her chest.', key: true });
    }
  }
  const atLevel = () => cur === EXT ? 'ext' : 'prep';

  // 3. the body position
  const strike = (p, label, note) => {
    t += 0.3; fk(t, ROOT(cur), P(tight, highV)); both(t, cur); bk(atLevel())(t);
    if (p === 'two' && pro) { // show it off: sharp motions on counts while the bases hold
      const TD = fArms([176, 6, 0]), hit = (dt, arms, extra = {}) => { t += dt; fk(t, ROOT(cur), P(tight, arms, extra)); both(t, cur); bk(atLevel())(t); };
      hit(0.5, highV); hit(0.16, IN, { neck: [6, 0, 0] }); hit(0.34, IN, { neck: [6, 0, 0] }); hit(0.16, TD, { chest: [-4, 0, 0], neck: [-8, 0, 0] }); hit(0.5, TD, { chest: [-4, 0, 0], neck: [-8, 0, 0] });
      hit(0.16, highV, { neck: [-4, 14, 0] }); hit(0.5, highV, { neck: [-4, 14, 0] });
      moments.push({ t: t - 0.9, label: 'Motions', note: 'With the stunt locked, the flyer hits sharp motions on counts: high V, clasp, touchdown, high V. Her legs and core stay squeezed so nothing moves under her.' });
      return; }
    if (p === 'two') { t += 0.8; fk(t, ROOT(cur), P(tight, highV)); both(t, cur); bk(atLevel())(t); return; }
    const freeSide = sup === 'L' ? 'R' : 'L'; held.push([hold0, t]); lift(freeSide); hold0 = t;
    t += 0.45; fk(t, ROOT(cur), flyer(p, sup)); foot(sup, t, cur); bk(atLevel())(t);
    moments.push({ t, label, note, key: true });
    t += 1.1; fk(t, ROOT(cur), flyer(p, sup)); foot(sup, t, cur); bk(atLevel())(t);
  };
  const POSE_NOTE = {
    lib: 'Liberty: the flyer stands on one locked leg, the other knee bent with her toe at her standing knee. Bases move both hands under the one foot; the back spot holds that ankle.',
    heel: 'Heel stretch: the free leg goes straight up in front, held at the heel. Hips square, standing leg locked.',
    arab: 'Arabesque: the free leg straight behind, chest up, arms out. Squeeze the standing glute to hold the line.',
    scorp: 'Scorpion: the free leg bends up behind the head and both hands hold the foot. Needs back and shoulder flexibility on the ground first.',
    bow: 'Bow and arrow: the free leg straight up to the side, held with the opposite hand; the other arm draws the bow across the chest.',
  };
  const NAMES = { lib: 'Liberty', heel: 'Heel stretch', arab: 'Arabesque', scorp: 'Scorpion', bow: 'Bow and arrow' };
  // stunt basics drills (two feet, at prep): the group repeats one piece of timing instead of hitting a body position
  const HALF = 1.68; // soles at the height where the bases' elbows are bent 90 degrees
  const at = (dt, sole, st) => { t += dt; fk(t, ROOT(sole), P(tight, highV)); both(t, sole); bk(st)(t); };
  if (drill === 'tension') {
    for (let i = 0; i < 2; i++) {
      at(0.5, PREP, 'prep'); at(0.55, HALF, 'half');
      if (!i) moments.push({ t, label: '90 degree press', note: 'Bases press from prep until their elbows are bent 90 degrees: all upper body, wrist to wrist, flyer\'s feet level. This is the tension. Hold it still.', key: true });
      at(0.45, HALF, 'half'); at(0.7, HALF - 0.36, 'halfsq');
      if (!i) moments.push({ t, label: 'Tension squat', note: 'Keeping the arms locked at 90 degrees, bases squat: bottom back, heels down, core tight. The flyer rides down without her feet tipping.', key: true });
      at(0.35, HALF - 0.36, 'halfsq'); at(0.65, HALF, 'half');
      if (!i) moments.push({ t, label: 'Stand it up', note: 'Stand with the legs only. The arms have not moved, so all the power for a real stunt will come from the dip.' });
      at(0.3, HALF, 'half'); at(0.5, PREP, 'prep');
    }
    at(0.5, PREP, 'prep');
  } else if (drill === 'pop') {
    for (let i = 0; i < 3; i++) {
      at(0.55, PREP, 'prep'); at(0.2, PREP - 0.14, 'prepdip');
      if (!i) moments.push({ t, label: 'Count dip', note: 'Everyone dips on the same count: bases bend their legs, the flyer stays locked and tall. The group moves as one.' });
      const popT = t + 0.16, catchT = popT + 0.42, y = arcY(popT, ROOT(PREP) + 0.1, catchT, ROOT(PREP));
      fk(popT, ROOT(PREP) + 0.1, P(tight, highV)); both(popT, PREP + 0.1); bk('toss')(popT); held.push([hold0, popT]); lift('L'); lift('R');
      if (!i) moments.push({ t: popT, label: 'Pop', note: 'Bases drive up and release at the top, arms straight, eyes on her feet. The flyer rides straight up, squeezing everything, and does not jump.', key: true });
      fk((popT + catchT) / 2, y((popT + catchT) / 2), P(tight, highV)); bk('air')((popT + catchT) / 2);
      fk(catchT, ROOT(PREP), P(tight, highV)); both(catchT - 0.02, PREP + 0.02); bk('prep')(catchT - 0.04); hold0 = catchT - 0.04;
      t = catchT; at(0.1, PREP - 0.08, 'prepdip');
      if (!i) moments.push({ t, label: 'Catch', note: 'Bases catch her feet back at prep and absorb with their legs, then lock. Same spot, same height, every rep.' });
      at(0.24, PREP, 'prep');
    }
    at(0.5, PREP, 'prep');
  } else
  if (load !== 'switch') strike(pose, NAMES[pose] || 'Hold', POSE_NOTE[pose] || '');

  // 4. tick tock: pop off one leg and switch to the other, at the same level or from prep up to extended
  if (tick && pose !== 'two') {
    const from = cur, to = tick === 'up' ? EXT : cur;
    t += 0.25; fk(t, ROOT(from), P(tight, highV)); foot(sup, t, from); bk(atLevel())(t);
    t += 0.18; fk(t, ROOT(from - 0.14), P(tight, highV)); foot(sup, t, from - 0.14); bk(from === EXT ? 'extdip' : 'prepdip')(t);
    const popT = t + 0.16, catchT = popT + (to > from ? 0.42 : 0.36);
    held.push([hold0, popT]); lift(sup);
    fk(popT, ROOT(from) + 0.12, P(tight, highV)); bk('toss')(popT);
    const y = arcY(popT, ROOT(from) + 0.12, catchT, ROOT(to)); fk((popT + catchT) / 2, y((popT + catchT) / 2), P(tight, highV));
    sup = sup === 'L' ? 'R' : 'L'; cur = to;
    if (feet[sup][feet[sup].length - 1].length) feet[sup].push([]);
    fk(catchT, ROOT(to), P(tight, highV)); foot(sup, catchT - 0.02, to + 0.02); bk(atLevel())(catchT - 0.04); hold0 = catchT - 0.04;
    t = catchT + 0.08; fk(t, ROOT(to - 0.06), P(tight, highV)); foot(sup, t, to - 0.06); bk(to === EXT ? 'extdip' : 'prepdip')(t);
    t += 0.2; fk(t, ROOT(to), P(tight, highV)); foot(sup, t, to); bk(atLevel())(t);
    moments.push({ t: popT, label: 'Tick tock', note: tick === 'up' ? 'Bases dip and pop off the standing leg; the flyer switches feet in the air and they catch the other foot at extension.' : 'Bases dip and pop; the flyer switches legs in the air and they catch the other foot at the same level.', key: true });
    t += 0.25; fk(t, ROOT(cur), flyer(pose, sup)); foot(sup, t, cur); bk(atLevel())(t);
    t += 1.0; fk(t, ROOT(cur), flyer(pose, sup)); foot(sup, t, cur); bk(atLevel())(t);
  }

  // 5. dismount
  if (pose !== 'two') { // bring the free leg back down beside the standing one
    t += 0.35; fk(t, ROOT(cur), P(tight, highV)); foot(sup, t, cur); bk(atLevel())(t);
    const other = sup === 'L' ? 'R' : 'L'; lift(other);
  }
  if (down === 'step') {
    t += 0.4; fk(t, ROOT(cur), P(tight, highV)); foot(sup, t, cur); if (pose === 'two') foot(sup === 'L' ? 'R' : 'L', t, cur); bk(atLevel())(t);
    t += 0.7; fk(t, ROOT(LOAD), P(tight, onShoulders)); foot(sup, t, LOAD); if (pose === 'two') foot(sup === 'L' ? 'R' : 'L', t, LOAD); bk('load')(t);
    held.push([hold0, t + 0.1]);
    const tt = t + 0.5; fk(t + 0.25, ROOT(LOAD) + 0.1, P(tight, onShoulders)); fk(tt, squatY(40), P(tight, { hipL: [34, 2, 0], hipR: [34, 2, 0], kneeL: [40, 0, 0], kneeR: [40, 0, 0], ankleL: [14, 0, 0], ankleR: [14, 0, 0] }, onShoulders));
    bk('low')(tt); t = tt + 0.4; fk(t, 0.95, P(tight, fArms([4, 10, 0], 4))); bk('end')(t);
    moments.push({ t: tt, label: 'Step down', note: 'Bases bring the flyer back down to the load, she presses on their shoulders and hops down to the floor; the back spot keeps hands on her waist.', key: true });
    feet._land = tt; t += 0.6;
  } else {
    const n = down === 'double' ? 2 : down === 'full' ? 1 : 0;
    t += 0.3; fk(t, ROOT(cur), P(tight, highV)); both(t, cur); bk(atLevel())(t);
    t += 0.2; fk(t, ROOT(cur - 0.24), P(tight, fArms([10, 96, 0]))); both(t, cur - 0.24); bk(cur === EXT ? 'extdip' : 'prepdip')(t);
    const popT = t + 0.2, popY = ROOT(cur - 0.08) + 0.05, rise = cur === EXT ? 0.82 : 0.6, apexT = popT + 0.22, catchT = +(popT + (cur === EXT ? 0.86 : 0.72)).toFixed(2);
    fk(popT, popY, P(tight, n ? IN : TARMS)); both(popT, cur - 0.08); bk('toss')(popT); held.push([hold0, popT]);
    const y = arcY(popT, popY, catchT, 1.18);
    if (n) { const steps = 5; for (let i = 1; i <= steps; i++) { const ti = popT + (catchT - 0.22 - popT) * i / steps; tw += 360 * n / steps; fk(ti, y(ti), P(tight, IN)); } }
    else { fk(apexT, y(apexT), P(tight, TARMS)); fk(apexT + 0.3, y(apexT + 0.3), P(tight, { pelvis: [-12, 0, 0], hipL: [40, 4, 0], hipR: [40, 4, 0], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, TARMS)); }
    fk(catchT - 0.06, y(catchT - 0.06), P(pike, fArms([60, 70, 0], 20))); fk(catchT, 1.18, P(pike, fArms([62, 74, 0], 24)));
    fk(catchT + 0.22, 1.02, P(pike, { pelvis: [-40, 0, 0] }, fArms([64, 76, 0], 30)));
    bk('air')(apexT + 0.2); bk('catch')(catchT); bk('catch2')(catchT + 0.22);
    moments.push({ t: popT + 0.1, label: n === 2 ? 'Double down' : n ? 'Full down' : 'Cradle', note: n ? `Bases dip and pop straight up; the flyer wraps her arms in and turns ${n === 2 ? 'two full twists' : 'one full twist'} on the way down, opening into a V for the catch.` : 'Bases dip and pop straight up together; the flyer rides it in a straight body, arms to a T, then pikes into a V for the catch.', key: true });
    feet._cradle = catchT;
    // finish: hold the cradle, then the bases set her on her feet and everyone stands tall
    const setT = catchT + 1.15;
    fk(catchT + 0.7, 1.02, P(pike, { pelvis: [-40, 0, 0] }, fArms([64, 76, 0], 30))); bk('catch2')(catchT + 0.7);
    fk(setT - 0.2, 1.0, P(tight, { pelvis: [-14, 0, 0], hipL: [44, 4, 0], hipR: [44, 4, 0], kneeL: [20, 0, 0], kneeR: [20, 0, 0] }, fArms([50, 50, 0], 30))); bk('catch')(setT - 0.2);
    fk(setT, squatY(26), P(tight, { hipL: [22, 2, 0], hipR: [22, 2, 0], kneeL: [26, 0, 0], kneeR: [26, 0, 0], ankleL: [10, 0, 0], ankleR: [10, 0, 0] }, fArms([30, 30, 0], 20))); bk('end')(setT);
    fk(setT + 0.35, 0.95, P(tight, highV)); bk('clean')(setT + 0.4);
    moments.push({ t: setT, label: 'Set down', note: 'From the cradle the bases tip the flyer onto her feet between them, hands on her until she is balanced. Everyone finishes tall and clean.' });
    feet._set = setT; t = setT + 1.1;
  }
  const END = +t.toFixed(2);
  fk(END, FK[FK.length - 1].root[1], FK[FK.length - 1].joints); bk('end')(END);

  // the flyer's feet in the bases' hands (empty segments dropped)
  const steps = []; for (const s of ['L', 'R']) for (const seg of feet[s]) if (seg.length > 1) steps.push({ foot: s, keys: seg });

  // which foot is in the bases' hands when (two feet, or the standing foot only)
  const holds = []; // [from, to, 'both' | 'L' | 'R']
  { const ivs = held.slice().sort((a, b) => a[0] - b[0]); let s = 'both'; // rebuild with support side by time
    for (const [a, b] of ivs) holds.push([a, b]); }
  const supportAt = tm => { // which feet are held at a time: two until a one-leg pose starts
    const segs = steps.filter(st => st.keys[0].t <= tm + 1e-3 && st.keys[st.keys.length - 1].t >= tm - 1e-3); const f = [...new Set(segs.map(s => s.foot))]; return f.length === 2 ? 'both' : f[0] || 'both'; };

  const base = side => {
    // the bases start a step apart for the load, then step in under the flyer as they drive: at prep her feet sit at their chests, elbows tucked
    const sg = side === 'L' ? 1 : -1, drive = (BK.find(b => b[1] === 'rise' || b[1] === 'toss') || [1.42])[0], xAt = tt => sg * (tt >= drive + 0.15 ? 0.33 : 0.45);
    const x = sg * 0.45, yaw = side === 'L' ? -90 : 90;
    const keyframes = BK.map(([tt, st]) => { const [knee, arms] = BS[st]; return K(tt, [xAt(tt) + (side === 'L' ? 0.06 : -0.06) * Math.sin(knee * Math.PI / 360), squatY(knee) + 0.02, 0], P(STAND, { pelvis: [8, 0, 0], hipL: [knee * 0.8, 6, 0], hipR: [knee * 0.8, 6, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0] }, arms, { neck: [-10, 0, 0] }), { yaw }); });
    const front = side === 'L' ? 'handL' : 'handR', back = side === 'L' ? 'handR' : 'handL', contacts = [];
    for (const [a, b] of holds) {
      const mid = (a + b) / 2, s = supportAt(mid), foot = s === 'both' ? (side === 'L' ? 'ankleL' : 'ankleR') : 'ankle' + s, dx = s === 'both' ? 0 : (side === 'L' ? 0.03 : -0.03);
      contacts.push({ hand: back, on: 'lead', joint: foot, off: [dx, -0.11, -0.07], from: a, to: b }, { hand: front, on: 'lead', joint: foot, off: [dx, -0.11, 0.09], from: a, to: b });
    }
    if (feet._cradle) contacts.push({ hand: back, on: 'lead', joint: 'spine', off: [side === 'L' ? 0.05 : -0.05, -0.12, -0.06], from: feet._cradle - 0.12, to: feet._set - 0.05 }, { hand: front, on: 'lead', joint: side === 'L' ? 'kneeL' : 'kneeR', off: [0, -0.1, -0.14], from: feet._cradle - 0.12, to: feet._set - 0.22 });
    return { role: side === 'L' ? 'Base (left)' : 'Base (right)', figure: { pro, skin: side === 'L' ? '#8d5a3b' : '#e0b18c', shirt: '#14233f', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: side === 'L' ? '#1f1510' : '#6b4527', bowColor: '#39ff6a' },
      keyframes, contacts: contacts.slice(0, 40),
      plants: [0, 1].flatMap(n => { const xx = (n ? sg * 0.33 : x) + sg * 0.04, a = n ? drive + (side === 'L' ? 0.2 : 0.26) : 0, b = n ? END : drive + (side === 'L' ? 0.02 : 0.08);
        return [{ foot: 'L', pos: [xx, side === 'L' ? 0.22 : -0.22], from: a, to: b, yaw }, { foot: 'R', pos: [xx, side === 'L' ? -0.2 : 0.2], from: a + 0.04, to: b + 0.04, yaw }]; }) };
  };
  const spotC = [{ hand: 'handL', on: 'lead', joint: 'pelvis', off: [0.13, 0.02, -0.1], from: 0, to: 1.36 }, { hand: 'handR', on: 'lead', joint: 'pelvis', off: [-0.13, 0.02, -0.1], from: 0, to: 1.36 }];
  for (const [a, b] of holds) { const s = supportAt((a + b) / 2), from = Math.max(a, 1.46); if (b <= from) continue;
    if (s === 'both') spotC.push({ hand: 'handL', on: 'lead', joint: 'ankleL', off: [0.02, -0.02, -0.08], from, to: b }, { hand: 'handR', on: 'lead', joint: 'ankleR', off: [-0.02, -0.02, -0.08], from, to: b });
    else spotC.push({ hand: 'handL', on: 'lead', joint: 'ankle' + s, off: [0.04, 0, -0.07], from, to: b }, { hand: 'handR', on: 'lead', joint: 'ankle' + s, off: [-0.04, 0, -0.07], from, to: b }); }
  if (feet._cradle) spotC.push({ hand: 'handL', on: 'lead', joint: 'shoulderL', off: [0.02, -0.08, -0.06], from: feet._cradle - 0.12, to: feet._set + 0.1 }, { hand: 'handR', on: 'lead', joint: 'shoulderR', off: [-0.02, -0.08, -0.06], from: feet._cradle - 0.12, to: feet._set + 0.1 });
  if (feet._land) spotC.push({ hand: 'handL', on: 'lead', joint: 'pelvis', off: [0.13, 0.02, -0.1], from: feet._land - 0.6, to: END }, { hand: 'handR', on: 'lead', joint: 'pelvis', off: [-0.13, 0.02, -0.1], from: feet._land - 0.6, to: END });
  const spot = { role: 'Back spot', figure: { pro, skin: '#b98360', shirt: '#39ff6a', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#2a1d14', bowColor: '#14233f' },
    keyframes: BK.map(([tt, st]) => { const [knee, arms] = SS[st]; return K(tt, [0, squatY(knee) + 0.02, -0.56], P(STAND, { pelvis: [6, 0, 0], hipL: [knee * 0.8, 6, 0], hipR: [knee * 0.8, 6, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0] }, arms, { neck: [-16, 0, 0] })); }),
    plants: [{ foot: 'L', pos: [0.17, -0.58], from: 0, to: END, yaw: 6 }, { foot: 'R', pos: [-0.17, -0.58], from: 0, to: END, yaw: -6 }], contacts: spotC.slice(0, 40) };

  // the flyer's own hands: on the bases' shoulders at the load, holding her foot in a body position
  const contacts = turn ? [{ hand: 'handL', at: [0.4, 1.2, -0.17], from: 0, to: 0.98 }, { hand: 'handR', at: [0.4, 1.2, 0.15], from: 0, to: 0.98 }] : [{ hand: 'handL', at: [0.36, 1.2, -0.02], from: 0, to: handsOff }, { hand: 'handR', at: [-0.36, 1.2, -0.02], from: 0, to: handsOff }];
  const p = POSES[pose]; if (p && p.hold.length) {
    // every stretch of time she holds this pose on either leg
    const ivs = []; let s0 = null, sp = null;
    for (const k of FK) { const on = k.joints && JSON.stringify(k.joints) === JSON.stringify({ ...flyer(pose, 'L'), pelvis: k.joints.pelvis }) ? 'L' : JSON.stringify(k.joints) === JSON.stringify({ ...flyer(pose, 'R'), pelvis: k.joints.pelvis }) ? 'R' : null;
      if (on && s0 == null) { s0 = k.t; sp = on; } else if (on && s0 != null) ivs.push([s0, k.t, sp]); else if (!on) s0 = null; }
    for (const [a, b, s] of ivs) for (const [hs, j, off] of p.hold) { const F = s === 'L' ? 'R' : 'L', hand = 'hand' + (hs === 'F' ? F : s); contacts.push({ hand, on: 'self', joint: j.replace(/F$/, F), off: s === 'R' ? [-off[0], off[1], off[2]] : off, from: Math.max(0, a - 0.05), to: b }); }
  }
  if (feet._land) contacts.push({ hand: 'handL', at: [0.36, 1.2, -0.02], from: feet._land - 0.55, to: feet._land }, { hand: 'handR', at: [-0.36, 1.2, -0.02], from: feet._land - 0.55, to: feet._land });
  const y0 = turn ? 90 : 0, pp = side => { const a = y0 * Math.PI / 180, d = side === 'L' ? 0.1 : -0.1, back = turn ? 0.14 : 0.18; return [+(d * Math.cos(a) - back * Math.sin(a)).toFixed(3), +(FZ - d * Math.sin(a) - back * Math.cos(a)).toFixed(3)]; };
  const plants = load === 'switch' ? [{ foot: 'L', pos: [0.1, -0.2], from: 0, to: 1.5, yaw: 0 }, { foot: 'L', pos: [0.1, -0.2], from: 1.5, to: 1.66, yaw: 0, heel: 0, heelTo: 0.12 }, { foot: 'R', pos: [-0.1, -0.2], from: 0, to: 0.5, yaw: 0 }]
    : [{ foot: 'L', pos: pp('L'), from: 0, to: 0.62, yaw: y0 }, { foot: 'R', pos: pp('R'), from: 0, to: 0.62, yaw: y0 },
    { foot: 'L', pos: pp('L'), from: 0.62, to: 0.8, yaw: y0, heel: 0, heelTo: 0.12 }, { foot: 'R', pos: pp('R'), from: 0.62, to: 0.8, yaw: y0, heel: 0, heelTo: 0.12 }];
  if (feet._set) plants.push({ foot: 'L', pos: [0.1, 0.1], from: feet._set, to: END, yaw: 0 }, { foot: 'R', pos: [-0.1, 0.1], from: feet._set, to: END, yaw: 0 });
  if (feet._land) plants.push({ foot: 'L', pos: [0.1, FZ], from: feet._land, to: END, yaw: 0 }, { foot: 'R', pos: [-0.1, FZ], from: feet._land, to: END, yaw: 0 });
  moments.unshift({ t: 0.3, label: 'Set', note: 'Bases squat with backs straight, hands cupped at waist height; the back spot holds the flyer\'s waist. Everything goes on counts.' });

  return {
    states: BK, events: { held, cradle: feet._cradle, set: feet._set, land: feet._land }, title, sport: 'Cheer', summary, duration: END, environment: FLOOR,
    figure: { pro, shirt: '#f4f4f0', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#c79a5b', bowColor: '#39ff6a', fists: false },
    keyframes: FK, plants, steps: steps.slice(0, 8), contacts: contacts.slice(0, 40), partners: [base('L'), base('R'), spot],
    moments: moments.sort((a, b) => a.t - b.t).slice(0, 12),
    camera: { target: [0, 1.9, 0], distance: 7.4, view: 'front', best: [4.6, 2.5, 5.6], bestTarget: [0, 1.85, 0], follow: false },
    sources: ['USASF Cheer Rules (level legality)', 'AACCA Cheerleading Safety Manual'],
  };
}
