// Side panels for the Cheer Society sims (shape: lib/panel.js). Positions come from each spec's
// moments, with the measures read off the model at that instant.
import { BHS_TIMES as B } from '../cheer/back-handspring.js';
import { TOE_TIMES as TT } from '../cheer/toe-touch.js';
import { EXT_TIMES as E } from '../cheer/extension.js';
import { MOTION_TIMES as M } from '../cheer/motions.js';
import { VJ_TIMES as V } from '../cheer/vertical-jump.js';
import { LANDING_TIMES as L } from '../cheer/landing.js';

const SRC = {
  usasf: { cite: 'U.S. All Star Federation (USASF). Cheer Safety Rules (current season) and skill definitions.', used: 'skill names, stunt levels, spotting and dismount rules' },
  aaccaa: { cite: 'American Association of Cheerleading Coaches and Administrators (AACCA). Cheerleading Safety Manual.', used: 'stunt roles, spotting, progressions' },
  aap: { cite: 'LaBella CR, Mjaanes J; AAP Council on Sports Medicine and Fitness (2012). Cheerleading injuries: epidemiology and recommendations for prevention. Pediatrics 130(5): 966-971.', used: 'why stunts need trained spotters and a proper surface' },
  koh: { cite: 'Koh TJ, Grabiner MD, Weiker GG (1992). Technique and ground reaction forces in the back handspring. Am J Sports Med 20(1): 61-66.', used: 'phases of the handspring and the load on the wrists' },
  harman: { cite: 'Harman EA, Rosenstein MT, Frykman PN, Rosenstein RM (1990). The effects of arms and countermovement on vertical jumping. Med Sci Sports Exerc 22(6): 825-833.', used: 'what the arm swing and the dip add to jump height' },
  bobbert: { cite: 'Bobbert MF, van Ingen Schenau GJ (1988). Coordination in vertical jumping. J Biomech 21(3): 249-262.', used: 'hips, then knees, then ankles: the order of extension' },
  linthorne: { cite: 'Linthorne NP (2001). Analysis of standing vertical jumps using a force platform. Am J Phys 69(11): 1198-1204.', used: 'jump height from time in the air' },
  padua: { cite: 'Padua DA, Marshall SW, Boling MC, et al. (2009). The Landing Error Scoring System (LESS) is a valid and reliable clinical assessment tool of jump-landing biomechanics. Am J Sports Med 37(10): 1996-2002.', used: 'the drop-jump task and what counts as a landing error' },
  hewett: { cite: 'Hewett TE, Myer GD, Ford KR, et al. (2005). Biomechanical measures of neuromuscular control and valgus loading of the knee predict anterior cruciate ligament injury risk in female athletes. Am J Sports Med 33(4): 492-501.', used: 'why knees caving in on landing matters' },
  mero: { cite: 'Mero A, Komi PV, Gregor RJ (1992). Biomechanics of sprint running: a review. Sports Med 13(6): 376-392.', used: 'contact times, step lengths and lean in acceleration' },
  dos: { cite: "Dos'Santos T, Thomas C, Comfort P, Jones PA (2018). The effect of angle and velocity on change of direction biomechanics: an angle-velocity trade-off. Sports Med 48(10): 2235-2253.", used: 'braking on the penultimate step and the angle-speed trade-off' },
  sheppard: { cite: 'Sheppard JM, Young WB (2006). Agility literature review: classifications, training and testing. J Sports Sci 24(9): 919-932.', used: 'what agility is made of and how it is trained' },
};
const pos = (t, name, note, measures = [], cam) => ({ t, name, note, measures, ...(cam ? { cam } : {}) });

export const PANELS = {
  'back-handspring': {
    setup: [
      { k: 'Ready for it', v: 'A solid handstand, bridge kickover and back walkover, and a confident handspring on a barrel or with a coach spot.', why: 'The handspring is built on those positions; skip them and the arms bend or the head throws back.' },
      { k: 'Surface', v: 'Spring floor or a tumble track. Learn it with a spotter or over a barrel.' },
      { k: 'Stance', v: 'Feet together, arms by the ears, body tight.' },
      { k: 'Head', v: 'Neutral. The eyes find the floor; the head is not thrown back.' },
      { k: 'Arms', v: 'Straight and locked from the swing to the snap-down.', why: 'Bent arms at hand contact are the most common way to land on the head or hurt the wrists.' },
    ],
    positions: [
      pos(0.2, 'Set', 'Tall and tight, arms by the ears.', [['Knees', 'straight'], ['Arms', 'by the ears']]),
      pos(0.56, 'Sit', 'Hips back past the heels until balance tips backward; shoulders stay over the knees.', [['Knee bend', 'about 80°'], ['Arms', 'swung back'], ['Hips behind heels', 'about 25 cm']], 'side'),
      pos(B.T_OFF, 'Jump back', 'Legs drive the hips back; arms already by the ears.', [['Body lean', 'about 30° past vertical'], ['Knees', 'straight'], ['Toes', 'pointed off the floor']], 'side'),
      pos(B.T_HANDS, 'Hands down', 'Straight arms, open shoulders, eyes on the floor.', [['Hands behind start', `${Math.abs(B.HAND_Z).toFixed(1)} m`], ['Hand width', 'shoulder width'], ['Elbows', 'locked']], 'side'),
      pos(1.03, 'Handstand pass', 'The legs travel over the top together.', [['Legs', 'together, straight']], 'side'),
      pos(B.T_PUSH, 'Snap down', 'Shoulders block off the floor as the hips flex to whip the feet down.', [['Hips', 'flexing fast']], 'side'),
      pos(B.T_FEET, 'Land', 'Feet together just behind the hands, chest slightly forward, arms up.', [['Feet travel', `${Math.abs(B.FEET_Z).toFixed(1)} m`], ['Knees', 'soft']], 'side'),
    ],
    detail: { label: 'Faults', blocks: [
      { type: 'big', items: [[`${Math.abs(B.HAND_Z).toFixed(1)} m`, 'hands behind the start'], [`${(B.T_FEET - 0.4).toFixed(1)} s`, 'sit to landing'], [`${Math.round((B.T_PUSH - B.T_HANDS) * 1000)} ms`, 'hands on the floor'], ['360°', 'one full turn']] },
      { type: 'rows', title: 'What coaches fix first', items: [
        { k: 'Jumping up', v: 'The jump goes straight up and the hands land under the body.', why: 'Fix: sit back further and push the hips back, not up. Drill: back jumps onto a raised mat.', t: B.T_OFF, cam: 'side' },
        { k: 'Head thrown back', v: 'The head snaps back early and the arch comes from the neck.', why: 'Fix: arms by the ears, eyes find the floor late. Drill: handspring over a barrel.', t: 0.85, cam: 'side' },
        { k: 'Bent arms', v: 'Elbows give at hand contact.', why: 'Fix: handstand holds and wall push-offs; do not progress until the arms stay locked.', t: B.T_HANDS, cam: 'side' },
        { k: 'Arms swing late', v: 'The arms are still low when the feet leave.', why: 'Fix: sit and swing as one count; the arms reach the ears as the legs straighten.', t: 0.66, cam: 'side' },
        { k: 'Piked landing', v: 'Feet land far from the hands and the chest is on the knees.', why: 'Fix: snap-down drills from a handstand.', t: B.T_FEET, cam: 'side' },
      ] },
      { type: 'note', text: 'A standing handspring is a skill to learn with a coach and a spot. Use this model to see the shape and the timing, not as a substitute for a progression.' },
    ] },
    sources: [SRC.koh, SRC.usasf],
    assumptions: 'Distances and timings are modelled for a teen all-star athlete; they are typical values, not measurements of one athlete.',
  },
  'toe-touch': {
    setup: [
      { k: 'Prep', v: 'High V, clasp, whip, jump: the standard cheer prep, on counts.' },
      { k: 'Feet', v: 'Together. Dip onto the balls of the feet.' },
      { k: 'Arms', v: 'Hit a T at the top, fists, wrists straight.' },
      { k: 'Legs', v: 'Straight, toes pointed, knees and toes turned up to the ceiling.', why: 'Rolling the hips open lets the legs come higher and reads as a toe touch, not a straddle pike.' },
      { k: 'Chest', v: 'Up and proud. Bring the legs to the arms, not the arms to the legs.' },
    ],
    positions: [
      pos(0.3, 'High V', 'A sharp high V to start the prep.', [['Arms', 'high V']]),
      pos(0.75, 'Clasp', 'Fists under the chin.', [['Elbows', 'down']]),
      pos(1.24, 'Whip and dip', 'Arms circle as the knees bend.', [['Knee bend', 'about 70°'], ['Heels', 'up']], 'side'),
      pos(TT.T_OFF, 'Takeoff', 'Hips, knees and ankles extend together.', [['Toes', 'pointed'], ['Arms', 'high V']], 'side'),
      pos(TT.T_PEAK, 'Hit', 'Straddle level with the hips, arms in a T.', [['Hip rise', `${Math.round(TT.RISE * 100)} cm`], ['Leg height', 'level with the hips'], ['Knees', 'facing up']], 'front'),
      pos(TT.T_LAND - 0.1, 'Snap down', 'Legs together before landing.', [['Legs', 'together']], 'front'),
      pos(TT.T_LAND + 0.14, 'Land', 'Feet together, knees bent over toes.', [['Knee bend', 'about 60°']], 'side'),
    ],
    detail: { label: 'Faults', blocks: [
      { type: 'big', items: [[`${Math.round(TT.RISE * 100)} cm`, 'hip rise'], [`${Math.round(TT.AIR * 1000)} ms`, 'in the air'], [`${Math.round(TT.AIR * 500)} ms`, 'up to the hit']] },
      { type: 'rows', title: 'What coaches fix first', items: [
        { k: 'Chest drops', v: 'The chest leans down to the legs at the top.', why: 'Fix: chest up, legs come to the arms. Drill: seated straddle lifts and hip-flexor kicks.', t: TT.T_PEAK, cam: 'side' },
        { k: 'Legs forward', v: 'The legs straddle in front of the body (a straddle pike).', why: 'Fix: roll the knees up and the legs back. Drill: lying straddle with knees to the ceiling.', t: TT.T_PEAK, cam: 'front' },
        { k: 'Bent knees', v: 'Knees bend in the air.', why: 'Fix: squeeze the quads and point through the toes.', t: TT.T_PEAK, cam: 'front' },
        { k: 'Late whip', v: 'The arms finish after the feet leave.', why: 'Fix: the arms are still rising at takeoff, which helps lift the jump.', t: 1.36, cam: 'side' },
        { k: 'Straddle landing', v: 'Feet land apart.', why: 'Fix: snap down early; land feet together with soft knees.', t: TT.T_LAND - 0.1, cam: 'front' },
      ] },
    ] },
    sources: [SRC.usasf],
    assumptions: 'Hip rise and air time are modelled for a strong jumper; the time in the air follows gravity for that rise.',
  },
  extension: {
    setup: [
      { k: 'Group', v: 'Two bases face each other, a back spot behind, the flyer between the bases.' },
      { k: 'Bases', v: 'Feet shoulder width, backs straight, hands cupped at the waist to load.', why: 'Bases lift with their legs; arms only finish the press.' },
      { k: 'Grip', v: 'Each base holds one foot: one hand under the heel, one under the ball of the foot.' },
      { k: 'Back spot', v: 'Hands on the flyer\'s waist to load, then her ankles; first to protect her head and shoulders.' },
      { k: 'Flyer', v: 'Legs locked, body tight, weight held up through the core, eyes forward.' },
      { k: 'Rules', v: 'Extensions and cradles from extension are level-limited. Check your division\'s USASF rules and always have a trained spot.', why: 'Stunt falls cause many cheer injuries; spotting, a proper surface and progressions prevent most of them.' },
    ],
    detail: { label: 'Counts', blocks: [
      { type: 'rows', title: 'On the counts', items: [
        { k: '1, 2', v: 'Load: bases squat, flyer\'s hands on their shoulders.', t: 0.3 },
        { k: '3', v: 'Flyer jumps both feet in; bases catch at the waist.', t: E.T_LOAD },
        { k: '4, 5', v: 'Everyone drives with the legs to prep.', t: E.T_PREP },
        { k: '6', v: 'Dip together.', t: E.T_DIP },
        { k: '7, 8', v: 'Press to extension and lock out.', t: E.T_EXT },
        { k: 'Cradle 1, 2', v: 'Dip and pop straight up; flyer rides it, arms in a T.', t: E.T_POP },
        { k: 'Cradle 3, 4', v: 'Flyer pikes; bases catch under back and thighs.', t: E.T_CATCH },
      ] },
      { type: 'grid', items: [['Load height', `${E.SOLE.load.toFixed(2)} m`], ['Prep height', `${E.SOLE.prep.toFixed(2)} m`], ['Extension', `${E.SOLE.ext.toFixed(2)} m`], ['Pop to catch', `${(E.T_CATCH - E.T_POP).toFixed(2)} s`]] },
      { type: 'rows', title: 'What coaches fix first', items: [
        { k: 'Arm lifting', v: 'Bases lift with their arms instead of their legs.', why: 'Fix: dip, then drive from the floor; the arms ride up with the body.', t: E.T_PREP },
        { k: 'Flyer sits', v: 'The flyer bends at the hips or knees in the hands.', why: 'Fix: lock the legs and pull up through the chest before the load.', t: E.T_EXT },
        { k: 'Uneven bases', v: 'One side presses first and the stunt tilts.', why: 'Fix: count out loud and press on the same count.', t: E.T_EXT },
        { k: 'Throwing the cradle', v: 'The pop goes forward or back instead of straight up.', why: 'Fix: pop from the legs and keep the hands under the feet until release.', t: E.T_POP },
      ] },
      { type: 'note', text: 'The flyer here is the same size as her bases, because the 3D model has one body size. Real flyers are usually smaller and lighter.' },
    ] },
    sources: [SRC.usasf, SRC.aaccaa, SRC.aap],
    assumptions: 'Heights follow the bases\' body sizes in the model; timings are typical counts at a practice tempo.',
  },
  motions: {
    setup: [
      { k: 'Fists', v: 'Tight fists, thumbs wrapped over the fingers, wrists straight.' },
      { k: 'Arms', v: 'Locked elbows on every straight-arm motion.' },
      { k: 'Placement', v: 'Arms a little in front of the body, so you can see your fists at the edge of your vision.' },
      { k: 'Speed', v: 'Hit fast, then stop dead. The stop is what reads as sharp.' },
      { k: 'Shoulders', v: 'Down, away from the ears, even in a high V or touchdown.' },
    ],
    detail: { label: 'Drill', blocks: [
      { type: 'big', items: [['120', 'beats a minute'], ['0.07 s', 'to hit each motion'], ['8', 'motions in the count']] },
      { type: 'rows', title: 'How to practise it', items: [
        { k: 'Mirror', v: 'Do the 8-count slowly facing a mirror; check each motion against this model from the front.', t: M[0], cam: 'front' },
        { k: 'Tempo', v: 'Speed it up until every motion snaps and holds. Use the 0.25x button to see the snap.' },
        { k: 'Hold', v: 'Freeze on each count for two seconds; nothing should drift.' },
        { k: 'Check', v: 'Film it from the front and use Check my motions to compare every count.' },
      ] },
    ] },
    sources: [SRC.usasf],
  },
  'vertical-jump': {
    setup: [
      { k: 'Feet', v: 'About hip width, toes forward or slightly out.' },
      { k: 'Dip', v: 'Fast and only as deep as you can reverse quickly, around a quarter to half squat.', why: 'A quick dip uses the stretch of the muscles; a slow, deep squat wastes it.' },
      { k: 'Arms', v: 'Swing back on the way down and up hard on the way up.' },
      { k: 'Order', v: 'Hips, then knees, then ankles extend: big muscles first.' },
      { k: 'Landing', v: 'Balls of the feet then heels, sink through the hips and knees.' },
    ],
    detail: { label: 'Numbers', blocks: [
      { type: 'big', items: [[`${Math.round(V.RISE * 100)} cm`, 'jump height'], [`${Math.round(V.AIR * 1000)} ms`, 'in the air'], ['~10%', 'from the arm swing'], ['~0.3 s', 'bottom to takeoff']] },
      { type: 'bars', title: 'Typical jump heights (countermovement, arms)', items: [['Beginner', '25 to 35 cm', 35], ['Trained high-school athlete', '40 to 50 cm', 55], ['Elite jumper', '60 cm and up', 80]] },
      { type: 'rows', title: 'What coaches fix first', items: [
        { k: 'Slow dip', v: 'A slow, deep squat before the jump.', why: 'Fix: drop and drive as one quick motion.', t: 0.68, cam: 'side' },
        { k: 'No arms', v: 'Arms hang or swing late.', why: 'Fix: arms all the way back at the bottom, overhead at takeoff.', t: V.T_OFF, cam: 'side' },
        { k: 'Knees in', v: 'Knees cave inward in the dip or landing.', why: 'Fix: knees over the second toe. Drill: banded squats.', t: 0.68, cam: 'front' },
      ] },
      { type: 'note', text: 'Jump height can be worked out from time in the air: height = g × t² / 8. Most jump mats and phone apps do exactly this.' },
    ] },
    sources: [SRC.harman, SRC.bobbert, SRC.linthorne],
    assumptions: 'The 45 cm jump and the joint angles are modelled for a trained teen athlete.',
  },
  'sprint-start': {
    setup: [
      { k: 'Stance', v: 'Front foot just behind the line, rear foot about a shoe and a half back on its toes.' },
      { k: 'Lean', v: 'Shoulders ahead of the front knee; weight mostly on the front foot.' },
      { k: 'Arms', v: 'The arm opposite the front foot forward, ready to drive back.' },
      { k: 'First steps', v: 'Push back and down; feet land under the hips, not reaching out in front.' },
      { k: 'Rise', v: 'Let the body rise gradually over the first 20 to 30 m; do not pop upright.' },
    ],
    detail: { label: 'Numbers', blocks: [
      { type: 'grid', items: [['Step 1', '~1.0 m, 0.20 s'], ['Step 3', '~1.2 m, 0.16 s'], ['Step 5', '~1.4 m, 0.14 s'], ['Lean', '45° to 27°']] },
      { type: 'rows', title: 'What coaches fix first', items: [
        { k: 'Popping up', v: 'Standing upright on the first step.', why: 'Fix: push the ground back behind you; wall drives in a 45° lean.', t: 0.86, cam: 'side' },
        { k: 'Reaching', v: 'Feet land far out in front and brake.', why: 'Fix: step under the hips; short, powerful first steps.', t: 1.13, cam: 'side' },
        { k: 'Arms across', v: 'Arms swing across the body.', why: 'Fix: drive the elbows straight back, hands cheek to hip.', t: 1.37, cam: 'front' },
      ] },
    ] },
    sources: [SRC.mero],
    assumptions: 'Step lengths, contact times and lean are typical values for acceleration, modelled for a trained teen athlete.',
  },
  landing: {
    setup: [
      { k: 'Box', v: '30 cm high. Land about half your height in front of it.' },
      { k: 'Feet', v: 'Shoulder width, landing at the same instant.' },
      { k: 'Contact', v: 'Toes first, then heels, knees and hips already bent.' },
      { k: 'Knees', v: 'Out over the second toe the whole time.', why: 'Knees that collapse inward (valgus) on landing are linked to ACL injury risk.' },
      { k: 'Trunk', v: 'Leaning forward over the knees, not upright and stiff.' },
    ],
    positions: [
      pos(0.25, 'On the box', 'Front edge, feet shoulder width.', []),
      pos(L.T_IC, 'First contact', 'Toes first, joints already bent.', [['Knee bend', 'about 25°'], ['Hip bend', 'about 30°'], ['Feet', 'shoulder width, together in time']], 'side'),
      pos(L.T_MAX, 'Deepest point', 'Soft and deep, knees out.', [['Knee bend', 'about 90°'], ['Hip bend', 'about 85°'], ['Knees', 'over the toes']], 'front'),
      pos(L.T_OFF2, 'Rebound', 'Straight back up as high as possible.', [['Floor time', `${Math.round((L.T_OFF2 - L.T_IC) * 1000)} ms`]], 'side'),
      pos(L.T_LAND2 + 0.17, 'Second landing', 'Same soft landing again.', [['Knees', 'out over the toes']], 'front'),
    ],
    detail: { label: 'Checklist', blocks: [
      { type: 'rows', title: 'Landing errors coaches look for', items: [
        { k: 'Stiff knees', v: 'Little knee bend at first contact.', t: L.T_IC, cam: 'side' },
        { k: 'Flat feet', v: 'Heels hit first or the foot lands flat.', t: L.T_IC, cam: 'side' },
        { k: 'Knees in', v: 'Knees move inside the feet at the deepest point.', t: L.T_MAX, cam: 'front' },
        { k: 'Uneven', v: 'One foot lands first, or the weight shifts to one side.', t: L.T_IC, cam: 'front' },
        { k: 'Upright trunk', v: 'Trunk stays vertical, putting the load on the knees.', t: L.T_MAX, cam: 'side' },
        { k: 'Loud landing', v: 'A loud landing usually means a stiff one.', t: L.T_MAX },
      ] },
      { type: 'note', text: 'Film from the front to see the knees and from the side to see the bend. This is the same jump the Landing Error Scoring System uses.' },
    ] },
    sources: [SRC.padua, SRC.hewett],
    assumptions: 'Joint angles are modelled for a good landing; they are targets, not measured data.',
  },
  'agility-cut': {
    setup: [
      { k: 'Approach', v: 'Run in at a controlled speed, eyes up.' },
      { k: 'Brake', v: 'Slow down on the step before the cut (the penultimate step).', why: 'Braking early lets the cut itself be quick and keeps the load off the plant knee.' },
      { k: 'Plant', v: 'Outside foot wide of the hips, hips low, trunk turning into the new direction.' },
      { k: 'Knee', v: 'In line with the toes on the plant; no inward collapse.' },
      { k: 'Exit', v: 'Short, quick first steps along the new line.' },
    ],
    detail: { label: 'Faults', blocks: [
      { type: 'grid', items: [['Approach', '~4.5 m/s'], ['Cut angle', '45°'], ['Plant contact', '~0.28 s'], ['Plant knee', '~55°']] },
      { type: 'rows', title: 'What coaches fix first', items: [
        { k: 'No brake', v: 'All the braking happens on the plant step.', why: 'Fix: a longer, heel-first penultimate step.', t: 0.6, cam: 'best' },
        { k: 'Tall plant', v: 'Hips stay high on the plant.', why: 'Fix: sink the hips; lower is faster and safer.', t: 1.0, cam: 'best' },
        { k: 'Knee in', v: 'The plant knee caves inward.', why: 'Fix: knee over the toes; lateral bounds and single-leg landings.', t: 1.0, cam: 'best' },
        { k: 'Trunk late', v: 'The trunk keeps facing the old direction.', why: 'Fix: turn the chest and eyes first; the hips follow.', t: 1.14, cam: 'overhead' },
      ] },
    ] },
    sources: [SRC.dos, SRC.sheppard],
    assumptions: 'Speeds, angles and contact times are typical values for a side-step cut, modelled for a trained teen athlete.',
  },
};
