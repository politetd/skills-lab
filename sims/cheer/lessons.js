// Guided lessons ("Learn it"): a skill taught one step at a time. Each step plays in slow motion up to its moment,
// holds there with one big cue, then moves on; the lesson ends with the whole skill at full speed.
// t: where the step holds. rings: floor rings drawn where a hand or foot meets the floor (joint, and the time it is there).
// trail: joints that leave a motion trail while the step plays.
const S = 1.75; // the standing back handspring starts this long after the walk-in (see back-handspring-flow.js)
export const LESSONS = {
  't-standing-bhs': {
    from: S - 0.45,
    steps: [
      { t: S + 0.2, name: 'Stand tall', cue: 'Feet together. Arms by your *ears*. Squeeze everything tight.', rings: [{ joint: 'ankleL', t: S + 0.2 }, { joint: 'ankleR', t: S + 0.2 }] },
      { t: S + 0.56, name: 'Sit back', cue: 'Sit like there is a *chair* behind you. Chest up, knees over your ankles.', trail: ['wristR'] },
      { t: S + 0.8, name: 'Jump back', cue: 'Swing your arms and push through your *toes*. Jump back, not up.', trail: ['wristR', 'ankleR'] },
      { t: S + 0.97, name: 'Hands down', cue: 'Reach for the floor with *straight arms*. Find your hands with your eyes.', trail: ['wristR', 'ankleR'], rings: [{ joint: 'wristL', t: S + 0.97 }, { joint: 'wristR', t: S + 0.97 }] },
      { t: S + 1.27, name: 'Snap down', cue: 'Push off your *shoulders* and whip your feet under you. Land with soft knees.', trail: ['ankleR'], rings: [{ joint: 'ankleL', t: S + 1.27 }, { joint: 'ankleR', t: S + 1.27 }] },
    ],
  },
};

// Short drills and skills: [when the step stops, its name, the cue, joints that leave a trail]
const DRILLS = [
  ['bhs-wrist h-bhs-1', [0.15, 'Hands flat', 'Hands under your *shoulders*, fingers spread, arms straight.'], [0.75, 'Rock forward', 'Lean your shoulders *past your fingers*. Palms stay down.'], [1.4, 'Rock back', 'Ease back slowly, then go again. *Ten slow rocks*.']],
  ['bhs-hollow tuck-hollow h-bhs-2 h-tuck-3', [0.15, 'Lie long', 'Lie on your back, arms by your *ears*. Press your lower back down.'], [0.9, 'Lift', 'Lift your shoulders and legs *just off the floor*.', 'ankleR'], [1.9, 'Hold it', 'Keep your *lower back* glued down and breathe.']],
  ['bhs-arch wo-arch h-bhs-3 h-wo-5', [0.15, 'Lie face down', 'Arms by your *ears*, legs together, eyes on the floor.'], [0.9, 'Squeeze and lift', 'Squeeze your *seat* first, then lift your arms and legs.', 'ankleR'], [1.9, 'Hold it', 'Stay *long*, not high. Keep your neck long.']],
  ['bhs-bridge wo-bridge h-bhs-4 h-wo-3', [0.15, 'Get set', 'Feet flat, hands by your *ears*, fingers toward your shoulders.'], [0.85, 'Push up', 'Push the floor away with your *hands and feet*.'], [1.8, 'Hold it', 'Straight arms. Push your *shoulders* over your hands and breathe.']],
  ['tuck-pogo h-tuck-1', [0.1, 'Stand tall', 'Tight body, up on the *balls of your feet*.'], [0.84, 'Bounce', 'Pop off the floor with your *ankles*. Legs stay almost straight.'], [1.24, 'Quick feet', 'Touch and *go again*. Heels never hit the floor.']],
  ['tuck-tuckjump h-tuck-2 h-tuck-8', [0.15, 'Stand tall', 'Feet together, chest up, eyes *forward*.'], [0.86, 'Jump up', 'Swing your arms and jump *straight up*.', 'wristR'], [0.98, 'Tuck', 'Pull your *knees to your chest*. Keep your chest up.', 'kneeR'], [1.27, 'Land soft', 'Open early and land with *bent knees*.']],
  ['tuck-vup toe-vup h-tuck-4 h-toe-6', [0.13, 'Lie long', 'Flat on your back, arms by your *ears*, legs together.'], [1, 'Snap to a V', 'Lift arms and legs *at the same time*. Reach past your shins.', 'ankleR wristR'], [1.79, 'Lower slowly', 'Go down with *control*. Do not drop.', 'ankleR']],
  ['toe-straddle h-toe-1', [0.15, 'Sit tall', 'Legs wide, *kneecaps up*, arms by your ears.'], [1.1, 'Reach out', 'Lead with your *chest* and fold from the hips.', 'wristR'], [2.1, 'Hold the fold', 'Breathe out and sink a little *lower*.']],
  ['toe-pike h-toe-2', [0.15, 'Sit tall', 'Legs together and *straight*, arms by your ears.'], [1.1, 'Reach out', 'Long back. Fold from your *hips*, not your shoulders.', 'wristR'], [2.1, 'Hold the fold', 'Knees stay *straight*. Sink a little more with each breath.']],
  ['toe-hipflexor wo-hipflexor h-toe-3 h-wo-2', [0.15, 'Half kneel', 'One foot in front, back knee down, *chest tall*.'], [1, 'Squeeze', 'Squeeze the *seat* on your back leg and tuck your hips under.', 'wristR'], [1.9, 'Reach and hold', 'Reach up tall. Feel it at the *front of your back hip*.']],
  ['wo-puppy h-wo-1', [0.15, 'Kneel tall', 'Knees under your *hips*.'], [1.1, 'Hands forward', 'Walk your hands out and keep your *arms straight*.', 'wristR'], [2.1, 'Melt down', 'Sink your *chest* toward the floor. Hips stay over your knees.']],
  ['toe-1 h-toe-4', [0.1, 'Sit tall', 'Legs wide, hands on the floor *in front of you*.'], [1, 'Lift', 'Lift both legs with *straight knees* and pointed toes.', 'ankleR'], [1.65, 'Lower', 'Set them down *softly* and go again.']],
  ['t-cartwheel', [0.15, 'Stand tall', 'Arms by your *ears*, eyes on where you are going.'], [0.76, 'Lunge', 'Step long and *reach* for the floor.', 'wristR'], [1.19, 'Over the top', '*Straight arms*, straight legs, wide split.', 'ankleR'], [1.5, 'Step down', 'Land *one foot, then the other*. Push off your hands.', 'ankleR'], [1.9, 'Finish', 'Stand *tall* and hold it.']],
  ['t-round-off', [0.15, 'Stand tall', 'Arms by your *ears*, tight middle.'], [0.72, 'Lunge', 'Long step, arms stay *by your ears*.', 'wristR'], [1.03, 'Kick over', 'Hands go down one after the other. *Kick* your back leg hard.', 'ankleR'], [1.34, 'Snap together', 'Snap your feet *together* and push off your shoulders.', 'ankleR'], [1.66, 'Land', 'Both feet land *together*, chest coming up.'], [2, 'Rebound', 'Bounce *straight up*, arms by your ears.', 'wristR']],
  ['t-standing-tuck', [0.1, 'Stand tall', 'Arms up, *tight* body, eyes forward.'], [0.57, 'Sit and swing', 'Hips back a little, arms swing *past your hips*. Chest up.', 'wristR'], [0.82, 'Jump up', 'Swing your arms up and jump *up*, not back.', 'wristR'], [1.06, 'Tuck', 'Pull your *knees to your chest*. Small body, fast flip.', 'kneeR'], [1.34, 'Open', 'See the floor, then *open* your body.', 'ankleR'], [1.56, 'Land', 'Soft knees, *chest up*.']],
  ['t-standing-full', [0.1, 'Stand tall', 'Arms up, *tight* body, eyes forward.'], [0.57, 'Sit and swing', 'Hips back a little, arms swing *past your hips*. Chest up.', 'wristR'], [0.84, 'Jump up', 'Jump *straight up* first. Do not twist off the floor.', 'wristR'], [1.1, 'Twist', 'Long body. Pull your arms in *tight* and turn.', 'ankleR'], [1.37, 'Open', 'Stop the twist: arms *out*, find the floor.', 'wristR'], [1.58, 'Land', 'Soft knees, *chest up*.']],
];
for (const [ids, ...steps] of DRILLS) for (const id of ids.split(' ')) LESSONS[id] = { from: 0, steps: steps.map(([t, name, cue, trail]) => ({ t, name, cue, trail: trail ? trail.split(' ') : [] })) };
