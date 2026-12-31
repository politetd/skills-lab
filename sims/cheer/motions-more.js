// Every basic cheer motion on its own, plus transition combos: short full-body hits that fill the dead time while a
// team moves between sections. The combos are Cheer Society's own, built from common pieces (claps, level drops, lunges,
// big arm lines). Frame: the athlete faces +Z and their left is +X, so their right shows on the left from the front.
import { K, P, STAND } from './kit.js';
import { CHEER_MOTIONS } from './motions.js';

const BEAT = 0.5, SNAP = 0.1, T0 = 0.6; // 120 beats a minute; a whole-body hit takes a tenth of a second
const a = (sh, el = 0) => ({ sh, el });
const A = {
  side: a([-2, 6, 0], 6), highV: a([18, 138, 0]), lowV: a([14, 38, 0]), T: a([6, 90, 0]), brokenT: a([12, 86, 0], 146),
  up: a([8, 172, 0]), down: a([24, 6, 0]), dagger: a([-6, 10, 0], 152), hip: a([-14, 46, -40], 102), clasp: a([42, 14, -38], 118),
  front: a([90, 2, 0]), bow: a([10, 88, 0], 146), behind: a([-6, 158, 118], 130), lowClasp: a([34, -8, 0], 6), across: a([64, -34, 0], 10),
};
const arm = (l, r = l) => ({ shoulderL: l.sh, elbowL: [l.el, 0, 0], shoulderR: r.sh, elbowR: [r.el, 0, 0], wristL: [0, 0, 0], wristR: [0, 0, 0] });
const body = P(STAND, { hipL: [0, 2, 0], hipR: [0, 2, 0], neck: [-2, 0, 0], head: [-3, 0, 0] });
// Stances: hip height, side shift, forward shift, foot spots [x, z, turn-out], and the leg shape that points the knees.
const S = {
  stand: { y: 0.95, L: [0.09, 0, 4], R: [-0.09, 0, -4], j: {} },
  squat: { y: 0.6, L: [0.52, 0.02, 40], R: [-0.52, 0.02, -40], j: { hipL: [48, 48, 30], hipR: [48, 48, 30], kneeL: [78, 0, 0], kneeR: [78, 0, 0] } },
  wide: { y: 0.86, L: [0.36, 0, 14], R: [-0.36, 0, -14], j: { hipL: [0, 22, 8], hipR: [0, 22, 8], kneeL: [4, 0, 0], kneeR: [4, 0, 0] } },
  lungeL: { y: 0.76, x: 0.2, L: [0.52, 0.06, 40], R: [-0.46, -0.04, -10], j: { hipL: [38, 34, 30], kneeL: [62, 0, 0], hipR: [0, 36, 0], kneeR: [2, 0, 0] } },
  lungeR: { y: 0.76, x: -0.2, L: [0.46, -0.04, 10], R: [-0.52, 0.06, -40], j: { hipR: [38, 34, 30], kneeR: [62, 0, 0], hipL: [0, 36, 0], kneeL: [2, 0, 0] } },
  crouch: { y: 0.52, z: -0.1, L: [0.1, 0, 6], R: [-0.1, 0, -6], j: { hipL: [104, 4, 0], hipR: [104, 4, 0], kneeL: [112, 0, 0], kneeR: [112, 0, 0] } },
};
const same = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 1e-3);

/** counts: [{ n: count it lands on, s: stance, l, r: arms, j: extra joints, yaw, name, note }] -> a spec */
function build(title, summary, counts, { hold = 1.0, view, end } = {}) {
  const start = { n: null, s: S.stand, l: A.side, r: A.side, yaw: 0 }, list = counts.map(c => ({ s: S.stand, yaw: 0, ...c, r: c.r || c.l }));
  const at = c => +(T0 + (c.n - 1) * BEAT).toFixed(3), pose = c => P(body, c.s.j, arm(c.l, c.r), c.j || {});
  const root = c => { const y = (c.yaw || 0) * Math.PI / 180, x = c.s.x || 0, z = c.s.z || 0; return [x * Math.cos(y) + z * Math.sin(y), c.s.y, -x * Math.sin(y) + z * Math.cos(y)]; };
  const foot = (c, f) => { const [x, z, t] = c.s[f], y = (c.yaw || 0) * Math.PI / 180; return [x * Math.cos(y) + z * Math.sin(y), -x * Math.sin(y) + z * Math.cos(y), t + (c.yaw || 0)]; };
  const END = end || +(at(list[list.length - 1]) + hold).toFixed(2), kf = [K(0, root(start), pose(start), { yaw: 0 })], plants = [];
  list.forEach((c, i) => { const t = at(c), prev = i ? list[i - 1] : start; kf.push(K(t - SNAP, root(prev), pose(prev), { yaw: prev.yaw }), K(t, root(c), pose(c), { yaw: c.yaw })); });
  const last = list[list.length - 1]; kf.push(K(END, root(last), pose(last), { yaw: last.yaw }));
  for (const f of ['L', 'R']) { // a foot stays planted until a count that moves it, hops low, and lands on the hit
    let from = 0, spot = foot(start, f);
    for (const c of list) { const nx = foot(c, f); if (same(nx, spot)) continue; plants.push({ foot: f, pos: [spot[0], spot[1]], from, to: at(c) - SNAP, yaw: spot[2] }); from = at(c) - 0.01; spot = nx; }
    plants.push({ foot: f, pos: [spot[0], spot[1]], from, to: END, yaw: spot[2] });
  }
  return { ...CHEER_MOTIONS, title, summary, duration: END, keyframes: kf, plants, moments: list.filter(c => c.name).map(c => ({ t: +(at(c) + 0.1).toFixed(2), label: c.name.slice(0, 18), note: c.note, key: true })),
    camera: { target: [0, 1.15, 0], distance: 4.6, view: 'front', best: view || [1.5, 1.5, 4.2], bestTarget: [0, 1.1, 0] } };
}
const one = (id, name, l, r, note, cue) => ({ id, name, l, r, note, cues: cue, spec: build(name, note, [{ n: 1, l, r, name, note }, { n: 3, l: A.side, name: 'Clean', note: 'Snap back to clean: arms straight down, fists by the thighs. Leaving a motion is as sharp as hitting it.' }, { n: 5, l, r, name: 'Hit again', note }], { hold: 1.4 }) });

export const BASIC_MOTIONS = [
  one('high-v', 'High V', A.highV, A.highV, 'Both arms straight, up and out, a little in front of the ears so you can just see your fists.', ['Shoulders down', 'Elbows locked', 'Fists where you can see them']),
  one('low-v', 'Low V', A.lowV, A.lowV, 'The high V turned upside down: straight arms, down and out, a touch in front of the body.', ['Elbows locked', 'Not too close to the legs', 'Chest up']),
  one('t', 'T', A.T, A.T, 'Arms straight out at shoulder height, a few degrees in front of the body line.', ['Level with the shoulders', 'Slightly forward', 'Shoulders down']),
  one('broken-t', 'Broken T', A.brokenT, A.brokenT, 'Elbows up at shoulder height, fists pulled in to the front of the shoulders.', ['Elbows stay up', 'Forearms level', 'Wrists straight']),
  one('touchdown', 'Touchdown', A.up, A.up, 'Both arms straight up beside the ears, fists shoulder width apart.', ['Arms by the ears', 'Reach without shrugging', 'Fists face each other']),
  one('low-touchdown', 'Low touchdown', A.down, A.down, 'Both arms punched straight down in front of the thighs, shoulder width apart.', ['Punch down, do not drop', 'Elbows locked', 'Chest up']),
  one('daggers', 'Daggers', A.dagger, A.dagger, 'Elbows tight to the ribs, fists in front of the shoulders.', ['Elbows in', 'Fists at the shoulders', 'Tall chest']),
  one('hips', 'Hands on hips', A.hip, A.hip, 'Fists on the hips with the elbows straight out to the sides.', ['Fists, not flat hands', 'Elbows out, not back', 'Stand tall']),
  one('punch-right', 'Right punch', A.hip, A.up, 'The right arm punches straight up beside the ear while the left fist hits the hip.', ['Up arm by the ear', 'Hip fist hits at the same time', 'Hips stay square']),
  one('punch-left', 'Left punch', A.up, A.hip, 'The left arm punches straight up beside the ear while the right fist hits the hip.', ['Up arm by the ear', 'Hip fist hits at the same time', 'Hips stay square']),
  one('right-diagonal', 'Right diagonal', A.lowV, A.highV, 'One straight line from the right fist, up high, to the left fist, down low.', ['One long line', 'Both elbows locked', 'Chest faces front']),
  one('left-diagonal', 'Left diagonal', A.highV, A.lowV, 'One straight line from the left fist, up high, to the right fist, down low.', ['One long line', 'Both elbows locked', 'Chest faces front']),
  one('right-l', 'Right L', A.up, A.T, 'The right arm out to the side like a T, the left arm straight up.', ['T arm level', 'Up arm by the ear', 'Hit both together']),
  one('left-l', 'Left L', A.T, A.up, 'The left arm out to the side like a T, the right arm straight up.', ['T arm level', 'Up arm by the ear', 'Hit both together']),
  one('bow-right', 'Right bow & arrow', A.bow, A.T, 'The right arm shoots out straight at shoulder height while the left elbow pulls back level, like drawing a bow.', ['Bent elbow stays up', 'Straight arm level', 'Pull, do not push']),
  one('clasp', 'Clasp', A.clasp, A.clasp, 'Hands together under the chin with the elbows down. Clasp is quieter and faster than an open clap.', ['Hands at the chin', 'Elbows down and in', 'Quick and quiet']),
];

const contract = { spine: [24, 0, 0], chest: [18, 0, 0], neck: [18, 0, 0], head: [10, 0, 0] };
const combo = (id, name, use, cues, summary, counts, o) => ({ id, name, use, cues, spec: build(name, summary, counts, o) });
export const TRANSITIONS = [
  combo('squat-pump', 'Squat pump', '5 counts, in place', ['Drop straight down, chest tall', 'Knees push out over the toes', 'Arms stay by the ears'], 'A clasp, a drop into a wide squat with the arms punched up, a pull and a second punch, then clean. A big level change that reads from the back row.', [
    { n: 1, l: A.clasp, name: '1 Clasp', note: 'Hands under the chin, feet together, eyes on the judges.' },
    { n: 2, s: S.squat, l: A.up, name: '2 Drop and punch', note: 'Jump the feet out and sit straight down while the arms punch up. Knees go out over the toes and the chest stays tall.' },
    { n: 3, s: S.squat, l: A.dagger, name: '3 Pull', note: 'Pull the fists to the shoulders and stay low. Do not bounce up.' },
    { n: 4, s: S.squat, l: A.up, name: '4 Punch', note: 'Punch back up from the same low squat and freeze.' },
    { n: 5, l: A.side, name: '5 Clean', note: 'Feet snap together, arms straight down. Ready to walk to the next spot.' }]),
  combo('lunge-lift', 'Lunge and lift', '5 counts, side lunge', ['Make the low part really low', 'Head comes up last', 'Lock the back leg'], 'A side lunge rounds down low, then opens up to a high V and slices to a T. The small shape first makes the big one look bigger.', [
    { n: 1, s: S.lungeL, l: A.down, r: A.across, j: contract, name: '1 Low', note: 'Step out to a lunge, round over the front knee and look at the floor. Make yourself small.' },
    { n: 2, s: S.lungeL, l: A.highV, name: '2 Lift', note: 'Open up all at once: chest, eyes and arms hit the high V together.' },
    { n: 3, s: S.lungeL, l: A.T, name: '3 Slice', note: 'Straight arms slice down to a T. Stop them level with the shoulders.' },
    { n: 4, s: S.lungeL, l: A.brokenT, name: '4 Snap in', note: 'Fists snap in to the shoulders with the elbows still up.' },
    { n: 5, l: A.side, name: '5 Clean', note: 'Push off the bent leg and close the feet.' }]),
  combo('one-by-one', 'One by one', '6 counts, in place or walking', ['Each arm hits its own count', 'The other arm does not move', 'Save the smile for the open'], 'One arm goes behind the head, then the other, then both throw open. It is easy to do while walking to a new spot.', [
    { n: 1, l: A.side, r: A.behind, name: '1 Right', note: 'The right hand goes behind the head with the elbow up and out. The left arm stays dead still.' },
    { n: 2, l: A.behind, name: '2 Left', note: 'The left hand joins it. Elbows wide, chest up.' },
    { n: 3, s: S.wide, l: A.highV, name: '3 Open', note: 'Feet jump apart as both arms throw open to a high V.' },
    { n: 4, s: S.wide, l: A.lowV, name: '4 Drop', note: 'Straight arms slice down to a low V.' },
    { n: 5, s: S.wide, l: A.hip, name: '5 Hips', note: 'Fists hit the hips. Hold it and sell it.' },
    { n: 6, l: A.side, name: '6 Clean', note: 'Feet together, arms down.' }]),
  combo('drop-pop', 'Drop and pop', '5 counts, in place', ['Heels can lift in the crouch', 'Pop straight up, not forward', 'Eyes up on the hit'], 'Everyone disappears into a crouch, then pops up to a touchdown. Do it in two groups, one count apart, for a ripple.', [
    { n: 1, s: S.crouch, l: A.lowClasp, j: { spine: [14, 0, 0], chest: [12, 0, 0], neck: [16, 0, 0], head: [8, 0, 0] }, name: '1 Drop', note: 'Bend the knees and drop low with the hands together and the head down.' },
    { n: 2, l: A.up, name: '2 Pop', note: 'Shoot straight up to a touchdown. The eyes and arms arrive together.' },
    { n: 3, s: S.wide, l: A.T, name: '3 Out', note: 'Feet jump apart as the arms slice to a T.' },
    { n: 4, s: S.wide, l: A.dagger, name: '4 In', note: 'Fists snap to the shoulders, elbows tight.' },
    { n: 5, l: A.side, name: '5 Clean', note: 'Feet together, arms down.' }], { view: [2.2, 1.4, 3.8] }),
  combo('switch', 'Diagonal switch', '6 counts, side to side', ['Lines stay long', 'Hips switch with the arms', 'Same height on both lunges'], 'A diagonal in one lunge, a pull through the middle, and the same diagonal the other way. Split the team so half start left and half start right.', [
    { n: 1, s: S.lungeL, l: A.highV, r: A.lowV, name: '1 Left', note: 'Lunge left with the left arm high and the right arm low: one long line.' },
    { n: 2, s: S.wide, l: A.dagger, name: '2 Pull', note: 'Pull through the middle, fists to the shoulders.' },
    { n: 3, s: S.lungeR, l: A.lowV, r: A.highV, name: '3 Right', note: 'The same line the other way. Match the depth of the first lunge.' },
    { n: 4, s: S.wide, l: A.brokenT, name: '4 Snap in', note: 'Back to the middle with the elbows up.' },
    { n: 5, s: S.wide, l: A.T, name: '5 Open', note: 'Fists shoot out to a T.' },
    { n: 6, l: A.side, name: '6 Clean', note: 'Feet together, arms down.' }]),
  combo('turn-look', 'Turn and look', '5 counts, good for moving left or right', ['Turn the whole body, feet too', 'The head snaps before the body', 'Do not lose the elbows'], 'A clasp, a quarter turn with fists on the hips, a look to the front, then a turn back that hits a punch. It hides a change of direction.', [
    { n: 1, l: A.clasp, name: '1 Clasp', note: 'Hands under the chin, facing front.' },
    { n: 2, yaw: 80, l: A.hip, name: '2 Turn', note: 'Feet and body turn a quarter to the left together as the fists hit the hips.' },
    { n: 3, yaw: 80, l: A.hip, j: { neck: [-2, -34, 0], head: [-3, -38, 0] }, name: '3 Look', note: 'Only the head moves: snap the eyes to the judges.' },
    { n: 4, s: S.wide, l: A.hip, r: A.up, name: '4 Punch', note: 'Turn back to the front, feet apart, and punch the right arm up.' },
    { n: 5, l: A.side, name: '5 Clean', note: 'Feet together, arms down.' }]),
];

// ---- build your own 8-count: up to eight picks, one per count; a count left empty holds the motion before it ----
export const COMBO_MOTIONS = [...BASIC_MOTIONS.map(({ id, name, l, r, note }) => ({ id, name, l, r, note })),
  { id: 'behind', name: 'Hands behind head', l: A.behind, r: A.behind, note: 'Hands behind the head with the elbows wide and the chest up.' },
  { id: 'clean', name: 'Clean', l: A.side, r: A.side, note: 'Arms straight down, fists by the thighs. Snap to it like any other motion.' }];
export const COMBO_FEET = [{ id: 'stand', name: 'Together' }, { id: 'wide', name: 'Apart' }, { id: 'lungeL', name: 'Lunge left' }, { id: 'lungeR', name: 'Lunge right' }, { id: 'squat', name: 'Squat' }];
export const comboTime = n => +(T0 + (n - 1) * BEAT).toFixed(3);
export const COMBO_END = +(comboTime(8) + 1).toFixed(2);
export function validCombo(v) { return Array.isArray(v) && v.length === 8 && v.every(x => x === null || (Array.isArray(x) && COMBO_MOTIONS.some(m => m.id === x[0]) && COMBO_FEET.some(f => f.id === x[1]))); }
/** picks: eight entries, each null (hold) or [motion id, feet id] */
export function composeCombo(picks) {
  const counts = [];
  picks.forEach((p, i) => { if (!p) return; const m = COMBO_MOTIONS.find(x => x.id === p[0]), f = COMBO_FEET.find(x => x.id === p[1]); counts.push({ n: i + 1, s: S[p[1]], l: m.l, r: m.r, name: `${i + 1} ${m.name}`, note: m.note + (p[1] === 'stand' ? '' : ` Feet: ${f.name.toLowerCase()}.`) }); });
  const names = counts.map(c => c.name.slice(2).toLowerCase());
  return build('My 8-count', counts.length ? `Your own 8-count: ${names.join(', ')}. Counts you leave empty hold the motion before them.` : 'Pick a count and a motion to start building.', counts.length ? counts : [{ n: 1, l: A.side }], { end: COMBO_END });
}
