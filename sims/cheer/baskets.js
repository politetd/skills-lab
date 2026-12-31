// Basket tosses: two bases with their hands locked into a basket, a back spot, and a flyer who rides the toss,
// hits a skill at the top and is caught in a cradle. Same frame and figures as stunts.js: the flyer faces +Z,
// base L on her left (+X), base R on her right, the back spot behind her.
//   skill: 'ride' | 'toe' | 'pike' | 'hurdler' | 'eagle' | 'kick' | 'x'   the shape at the top
//   twists: 0 | 1 | 2   whole twists after the skill (a kick full, a double full)
import { K, P, STAND, squatY, arcY } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { JUMP_SHAPES } from './jumps.js';
import { flowBasket } from './basket-flow.js';

const FZ = -0.02, LOAD = 0.5, ROOT = s => s + 0.94;
const tight = P(STAND, { hipL: [0, 2, 0], hipR: [0, 2, 0], ankleL: [-6, 0, 0], ankleR: [-6, 0, 0] });
const fArms = (sh, el = 0) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const onShoulders = fArms([76, 30, 0], 34), highV = fArms([18, 138, 0]), IN = fArms([40, 8, 0], 132);
const pike = P(tight, { pelvis: [-42, 0, 0], spine: [8, 0, 0], chest: [10, 0, 0], neck: [14, 0, 0], hipL: [72, 4, 0], hipR: [72, 4, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] });
const strip = j => { const o = { ...j }; delete o.pelvis; return o; };

// a kick: the right leg swings straight up past the face, the arms reach to it
const KICK = P({ spine: [4, 0, 0] }, { hipR: [160, 4, 0], kneeR: [0, 0, 0], ankleR: [-50, 0, 0], hipL: [-4, 2, 0], ankleL: [-40, 0, 0] }, fArms([150, 10, 0], 4));
const SKILL = {
  ride: { j: highV, label: 'Straight ride', note: 'The flyer rides the toss straight and tight with her arms in a high V, eyes forward. Learn this until it is boring before adding any skill.' },
  toe: { j: JUMP_SHAPES.toe(), label: 'Toe touch', note: 'At the very top she hits a toe touch, legs up to her arms with the chest up, then snaps the legs together before she drops.' },
  pike: { j: JUMP_SHAPES.pike(), label: 'Pike', note: 'At the top both legs lift together in front, straight and pointed, then snap back down to a straight body before the catch.' },
  hurdler: { j: JUMP_SHAPES.hurdler('L'), label: 'Hurdler', note: 'At the top she hits a front hurdler, then snaps the legs together before she starts to drop.' },
  eagle: { j: JUMP_SHAPES.eagle(), label: 'Spread eagle', note: 'At the top she spreads the legs in an X with the arms in a high V, then snaps back together.' },
  x: { j: JUMP_SHAPES.x(), label: 'X-out', note: 'At the top she opens arms and legs straight into an X, then pulls back together for the drop.' },
  kick: { j: KICK, label: 'Kick', note: 'At the top she kicks the right leg straight up past her face, the arms reaching to it, then whips the leg back down.' },
};

// bases [knee bend, arms]; the back spot uses the same states with a little less reach
const bArms = (sh, el) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const BS = { set: [70, bArms([30, 10, 0], 40)], load: [86, bArms([22, 10, 0], 30)], dip: [100, bArms([18, 10, 0], 26)], drive: [20, bArms([110, 10, 0], 10)],
  toss: [2, bArms([176, 8, 0], 2)], wait: [16, bArms([90, 20, 0], 20)], catch: [30, bArms([50, 30, 0], 40)], catch2: [52, bArms([40, 30, 0], 50)], end: [30, bArms([42, 30, 0], 48)] };
const SS = { set: [20, bArms([60, 22, 0], 50)], load: [36, bArms([56, 22, 0], 60)], dip: [60, bArms([46, 20, 0], 70)], drive: [12, bArms([120, 14, 0], 40)],
  toss: [2, bArms([172, 8, 0], 4)], wait: [14, bArms([100, 20, 0], 30)], catch: [24, bArms([90, 24, 0], 40)], catch2: [40, bArms([80, 24, 0], 50)], end: [26, bArms([82, 24, 0], 48)] };

export function basket({ skill = 'ride', twists = 0, pre = null, title = 'Basket toss', summary = '' } = {}) {
  const FK = [], BK = [], moments = []; let tw = 0;
  const fk = (t, yy, j) => { const pv = j.pelvis || [0, 0, 0]; FK.push(K(+t.toFixed(3), [0, +yy.toFixed(3), FZ], { ...j, pelvis: [pv[0], pv[1] + tw, pv[2]] })); };
  const bk = st => t => BK.push([+t.toFixed(3), st]);

  // 1. load: the flyer steps both feet into the bases' locked hands, hands on their shoulders
  fk(0, 0.95, P(tight, onShoulders)); bk('set')(0);
  fk(0.5, 0.95, P(tight, onShoulders)); bk('set')(0.5);
  fk(0.72, squatY(50), P(tight, { pelvis: [14, 0, 0], hipL: [40, 2, 0], hipR: [40, 2, 0], kneeL: [50, 0, 0], kneeR: [50, 0, 0], ankleL: [18, 0, 0], ankleR: [18, 0, 0] }, fArms([66, 34, 0], 60))); bk('load')(0.72);
  fk(0.98, ROOT(LOAD) - 0.04, P(tight, { hipL: [24, 2, 0], hipR: [24, 2, 0], kneeL: [36, 0, 0], kneeR: [36, 0, 0] }, onShoulders)); bk('load')(0.98);
  moments.push({ t: 0.98, label: 'Load', note: 'The two bases lock hands into a basket (each grabs their own wrist and the other base\'s wrist). The flyer steps both feet in, hands on their shoulders; the back spot holds her waist.' });
  // 2. dip and toss: all three sink together, then drive up through the legs and arms
  fk(1.24, ROOT(LOAD) - 0.24, P(tight, { pelvis: [10, 0, 0], hipL: [50, 2, 0], hipR: [50, 2, 0], kneeL: [70, 0, 0], kneeR: [70, 0, 0] }, onShoulders)); bk('dip')(1.24);
  fk(1.46, ROOT(LOAD) + 0.5, P(tight, fArms([20, 60, 0], 10))); bk('drive')(1.46);
  const tossT = 1.62, relY = ROOT(1.95), apexY = relY + 1.55, up = Math.sqrt(2 * (apexY - relY) / 9.81), apexT = tossT + up;
  const catchY = 1.18, catchT = +(apexT + Math.sqrt(2 * (apexY - catchY) / 9.81)).toFixed(3);
  fk(tossT, relY, P(tight, highV)); bk('toss')(tossT);
  moments.push({ t: 1.24, label: 'Dip', note: 'Everyone dips together on the count: bases sit into their legs with backs straight, the flyer bends her knees with weight up through her arms.' });
  moments.push({ t: tossT, label: 'Toss', note: 'Bases and back spot drive straight up through the legs and finish with arms locked overhead; the flyer pushes off their shoulders and stays tight. The height comes from the legs, not the arms.', key: true });
  const yUp = arcY(tossT, relY, 2 * apexT - tossT, relY), yDown = arcY(apexT, apexY, catchT, catchY);
  const Y = t => t <= apexT ? yUp(t) : Math.min(apexY, yDown(t) + 0.0);
  // ride up straight
  if (pre) { const P0 = SKILL[pre]; fk(tossT + up * 0.3, Y(tossT + up * 0.3), P(tight, highV)); fk(tossT + up * 0.55, Y(tossT + up * 0.55), P(tight, strip(P0.j))); fk(tossT + up * 0.75, Y(tossT + up * 0.75), P(tight, highV));
    moments.push({ t: tossT + up * 0.55, label: P0.label, note: 'On the way up she hits the first skill, then snaps tight again for the next one.', key: true }); }
  else fk(tossT + up * 0.5, Y(tossT + up * 0.5), P(tight, highV));
  bk('wait')(tossT + 0.3);
  // 3. the skill at the top
  const S = SKILL[skill] || SKILL.ride, hit = P(tight, strip(S.j));
  if (skill === 'ride') { fk(apexT, apexY, P(tight, highV)); fk(apexT + 0.18, Y(apexT + 0.18), P(tight, highV)); }
  else { fk(apexT - 0.12, Y(apexT - 0.12), hit); fk(apexT + 0.06, Y(apexT + 0.06), hit); fk(apexT + 0.2, Y(apexT + 0.2), P(tight, twists ? IN : highV)); }
  moments.push({ t: apexT, label: S.label, note: S.note, key: true });
  // 4. twists on the way down, arms wrapped in tight
  let t = apexT + 0.2;
  if (twists) { const t1 = catchT - 0.22, steps = 6 * twists; for (let i = 1; i <= steps; i++) { const ti = t + (t1 - t) * i / steps; tw += 360 / 6; fk(ti, Y(ti), P(tight, IN)); }
    moments.push({ t: (t + t1) / 2, label: twists === 2 ? 'Double twist' : 'Full twist', note: `She snaps her arms in and turns ${twists === 2 ? 'two full twists' : 'one full twist'} on the way down, spotting the front each time, and opens into the cradle.`, key: true }); }
  // 5. cradle: arms out, pike into a V as the bases catch under her back and legs
  fk(catchT - 0.06, Y(catchT - 0.06) , P(pike, fArms([60, 70, 0], 20))); fk(catchT, catchY, P(pike, fArms([62, 74, 0], 24)));
  fk(catchT + 0.22, 1.02, P(pike, { pelvis: [-40, 0, 0] }, fArms([64, 76, 0], 30)));
  bk('catch')(catchT); bk('catch2')(catchT + 0.22);
  moments.push({ t: catchT, label: 'Cradle', note: 'Bases catch under her back and thighs with soft knees; the back spot catches under the arms and protects the head and shoulders. The flyer stays tight in a V until she is set down.', key: true });
  const END = +(catchT + 1.2).toFixed(2);
  fk(END, 1.02, P(pike, { pelvis: [-40, 0, 0] }, fArms([64, 76, 0], 30))); bk('end')(END);
  moments.unshift({ t: 0.25, label: 'Set', note: 'Two bases face each other and lock hands; the back spot stands behind the flyer holding her waist. Every basket goes on counts so all three throw at once.' });

  const base = side => {
    const x = side === 'L' ? 0.42 : -0.42, yaw = side === 'L' ? -90 : 90;
    const keyframes = BK.map(([tt, st]) => { const [knee, a] = BS[st]; return K(tt, [x, squatY(knee) + 0.02, 0], P(STAND, { pelvis: [8, 0, 0], hipL: [knee * 0.8, 6, 0], hipR: [knee * 0.8, 6, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0] }, a, { neck: [-10, 0, 0] }), { yaw }); });
    const front = side === 'L' ? 'handL' : 'handR', back = side === 'L' ? 'handR' : 'handL';
    const contacts = [
      { hand: back, on: 'lead', joint: 'ankleL', off: [-0.1, -0.09, 0], from: 0.9, to: tossT }, { hand: front, on: 'lead', joint: 'ankleR', off: [0.1, -0.09, 0], from: 0.9, to: tossT },
      { hand: back, on: 'lead', joint: 'spine', off: [side === 'L' ? 0.05 : -0.05, -0.12, -0.06], from: catchT - 0.1, to: END }, { hand: front, on: 'lead', joint: side === 'L' ? 'kneeL' : 'kneeR', off: [0, -0.1, -0.14], from: catchT - 0.1, to: END }];
    return { role: side === 'L' ? 'Base (left)' : 'Base (right)', figure: { shirt: '#14233f', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: side === 'L' ? '#1f1510' : '#6b4527', bowColor: '#39ff6a' },
      keyframes, contacts,
      plants: [{ foot: 'L', pos: [x + (side === 'L' ? 0.04 : -0.04), side === 'L' ? 0.22 : -0.22], from: 0, to: END, yaw }, { foot: 'R', pos: [x + (side === 'L' ? 0.04 : -0.04), side === 'L' ? -0.22 : 0.22], from: 0, to: END, yaw }] };
  };
  const spot = { role: 'Back spot', figure: { shirt: '#39ff6a', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#2a1d14', bowColor: '#14233f' },
    keyframes: BK.map(([tt, st]) => { const [knee, a] = SS[st]; return K(tt, [0, squatY(knee) + 0.02, -0.56], P(STAND, { pelvis: [6, 0, 0], hipL: [knee * 0.8, 6, 0], hipR: [knee * 0.8, 6, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0] }, a, { neck: [-16, 0, 0] })); }),
    plants: [{ foot: 'L', pos: [0.17, -0.58], from: 0, to: END, yaw: 6 }, { foot: 'R', pos: [-0.17, -0.58], from: 0, to: END, yaw: -6 }],
    contacts: [{ hand: 'handL', on: 'lead', joint: 'pelvis', off: [0.13, 0.02, -0.1], from: 0, to: 1.46 }, { hand: 'handR', on: 'lead', joint: 'pelvis', off: [-0.13, 0.02, -0.1], from: 0, to: 1.46 },
      { hand: 'handL', on: 'lead', joint: 'shoulderL', off: [0.02, -0.08, -0.06], from: catchT - 0.1, to: END }, { hand: 'handR', on: 'lead', joint: 'shoulderR', off: [-0.02, -0.08, -0.06], from: catchT - 0.1, to: END }] };
  const contacts = [{ hand: 'handL', at: [0.36, 1.2, -0.02], from: 0, to: 1.46 }, { hand: 'handR', at: [-0.36, 1.2, -0.02], from: 0, to: 1.46 }];
  const plants = [{ foot: 'L', pos: [0.1, -0.2], from: 0, to: 0.6, yaw: 0 }, { foot: 'R', pos: [-0.1, -0.2], from: 0, to: 0.6, yaw: 0 }];
  const steps = ['L', 'R'].map(s => ({ foot: s, keys: [{ t: 0.6, pos: [s === 'L' ? 0.1 : -0.1, 0.02, -0.16], heel: 0.16 }, { t: 0.9, pos: [s === 'L' ? 0.08 : -0.08, LOAD, FZ], heel: 0.02 }, { t: 1.24, pos: [s === 'L' ? 0.08 : -0.08, LOAD - 0.24, FZ], heel: 0 }, { t: tossT - 0.02, pos: [s === 'L' ? 0.08 : -0.08, 1.95, FZ], heel: 0 }] }));
  return {
    title, sport: 'Cheer', summary, duration: END, environment: FLOOR,
    figure: { shirt: '#f4f4f0', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#c79a5b', bowColor: '#39ff6a', fists: false },
    keyframes: FK, plants, steps, contacts, partners: [base('L'), base('R'), spot],
    moments: moments.sort((a, b) => a.t - b.t).slice(0, 12),
    camera: { target: [0, 3, 0], distance: 11.5, view: 'front', best: [7, 3.4, 8.6], bestTarget: [0, 3, 0], follow: false },
    sources: ['USASF Cheer Rules (level legality of tosses)', 'AACCA Cheerleading Safety Manual'],
  };
}

const B = (o, title, summary) => () => flowBasket({ ...o, title, summary });
// Baskets by level, a guide based on USASF All Star rules (no tosses at Level 1). Each level includes the ones below it.
export const BASKETS = [
  { level: 2, id: 'straight-ride', name: 'Straight ride', spec: B({ skill: 'ride' }, 'Straight ride basket', 'The first basket: load, dip, toss, ride straight up in a high V and back down to a cradle. No skill at the top.') },
  { level: 3, id: 'toe-touch', name: 'Toe touch basket', spec: B({ skill: 'toe' }, 'Toe touch basket', 'A basket toss with one toe touch at the top, snapped closed before the drop to a cradle.') },
  { level: 3, id: 'pike', name: 'Pike basket', spec: B({ skill: 'pike' }, 'Pike basket', 'A basket toss with a pike at the top: both legs straight up in front, then snapped down before the cradle.') },
  { level: 3, id: 'hurdler', name: 'Hurdler basket', spec: B({ skill: 'hurdler' }, 'Hurdler basket', 'A basket toss with a front hurdler at the top.') },
  { level: 3, id: 'spread-eagle', name: 'Spread eagle basket', spec: B({ skill: 'eagle' }, 'Spread eagle basket', 'A basket toss with a spread eagle at the top.') },
  { level: 3, id: 'kick', name: 'Kick basket', spec: B({ skill: 'kick' }, 'Kick basket', 'A basket toss with one straight kick at the top, no twist.') },
  { level: 4, id: 'full', name: 'Full twist basket', spec: B({ skill: 'ride', twists: 1 }, 'Full twist basket', 'Ride the toss straight to the top, then wrap the arms in and turn one full twist on the way down to the cradle.') },
  { level: 4, id: 'kick-full', name: 'Kick full', spec: B({ skill: 'kick', twists: 1 }, 'Kick full basket', 'A kick at the top, then one full twist down to the cradle.') },
  { level: 4, id: 'toe-full', name: 'Toe touch full', spec: B({ skill: 'toe', twists: 1 }, 'Toe touch full basket', 'A toe touch at the top, then one full twist down.') },
  { level: 5, id: 'double', name: 'Double full basket', spec: B({ skill: 'ride', twists: 2 }, 'Double full basket', 'Ride to the top, then two full twists on the way down to the cradle.') },
  { level: 5, id: 'kick-double', name: 'Kick double', spec: B({ skill: 'kick', twists: 2 }, 'Kick double basket', 'A kick at the top, then two full twists down to the cradle.') },
  { level: 5, id: 'x-out', name: 'X-out basket', spec: B({ skill: 'x' }, 'X-out basket', 'The flyer opens into a straight X at the top of the toss, then pulls back together for the cradle.') },
  { level: 6, id: 'toe-kick-double', name: 'Toe touch kick double', spec: B({ skill: 'kick', twists: 2, pre: 'toe' }, 'Toe touch kick double', 'Elite combination: a toe touch on the way up, a kick at the top, then two full twists down.') },
  { level: 6, id: 'hurdler-double', name: 'Hurdler kick double', spec: B({ skill: 'kick', twists: 2, pre: 'hurdler' }, 'Hurdler kick double', 'Elite combination: a hurdler, a kick at the top and two full twists down to the cradle.') },
];
