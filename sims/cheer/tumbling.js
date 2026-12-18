// Level 1-3 tumbling skills that aren't part of a back-going pass: rolls, handstand, cartwheel, aerial,
// front walkover, front handspring and punch front. The athlete faces +Z at the start; front skills travel +Z.
import { K, P, arcY } from './kit.js';
import { FLOOR } from './toe-touch.js';
import { CHEER_FIG, arms, legs, base } from './drills-bhs.js';

const UP = arms([176, 4, 0]);
const stand = (t, z = 0, extra = {}, yaw = 0) => K(t, [0, 0.95, z], P(base, UP, extra), { yaw });
const feet = (z, from, to, extra = {}) => [{ foot: 'L', pos: [0.08, z], from, to, yaw: 2, ...extra }, { foot: 'R', pos: [-0.08, z], from, to, yaw: -2, ...extra }];
const hand = (side, x, z, from, to) => ({ hand: side === 'L' ? 'handL' : 'handR', at: [x, 0, z], from, to });
const skill = (o) => ({ sport: 'Cheer', environment: FLOOR, figure: CHEER_FIG, camera: { target: [0, 0.8, 0.5], distance: 5.2, view: 'side', best: [4.0, 1.6, 2.6], bestTarget: [0, 0.7, 0.6], follow: false }, ...o });
const lunge = (z, pel = 8, extra = {}) => P(base, { pelvis: [pel, 0, 0], hipL: [50, 2, 0], kneeL: [56, 0, 0], hipR: [-24, 2, 0], kneeR: [4, 0, 0] }, UP, extra);

// ---------- forward roll ----------
export const FORWARD_ROLL = skill({
  title: 'Forward roll', duration: 3.0,
  summary: 'From standing, squat and reach the hands to the floor, tuck the chin to the chest and roll over the round of the back, then come up to the feet without using the hands.',
  keyframes: [
    stand(0), stand(0.4),
    K(0.8, [0, 0.5, 0.02], P(base, { pelvis: [62, 0, 0], neck: [10, 0, 0] }, legs(110, 128, 30), arms([96, 6, 0], 6))),
    K(1.05, [0, 0.62, 0.26], P(base, { pelvis: [150, 0, 0], spine: [26, 0, 0], chest: [20, 0, 0], neck: [40, 0, 0] }, legs(96, 70, -10), arms([150, 10, 0], 80))),
    K(1.3, [0, 0.26, 0.55], P(base, { pelvis: [230, 0, 0], spine: [24, 0, 0], chest: [18, 0, 0], neck: [30, 0, 0] }, legs(120, 140, -20), arms([60, 10, 0], 40))),
    K(1.55, [0, 0.3, 0.82], P(base, { pelvis: [300, 0, 0], spine: [20, 0, 0], neck: [20, 0, 0] }, legs(130, 145, 30), arms([90, 8, 0], 6))),
    K(1.8, [0, 0.52, 0.95], P(base, { pelvis: [392, 0, 0], neck: [-6, 0, 0] }, legs(110, 124, 32), arms([90, 8, 0], 6))),
    K(2.35, [0, 0.95, 1.0], P(base, { pelvis: [360, 0, 0] }, UP)), K(3.0, [0, 0.95, 1.0], P(base, { pelvis: [360, 0, 0] }, UP)),
  ],
  plants: [...feet(0, 0, 1.0, { heel: 0, heelTo: 0.1 }), ...feet(1.06, 1.72, 3.0)],
  contacts: [hand('L', 0.17, 0.42, 0.76, 1.12), hand('R', -0.17, 0.42, 0.76, 1.12)],
  moments: [
    { t: 0.8, label: 'Reach', note: 'Squat and put the hands flat on the floor in front of the feet, shoulder width apart.' },
    { t: 1.05, label: 'Tuck', note: 'Chin to chest and push the hips up: the back of the head barely touches, the roll goes over the rounded back.', key: true },
    { t: 1.8, label: 'Up', note: 'Stay tucked, reach the arms forward and come up to the feet without pushing off the floor.', key: true },
  ],
});

// ---------- backward roll ----------
export const BACKWARD_ROLL = skill({
  title: 'Backward roll', duration: 3.0,
  summary: 'Sit back into a tuck, roll onto the back with the hands by the ears, push the floor away as the hips go over, and land on the feet in a squat.',
  keyframes: [
    stand(0), K(0.4, [0, 0.95, 0], P(base, arms([90, 6, 0], 4))),
    K(0.85, [0, 0.42, -0.08], P(base, { pelvis: [20, 0, 0], neck: [10, 0, 0] }, legs(120, 140, 40), arms([90, 6, 0], 4))),
    K(1.05, [0, 0.2, -0.26], P(base, { pelvis: [-34, 0, 0], spine: [20, 0, 0], neck: [24, 0, 0] }, legs(130, 140, 10), arms([170, 30, 0], 140))),
    K(1.3, [0, 0.24, -0.46], P(base, { pelvis: [-130, 0, 0], spine: [24, 0, 0], neck: [34, 0, 0] }, legs(130, 140, -10), arms([170, 30, 0], 140))),
    K(1.55, [0, 0.42, -0.76], P(base, { pelvis: [-224, 0, 0], spine: [22, 0, 0], neck: [30, 0, 0] }, legs(110, 120, -10), arms([176, 20, 0], 40))),
    K(1.8, [0, 0.44, -1.06], P(base, { pelvis: [-316, 0, 0], neck: [6, 0, 0] }, legs(110, 124, 30), arms([170, 10, 0], 6))),
    K(2.3, [0, 0.95, -1.12], P(base, { pelvis: [-360, 0, 0] }, UP)), K(3.0, [0, 0.95, -1.12], P(base, { pelvis: [-360, 0, 0] }, UP)),
  ],
  plants: [...feet(0, 0, 0.98), ...feet(-1.18, 1.74, 3.0)],
  contacts: [hand('L', 0.15, -0.8, 1.34, 1.66), hand('R', -0.15, -0.8, 1.34, 1.66)],
  moments: [
    { t: 1.05, label: 'Sit back', note: 'Sit close to the heels and roll back in a tight ball, hands already by the ears with palms up.' },
    { t: 1.45, label: 'Push', note: 'As the hips come over the head, push the floor away with both hands so the head and neck stay free.', key: true },
    { t: 1.8, label: 'Feet', note: 'Land on the feet in a squat, then stand up tall.', key: true },
  ],
});

// ---------- handstand ----------
const HZ = 0.8;
export const HANDSTAND = skill({
  title: 'Handstand', duration: 5.4,
  summary: 'Lunge, reach long, kick up to a straight handstand with the shoulders pushed tall, hold, then step down one leg at a time.',
  keyframes: [
    stand(0), stand(0.3),
    K(0.6, [0, 0.86, 0.22], P(base, { pelvis: [8, 0, 0], hipL: [50, 2, 0], kneeL: [56, 0, 0], hipR: [-24, 2, 0], kneeR: [4, 0, 0] }, UP)),
    K(0.82, [0, 0.92, 0.42], P(base, { pelvis: [78, 0, 0], hipL: [26, 2, 0], kneeL: [10, 0, 0], hipR: [-36, 2, 0] }, arms([180, 4, 0]))),
    K(1.0, [0, 1.1, 0.68], P(base, { pelvis: [150, 0, 0], hipL: [20, 2, 0], hipR: [-16, 2, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([182, 4, 0]))),
    K(1.2, [0, 1.15, HZ - 0.02], P(base, { pelvis: [182, 0, 0] }, legs(0, 0, -40, 3), arms([180, 4, 0]))),
    K(3.8, [0, 1.15, HZ - 0.02], P(base, { pelvis: [182, 0, 0] }, legs(0, 0, -40, 3), arms([180, 4, 0]))),
    K(4.05, [0, 1.06, 0.62], P(base, { pelvis: [140, 0, 0], hipL: [-30, 2, 0], hipR: [40, 2, 0], ankleL: [-40, 0, 0] }, arms([180, 4, 0]))),
    K(4.35, [0, 0.86, 0.34], P(base, { pelvis: [30, 0, 0], hipL: [-20, 2, 0], hipR: [50, 2, 0], kneeR: [30, 0, 0] }, arms([176, 4, 0]))),
    K(4.8, [0, 0.95, 0.3], P(base, UP)), K(5.4, [0, 0.95, 0.3], P(base, UP)),
  ],
  plants: [{ foot: 'L', pos: [0.08, 0.48], from: 0.5, to: 0.86, yaw: 2 }, { foot: 'R', pos: [-0.08, 0], from: 0, to: 0.74, yaw: -2 }, { foot: 'L', pos: [0.08, 0], from: 0, to: 0.42, yaw: 2 }, { foot: 'R', pos: [-0.08, 0.32], from: 4.3, to: 5.4, yaw: -2 }, { foot: 'L', pos: [0.08, 0.3], from: 4.5, to: 5.4, yaw: 2 }],
  contacts: [hand('L', 0.17, HZ, 0.96, 4.1), hand('R', -0.17, HZ, 0.96, 4.1)],
  moments: [
    { t: 0.6, label: 'Lunge', note: 'Arms by the ears, front knee bent, back leg straight.' },
    { t: 2.4, label: 'Hold', note: 'Push the floor away so the shoulders are by the ears; ribs in, glutes tight, legs together and pointed. One straight line from hands to toes.', key: true },
    { t: 4.3, label: 'Step down', note: 'Split the legs and step down one foot at a time back into the lunge.' },
  ],
});

// ---------- cartwheel and aerial: the body turns side-on and rolls about the line of travel ----------
function cart(aerial) {
  const s = aerial ? 0.78 : 1, lift = aerial ? 0.22 : 0, t = x => +(0.5 + (x - 0.5) * s).toFixed(3);
  const wide = (roll, y, z, extra = {}) => P(base, { pelvis: [0, 0, roll], hipL: [0, 44, 0], hipR: [0, 44, 0], ankleL: [-30, 0, 0], ankleR: [-30, 0, 0] }, aerial ? arms([20, 80, 0], 20) : arms([176, 30, 0]), extra);
  const keys = [
    stand(0), stand(0.3),
    K(0.5, [0, 0.86, 0.3], P(base, { pelvis: [8, 0, 0], hipR: [50, 2, 0], kneeR: [56, 0, 0], hipL: [-24, 2, 0], kneeL: [4, 0, 0] }, UP)),
    K(t(0.72), [0, 0.95, 0.6], wide(-40, 0, 0), { yaw: 90 }),
    K(t(0.9), [0, 1.0 + lift, 0.84], wide(-100), { yaw: 90 }),
    K(t(1.08), [0, 1.1 + lift, 1.08], wide(-180), { yaw: 90 }),
    K(t(1.26), [0, 1.0 + lift * 0.6, 1.32], wide(-260), { yaw: 90 }),
    K(t(1.46), [0, 0.88, 1.58], P(base, { pelvis: [0, 0, -330], hipL: [0, 30, 0], hipR: [0, 20, 0], kneeL: [20, 0, 0] }, arms([176, 60, 0])), { yaw: 90 }),
    K(t(1.8), [0, 0.95, 1.72], P(base, { pelvis: [0, 0, -360] }, arms([10, 90, 0]), { hipL: [0, 14, 0], hipR: [0, 14, 0] }), { yaw: 90 }),
    K(t(1.8) + 0.6, [0, 0.95, 1.72], P(base, { pelvis: [0, 0, -360] }, arms([10, 90, 0]), { hipL: [0, 14, 0], hipR: [0, 14, 0] }), { yaw: 90 }),
  ];
  return skill({
    title: aerial ? 'Aerial' : 'Cartwheel', duration: +(t(1.8) + 0.6).toFixed(2),
    summary: aerial ? 'A cartwheel with no hands: a strong lunge and a hard kick of the back leg, chest staying up as the legs pass overhead in a wide straddle, landing one foot at a time.' : 'Lunge, reach long, place the hands one after the other on a straight line, legs straight and wide passing over the top, and land one foot at a time facing the side.',
    keyframes: keys,
    plants: [{ foot: 'L', pos: [0.08, 0], from: 0, to: t(0.72), yaw: 2, heel: 0, heelTo: 0.15 }, { foot: 'R', pos: [-0.08, 0.3], from: 0.4, to: t(0.86), yaw: 20 },
      { foot: 'L', pos: [0, 1.5], from: t(1.4), to: t(1.8) + 0.6, yaw: 90 }, { foot: 'R', pos: [0, 1.88], from: t(1.62), to: t(1.8) + 0.6, yaw: 90 }],
    contacts: aerial ? [] : [hand('R', 0, 0.86, t(0.86), t(1.14)), hand('L', 0, 1.22, t(1.0), t(1.28))],
    moments: aerial ? [
      { t: 0.5, label: 'Lunge', note: 'A long, strong lunge: the power for an aerial comes from the front leg pushing and the back leg kicking.' },
      { t: t(1.08), label: 'Over', note: 'No hands: chest stays up and the legs whip over in a wide straddle.', key: true },
      { t: t(1.46), label: 'Land', note: 'First foot lands under the hips, then the second: finish tall.', key: true },
    ] : [
      { t: 0.5, label: 'Lunge', note: 'Arms by the ears, step into a lunge on the lead leg.' },
      { t: t(1.08), label: 'Over the top', note: 'Hand, hand, foot, foot on one straight line. Legs straight and wide, hips stacked over the shoulders.', key: true },
      { t: t(1.8), label: 'Finish', note: 'Land one foot then the other, facing the side, arms in a T.', key: true },
    ],
    camera: { target: [0, 0.9, 0.9], distance: 5.2, view: 'front', best: [2.2, 1.6, 4.6], bestTarget: [0, 0.8, 0.9], follow: false },
  });
}
export const CARTWHEEL = cart(false), AERIAL = cart(true);

// ---------- front walkover ----------
export const FRONT_WALKOVER = skill({
  title: 'Front walkover', duration: 3.2,
  summary: 'Lunge, kick through a split handstand, keep the shoulders pushed over the hands while the back arches and the lead foot reaches for the floor, then stand up through the hips into a lunge.',
  keyframes: [
    stand(0), stand(0.3),
    K(0.6, [0, 0.86, 0.22], lunge()),
    K(0.82, [0, 0.92, 0.42], P(base, { pelvis: [78, 0, 0], hipL: [26, 2, 0], kneeL: [10, 0, 0], hipR: [-40, 2, 0] }, arms([180, 4, 0]))),
    K(1.02, [0, 1.1, 0.66], P(base, { pelvis: [150, 0, 0], hipL: [30, 2, 0], hipR: [-60, 2, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([182, 4, 0]))),
    K(1.22, [0, 1.12, 0.8], P(base, { pelvis: [184, 0, 0], hipL: [50, 2, 0], hipR: [-80, 2, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([180, 4, 0]))),
    K(1.46, [0, 0.98, 0.98], P(base, { pelvis: [236, 0, 0], spine: [-18, 0, 0], chest: [-20, 0, 0], neck: [-20, 0, 0], hipL: [60, 2, 0], hipR: [-70, 2, 0], ankleL: [-40, 0, 0] }, arms([176, 4, 0]))),
    K(1.66, [0, 0.86, 1.12], P(base, { pelvis: [282, 0, 0], spine: [-16, 0, 0], chest: [-18, 0, 0], neck: [-18, 0, 0], hipL: [70, 2, 0], hipR: [-50, 2, 0], kneeR: [10, 0, 0] }, arms([176, 4, 0]))),
    K(1.96, [0, 0.86, 1.24], P(base, { pelvis: [340, 0, 0], spine: [-6, 0, 0], hipL: [-36, 2, 0], hipR: [14, 2, 0], kneeR: [30, 0, 0] }, UP)),
    K(2.45, [0, 0.95, 1.36], P(base, { pelvis: [360, 0, 0] }, UP)), K(3.2, [0, 0.95, 1.36], P(base, { pelvis: [360, 0, 0] }, UP)),
  ],
  plants: [{ foot: 'R', pos: [-0.08, 0], from: 0, to: 0.76, yaw: -2 }, { foot: 'L', pos: [0.08, 0], from: 0, to: 0.42, yaw: 2 }, { foot: 'L', pos: [0.08, 0.48], from: 0.5, to: 0.9, yaw: 2 },
    { foot: 'R', pos: [-0.08, 1.38], from: 1.62, to: 3.2, yaw: -2 }, { foot: 'L', pos: [0.08, 1.38], from: 2.3, to: 3.2, yaw: 2 }],
  contacts: [hand('L', 0.17, HZ, 0.96, 1.72), hand('R', -0.17, HZ, 0.96, 1.72)],
  moments: [
    { t: 0.6, label: 'Lunge', note: 'Arms by the ears, long lunge.' },
    { t: 1.22, label: 'Split handstand', note: 'Pass through a split handstand with straight arms; the kicking leg leads over.', key: true },
    { t: 1.66, label: 'Lead foot down', note: 'Shoulders stay pushed over the hands while the back arches and the lead foot reaches for the floor close to the hands.', key: true },
    { t: 1.96, label: 'Stand up', note: 'Drive the hips forward and come up with the arms by the ears, finishing in a lunge.' },
  ],
});

// ---------- front handspring ----------
const FH = { off: 1.12, land: 1.5 }, fy = arcY(FH.off, 1.08, FH.land, 0.9);
export const FRONT_HANDSPRING = skill({
  title: 'Front handspring', duration: 2.9,
  summary: 'A hurdle or lunge into a fast block off the hands, flying over with a straight body and an open shoulder angle, landing on both feet with the chest up.',
  keyframes: [
    stand(0), stand(0.3),
    K(0.62, [0, 0.86, 0.24], lunge(10)),
    K(0.84, [0, 0.9, 0.46], P(base, { pelvis: [80, 0, 0], hipL: [24, 2, 0], kneeL: [10, 0, 0], hipR: [-44, 2, 0] }, arms([180, 4, 0]))),
    K(1.0, [0, 1.06, 0.7], P(base, { pelvis: [150, 0, 0], hipL: [10, 2, 0], hipR: [-20, 2, 0], ankleL: [-40, 0, 0], ankleR: [-40, 0, 0] }, arms([182, 4, 0]))),
    K(FH.off, [0, 1.12, 0.86], P(base, { pelvis: [192, 0, 0], spine: [-6, 0, 0] }, legs(-6, 0, -40), arms([180, 4, 0]))),
    K(1.3, [0, fy(1.3) + 0.1, 1.24], P(base, { pelvis: [262, 0, 0], spine: [-10, 0, 0], chest: [-10, 0, 0], neck: [-10, 0, 0] }, legs(-4, 0, -40), arms([176, 4, 0]))),
    K(FH.land, [0, 0.9, 1.6], P(base, { pelvis: [330, 0, 0], spine: [-12, 0, 0], neck: [-8, 0, 0] }, legs(16, 20, 10), arms([170, 4, 0]))),
    K(FH.land + 0.14, [0, 0.76, 1.64], P(base, { pelvis: [350, 0, 0] }, legs(50, 64, 22), arms([170, 4, 0]))),
    K(2.3, [0, 0.95, 1.64], P(base, { pelvis: [360, 0, 0] }, UP)), K(2.9, [0, 0.95, 1.64], P(base, { pelvis: [360, 0, 0] }, UP)),
  ],
  plants: [{ foot: 'R', pos: [-0.08, 0], from: 0, to: 0.78, yaw: -2 }, { foot: 'L', pos: [0.08, 0], from: 0, to: 0.42, yaw: 2 }, { foot: 'L', pos: [0.08, 0.48], from: 0.5, to: 0.94, yaw: 2 }, ...feet(1.66, FH.land, 2.9)],
  contacts: [hand('L', 0.17, 0.86, 0.96, FH.off), hand('R', -0.17, 0.86, 0.96, FH.off)],
  moments: [
    { t: 0.62, label: 'Lunge', note: 'Arms by the ears in a long lunge (or out of a hurdle).' },
    { t: 1.04, label: 'Block', note: 'Hands hit the floor with straight arms and the shoulders push hard: the block, not the legs, sends the body over.', key: true },
    { t: 1.3, label: 'Flight', note: 'Straight body, arms stay by the ears, legs together.', key: true },
    { t: FH.land, label: 'Land', note: 'Both feet together, chest up, arms by the ears.' },
  ],
});

// ---------- punch front ----------
const PF = { off: 0.72, rise: 0.56 }; PF.land = PF.off + Math.sqrt(2 * PF.rise / 9.81) + Math.sqrt(2 * (1.02 + PF.rise - 0.88) / 9.81);
const py = arcY(PF.off, 1.02, PF.land, 0.88), pat = u => PF.off + (PF.land - PF.off) * u, tuckF = p => P(base, { pelvis: [p, 0, 0], spine: [12, 0, 0], chest: [10, 0, 0], neck: [14, 0, 0] }, legs(128, 140, -30, 8), arms([60, 14, 0], 70));
export const PUNCH_FRONT = skill({
  title: 'Punch front', duration: +(PF.land + 1.1).toFixed(2),
  summary: 'From a hurdle, a two-foot punch off the floor with the arms swinging up, a high front tuck with the knees pulled in, and a landing on both feet with the chest up.',
  keyframes: [
    stand(0), stand(0.25),
    K(0.5, [0, 0.8, 0.04], P(base, { pelvis: [6, 0, 0] }, legs(40, 50, 14), arms([-30, 8, 0], 4))),
    K(0.62, [0, 0.82, 0.08], P(base, { pelvis: [-2, 0, 0] }, legs(30, 40, 10), arms([120, 6, 0]))),
    K(PF.off, [0, 1.02, 0.12], P(base, { pelvis: [4, 0, 0] }, legs(-2, 2, -40), arms([176, 4, 0]))),
    K(pat(0.25), [0, py(pat(0.25)), 0.3], P(base, { pelvis: [40, 0, 0], neck: [10, 0, 0] }, legs(90, 110, -30, 6), arms([80, 14, 0], 60))),
    K(pat(0.45), [0, py(pat(0.45)), 0.45], tuckF(150)), K(pat(0.65), [0, py(pat(0.65)), 0.6], tuckF(260)),
    K(pat(0.84), [0, py(pat(0.84)), 0.74], P(base, { pelvis: [320, 0, 0] }, legs(60, 50, -10), arms([90, 14, 0], 10))),
    K(PF.land, [0, 0.88, 0.82], P(base, { pelvis: [346, 0, 0] }, legs(30, 34, 10), arms([150, 8, 0], 4))),
    K(PF.land + 0.14, [0, 0.74, 0.84], P(base, { pelvis: [352, 0, 0] }, legs(60, 70, 22), arms([160, 6, 0], 4))),
    K(PF.land + 0.6, [0, 0.95, 0.84], P(base, { pelvis: [360, 0, 0] }, UP)), K(PF.land + 1.1, [0, 0.95, 0.84], P(base, { pelvis: [360, 0, 0] }, UP)),
  ],
  plants: [...feet(0.1, 0, PF.off - 0.02, { heel: 0, heelTo: 0.15 }), ...feet(0.86, PF.land, PF.land + 1.1)],
  moments: [
    { t: 0.62, label: 'Punch', note: 'Feet hit the floor together slightly ahead of the hips, legs nearly straight, and the arms swing up to the ears: the takeoff goes up, not forward.', key: true },
    { t: pat(0.45), label: 'Tuck', note: 'At the top, round forward and pull the knees to the chest; grab the shins.', key: true },
    { t: PF.land, label: 'Land', note: 'Open early, land on both feet with the chest up.' },
  ],
});
