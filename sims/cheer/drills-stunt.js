// Stunting basics drills, from coaching reels theo saved (12/31): the group repeats one piece of timing at prep.
// Each one is the standard stunt group (two bases, back spot, flyer) from stunts.js running a drill instead of a body position.
import { stunt } from './stunts.js';

const prepHold = stunt({ level: 'prep', down: 'step', title: 'Load in and prep hold',
  summary: 'The first stunt to own: the flyer loads two feet into the bases\' hands, everyone drives to prep together, holds, and steps down under control. Every drill after this starts from here.' });
const popTarts = stunt({ level: 'prep', down: 'step', drill: 'pop', title: 'Pop-tarts',
  summary: 'From prep, the whole group dips on one count and the bases pop the flyer straight up a few inches, release, and catch her feet back at prep. Three in a row. It teaches the group to move together and the flyer to ride a release, the start of every toss and tick tock.' });
const tension = stunt({ level: 'prep', down: 'step', drill: 'tension', title: 'Tension squats',
  summary: 'From prep, the bases press until their elbows are bent 90 degrees and hold that tension. Then they squat and stand with their legs only, arms locked at 90 the whole time, and return to prep. It fixes groups that push with their arms early and have no power left at the top.' });

export const STUNT_DRILLS = [
  { id: 'stunt-prep', stepTitle: 'Load in and prep hold', spec: prepHold, cues: ['Flyer: weight up through the arms on the load', 'Everyone drives on the same count', 'Flyer stays locked, bases lock out'] },
  { id: 'stunt-pop', stepTitle: 'Pop-tarts', spec: popTarts, cues: ['Dip together on the count', 'Bases release at the top, eyes on her feet', 'Flyer rides it, does not jump'] },
  { id: 'stunt-tension', stepTitle: 'Tension squats', spec: tension, cues: ['Press to 90 degrees and lock the arms', 'Squat: bottom back, heels down, core tight', 'Stand with the legs only'] },
];
