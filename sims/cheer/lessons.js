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
