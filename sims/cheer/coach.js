// Coach view: each skill broken into phases, like a coach talking an athlete through a slow-motion replay.
// A phase starts at t (seconds into the sim) and shows:
//   name   the phase title (BACKSWING, TAKEOFF ...)
//   say    the coach's line; words between *stars* are highlighted
//   wrong, right  the correction: the common mistake in this phase and how to fix it (shown instead of say when present)
//   arrows joints whose path over the next moment is drawn as a curved arrow
//   bones  a chain of joints drawn as a skeleton line with dots
//   label  { joint, text }: a tag pinned to one joint
// Skills without a script get phases from their own key moments (see autoPhases).
// Joint names: pelvis, chest, neck, head, shoulderL/R, elbowL/R, wristL/R, hipL/R, kneeL/R, ankleL/R.
// The cameras mostly look from the athlete's left, so the left side is the near side.
const LEG = ['shoulderL', 'hipL', 'kneeL', 'ankleL'], ARM = ['shoulderL', 'elbowL', 'wristL'], BODY = ['head', 'shoulderL', 'hipL', 'kneeL', 'ankleL'];

const BHS = [
  { t: 0.0, wrong: 'Arms drifting in front, or a soft, arched back.', right: 'Glue the arms to your ears, pull the ribs in and squeeze.', name: 'Set', say: 'Stand tall, *arms by the ears*, feet together.', bones: BODY },
  { t: 0.3, wrong: 'Elbows bend on the swing.', right: 'Keep long, straight arms all the way past your hips.', name: 'Arm swing', say: 'Arms swing *down and back* as the knees start to bend.', arrows: ['wristL'], bones: ARM },
  { t: 0.42, wrong: 'Knees push forward over the toes and the chest drops.', right: 'Send the hips back to the chair and keep the chest up.', name: 'Sit', say: 'Sit back like into a chair: *shoulders stay over the knees*, not leaning back.', arrows: ['pelvis'], bones: LEG, label: { joint: 'hipL', text: 'HIP HINGE' } },
  { t: 0.62, wrong: 'Jumping straight up, or throwing the head back first.', right: 'Push back through your toes and keep the head between your arms.', name: 'Jump back', say: 'Arms *swing up hard* and the legs push you *back and up*.', arrows: ['wristL', 'pelvis'], bones: BODY, label: { joint: 'ankleL', text: 'PUSH-OFF' } },
  { t: 0.86, wrong: 'Bent arms, or hands landing too close to the feet.', right: 'Lock the elbows and reach long behind you.', name: 'Hands down', say: 'Head stays neutral, eyes find the floor, *straight arms* reach for it.', arrows: ['ankleL'], bones: ARM, label: { joint: 'shoulderL', text: 'OPEN SHOULDERS' } },
  { t: 1.02, wrong: 'Legs apart or knees bent over the top.', right: 'Squeeze the legs together and whip them down as one.', name: 'Snap down', say: 'Push through the shoulders and *snap the feet down* fast under the hips.', arrows: ['ankleL'], bones: BODY, label: { joint: 'hipL', text: 'SNAP' } },
  { t: 1.24, wrong: 'Landing low with the chest down.', right: 'Feet under you, chest up, then rebound tall.', name: 'Land', say: 'Land on both feet, *chest up*, arms by the ears.', bones: LEG, label: { joint: 'kneeL', text: 'ABSORB' } },
];
const TUCK = [
  { t: 0.0, name: 'Set', say: 'Tall and tight, *arms up*.', bones: BODY },
  { t: 0.36, name: 'Backswing', say: 'Arms swing down as the *hips move back* and the chest comes forward.', arrows: ['wristL', 'pelvis'], bones: LEG, label: { joint: 'hipL', text: 'HIP HINGE' } },
  { t: 0.62, name: 'Arm drive', say: 'The arms are *already swinging up* before the feet leave the floor.', arrows: ['wristL'], bones: ARM, label: { joint: 'wristL', text: 'UPSWING' } },
  { t: 0.74, name: 'Takeoff', say: 'Push through the floor: that is where the *height and rotation* come from. Go *up*, not back.', arrows: ['pelvis'], bones: BODY, label: { joint: 'ankleL', text: 'PUSH-OFF' } },
  { t: 0.95, name: 'Tuck', say: 'At the top, *pull the knees to the chest*: a tight tuck spins faster.', arrows: ['kneeL'], bones: ['hipL', 'kneeL', 'ankleL'], label: { joint: 'hipL', text: 'HIP FLEXION' } },
  { t: 1.2, name: 'Opening', say: 'Watch the floor and *open up*: the rotation slows down.', arrows: ['ankleL'], bones: BODY, label: { joint: 'hipL', text: 'EXTENSION' } },
  { t: 1.42, name: 'Landing', say: 'Knees and hips *bend together* to absorb the impact.', bones: LEG, label: { joint: 'kneeL', text: 'KNEE FLEXION' } },
];
const shift = (ph, dt) => ph.map(p => ({ ...p, t: +(p.t + dt).toFixed(2) }));
const LAYOUT_ENDING = [
  { t: 1.36, name: 'Rebound', say: 'Off the round-off, *rebound up*: arms swing to the ears and the chest stays up.', arrows: ['wristL', 'pelvis'], bones: BODY, label: { joint: 'ankleL', text: 'REBOUND' } },
  { t: 1.58, name: 'Layout', say: 'Lift the hips and stay *long and slightly arched*: no pike, no tuck.', arrows: ['ankleL'], bones: BODY, label: { joint: 'hipL', text: 'STRAIGHT BODY' } },
  { t: 1.9, name: 'Over the top', say: 'Eyes find the floor; keep the body *tight and stretched* all the way round.', arrows: ['ankleL'], bones: BODY },
  { t: 2.12, name: 'Landing', say: 'Feet snap down, *knees and hips bend together* to stick it.', bones: LEG, label: { joint: 'kneeL', text: 'KNEE FLEXION' } },
];
// times follow pass.js: round-off hands 0.99, feet down 1.6; first handspring hands 2.02, feet down 2.42; second hands 2.84, feet down 3.24
const RO_OPENING = [
  { t: 0.0, name: 'Hurdle', say: 'Arms by the ears, a *quick, low hurdle* forward: build speed, not height.', arrows: ['pelvis'], bones: BODY },
  { t: 0.68, name: 'Lunge', say: 'Reach *long* over a bent front knee and keep the arms by the ears.', arrows: ['wristL'], bones: BODY, label: { joint: 'kneeL', text: 'LONG LUNGE' } },
  { t: 0.96, name: 'Round-off', say: 'Hands go down *one after the other* and the back leg kicks hard over the top.', arrows: ['ankleL', 'ankleR'], bones: BODY, label: { joint: 'shoulderL', text: 'PUSH TALL' } },
  { t: 1.32, name: 'Snap down', say: 'Legs *snap together* past the top, then whip down as the shoulders push off the floor.', arrows: ['ankleL'], bones: LEG, label: { joint: 'hipL', text: 'SNAP' } },
];
const RO_LAYOUT = [...RO_OPENING, ...shift(LAYOUT_ENDING, 0.3)];
const link = (t, n) => [
  { t, name: 'Arms up, sit back', say: 'Out of the landing, *swing the arms straight up* as the hips sit back. Do not let the arms drop behind you.', arrows: ['wristL', 'pelvis'], bones: ['wristL', 'shoulderL', 'hipL', 'kneeL', 'ankleL'], label: { joint: 'wristL', text: 'ARMS UP' } },
  { t: t + 0.24, name: `Handspring ${n}`, say: 'Jump *long and low* through straight legs, and reach back for the floor.', arrows: ['wristL', 'ankleL'], bones: BODY, label: { joint: 'ankleL', text: 'PUSH-OFF' } },
  { t: t + 0.56, name: 'Snap down', say: 'Push through the shoulders and *whip the feet down*. Land folded, arms in front, ready to go again.', arrows: ['ankleL'], bones: LEG, label: { joint: 'hipL', text: 'SNAP' } },
];
const rebound = t => ({ t, name: 'Rebound', say: 'Lift the chest, drive the arms up and *bounce straight up*. Power left over means you are ready to add a skill.', arrows: ['wristL', 'pelvis'], bones: BODY, label: { joint: 'ankleL', text: 'REBOUND' } });
const RO_BHS = [...RO_OPENING, ...link(1.62, 1), rebound(2.44)].map(p => ({ ...p, t: +p.t.toFixed(2) }));
const RO_BHS2 = [...RO_OPENING, ...link(1.62, 1), ...link(2.44, 2), rebound(3.26)].map(p => ({ ...p, t: +p.t.toFixed(2) }));
const BWO = [
  { t: 0.0, name: 'Set', say: 'Tall, *arms by the ears*, one foot slightly in front.', bones: BODY },
  { t: 0.45, name: 'Leg up', say: 'Lift *one straight leg* in front, toe pointed.', arrows: ['ankleR'], bones: ['hipR', 'kneeR', 'ankleR'], label: { joint: 'hipR', text: 'HIP FLEXION' } },
  { t: 0.85, name: 'Arch', say: 'Push the *hips forward* over the standing foot and arch through the upper back. The head goes back last.', arrows: ['wristL', 'pelvis'], bones: BODY, label: { joint: 'chest', text: 'UPPER-BACK ARCH' } },
  { t: 1.36, name: 'Hands', say: 'Eyes find the floor; hands land with *straight arms*, fingers toward the feet.', arrows: ['ankleR'], bones: ARM, label: { joint: 'shoulderL', text: 'STRAIGHT ARMS' } },
  { t: 1.6, name: 'Split', say: 'Kick over through a *split handstand*, shoulders pushed over the hands.', arrows: ['ankleR'], bones: ['ankleR', 'kneeR', 'hipR', 'hipL', 'kneeL', 'ankleL'], label: { joint: 'hipL', text: 'SPLIT' } },
  { t: 1.96, name: 'Step down', say: 'The lead foot lands first while the *hands stay down*.', arrows: ['ankleL'], bones: LEG },
  { t: 2.3, name: 'Stand up', say: 'Push off the floor; the *chest comes up last*, finishing in a lunge.', arrows: ['head'], bones: BODY },
];
const FWO = [
  { t: 0.0, name: 'Set', say: 'Tall, *arms by the ears*.', bones: BODY },
  { t: 0.3, name: 'Lunge', say: 'Step into a *long lunge*, arms staying by the ears.', bones: LEG, label: { joint: 'kneeL', text: 'LUNGE' } },
  { t: 0.66, name: 'Kick', say: 'Reach long to the floor and *kick the back leg* over.', arrows: ['ankleR'], bones: BODY, label: { joint: 'shoulderL', text: 'STRAIGHT ARMS' } },
  { t: 1.1, name: 'Split handstand', say: 'Pass through a *split handstand*, shoulders pushed tall.', arrows: ['ankleR'], bones: ['ankleR', 'kneeR', 'hipR', 'hipL', 'kneeL', 'ankleL'], label: { joint: 'hipL', text: 'SPLIT' } },
  { t: 1.4, name: 'Lead foot down', say: 'The back arches and the *lead foot reaches* for the floor close to the hands.', arrows: ['ankleR'], bones: BODY, label: { joint: 'chest', text: 'ARCH' } },
  { t: 1.8, name: 'Stand up', say: 'Drive the *hips forward* and come up with the arms by the ears.', arrows: ['head', 'pelvis'], bones: BODY },
];

// by sim id (the part of the route after "premier-")
export const COACH = {
  'back-handspring': BHS, 't-standing-bhs': [{ t: 0, name: 'Step in', wrong: 'Rushing in with the eyes on the floor.', right: 'Walk in tall, feet together, one breath, then lift the arms.', say: 'Walk in with purpose, *chest up*.', bones: BODY }, ...shift(BHS, 1.75)], // the sample walks in first (back-handspring-flow.js)
  't-standing-tuck': TUCK, 'ro-layout': RO_LAYOUT, 't-ro-layout': RO_LAYOUT, 't-ro-bhs': RO_BHS, 't-ro-bhs-bhs': RO_BHS2,
  't-back-walkover': BWO, 'wo-5': BWO, 't-front-walkover': FWO,
};

/** For any other sim: one phase per key moment, with the wrist and hip paths and the near-side body line. */
export function autoPhases(spec) {
  const ms = (spec.moments || []).slice().sort((a, b) => a.t - b.t);
  if (!ms.length) return [{ t: 0, name: spec.title || 'Skill', say: spec.summary || '', bones: BODY, arrows: ['wristL', 'pelvis'] }];
  return ms.map((m, i) => ({ t: i ? Math.max(0, (ms[i - 1].t + m.t) / 2) : 0, at: m.t, name: m.label, say: firstSentence(m.note), arrows: ['wristL', 'pelvis'], bones: BODY }));
}
const firstSentence = s => { const m = String(s || '').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : String(s || '')).trim(); };
