// Standing back handspring: set, sit, swing, jump back through the arms, hands to the floor, snap down.
// The athlete faces +Z and travels backward, toward -Z.
import { K, P, STAND } from './kit.js';
import { FLOOR } from './toe-touch.js';

const HAND_Z = -1.42, FEET_Z = -1.98;
const T_OFF = 0.74, T_HANDS = 0.95, T_PUSH = 1.12, T_FEET = 1.24;
const arms = (sh, el = 0) => ({ shoulderL: sh, shoulderR: sh, elbowL: [el, 0, 0], elbowR: [el, 0, 0] });
const legs = (hip, knee, ankle = 0) => ({ hipL: [hip, 3, 0], hipR: [hip, 3, 0], kneeL: [knee, 0, 0], kneeR: [knee, 0, 0], ankleL: [ankle, 0, 0], ankleR: [ankle, 0, 0] });
const base = P(STAND, { hipL: [0, 3, 0], hipR: [0, 3, 0] });

const keyframes = [
  // set: tall, arms by the ears
  K(0.0, [0, 0.95, 0], P(base, arms([176, 4, 0])), { yaw: 0 }),
  K(0.22, [0, 0.95, 0], P(base, arms([176, 4, 0]))),
  // arms swing down as the hips start back
  K(0.4, [0, 0.82, -0.12], P(base, { pelvis: [20, 0, 0] }, legs(40, 48, 12), arms([40, 6, 0], 4))),
  // the sit: hips back past the heels as if sitting in a chair, knees about 80 degrees, arms swung back, back flat
  K(0.56, [0, 0.66, -0.26], P(base, { pelvis: [26, 0, 0], spine: [4, 0, 0], neck: [-12, 0, 0] }, legs(66, 84, 22), arms([-48, 8, 0], 4))),
  // swing: arms whip forward and up past the ears while the legs start to push and the hips go back
  K(0.66, [0, 0.76, -0.38], P(base, { pelvis: [6, 0, 0], chest: [-6, 0, 0], neck: [-4, 0, 0] }, legs(34, 58, 12), arms([150, 6, 0]))),
  // takeoff: legs fully extended, body leaning back about 30 degrees past vertical, arms by the ears
  K(T_OFF, [0, 0.96, -0.5], P(base, { pelvis: [-30, 0, 0], spine: [-6, 0, 0], chest: [-8, 0, 0], neck: [-6, 0, 0] }, legs(-4, 2, -30), arms([182, 4, 0]))),
  // flight: an arched, stretched body rotates backward, reaching for the floor behind
  K(0.85, [0, 1.06, -0.86], P(base, { pelvis: [-92, 0, 0], spine: [-14, 0, 0], chest: [-16, 0, 0], neck: [-14, 0, 0] }, legs(-8, 4, -36), arms([188, 4, 0]))),
  // hands reach the floor: arms straight, shoulders open, eyes on the hands
  K(T_HANDS, [0, 0.98, -1.1], P(base, { pelvis: [-142, 0, 0], spine: [-14, 0, 0], chest: [-14, 0, 0], neck: [-18, 0, 0] }, legs(-10, 6, -36), arms([186, 4, 0]))),
  // through the handstand: the legs keep travelling over
  K(1.03, [0, 1.12, -1.38], P(base, { pelvis: [-190, 0, 0], spine: [-6, 0, 0], chest: [-6, 0, 0], neck: [-10, 0, 0] }, legs(0, 4, -36), arms([182, 4, 0]))),
  // snap down: hips flex hard to whip the feet down, shoulders block off the floor
  K(T_PUSH, [0, 1.04, -1.62], P(base, { pelvis: [-238, 0, 0], spine: [6, 0, 0], chest: [6, 0, 0], neck: [0, 0, 0] }, legs(44, 6, -20), arms([176, 4, 0]))),
  // feet land: chest a little forward, knees soft, arms up by the ears
  K(T_FEET, [0, 0.86, -1.86], P(base, { pelvis: [-316, 0, 0], spine: [4, 0, 0] }, legs(38, 30, 6), arms([168, 4, 0]))),
  K(1.36, [0, 0.8, -1.9], P(base, { pelvis: [-336, 0, 0], spine: [4, 0, 0], neck: [-6, 0, 0] }, legs(40, 50, 18), arms([164, 4, 0]))),
  // stand tall: the finish judges see
  K(1.8, [0, 0.95, -1.95], P(base, { pelvis: [-360, 0, 0] }, arms([176, 4, 0]))),
  K(2.2, [0, 0.95, -1.95], P(base, { pelvis: [-360, 0, 0] }, arms([176, 4, 0]))),
];

const fp = (z, from, to, extra = {}) => [{ foot: 'L', pos: [0.08, z], from, to, yaw: 2, ...extra }, { foot: 'R', pos: [-0.08, z], from, to, yaw: -2, ...extra }];

export const BACK_HANDSPRING = {
  title: 'Standing back handspring', sport: 'Cheer',
  summary: 'The foundation of cheer tumbling. From a tall set, the athlete sits back until balance tips behind the heels, swings the arms and jumps backward through them, reaches the floor with straight arms, and snaps the legs down off a blocking push from the shoulders. The jump goes back, not up: hands land well behind where the feet started.',
  duration: 2.2,
  environment: FLOOR,
  figure: { shirt: '#0f1a2e', pants: '#0f1a2e', shorts: true, sleeveless: true, bow: true, hair: '#4a2f1d', bowColor: '#39ff6a' },
  keyframes,
  plants: [
    ...fp(0, 0, 0.6),
    ...fp(0, 0.6, T_OFF - 0.02, { heel: 0, heelTo: 0.15 }),
    ...fp(FEET_Z, T_FEET, T_FEET + 0.08, { heel: 0.1, heelTo: 0 }),
    ...fp(FEET_Z, T_FEET + 0.08, 2.2),
  ],
  contacts: [
    { hand: 'handL', at: [0.17, 0, HAND_Z], from: T_HANDS, to: T_PUSH },
    { hand: 'handR', at: [-0.17, 0, HAND_Z], from: T_HANDS, to: T_PUSH },
  ],
  moments: [
    { t: 0.2, label: 'Set', note: 'Feet together, arms straight by the ears, body tight. Everything starts from a tall, still set.' },
    { t: 0.56, label: 'Sit', note: 'Sit back as if into a chair until your balance tips behind your heels. Knees bend to about 80 degrees and stay over the ankles; arms finish swinging back. Do not lean the shoulders back yet.', key: true },
    { t: T_OFF, label: 'Jump back', note: 'Arms swing up past the ears as the legs drive. The push sends the hips back, not up, and the body leaves the floor leaning about 30 degrees past vertical with the arms already by the ears.', key: true },
    { t: T_HANDS, label: 'Hands down', note: `Straight arms, open shoulders, head neutral with the eyes finding the floor. Hands land about ${Math.abs(HAND_Z).toFixed(1)} m behind where the feet started, shoulder width apart.`, key: true },
    { t: T_PUSH, label: 'Snap down', note: 'The shoulders block (push off the floor) as the hips flex hard to whip the feet down under the body.' },
    { t: T_FEET, label: 'Land', note: 'Feet land together, a little behind the hands, chest slightly forward and knees soft, arms by the ears. From here a round-off or another handspring can follow.' },
  ],
  camera: { target: [0, 0.9, -1.0], distance: 5.2, view: 'side', best: [4.2, 1.5, 0.9], bestTarget: [0, 0.8, -1.0], follow: false },
  sources: ['Koh, Grabiner & Weiker (1992) Am J Sports Med', 'USASF Cheer Safety Rules']
};
export const BHS_TIMES = { T_OFF, T_HANDS, T_PUSH, T_FEET, HAND_Z, FEET_Z };
