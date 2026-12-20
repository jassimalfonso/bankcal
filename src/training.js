import { WORKOUTS } from './calc.js'

// Exercise library, levels and workout plans for the Train tab.
// Sets, reps and rest follow common strength-training guidance for each level
// (e.g. ACSM: 2–4 sets of 8–12 reps for general strength; beginners start with 1–2 sets).
// Weight ranges are conservative STARTING points per dumbbell, not targets.

export const LEVELS = [
  { id: 'beginner', label: 'Beginner', hint: 'New or back after a break' },
  { id: 'intermediate', label: 'Intermediate', hint: 'Training regularly for 3+ months' },
  { id: 'advanced', label: 'Advanced', hint: 'A year or more of steady training' },
]

export const GROUPS = [
  { id: 'all', label: 'All' }, { id: 'legs', label: 'Legs' }, { id: 'push', label: 'Push' },
  { id: 'pull', label: 'Pull' }, { id: 'core', label: 'Core' }, { id: 'cardio', label: 'Cardio' },
  { id: 'mobility', label: 'Mobility' },
]

// log: how it's saved in Deposits ({ type } from calc WORKOUTS; weighted ones use 'dumbbells' with kg)
// kg: starting range per dumbbell [low, high] by sex and level; one: true = a single dumbbell
export const EXERCISES = [
  {
    id: 'squat', name: 'Squat', emoji: '🦵', group: 'legs', muscles: 'Thighs, glutes, core', equipment: 'None or a chair',
    log: { type: 'squats' },
    levels: {
      beginner: { variant: 'Box squat to a chair', sets: 2, reps: '8–10', rest: '60–90 s' },
      intermediate: { variant: 'Bodyweight squat', sets: 3, reps: '12–15', rest: '60 s' },
      advanced: { variant: 'Pause squat (2 s at the bottom)', sets: 4, reps: '12–15', rest: '60 s' },
    },
    steps: ['Stand with feet shoulder-width apart, toes turned out slightly.', 'Push your hips back and bend your knees, as if sitting into a chair.', 'Go down until thighs are about parallel to the floor, or as low as you can with a flat back.', 'Drive through your whole foot to stand back up.'],
    cues: ['Chest up, eyes forward', 'Knees track over your toes, not caving in', 'Heels stay down', 'Back stays neutral, not rounded'],
    mistakes: ['Knees collapsing inward', 'Heels lifting', 'Rounding the lower back at the bottom'],
    breathing: 'Breathe in on the way down, out as you stand.',
  },
  {
    id: 'goblet', name: 'Goblet squat', emoji: '🏋️', group: 'legs', muscles: 'Thighs, glutes, core', equipment: '1 dumbbell',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [4, 8], intermediate: [10, 14], advanced: [16, 24] }, m: { beginner: [8, 12], intermediate: [16, 22], advanced: [24, 32] } },
    levels: {
      beginner: { variant: 'Light dumbbell, to a chair', sets: 2, reps: '8–10', rest: '90 s' },
      intermediate: { variant: 'Full-depth goblet squat', sets: 3, reps: '8–12', rest: '90 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 4, reps: '8–10', rest: '2 min' },
    },
    steps: ['Hold one dumbbell vertically against your chest, both hands under the top end.', 'Feet shoulder-width, toes slightly out.', 'Sit down between your heels, keeping the weight close.', 'Stand up by pushing the floor away.'],
    cues: ['Elbows point down, inside the knees at the bottom', 'Torso stays tall', 'Weight in mid-foot and heels'],
    mistakes: ['Letting the dumbbell drift away from the chest', 'Leaning forward', 'Bouncing at the bottom'],
    breathing: 'Breathe in and brace before lowering, breathe out near the top.',
  },
  {
    id: 'lunge', name: 'Reverse lunge', emoji: '🚶', group: 'legs', muscles: 'Thighs, glutes, balance', equipment: 'None, or 2 dumbbells',
    log: { type: 'lunges' },
    kg: { f: { beginner: [0, 0], intermediate: [4, 8], advanced: [9, 12] }, m: { beginner: [0, 0], intermediate: [6, 12], advanced: [14, 20] } },
    levels: {
      beginner: { variant: 'Bodyweight, holding a wall for balance', sets: 2, reps: '6–8 each leg', rest: '60 s' },
      intermediate: { variant: 'Holding dumbbells at your sides', sets: 3, reps: '8–10 each leg', rest: '90 s' },
      advanced: { variant: 'Heavier, or with a front knee pause', sets: 3, reps: '10–12 each leg', rest: '90 s' },
    },
    steps: ['Stand tall, feet hip-width apart.', 'Step one foot back and lower until both knees are bent about 90°.', 'Back knee hovers just above the floor.', 'Push through the front heel to step back to standing.'],
    cues: ['Front knee stays over the ankle', 'Torso upright', 'Hips square to the front'],
    mistakes: ['Front knee shooting past the toes and heel lifting', 'Steps too short', 'Leaning sideways'],
    breathing: 'In as you step back, out as you return.',
  },
  {
    id: 'rdl', name: 'Romanian deadlift', emoji: '🏋️', group: 'pull', muscles: 'Hamstrings, glutes, lower back', equipment: '2 dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [4, 6], intermediate: [8, 12], advanced: [14, 20] }, m: { beginner: [8, 10], intermediate: [12, 18], advanced: [20, 28] } },
    levels: {
      beginner: { variant: 'Light dumbbells, to mid-shin', sets: 2, reps: '8–10', rest: '90 s' },
      intermediate: { variant: 'Full range, slow lowering', sets: 3, reps: '8–12', rest: '90 s' },
      advanced: { variant: 'Heavier, or single-leg', sets: 4, reps: '8–10', rest: '2 min' },
    },
    steps: ['Stand with dumbbells in front of your thighs, soft knees.', 'Push your hips straight back, letting the weights slide down your legs.', 'Stop when you feel a strong hamstring stretch, usually just below the knees.', 'Squeeze your glutes to stand back up.'],
    cues: ['Back flat from head to hips', 'Weights stay close to the legs', 'It’s a hip hinge, not a squat: shins stay nearly vertical'],
    mistakes: ['Rounding the back to reach lower', 'Bending the knees too much', 'Leaning back at the top'],
    breathing: 'Breathe in at the top and brace, out as you stand.',
    caution: 'Stop if you feel it in your lower back rather than your hamstrings. Lighten the weight and shorten the range.',
  },
  {
    id: 'bridge', name: 'Glute bridge', emoji: '🍑', group: 'legs', muscles: 'Glutes, hamstrings', equipment: 'None, or 1 dumbbell',
    log: { type: 'bridge' },
    levels: {
      beginner: { variant: 'Two-leg bridge', sets: 2, reps: '10–12', rest: '45 s' },
      intermediate: { variant: 'Dumbbell on hips, 2 s squeeze', sets: 3, reps: '12–15', rest: '60 s' },
      advanced: { variant: 'Single-leg bridge', sets: 3, reps: '10–12 each leg', rest: '60 s' },
    },
    steps: ['Lie on your back, knees bent, feet flat and hip-width apart.', 'Press through your heels and lift your hips until body is in a straight line from knees to shoulders.', 'Squeeze your glutes at the top for a second.', 'Lower slowly.'],
    cues: ['Ribs down, don’t arch the lower back', 'Push through the heels', 'Knees stay hip-width'],
    mistakes: ['Overarching at the top', 'Pushing through the toes', 'Rushing the reps'],
    breathing: 'Out as you lift, in as you lower.',
  },
  {
    id: 'pushup', name: 'Push-up', emoji: '💪', group: 'push', muscles: 'Chest, shoulders, triceps, core', equipment: 'None',
    log: { type: 'pushups' },
    levels: {
      beginner: { variant: 'Incline push-up (hands on a bench or wall)', sets: 2, reps: '6–10', rest: '60–90 s' },
      intermediate: { variant: 'Full push-up (knees down for the last reps if needed)', sets: 3, reps: '8–12', rest: '60–90 s' },
      advanced: { variant: 'Full push-up, feet raised or 3 s lowering', sets: 4, reps: '10–15', rest: '90 s' },
    },
    steps: ['Hands slightly wider than shoulders, body in a straight line from head to heels.', 'Lower your chest towards the floor, elbows at about 45° from your body.', 'Go down until your chest is a fist’s height off the floor.', 'Push the floor away to straighten your arms.'],
    cues: ['Squeeze glutes and brace your stomach: no sagging hips', 'Elbows angled back, not flared out wide', 'Neck in line with your spine'],
    mistakes: ['Hips sagging or piked up', 'Elbows flaring to 90°', 'Half reps'],
    breathing: 'In on the way down, out as you push.',
  },
  {
    id: 'press', name: 'Dumbbell chest press', emoji: '🏋️', group: 'push', muscles: 'Chest, shoulders, triceps', equipment: '2 dumbbells, bench or floor',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [3, 5], intermediate: [6, 10], advanced: [12, 16] }, m: { beginner: [6, 10], intermediate: [12, 18], advanced: [20, 30] } },
    levels: {
      beginner: { variant: 'Floor press (lying on the floor)', sets: 2, reps: '8–10', rest: '90 s' },
      intermediate: { variant: 'Bench press', sets: 3, reps: '8–12', rest: '90 s' },
      advanced: { variant: 'Heavier, or incline bench', sets: 4, reps: '6–10', rest: '2 min' },
    },
    steps: ['Lie back holding dumbbells above your chest, palms facing your feet.', 'Lower them slowly to the sides of your chest, elbows about 45° from your body.', 'Press back up until arms are straight but not locked.'],
    cues: ['Shoulder blades pulled back and down', 'Feet flat on the floor', 'Wrists stacked over elbows'],
    mistakes: ['Elbows flared straight out', 'Bouncing the weights', 'Lower back arching off the bench'],
    breathing: 'In as you lower, out as you press.',
  },
  {
    id: 'shoulder', name: 'Shoulder press', emoji: '🙆', group: 'push', muscles: 'Shoulders, triceps, upper back', equipment: '2 dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [2, 4], intermediate: [5, 8], advanced: [9, 12] }, m: { beginner: [5, 8], intermediate: [9, 14], advanced: [15, 22] } },
    levels: {
      beginner: { variant: 'Seated, back supported', sets: 2, reps: '8–10', rest: '90 s' },
      intermediate: { variant: 'Standing press', sets: 3, reps: '8–12', rest: '90 s' },
      advanced: { variant: 'Heavier standing press', sets: 4, reps: '6–10', rest: '2 min' },
    },
    steps: ['Hold dumbbells at shoulder height, palms facing forward.', 'Press straight up until arms are extended overhead.', 'Lower slowly back to your shoulders.'],
    cues: ['Brace your stomach and squeeze glutes: no leaning back', 'Wrists over elbows', 'Head moves slightly back as weights pass your face'],
    mistakes: ['Arching the lower back', 'Pressing forward instead of up', 'Shrugging the shoulders to the ears'],
    breathing: 'Out as you press, in as you lower.',
    caution: 'Skip or go lighter if you have shoulder pain when your arms are overhead.',
  },
  {
    id: 'row', name: 'One-arm dumbbell row', emoji: '🚣', group: 'pull', muscles: 'Upper back, lats, biceps', equipment: '1 dumbbell, bench or chair',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [4, 6], intermediate: [8, 12], advanced: [14, 18] }, m: { beginner: [8, 12], intermediate: [14, 20], advanced: [22, 32] } },
    levels: {
      beginner: { variant: 'Supported on a bench or chair', sets: 2, reps: '8–10 each arm', rest: '60 s' },
      intermediate: { variant: 'Supported, 1 s squeeze at the top', sets: 3, reps: '10–12 each arm', rest: '60–90 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 4, reps: '8–10 each arm', rest: '90 s' },
    },
    steps: ['Put one knee and the same-side hand on a bench, back flat.', 'Hold the dumbbell with your free arm hanging straight down.', 'Pull your elbow up towards your hip until the dumbbell reaches your waist.', 'Lower slowly until your arm is straight.'],
    cues: ['Back flat and level, like a tabletop', 'Pull with your back, not your arm', 'Don’t twist your torso open'],
    mistakes: ['Jerking the weight up', 'Rotating the body', 'Shrugging instead of rowing'],
    breathing: 'Out as you pull, in as you lower.',
  },
  {
    id: 'curl', name: 'Bicep curl', emoji: '💪', group: 'pull', muscles: 'Biceps, forearms', equipment: '2 dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [2, 4], intermediate: [5, 7], advanced: [8, 10] }, m: { beginner: [4, 6], intermediate: [8, 12], advanced: [12, 16] } },
    levels: {
      beginner: { variant: 'Alternating arms', sets: 2, reps: '10–12', rest: '60 s' },
      intermediate: { variant: 'Both arms together', sets: 3, reps: '10–12', rest: '60 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 3, reps: '8–10', rest: '90 s' },
    },
    steps: ['Stand tall, dumbbells at your sides, palms facing forward.', 'Curl the weights up by bending your elbows.', 'Squeeze at the top, then lower slowly to full extension.'],
    cues: ['Elbows pinned to your sides', 'No swinging from the hips', 'Full range: straight arm at the bottom'],
    mistakes: ['Swinging the body', 'Elbows drifting forward', 'Dropping the weight quickly'],
    breathing: 'Out as you curl, in as you lower.',
  },
  {
    id: 'hang', name: 'Dead hang', emoji: '🙌', group: 'pull', muscles: 'Grip, shoulders, back', equipment: 'Pull-up bar',
    log: { type: 'hang', sec: true },
    levels: {
      beginner: { variant: 'Feet lightly touching a box to take some weight', sets: 3, reps: '10–20 s', rest: '60 s' },
      intermediate: { variant: 'Full dead hang', sets: 3, reps: '20–40 s', rest: '60 s' },
      advanced: { variant: 'Active hang (shoulders pulled down)', sets: 3, reps: '40–60 s', rest: '90 s' },
    },
    steps: ['Grip the bar slightly wider than your shoulders, palms facing away.', 'Lift your feet and hang with straight arms.', 'Hold for the time, then step down with control.'],
    cues: ['Breathe steadily', 'Keep a light brace in your stomach', 'Don’t let your body swing'],
    mistakes: ['Dropping off the bar instead of stepping down', 'Holding your breath'],
    breathing: 'Slow, steady breaths throughout.',
    caution: 'Use a sturdy bar and a step to get on and off safely.',
  },
  {
    id: 'plank', name: 'Plank', emoji: '📏', group: 'core', muscles: 'Core, shoulders', equipment: 'None',
    log: { type: 'plank', sec: true },
    levels: {
      beginner: { variant: 'Knee plank', sets: 3, reps: '15–25 s', rest: '45 s' },
      intermediate: { variant: 'Forearm plank', sets: 3, reps: '30–45 s', rest: '45 s' },
      advanced: { variant: 'Plank with shoulder taps or leg lifts', sets: 3, reps: '45–60 s', rest: '60 s' },
    },
    steps: ['Forearms on the floor, elbows under shoulders.', 'Step your feet back so your body forms a straight line.', 'Hold, pressing the floor away.'],
    cues: ['Squeeze glutes and brace your stomach', 'Hips level, not sagging or piked', 'Look at the floor just ahead of your hands'],
    mistakes: ['Hips dropping', 'Holding your breath', 'Shoulders sinking'],
    breathing: 'Short, steady breaths while staying braced.',
  },
  {
    id: 'deadbug', name: 'Dead bug', emoji: '🪲', group: 'core', muscles: 'Deep core', equipment: 'None',
    log: { type: 'situps' },
    levels: {
      beginner: { variant: 'Legs only, arms on the floor', sets: 2, reps: '6 each side', rest: '45 s' },
      intermediate: { variant: 'Opposite arm and leg', sets: 3, reps: '8 each side', rest: '45 s' },
      advanced: { variant: 'Holding a light dumbbell, slow tempo', sets: 3, reps: '10 each side', rest: '60 s' },
    },
    steps: ['Lie on your back, arms straight up, knees bent at 90° over your hips.', 'Press your lower back gently into the floor.', 'Slowly lower one arm behind you and the opposite leg towards the floor.', 'Return and switch sides.'],
    cues: ['Lower back stays flat on the floor', 'Move slowly', 'Only go as low as you can without arching'],
    mistakes: ['Back arching off the floor', 'Rushing', 'Holding your breath'],
    breathing: 'Breathe out as you extend, in as you return.',
  },
  {
    id: 'jacks', name: 'Jumping jacks', emoji: '⭐', group: 'cardio', muscles: 'Full body, heart and lungs', equipment: 'None',
    log: { type: 'jacks' },
    levels: {
      beginner: { variant: 'Step jacks (no jump)', sets: 2, reps: '20', rest: '30 s' },
      intermediate: { variant: 'Jumping jacks', sets: 3, reps: '30', rest: '30 s' },
      advanced: { variant: 'Fast jumping jacks', sets: 4, reps: '40', rest: '20 s' },
    },
    steps: ['Stand with feet together, arms at your sides.', 'Jump your feet out while raising your arms overhead.', 'Jump back to the start.'],
    cues: ['Land softly on the balls of your feet', 'Knees slightly bent', 'Stay light and rhythmic'],
    mistakes: ['Landing flat-footed and heavy', 'Locked knees'],
    breathing: 'Keep breathing rhythmically; don’t hold it.',
  },
  {
    id: 'burpee', name: 'Burpee', emoji: '🔥', group: 'cardio', muscles: 'Full body, heart and lungs', equipment: 'None',
    log: { type: 'burpees' },
    levels: {
      beginner: { variant: 'Walk-out burpee (step back, no push-up, no jump)', sets: 2, reps: '5–6', rest: '60 s' },
      intermediate: { variant: 'Burpee without the push-up', sets: 3, reps: '8–10', rest: '60 s' },
      advanced: { variant: 'Full burpee with push-up and jump', sets: 4, reps: '10–12', rest: '45 s' },
    },
    steps: ['Squat down and place your hands on the floor.', 'Jump or step your feet back into a plank.', 'Jump or step your feet back to your hands.', 'Stand up, or jump with arms overhead.'],
    cues: ['Keep a straight plank, no sagging hips', 'Land softly', 'Move at a pace you can control'],
    mistakes: ['Hips dropping in the plank', 'Landing with straight legs'],
    breathing: 'Out on the effort, then recover before the next rep.',
  },
  // ───── More to choose from ─────
  {
    id: 'stepup', name: 'Step-up', emoji: '🪜', group: 'legs', muscles: 'Thighs, glutes, balance', equipment: 'A sturdy step, bench or stair',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Low step, one hand on a wall', sets: 2, reps: '8 each leg', rest: '60 s' },
      intermediate: { variant: 'Knee-height step', sets: 3, reps: '10 each leg', rest: '60 s' },
      advanced: { variant: 'Holding dumbbells, slow lowering', sets: 3, reps: '10–12 each leg', rest: '90 s' },
    },
    steps: ['Stand facing the step and place one whole foot on it.', 'Push through that heel to stand up tall on the step.', 'Bring the other foot up to tap the step.', 'Lower back down slowly with the same leg in control.'],
    cues: ['Whole foot on the step', 'Knee tracks over your toes', 'Stand fully tall at the top'],
    mistakes: ['Pushing off the back foot', 'Dropping down fast', 'Knee caving inward'],
    breathing: 'Breathe out as you step up, in as you lower.',
  },
  {
    id: 'calf', name: 'Calf raise', emoji: '🦶', group: 'legs', muscles: 'Calves, ankles', equipment: 'None, or a step',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Two legs, holding a wall', sets: 2, reps: '12–15', rest: '45 s' },
      intermediate: { variant: 'On a step, full stretch at the bottom', sets: 3, reps: '15', rest: '45 s' },
      advanced: { variant: 'Single leg on a step', sets: 3, reps: '10–12 each leg', rest: '60 s' },
    },
    steps: ['Stand tall with feet hip-width apart, holding something for balance.', 'Rise onto the balls of your feet as high as you can.', 'Pause for a second at the top.', 'Lower your heels slowly.'],
    cues: ['Straight up and down, not rocking forward', 'Pause at the top', 'Slow on the way down'],
    mistakes: ['Bouncing', 'Rolling onto the outside of the feet', 'Tiny half reps'],
    breathing: 'Breathe out as you rise, in as you lower.',
  },
  {
    id: 'wallsit', name: 'Wall sit', emoji: '🧱', group: 'legs', muscles: 'Thighs, glutes', equipment: 'A wall',
    log: { type: 'plank', sec: true },
    levels: {
      beginner: { variant: 'Higher sit, knees only slightly bent', sets: 3, reps: '15–20 s', rest: '45 s' },
      intermediate: { variant: 'Thighs parallel to the floor', sets: 3, reps: '30–45 s', rest: '60 s' },
      advanced: { variant: 'Parallel, holding a dumbbell', sets: 3, reps: '45–60 s', rest: '60 s' },
    },
    steps: ['Stand with your back flat against a wall, feet about two foot-lengths forward.', 'Slide down until your knees are bent, as if sitting on a chair.', 'Hold, with your weight in your heels.', 'Push up through your heels to finish.'],
    cues: ['Whole back on the wall', 'Knees above ankles', 'Keep breathing'],
    mistakes: ['Hands pushing on the thighs', 'Knees drifting past the toes', 'Holding your breath'],
    breathing: 'Slow, steady breaths. Don’t hold your breath.',
  },
  {
    id: 'sumo', name: 'Sumo squat', emoji: '🏋️', group: 'legs', muscles: 'Inner thighs, glutes, thighs', equipment: '1 dumbbell',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [0, 0], intermediate: [8, 12], advanced: [14, 22] }, m: { beginner: [0, 0], intermediate: [14, 20], advanced: [22, 30] } },
    levels: {
      beginner: { variant: 'Bodyweight, wide stance', sets: 2, reps: '10', rest: '60 s' },
      intermediate: { variant: 'One dumbbell held low with both hands', sets: 3, reps: '10–12', rest: '90 s' },
      advanced: { variant: 'Heavier, 2 s pause at the bottom', sets: 4, reps: '8–10', rest: '90 s' },
    },
    steps: ['Stand with feet wider than your shoulders, toes turned out.', 'Hold the dumbbell with both hands, hanging between your legs.', 'Bend your knees out over your toes and lower your hips straight down.', 'Push through your heels to stand, squeezing your glutes.'],
    cues: ['Knees push out over the toes', 'Chest up, back flat', 'Hips go straight down'],
    mistakes: ['Knees caving in', 'Leaning far forward', 'Heels lifting'],
    breathing: 'Breathe in on the way down, out as you stand.',
  },
  {
    id: 'dip', name: 'Chair dip', emoji: '🪑', group: 'push', muscles: 'Triceps, shoulders, chest', equipment: 'A sturdy chair or bench',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Knees bent, feet close', sets: 2, reps: '6–8', rest: '60 s' },
      intermediate: { variant: 'Legs straighter', sets: 3, reps: '8–12', rest: '60 s' },
      advanced: { variant: 'Feet raised on a second chair', sets: 3, reps: '10–15', rest: '90 s' },
    },
    steps: ['Sit on the edge of the chair, hands gripping the edge beside your hips.', 'Slide your hips just off the front, arms straight.', 'Bend your elbows straight back to lower your hips.', 'Push back up until your arms are straight.'],
    cues: ['Elbows point back, not out', 'Hips stay close to the chair', 'Shoulders down, away from your ears'],
    mistakes: ['Going so low the shoulders roll forward', 'Elbows flaring wide', 'Using a chair that can slide'],
    breathing: 'Breathe in as you lower, out as you push up.',
    caution: 'Skip this one if it pinches the front of your shoulder.',
  },
  {
    id: 'triceps', name: 'Overhead triceps extension', emoji: '💪', group: 'push', muscles: 'Triceps', equipment: '1 dumbbell',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [2, 4], intermediate: [5, 8], advanced: [8, 12] }, m: { beginner: [4, 8], intermediate: [8, 12], advanced: [12, 18] } },
    levels: {
      beginner: { variant: 'Seated, light dumbbell', sets: 2, reps: '10–12', rest: '60 s' },
      intermediate: { variant: 'Standing', sets: 3, reps: '10–12', rest: '60 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 3, reps: '8–10', rest: '90 s' },
    },
    steps: ['Hold one dumbbell with both hands and press it overhead.', 'Keep your upper arms close to your ears.', 'Bend your elbows to lower the dumbbell behind your head.', 'Straighten your arms to lift it back up.'],
    cues: ['Elbows point forward, not out', 'Only the forearms move', 'Ribs down, no arching'],
    mistakes: ['Elbows flaring wide', 'Arching the lower back', 'Swinging the weight'],
    breathing: 'Breathe in as you lower, out as you straighten.',
  },
  {
    id: 'lateral', name: 'Lateral raise', emoji: '🕊️', group: 'push', muscles: 'Shoulders', equipment: '2 light dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [1, 2], intermediate: [3, 4], advanced: [5, 7] }, m: { beginner: [2, 4], intermediate: [5, 7], advanced: [8, 10] } },
    levels: {
      beginner: { variant: 'Very light, to just below shoulder height', sets: 2, reps: '10–12', rest: '60 s' },
      intermediate: { variant: 'To shoulder height, 1 s pause', sets: 3, reps: '12–15', rest: '60 s' },
      advanced: { variant: '3 s lowering', sets: 4, reps: '12–15', rest: '60 s' },
    },
    steps: ['Stand tall, dumbbells at your sides, elbows slightly bent.', 'Lift your arms out to the sides until they reach shoulder height.', 'Pause for a moment.', 'Lower slowly.'],
    cues: ['Lead with your elbows', 'Stop at shoulder height', 'Shoulders stay down'],
    mistakes: ['Swinging the body', 'Shrugging', 'Going too heavy'],
    breathing: 'Breathe out as you lift, in as you lower.',
  },
  {
    id: 'bentrow', name: 'Bent-over row', emoji: '🚣', group: 'pull', muscles: 'Upper back, lats, biceps', equipment: '2 dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [3, 5], intermediate: [6, 10], advanced: [12, 16] }, m: { beginner: [6, 10], intermediate: [12, 18], advanced: [20, 28] } },
    levels: {
      beginner: { variant: 'Light, shallow lean', sets: 2, reps: '8–10', rest: '60–90 s' },
      intermediate: { variant: 'Back near parallel, 1 s squeeze', sets: 3, reps: '10–12', rest: '90 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 4, reps: '8–10', rest: '90 s' },
    },
    steps: ['Stand holding the dumbbells, soft knees.', 'Push your hips back and lean forward with a flat back.', 'Pull both elbows up and back, squeezing your shoulder blades together.', 'Lower the weights slowly.'],
    cues: ['Back flat, neck in line', 'Elbows brush your ribs', 'Squeeze at the top'],
    mistakes: ['Rounding the back', 'Jerking the weights up', 'Standing up with each rep'],
    breathing: 'Breathe out as you pull, in as you lower.',
    caution: 'If your lower back complains, use the one-arm row with a hand on a bench instead.',
  },
  {
    id: 'superman', name: 'Superman', emoji: '🦸', group: 'pull', muscles: 'Lower back, glutes, shoulders', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Arms and chest only', sets: 2, reps: '8', rest: '45 s' },
      intermediate: { variant: 'Arms and legs, 2 s hold', sets: 3, reps: '10', rest: '45 s' },
      advanced: { variant: 'Arms and legs, 5 s hold', sets: 3, reps: '12', rest: '60 s' },
    },
    steps: ['Lie face down, arms stretched out in front of you.', 'Lift your arms, chest and legs a few centimetres off the floor.', 'Hold, squeezing your glutes.', 'Lower slowly.'],
    cues: ['Eyes on the floor, neck long', 'Lift from the glutes and upper back', 'Small, controlled lift'],
    mistakes: ['Craning the neck up', 'Jerking up high', 'Holding your breath'],
    breathing: 'Breathe out as you lift, in as you lower.',
  },
  {
    id: 'pullup', name: 'Pull-up', emoji: '🧗', group: 'pull', muscles: 'Lats, upper back, biceps, grip', equipment: 'Pull-up bar',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Negatives: jump up, lower for 5 s', sets: 3, reps: '3–5', rest: '90 s' },
      intermediate: { variant: 'Chin-up, or band-assisted pull-up', sets: 3, reps: '4–6', rest: '2 min' },
      advanced: { variant: 'Full pull-up', sets: 4, reps: '6–10', rest: '2 min' },
    },
    steps: ['Hang from the bar with hands just wider than your shoulders.', 'Pull your shoulders down, then pull your chest toward the bar.', 'Bring your chin over the bar.', 'Lower all the way down slowly.'],
    cues: ['Shoulders down first', 'Elbows drive toward your hips', 'Full hang at the bottom'],
    mistakes: ['Kicking or swinging', 'Half reps', 'Dropping down fast'],
    breathing: 'Breathe out as you pull up, in as you lower.',
  },
  {
    id: 'crunch', name: 'Crunch', emoji: '🔄', group: 'core', muscles: 'Abs', equipment: 'None',
    log: { type: 'situps' },
    levels: {
      beginner: { variant: 'Hands sliding up the thighs', sets: 2, reps: '10', rest: '45 s' },
      intermediate: { variant: 'Fingertips by your temples', sets: 3, reps: '15', rest: '45 s' },
      advanced: { variant: 'Legs raised, 3 s lowering', sets: 3, reps: '15–20', rest: '60 s' },
    },
    steps: ['Lie on your back, knees bent, feet flat.', 'Tighten your abs and curl your shoulders off the floor.', 'Pause at the top.', 'Lower slowly.'],
    cues: ['Lower back stays on the floor', 'Chin off your chest', 'Slow and small'],
    mistakes: ['Pulling on the neck', 'Sitting all the way up with momentum', 'Rushing'],
    breathing: 'Breathe out as you curl up, in as you lower.',
  },
  {
    id: 'sideplank', name: 'Side plank', emoji: '📐', group: 'core', muscles: 'Side abs, hips, shoulders', equipment: 'None',
    log: { type: 'plank', sec: true },
    levels: {
      beginner: { variant: 'From the knees', sets: 2, reps: '10–15 s each side', rest: '45 s' },
      intermediate: { variant: 'Legs straight', sets: 3, reps: '20–30 s each side', rest: '45 s' },
      advanced: { variant: 'Top leg raised', sets: 3, reps: '30–45 s each side', rest: '60 s' },
    },
    steps: ['Lie on your side, elbow under your shoulder.', 'Lift your hips so your body is a straight line.', 'Hold, top hand on your hip.', 'Lower, then switch sides.'],
    cues: ['Hips high and stacked', 'Body in one line', 'Elbow under shoulder'],
    mistakes: ['Hips sagging', 'Rolling forward', 'Holding your breath'],
    breathing: 'Slow, steady breaths.',
  },
  {
    id: 'legraise', name: 'Lying leg raise', emoji: '🦵', group: 'core', muscles: 'Lower abs, hip flexors', equipment: 'None',
    log: { type: 'situps' },
    levels: {
      beginner: { variant: 'Knees bent', sets: 2, reps: '8', rest: '45 s' },
      intermediate: { variant: 'Legs straight', sets: 3, reps: '10–12', rest: '45 s' },
      advanced: { variant: 'Slow lowering, hips lift at the top', sets: 3, reps: '12–15', rest: '60 s' },
    },
    steps: ['Lie on your back, legs straight, hands by your hips.', 'Press your lower back into the floor.', 'Lift your legs until they point at the ceiling.', 'Lower them slowly, stopping just above the floor.'],
    cues: ['Lower back stays down', 'Slow on the way down', 'Head rests on the floor'],
    mistakes: ['Back arching off the floor', 'Dropping the legs', 'Swinging'],
    breathing: 'Breathe out as you lift, in as you lower.',
    caution: 'If your back arches, bend your knees or don’t lower as far.',
  },
  {
    id: 'birddog', name: 'Bird dog', emoji: '🐕', group: 'core', muscles: 'Lower back, core, balance', equipment: 'None',
    log: { type: 'situps' },
    levels: {
      beginner: { variant: 'One arm or one leg at a time', sets: 2, reps: '6 each side', rest: '45 s' },
      intermediate: { variant: 'Opposite arm and leg', sets: 3, reps: '8 each side', rest: '45 s' },
      advanced: { variant: '3 s hold, then elbow to knee', sets: 3, reps: '10 each side', rest: '60 s' },
    },
    steps: ['Start on hands and knees, hands under shoulders, knees under hips.', 'Reach one arm forward and the opposite leg back.', 'Hold with your hips level.', 'Return slowly and switch sides.'],
    cues: ['Hips stay level', 'Back flat like a table', 'Reach long, not high'],
    mistakes: ['Hips twisting open', 'Arching the back', 'Rushing'],
    breathing: 'Breathe out as you reach, in as you return.',
  },
  {
    id: 'climbers', name: 'Mountain climbers', emoji: '⛰️', group: 'cardio', muscles: 'Core, shoulders, heart and lungs', equipment: 'None',
    log: { type: 'climbers' },
    levels: {
      beginner: { variant: 'Slow step-ins', sets: 2, reps: '16', rest: '45 s' },
      intermediate: { variant: 'Steady run', sets: 3, reps: '24', rest: '30 s' },
      advanced: { variant: 'Fast', sets: 4, reps: '30', rest: '20 s' },
    },
    steps: ['Start in a push-up position, hands under shoulders.', 'Drive one knee toward your chest.', 'Switch legs quickly, as if running.', 'Keep your hips low and level.'],
    cues: ['Hips level with shoulders', 'Hands under shoulders', 'Core tight'],
    mistakes: ['Hips bouncing up', 'Hands creeping forward', 'Short, shuffling steps'],
    breathing: 'Quick, steady breaths in time with your legs.',
  },
  {
    id: 'highknees', name: 'High knees', emoji: '🏃', group: 'cardio', muscles: 'Legs, core, heart and lungs', equipment: 'None',
    log: { type: 'highknees' },
    levels: {
      beginner: { variant: 'Marching high knees', sets: 2, reps: '20', rest: '30 s' },
      intermediate: { variant: 'Jogging high knees', sets: 3, reps: '30', rest: '30 s' },
      advanced: { variant: 'Sprint high knees', sets: 4, reps: '40', rest: '20 s' },
    },
    steps: ['Stand tall, feet hip-width apart.', 'Lift one knee to hip height.', 'Switch legs quickly, landing on the balls of your feet.', 'Pump your arms as if running.'],
    cues: ['Knees to hip height', 'Stand tall, don’t lean back', 'Light, quick feet'],
    mistakes: ['Leaning back', 'Heavy, flat landings', 'Knees barely lifting'],
    breathing: 'Breathe steadily. Don’t hold your breath.',
  },

  // ───── Gym moves with no overhead lifting (cables, machines, carries) ─────
  {
    id: 'trapdl', name: 'Trap-bar deadlift', emoji: '🏋️', group: 'legs', muscles: 'Thighs, glutes, back, grip', equipment: 'Trap (hex) bar',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [25, 40], intermediate: [45, 70], advanced: [75, 100] }, m: { beginner: [40, 60], intermediate: [70, 100], advanced: [110, 160] } },
    levels: {
      beginner: { variant: 'High handles, light bar', sets: 2, reps: '6–8', rest: '2 min' },
      intermediate: { variant: 'Low handles', sets: 3, reps: '6–8', rest: '2 min' },
      advanced: { variant: 'Heavier, 1 s pause at the bottom', sets: 4, reps: '5–6', rest: '2–3 min' },
    },
    steps: ['Stand in the middle of the bar, feet hip-width apart.', 'Push your hips back and bend your knees to grip the handles, arms straight.', 'Brace your stomach, then push the floor away to stand up tall.', 'Lower the bar the same way, hips back first.'],
    cues: ['Arms stay straight and down, like hooks', 'Chest up, back flat', 'Shoulders pulled down, away from your ears'],
    mistakes: ['Rounding the back to reach the handles', 'Jerking the bar off the floor', 'Leaning back at the top'],
    breathing: 'Big breath in and brace before you lift, out at the top.',
  },
  {
    id: 'splitsquat', name: 'Bulgarian split squat', emoji: '🦵', group: 'legs', muscles: 'Thighs, glutes, balance', equipment: 'A bench, 2 dumbbells optional',
    log: { type: 'lunges' },
    kg: { f: { beginner: [0, 0], intermediate: [4, 6], advanced: [8, 12] }, m: { beginner: [0, 0], intermediate: [6, 10], advanced: [12, 20] } },
    levels: {
      beginner: { variant: 'Bodyweight, holding a rail for balance', sets: 2, reps: '6–8 each leg', rest: '60 s' },
      intermediate: { variant: 'Dumbbells at your sides', sets: 3, reps: '8 each leg', rest: '60–90 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 3, reps: '8–10 each leg', rest: '90 s' },
    },
    steps: ['Stand a big step in front of a bench and rest the top of your back foot on it.', 'Lower straight down until your front thigh is about level with the floor.', 'Push through your front heel to stand back up.', 'Finish all reps, then switch legs.'],
    cues: ['Front knee tracks over your toes', 'Body tall, slight lean forward is fine', 'Most of the weight on the front leg'],
    mistakes: ['Front foot too close to the bench', 'Pushing off the back foot', 'Knee caving inward'],
    breathing: 'In as you lower, out as you stand.',
  },
  {
    id: 'inclinepush', name: 'Incline push-up', emoji: '💪', group: 'push', muscles: 'Chest, shoulders, triceps, core', equipment: 'A bench, box or bar',
    log: { type: 'pushups' },
    levels: {
      beginner: { variant: 'Hands on a high bench or bar', sets: 2, reps: '6–10', rest: '60 s' },
      intermediate: { variant: 'Hands on a low bench', sets: 3, reps: '8–12', rest: '60 s' },
      advanced: { variant: 'Floor push-up, 2 s lowering', sets: 3, reps: '10–15', rest: '60–90 s' },
    },
    steps: ['Put your hands on the edge of a bench, slightly wider than your shoulders.', 'Walk your feet back until your body is one straight line.', 'Lower your chest to the edge, elbows about 45° from your body.', 'Push the bench away to straighten your arms.'],
    cues: ['Head, hips and heels in a line', 'Shoulder blades stay flat on your back', 'The higher the bench, the easier it gets'],
    mistakes: ['Hips sagging or piking up', 'Elbows flared straight out', 'Half reps'],
    breathing: 'In as you lower, out as you push.',
  },
  {
    id: 'pushplus', name: 'Push-up plus', emoji: '➕', group: 'push', muscles: 'Serratus (the muscle that holds the shoulder blade flat), core', equipment: 'None, or a bench',
    log: { type: 'pushups' },
    levels: {
      beginner: { variant: 'Hands on a bench or wall', sets: 2, reps: '10', rest: '45 s' },
      intermediate: { variant: 'On the floor, knees or toes', sets: 2, reps: '12', rest: '45 s' },
      advanced: { variant: 'On the floor, 2 s hold at the top', sets: 3, reps: '12', rest: '45 s' },
    },
    steps: ['Get into the top of a push-up with straight arms.', 'Without bending your elbows, let your chest sink a little between your shoulder blades.', 'Push the floor away so your upper back rounds slightly.', 'Repeat slowly. It’s a small movement.'],
    cues: ['Arms stay straight the whole time', 'Move only at the shoulder blades', 'Slow and controlled'],
    mistakes: ['Bending the elbows', 'Letting the hips sag', 'Rushing'],
    breathing: 'Out as you push away, in as you sink.',
    caution: 'Good for a shoulder blade that lifts off the back (winging). Keep it slow.',
  },
  {
    id: 'cablepress', name: 'Single-arm cable press', emoji: '🤜', group: 'push', muscles: 'Chest, front of shoulder, triceps, core', equipment: 'Cable machine',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [2.5, 5], intermediate: [5, 10], advanced: [10, 15] }, m: { beginner: [5, 10], intermediate: [10, 15], advanced: [15, 25] } },
    levels: {
      beginner: { variant: 'Light, split stance', sets: 2, reps: '10–12 each arm', rest: '60 s' },
      intermediate: { variant: 'Split stance, 1 s squeeze', sets: 3, reps: '10–12 each arm', rest: '60 s' },
      advanced: { variant: 'Heavier, 3 s return', sets: 3, reps: '8–10 each arm', rest: '90 s' },
    },
    steps: ['Set the cable at chest height and face away from it, handle in one hand.', 'Step one foot forward and brace your stomach.', 'Press the handle straight forward until your arm is straight.', 'Let it come back slowly to your chest.'],
    cues: ['Hand stays at chest height, never above your shoulder', 'Hips and chest face forward, no twisting', 'Weaker arm first; the other arm matches its reps'],
    mistakes: ['Pressing upward', 'Twisting to help the arm', 'Letting the cable yank your arm back'],
    breathing: 'Out as you press, in as it comes back.',
  },
  {
    id: 'chestrow', name: 'Chest-supported row', emoji: '🚣', group: 'pull', muscles: 'Upper back, lats, rear shoulders', equipment: 'Incline bench, 2 dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [3, 5], intermediate: [6, 8], advanced: [9, 12] }, m: { beginner: [6, 10], intermediate: [12, 16], advanced: [18, 26] } },
    levels: {
      beginner: { variant: 'Bench at 30–45°, light', sets: 2, reps: '10–12', rest: '60 s' },
      intermediate: { variant: '1 s squeeze at the top', sets: 3, reps: '10–12', rest: '60–90 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 4, reps: '8–10', rest: '90 s' },
    },
    steps: ['Set a bench to an incline and lie chest-down on it, feet on the floor.', 'Let the dumbbells hang straight down.', 'Pull your elbows back toward your hips and squeeze your shoulder blades.', 'Lower slowly until your arms are straight.'],
    cues: ['Chest stays on the pad', 'Elbows go back, not out wide', 'Shoulders down, away from your ears'],
    mistakes: ['Lifting the chest off the pad', 'Shrugging', 'Swinging the weights'],
    breathing: 'Out as you pull, in as you lower.',
  },
  {
    id: 'cablerow', name: 'Single-arm cable row', emoji: '🪢', group: 'pull', muscles: 'Lats, upper back, biceps', equipment: 'Cable machine',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [5, 10], intermediate: [10, 15], advanced: [15, 20] }, m: { beginner: [10, 15], intermediate: [15, 25], advanced: [25, 35] } },
    levels: {
      beginner: { variant: 'Standing, split stance', sets: 2, reps: '10–12 each arm', rest: '60 s' },
      intermediate: { variant: '1 s squeeze at the hip', sets: 3, reps: '10–12 each arm', rest: '60 s' },
      advanced: { variant: 'Heavier, 3 s return', sets: 3, reps: '8–10 each arm', rest: '90 s' },
    },
    steps: ['Set the cable at chest height and face it, handle in one hand.', 'Step back until the arm is straight and the stack lifts.', 'Pull your elbow back past your ribs toward your hip.', 'Let the arm reach forward again slowly.'],
    cues: ['Shoulder blade moves first, then the arm', 'Chest stays square to the machine', 'Weaker arm first; the other arm matches its reps'],
    mistakes: ['Twisting the body to pull', 'Shrugging the shoulder up', 'Pulling to the chest instead of the hip'],
    breathing: 'Out as you pull, in as you reach.',
  },
  {
    id: 'pulldown', name: 'Lat pulldown', emoji: '⬇️', group: 'pull', muscles: 'Lats, upper back, biceps', equipment: 'Pulldown machine',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [15, 25], intermediate: [25, 35], advanced: [35, 45] }, m: { beginner: [25, 40], intermediate: [40, 55], advanced: [55, 75] } },
    levels: {
      beginner: { variant: 'Neutral (palms-facing) grip', sets: 2, reps: '10–12', rest: '60–90 s' },
      intermediate: { variant: 'Neutral or wide grip', sets: 3, reps: '8–12', rest: '90 s' },
      advanced: { variant: 'Heavier, 3 s return', sets: 4, reps: '8–10', rest: '90 s' },
    },
    steps: ['Sit with your thighs under the pad and take the handle with straight arms.', 'Pull your shoulders down first, then your elbows down to your sides.', 'Bring the handle to your upper chest.', 'Let it rise slowly until your arms are straight.'],
    cues: ['Lean back only slightly', 'Elbows drive down toward your back pockets', 'Chest up'],
    mistakes: ['Pulling behind the neck', 'Swinging the body', 'Letting the weight yank your arms up'],
    breathing: 'Out as you pull, in as it rises.',
    caution: 'If an arm can’t reach up on its own, use the other hand to set it on the handle, or have someone pull the bar down to you.',
  },
  {
    id: 'scappull', name: 'Scapular pull-up', emoji: '🙌', group: 'pull', muscles: 'Lower traps, lats, grip', equipment: 'Pull-up bar',
    log: { type: 'hang' },
    levels: {
      beginner: { variant: 'Feet on a box, taking some weight', sets: 2, reps: '6–8', rest: '60 s' },
      intermediate: { variant: 'Full hang', sets: 3, reps: '8', rest: '60 s' },
      advanced: { variant: 'Full hang, 2 s hold at the top', sets: 3, reps: '10', rest: '60 s' },
    },
    steps: ['Hang from the bar with straight arms.', 'Without bending your elbows, pull your shoulders down away from your ears.', 'Your body rises a few centimetres. Hold for a second.', 'Let your shoulders rise back up slowly.'],
    cues: ['Arms stay straight', 'Small movement, all from the shoulder blades', 'Steady body, no swinging'],
    mistakes: ['Bending the elbows into a pull-up', 'Dropping into the bottom quickly'],
    breathing: 'Out as you pull down, in as you relax.',
    caution: 'Never hang loose on a weak or unstable shoulder. Keep it pulled down, and use a box to take weight off.',
  },
  {
    id: 'suitcase', name: 'Suitcase carry', emoji: '🧳', group: 'core', muscles: 'Grip, side abs, shoulders', equipment: '1 dumbbell or kettlebell',
    log: { type: 'dumbbells', sec: true }, one: true,
    kg: { f: { beginner: [6, 8], intermediate: [8, 12], advanced: [12, 16] }, m: { beginner: [12, 16], intermediate: [16, 24], advanced: [24, 32] } },
    levels: {
      beginner: { variant: 'Light, slow walk', sets: 2, reps: '30 s each side', rest: '60 s' },
      intermediate: { variant: 'Heavier, normal pace', sets: 3, reps: '30 s each side', rest: '60 s' },
      advanced: { variant: 'Heavy, longer walk', sets: 3, reps: '45 s each side', rest: '60–90 s' },
    },
    steps: ['Pick up one dumbbell at your side, like a suitcase.', 'Stand tall and walk in a straight line.', 'Turn, switch hands and walk back.'],
    cues: ['Don’t lean toward the weight', 'Shoulder pulled down, not dragged down', 'Short, steady steps'],
    mistakes: ['Leaning to one side', 'Shrugging the free shoulder', 'Rushing'],
    breathing: 'Slow, steady breaths. Keep a light brace.',
  },
  {
    id: 'farmer', name: 'Farmer’s carry', emoji: '🧺', group: 'core', muscles: 'Grip, shoulders, core, legs', equipment: '2 dumbbells or kettlebells',
    log: { type: 'dumbbells', sec: true },
    kg: { f: { beginner: [6, 10], intermediate: [10, 14], advanced: [14, 20] }, m: { beginner: [12, 20], intermediate: [20, 28], advanced: [28, 36] } },
    levels: {
      beginner: { variant: 'Light, slow walk', sets: 2, reps: '30 s', rest: '60 s' },
      intermediate: { variant: 'Heavier, normal pace', sets: 3, reps: '30–40 s', rest: '60 s' },
      advanced: { variant: 'Heavy, longer walk', sets: 3, reps: '45–60 s', rest: '90 s' },
    },
    steps: ['Pick up a dumbbell in each hand, arms by your sides.', 'Stand tall and walk with short, steady steps.', 'Set the weights down with a flat back.'],
    cues: ['Tall posture, eyes forward', 'Shoulders down and back', 'Grip hard'],
    mistakes: ['Leaning forward', 'Shoulders rolling forward', 'Dropping the weights'],
    breathing: 'Slow, steady breaths. Keep a light brace.',
  },
  {
    id: 'extrot', name: 'Band external rotation', emoji: '🔄', group: 'pull', muscles: 'Rotator cuff, back of the shoulder', equipment: 'Resistance band or light cable',
    log: { type: 'dumbbells' },
    levels: {
      beginner: { variant: 'Lightest band', sets: 2, reps: '12–15 each arm', rest: '45 s' },
      intermediate: { variant: 'Medium band, 2 s return', sets: 2, reps: '15 each arm', rest: '45 s' },
      advanced: { variant: 'Light cable, 2 s hold out', sets: 3, reps: '12–15 each arm', rest: '45 s' },
    },
    steps: ['Anchor a band at elbow height and stand side-on to it.', 'Hold it with the outside hand, elbow bent 90° and tucked to your side.', 'Rotate your forearm outward, keeping the elbow in place.', 'Return slowly.'],
    cues: ['Elbow stays glued to your side (a rolled towel there helps)', 'Wrist straight', 'Arm stays below shoulder height'],
    mistakes: ['Elbow drifting away from the body', 'Twisting the whole torso', 'Going too heavy'],
    breathing: 'Out as you rotate out, in as you return.',
  },
  {
    id: 'hammer', name: 'Hammer curl', emoji: '🔨', group: 'pull', muscles: 'Biceps, forearms', equipment: '1–2 dumbbells',
    log: { type: 'dumbbells' },
    kg: { f: { beginner: [2, 4], intermediate: [4, 6], advanced: [7, 9] }, m: { beginner: [4, 6], intermediate: [8, 12], advanced: [12, 16] } },
    levels: {
      beginner: { variant: 'One arm at a time', sets: 2, reps: '10–12 each arm', rest: '60 s' },
      intermediate: { variant: 'Both arms together', sets: 3, reps: '10–12', rest: '60 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 3, reps: '8–10', rest: '90 s' },
    },
    steps: ['Stand tall, dumbbells at your sides, palms facing each other.', 'Curl the weights up, keeping your palms facing in.', 'Lower slowly to straight arms.'],
    cues: ['Elbows pinned to your sides', 'No swinging', 'Weaker arm sets the weight for both'],
    mistakes: ['Swinging the body', 'Elbows drifting forward', 'Dropping the weight'],
    breathing: 'Out as you curl, in as you lower.',
  },
  {
    id: 'pushdown', name: 'Triceps pushdown', emoji: '👇', group: 'push', muscles: 'Triceps', equipment: 'Cable machine, rope or bar',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [5, 8], intermediate: [8, 12], advanced: [12, 18] }, m: { beginner: [10, 15], intermediate: [15, 25], advanced: [25, 35] } },
    levels: {
      beginner: { variant: 'Rope or straight bar', sets: 2, reps: '12', rest: '60 s' },
      intermediate: { variant: 'Rope, spread at the bottom', sets: 3, reps: '10–12', rest: '60 s' },
      advanced: { variant: 'Heavier, 3 s return', sets: 3, reps: '8–10', rest: '90 s' },
    },
    steps: ['Set the cable high and hold the rope with your elbows at your sides.', 'Push your hands down until your arms are straight.', 'Let them rise slowly to about chest height.'],
    cues: ['Elbows stay pinned to your sides', 'Lean forward a little, back flat', 'Only the forearms move'],
    mistakes: ['Elbows drifting forward and up', 'Using your body weight', 'Hands coming up past your chest'],
    breathing: 'Out as you push down, in as it rises.',
  },
  {
    id: 'chestfly', name: 'Chest fly', emoji: '🦋', group: 'push', muscles: 'Chest, front of shoulders', equipment: 'Pec deck machine or cables',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [5, 10], intermediate: [10, 20], advanced: [20, 30] }, m: { beginner: [10, 20], intermediate: [20, 35], advanced: [35, 50] } },
    levels: {
      beginner: { variant: 'Pec deck machine, light', sets: 2, reps: '10–12', rest: '60 s' },
      intermediate: { variant: 'Pec deck or cable fly, 1 s squeeze', sets: 3, reps: '10–12', rest: '60 s' },
      advanced: { variant: 'Cable fly, 3 s return', sets: 3, reps: '8–12', rest: '90 s' },
    },
    steps: ['Set the seat so the handles sit at chest height, then sit tall with your back on the pad.', 'Take the handles with arms open wide and elbows slightly bent.', 'Bring the handles together in front of your chest in a wide arc, and squeeze.', 'Open slowly until you feel a light stretch across your chest.'],
    cues: ['Elbows keep the same slight bend all the way', 'Handles at chest height, not above your shoulders', 'Shoulders down and back'],
    mistakes: ['Opening too far behind you', 'Bending the elbows into a press', 'Shrugging'],
    breathing: 'Out as you bring them together, in as you open.',
    caution: 'Only open as wide as feels comfortable, especially on a weaker shoulder.',
  },
  {
    id: 'shoulderm', name: 'Shoulder press machine', emoji: '🙆', group: 'push', muscles: 'Shoulders, triceps', equipment: 'Shoulder press machine',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [5, 10], intermediate: [10, 15], advanced: [15, 25] }, m: { beginner: [10, 20], intermediate: [20, 35], advanced: [35, 50] } },
    levels: {
      beginner: { variant: 'Light, handles starting at shoulder height', sets: 2, reps: '10–12', rest: '60–90 s' },
      intermediate: { variant: '1 s pause at the top', sets: 3, reps: '8–12', rest: '90 s' },
      advanced: { variant: 'Heavier, 3 s lowering', sets: 3, reps: '8–10', rest: '90 s' },
    },
    steps: ['Set the seat so the handles start at shoulder height.', 'Sit with your back flat on the pad and grip the handles.', 'Press up until your arms are nearly straight. The machine guides the path.', 'Lower slowly back to shoulder height.'],
    cues: ['Back stays on the pad', 'Both hands push together', 'Don’t lock the elbows at the top'],
    mistakes: ['Arching away from the pad', 'Shrugging the shoulders to the ears', 'Letting the weight drop'],
    breathing: 'Out as you press, in as you lower.',
    caution: 'If one arm is weaker, keep it light enough that both arms finish together, and stop if a shoulder pinches.',
  },
  {
    id: 'sideext', name: 'Side-lying external rotation', emoji: '🛌', group: 'pull', muscles: 'Rotator cuff, back of the shoulder', equipment: '1 light dumbbell, a mat',
    log: { type: 'dumbbells' }, one: true,
    kg: { f: { beginner: [0.5, 1], intermediate: [1, 2], advanced: [2, 3] }, m: { beginner: [1, 2], intermediate: [2, 4], advanced: [4, 6] } },
    levels: {
      beginner: { variant: 'Very light dumbbell', sets: 2, reps: '12–15 each arm', rest: '45 s' },
      intermediate: { variant: 'Light dumbbell, 2 s lowering', sets: 2, reps: '15 each arm', rest: '45 s' },
      advanced: { variant: '2 s hold at the top', sets: 3, reps: '12–15 each arm', rest: '45 s' },
    },
    steps: ['Lie on your side, working arm on top, with a rolled towel between that elbow and your waist.', 'Bend the elbow to 90° so your forearm rests across your belly, dumbbell in hand.', 'Keeping the elbow on the towel, rotate the forearm up toward the ceiling.', 'Lower slowly back to your belly.'],
    cues: ['Elbow stays pinned on the towel', 'Small, slow movement', 'Wrist straight'],
    mistakes: ['Lifting the elbow off your side', 'Rolling your body back to help', 'Going heavy'],
    breathing: 'Out as you rotate up, in as you lower.',
  },
  // ───── Calisthenics: bodyweight, plus a bar or bars where a park or doorway has one ─────
  {
    id: 'jumpsquat', name: 'Jump squat', emoji: '🦘', group: 'legs', muscles: 'Thighs, glutes, calves', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Squat, then rise onto your toes (no jump)', sets: 2, reps: '8', rest: '60 s' },
      intermediate: { variant: 'Small jump, soft landing', sets: 3, reps: '8–10', rest: '60–90 s' },
      advanced: { variant: 'Full jump, stick each landing', sets: 3, reps: '10–12', rest: '90 s' },
    },
    steps: ['Stand with feet shoulder-width apart.', 'Squat down, swinging your arms back.', 'Drive up hard and jump, arms swinging forward.', 'Land softly through the whole foot and sink straight into the next squat.'],
    cues: ['Quiet landings', 'Knees track over your toes', 'Reset if the landings get loud'],
    mistakes: ['Landing on stiff legs', 'Knees caving in on landing', 'Rushing reps when tired'],
    breathing: 'In as you squat, out as you jump.',
  },
  {
    id: 'cossack', name: 'Cossack squat', emoji: '↔️', group: 'legs', muscles: 'Thighs, glutes, inner thighs, hips', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Partway down, hands on a chair for balance', sets: 2, reps: '5 each side', rest: '60 s' },
      intermediate: { variant: 'Thigh parallel to the floor', sets: 3, reps: '6–8 each side', rest: '60–90 s' },
      advanced: { variant: 'All the way down, heel flat', sets: 3, reps: '8–10 each side', rest: '90 s' },
    },
    steps: ['Stand with feet very wide, toes turned out a little.', 'Shift your weight onto one leg and sit down over that heel.', 'Keep the other leg straight, toes pointing up.', 'Push back up through the middle and switch sides.'],
    cues: ['Heel of the bent leg stays down', 'Chest stays up', 'Go only as low as feels comfortable'],
    mistakes: ['Heel lifting off the floor', 'Rounding the back to get lower', 'Bouncing at the bottom'],
    breathing: 'In as you sit down, out as you stand up.',
  },
  {
    id: 'pistol', name: 'Box pistol squat', emoji: '🔫', group: 'legs', muscles: 'Thighs, glutes, balance', equipment: 'A bench, box or chair',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Sit to a chair on one leg, stand up with both', sets: 2, reps: '5 each leg', rest: '60–90 s' },
      intermediate: { variant: 'Sit and stand on one leg, to a chair', sets: 3, reps: '5–8 each leg', rest: '90 s' },
      advanced: { variant: 'To a low box, or a full pistol', sets: 3, reps: '6–8 each leg', rest: '2 min' },
    },
    steps: ['Stand in front of a bench on one leg, the other leg held out in front.', 'Reach your arms forward and sit back slowly onto the bench.', 'Touch down lightly without dropping.', 'Lean forward and drive up through your standing heel.'],
    cues: ['Slow on the way down', 'Arms forward to balance', 'Knee over your toes'],
    mistakes: ['Falling onto the bench', 'Knee caving in', 'Heel lifting'],
    breathing: 'In as you sit, out as you stand.',
  },
  {
    id: 'slbridge', name: 'Single-leg glute bridge', emoji: '🍑', group: 'legs', muscles: 'Glutes, hamstrings, core', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Both feet down, lift one foot at the top', sets: 2, reps: '8 each leg', rest: '45 s' },
      intermediate: { variant: 'One leg the whole set', sets: 3, reps: '10 each leg', rest: '60 s' },
      advanced: { variant: 'One leg, 2 s squeeze at the top', sets: 3, reps: '12–15 each leg', rest: '60 s' },
    },
    steps: ['Lie on your back, one knee bent with that foot flat, the other leg straight.', 'Press through the heel to lift your hips.', 'Keep your hips level, then squeeze your glutes at the top.', 'Lower slowly and switch legs after the set.'],
    cues: ['Hips stay level', 'Push through the heel', 'Ribs down, not arching'],
    mistakes: ['One hip dropping', 'Pushing with the lower back', 'Rushing'],
    breathing: 'Out as you lift, in as you lower.',
  },
  {
    id: 'diamond', name: 'Diamond push-up', emoji: '💎', group: 'push', muscles: 'Triceps, chest, shoulders', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Knees down, or hands on a bench', sets: 2, reps: '5–8', rest: '60 s' },
      intermediate: { variant: 'Full diamond push-up', sets: 3, reps: '6–10', rest: '60–90 s' },
      advanced: { variant: 'Full, 3 s lowering', sets: 3, reps: '10–15', rest: '90 s' },
    },
    steps: ['Get into a push-up with your hands close together under your chest.', 'Touch your thumbs and first fingers to make a diamond.', 'Lower your chest toward your hands, elbows close to your sides.', 'Push back up to straight arms.'],
    cues: ['Elbows brush your ribs', 'Body in one line', 'Hands right under the chest'],
    mistakes: ['Elbows flaring out', 'Hips sagging', 'Half reps'],
    breathing: 'In as you lower, out as you push.',
  },
  {
    id: 'decline', name: 'Decline push-up', emoji: '📉', group: 'push', muscles: 'Upper chest, shoulders, triceps', equipment: 'A bench, step or chair',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Feet on a low step', sets: 2, reps: '6–8', rest: '60 s' },
      intermediate: { variant: 'Feet on a bench', sets: 3, reps: '8–12', rest: '60–90 s' },
      advanced: { variant: 'Feet on a bench, 3 s lowering', sets: 3, reps: '12–15', rest: '90 s' },
    },
    steps: ['Put your feet on a bench and your hands on the floor, a little wider than your shoulders.', 'Make your body one straight line.', 'Lower your chest toward the floor.', 'Push back up to straight arms.'],
    cues: ['Body stays straight', 'Elbows about 45° from your body', 'The higher the feet, the harder it is'],
    mistakes: ['Hips piking up', 'Head dropping first', 'Half reps'],
    breathing: 'In as you lower, out as you push.',
  },
  {
    id: 'pikepush', name: 'Pike push-up', emoji: '🔺', group: 'push', muscles: 'Shoulders, triceps, upper chest', equipment: 'None, or a bench',
    log: { type: 'strength' },
    caution: 'This presses overhead. Skip it if your shoulder can’t reach up comfortably, and do decline push-ups instead.',
    levels: {
      beginner: { variant: 'Hands on a bench, hips high', sets: 2, reps: '5–8', rest: '60–90 s' },
      intermediate: { variant: 'Hands on the floor', sets: 3, reps: '6–10', rest: '90 s' },
      advanced: { variant: 'Feet on a bench', sets: 3, reps: '6–10', rest: '2 min' },
    },
    steps: ['Start in a push-up, then walk your feet in so your hips go up high, like an upside-down V.', 'Bend your elbows and lower the top of your head toward the floor, a little in front of your hands.', 'Pause just above the floor.', 'Push back up to straight arms.'],
    cues: ['Hips stay high', 'Head goes forward of the hands, making a triangle', 'Elbows point back, not out'],
    mistakes: ['Letting it turn into a normal push-up', 'Elbows flaring wide', 'Landing on the head'],
    breathing: 'In as you lower, out as you push.',
  },
  {
    id: 'bardip', name: 'Parallel bar dip', emoji: '🤸', group: 'push', muscles: 'Chest, triceps, shoulders', equipment: 'Parallel bars or a dip station',
    log: { type: 'strength' },
    caution: 'Stop where your shoulders feel comfortable; the bottom of a dip can strain them.',
    levels: {
      beginner: { variant: 'Support hold at the top, or slow lowering only', sets: 3, reps: '10–20 s', rest: '60–90 s' },
      intermediate: { variant: 'Partial dips', sets: 3, reps: '5–8', rest: '90 s' },
      advanced: { variant: 'Full dips, upper arm parallel to the floor', sets: 3, reps: '8–12', rest: '2 min' },
    },
    steps: ['Hold the bars and press up to straight arms, shoulders down away from your ears.', 'Lean a little forward and bend your elbows to lower yourself.', 'Stop when your upper arms are about level with the floor, or sooner.', 'Press back up to straight arms.'],
    cues: ['Shoulders down, chest proud', 'Elbows go back, not out', 'Control the bottom'],
    mistakes: ['Shrugging up to the ears', 'Dropping too deep', 'Swinging the legs'],
    breathing: 'In as you lower, out as you press.',
  },
  {
    id: 'invrow', name: 'Inverted row', emoji: '🚣', group: 'pull', muscles: 'Upper back, lats, biceps', equipment: 'A low bar, or a sturdy table',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Bar high, body more upright, knees bent', sets: 2, reps: '6–8', rest: '60 s' },
      intermediate: { variant: 'Bar at waist height, legs straight', sets: 3, reps: '8–12', rest: '60–90 s' },
      advanced: { variant: 'Bar low, 2 s squeeze at the top', sets: 3, reps: '10–15', rest: '90 s' },
    },
    steps: ['Lie under a low bar or a sturdy table and hold the edge, hands shoulder-width apart.', 'Make your body a straight line, heels on the floor.', 'Pull your chest up to the bar, squeezing your shoulder blades together.', 'Lower slowly to straight arms.'],
    cues: ['Body stays like a plank', 'Shoulder blades squeeze first', 'Chest to the bar'],
    mistakes: ['Hips sagging', 'Craning the neck to reach', 'Dropping down fast'],
    breathing: 'Out as you pull, in as you lower.',
  },
  {
    id: 'ytw', name: 'Prone Y-T-W raise', emoji: '🔤', group: 'pull', muscles: 'Upper back, rear shoulders, posture', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'T and W only, small lifts', sets: 2, reps: '5 of each', rest: '45 s' },
      intermediate: { variant: 'Y, T and W', sets: 3, reps: '6 of each', rest: '45–60 s' },
      advanced: { variant: 'Y, T and W, 2 s hold each', sets: 3, reps: '8 of each', rest: '60 s' },
    },
    steps: ['Lie face down, forehead resting on a towel, arms on the floor.', 'Y: arms angled up past your head, thumbs up; lift them a few centimetres.', 'T: arms straight out to the sides; lift.', 'W: elbows bent and pulled toward your ribs; lift and squeeze. Lower after each.'],
    cues: ['Lift from the shoulder blades', 'Thumbs point up', 'Small lifts are plenty'],
    mistakes: ['Lifting the head and chest instead', 'Shrugging', 'Swinging the arms up'],
    breathing: 'Out as you lift, in as you lower.',
  },
  {
    id: 'hollow', name: 'Hollow hold', emoji: '🍌', group: 'core', muscles: 'Abs, hip flexors', equipment: 'None',
    log: { type: 'plank', sec: true },
    levels: {
      beginner: { variant: 'Knees tucked, arms by your sides', sets: 2, reps: '15–20 s', rest: '45 s' },
      intermediate: { variant: 'Legs straight and raised, arms by your sides', sets: 3, reps: '20–30 s', rest: '45 s' },
      advanced: { variant: 'Arms past your head, legs low', sets: 3, reps: '30–45 s', rest: '60 s' },
    },
    steps: ['Lie on your back and press your lower back into the floor.', 'Lift your shoulders and legs a little off the floor.', 'Reach your arms long.', 'Hold, keeping the lower back down the whole time.'],
    cues: ['Lower back glued to the floor', 'Chin slightly tucked', 'Make it easier rather than arching'],
    mistakes: ['Lower back lifting', 'Holding your breath', 'Legs too low too soon'],
    breathing: 'Short, steady breaths.',
  },
  {
    id: 'hangknee', name: 'Hanging knee raise', emoji: '🪝', group: 'core', muscles: 'Lower abs, hip flexors, grip', equipment: 'Pull-up bar',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'Lying knee tucks on the floor', sets: 2, reps: '8–10', rest: '60 s' },
      intermediate: { variant: 'Hanging, knees to hip height', sets: 3, reps: '8–12', rest: '60–90 s' },
      advanced: { variant: 'Knees to chest, or straight legs', sets: 3, reps: '10–15', rest: '90 s' },
    },
    steps: ['Hang from the bar, arms straight, shoulders pulled down a little.', 'Tighten your abs and lift your knees up toward your chest.', 'Curl your hips up slightly at the top.', 'Lower slowly without swinging.'],
    cues: ['No swinging', 'Lift with the abs, not momentum', 'Slow on the way down'],
    mistakes: ['Kicking the legs up', 'Swinging between reps', 'Dropping the legs fast'],
    breathing: 'Out as you lift, in as you lower.',
  },
  {
    id: 'lsit', name: 'Tuck L-sit', emoji: '🪑', group: 'core', muscles: 'Abs, triceps, shoulders, hip flexors', equipment: 'Parallettes, two sturdy chairs, or the floor',
    log: { type: 'plank', sec: true },
    levels: {
      beginner: { variant: 'Feet on the floor, push your hips up', sets: 3, reps: '5–10 s', rest: '60 s' },
      intermediate: { variant: 'Knees tucked, feet off the floor', sets: 3, reps: '10–15 s', rest: '60–90 s' },
      advanced: { variant: 'One leg straight, or both', sets: 3, reps: '10–20 s', rest: '90 s' },
    },
    steps: ['Sit between two parallettes or sturdy chairs, hands on them beside your hips.', 'Press down to straighten your arms and lift your hips.', 'Tuck your knees up so your feet leave the floor.', 'Hold, pushing your shoulders down away from your ears.'],
    cues: ['Arms locked straight', 'Shoulders pushed down', 'Lean slightly forward'],
    mistakes: ['Shrugging', 'Bent elbows', 'Holding your breath'],
    breathing: 'Short, steady breaths.',
  },
  {
    id: 'taps', name: 'Plank shoulder taps', emoji: '👋', group: 'core', muscles: 'Abs, obliques, shoulders', equipment: 'None',
    log: { type: 'strength' },
    levels: {
      beginner: { variant: 'From the knees', sets: 2, reps: '8 each side', rest: '45 s' },
      intermediate: { variant: 'Full plank, feet wide', sets: 3, reps: '10 each side', rest: '45–60 s' },
      advanced: { variant: 'Feet together, slow taps', sets: 3, reps: '12–15 each side', rest: '60 s' },
    },
    steps: ['Start in a high plank, hands under your shoulders.', 'Lift one hand and tap the opposite shoulder.', 'Put it back down, then tap with the other hand.', 'Keep your hips still the whole time.'],
    cues: ['Hips stay level', 'Wider feet make it easier', 'Slow and controlled'],
    mistakes: ['Hips rocking side to side', 'Hips piking up', 'Rushing'],
    breathing: 'Steady breaths, one tap per breath.',
  },
  {
    id: 'skaters', name: 'Skater jumps', emoji: '⛸️', group: 'cardio', muscles: 'Legs, glutes, balance, heart and lungs', equipment: 'None',
    log: { type: 'jacks' },
    levels: {
      beginner: { variant: 'Step side to side, no jump', sets: 2, reps: '10 each side', rest: '45 s' },
      intermediate: { variant: 'Small hops', sets: 3, reps: '12 each side', rest: '45 s' },
      advanced: { variant: 'Big bounds, stick each landing', sets: 3, reps: '15 each side', rest: '60 s' },
    },
    steps: ['Stand on one leg with a slight bend.', 'Jump sideways and land softly on the other leg.', 'Let the back leg sweep behind you, arms swinging across.', 'Bound straight back the other way.'],
    cues: ['Soft, bent-knee landings', 'Chest up', 'Pause if you wobble'],
    mistakes: ['Landing on a straight leg', 'Knee caving in', 'Going too big too soon'],
    breathing: 'Keep breathing steadily.',
  },
  {
    id: 'bearcrawl', name: 'Bear crawl', emoji: '🐻', group: 'cardio', muscles: 'Shoulders, core, legs, heart and lungs', equipment: 'None',
    log: { type: 'climbers' },
    levels: {
      beginner: { variant: 'Bear hold: knees hovering, no crawl', sets: 2, reps: '15–20 s', rest: '45 s' },
      intermediate: { variant: 'Crawl forward and back', sets: 3, reps: '20–30 s', rest: '45–60 s' },
      advanced: { variant: 'Crawl in all directions', sets: 3, reps: '30–45 s', rest: '60 s' },
    },
    steps: ['On hands and feet, knees bent and hovering a few centimetres off the floor.', 'Keep your back flat like a table.', 'Move one hand and the opposite foot forward a small step.', 'Then the other pair. Keep the knees low.'],
    cues: ['Knees hover low', 'Small steps', 'Back flat, hips level'],
    mistakes: ['Hips shooting up high', 'Big steps that rock the body', 'Holding your breath'],
    breathing: 'Keep breathing steadily.',
  },
  // ───── Mobility: loosen up and get moving ─────
  {
    id: 'lymphhops', name: 'Lymphatic hops', emoji: '🐇', group: 'mobility', muscles: 'Calves, ankles, whole body', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Heel bounces, toes stay down', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Small, light hops', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Light hops, a little faster', sets: 2, reps: '60 s', rest: '10 s' },
    },
    steps: ['Stand tall, feet hip-width apart, arms loose.', 'Bounce gently on the balls of your feet.', 'Let your whole body jiggle and shake loose as you bounce.', 'Keep the hops tiny, a few centimetres at most.'],
    cues: ['Soft knees', 'Shoulders and arms relaxed', 'Quiet, light landings'],
    mistakes: ['Big, heavy jumps', 'Stiff, locked knees'],
    breathing: 'Breathe easily and let it out as you bounce.',
  },
  {
    id: 'bodywave', name: 'Body waves', emoji: '🌊', group: 'mobility', muscles: 'Spine, chest, hips', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Small waves, hand on a wall', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Smooth waves', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Bigger, slower waves', sets: 2, reps: '45 s', rest: '10 s' },
    },
    steps: ['Stand with feet hip-width apart, knees soft.', 'Push your chest forward, then roll the movement down to your belly.', 'Let it travel to your hips, pushing them forward as the chest goes back.', 'Keep rolling, like a wave moving down your body.'],
    cues: ['Move one part at a time, top to bottom', 'Small and smooth beats big', 'Knees stay soft'],
    mistakes: ['Only bending at the lower back', 'Going big before it feels smooth'],
    breathing: 'Breathe in as the chest opens, out as the hips roll through.',
  },
  {
    id: 'trunktwist', name: 'Trunk twists', emoji: '🔄', group: 'mobility', muscles: 'Spine, waist, shoulders', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Slow, small turns', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Loose, swinging turns', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Fuller turns, pivot the back heel', sets: 2, reps: '45 s', rest: '10 s' },
    },
    steps: ['Stand with feet a little wider than your hips.', 'Turn your upper body to one side, letting your arms swing loose.', 'Let your arms wrap around your body and tap your sides.', 'Swing back the other way and keep a steady rhythm.'],
    cues: ['Arms floppy, like a rag doll', 'Turn from the middle, hips follow a little', 'Knees soft'],
    mistakes: ['Yanking into the turn', 'Stiff arms'],
    breathing: 'Breathe out on each turn.',
  },
  {
    id: 'armwave', name: 'Arm waves', emoji: '👋', group: 'mobility', muscles: 'Shoulders, arms, wrists', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Waves below shoulder height', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Waves at shoulder height', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Bigger waves, as high as feels easy', sets: 2, reps: '45 s', rest: '10 s' },
    },
    steps: ['Stand tall and lift your arms out to the sides.', 'Let a wave roll from your shoulder, to your elbow, to your wrist and fingers.', 'Send the wave back in towards your body.', 'Keep both arms flowing at an easy height.'],
    cues: ['Wrists and fingers soft', 'Shoulders down, away from your ears', 'Any height that feels easy is fine'],
    mistakes: ['Shrugging the shoulders up', 'Forcing the arms higher than is comfortable'],
    breathing: 'Slow, easy breaths.',
  },
  {
    id: 'deadarms', name: 'Dead arms', emoji: '🫳', group: 'mobility', muscles: 'Shoulders, arms, upper back', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Gentle shoulder rolls and shakes', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Bounce and let the arms flop', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Bounce, shake and swing', sets: 2, reps: '45 s', rest: '10 s' },
    },
    steps: ['Stand with soft knees and let your arms hang completely loose.', 'Bounce gently through your knees.', 'Let your arms flop and swing on their own, like they’re dead weight.', 'Roll and shake the shoulders now and then.'],
    cues: ['Don’t hold your arms at all', 'Let the bounce do the moving', 'Relax your face and jaw'],
    mistakes: ['Moving the arms on purpose', 'Tense shoulders'],
    breathing: 'Let a long breath out and keep it relaxed.',
  },
  {
    id: 'golfswing', name: 'Golf swings', emoji: '🏌️', group: 'mobility', muscles: 'Waist, hips, shoulders', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Small swings, hips stay still', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Full swings side to side', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Fuller swings, pivot the back foot', sets: 2, reps: '45 s', rest: '10 s' },
    },
    steps: ['Stand with feet wider than your hips, hands clasped together in front.', 'Swing your hands down and across to one side, turning your body.', 'Swing through to the other side, like a slow golf swing.', 'Let your back heel lift and pivot as you turn.'],
    cues: ['Turn your hips and chest together', 'Hands go only as high as feels easy', 'Smooth and loose'],
    mistakes: ['Swinging with the arms only', 'Twisting the knees'],
    breathing: 'Breathe out as you swing through.',
  },
  {
    id: 'march', name: 'Marches', emoji: '🥁', group: 'mobility', muscles: 'Hips, legs, heart and lungs', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Slow march, knees low', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'March, knees to hip height', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Brisk march, big arm swings', sets: 2, reps: '60 s', rest: '10 s' },
    },
    steps: ['Stand tall.', 'Lift one knee, then the other, marching on the spot.', 'Swing the opposite arm with each knee.', 'Keep a steady, comfortable pace.'],
    cues: ['Tall posture', 'Land softly', 'Opposite arm, opposite knee'],
    mistakes: ['Leaning back', 'Stomping'],
    breathing: 'Steady breathing in time with your steps.',
  },
  {
    id: 'balletsquat', name: 'Ballet squats', emoji: '🩰', group: 'mobility', muscles: 'Inner thighs, glutes, hips', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'Shallow squats, hand on a chair', sets: 1, reps: '30 s', rest: '10 s' },
      intermediate: { variant: 'Squats to a comfortable depth', sets: 1, reps: '45 s', rest: '10 s' },
      advanced: { variant: 'Deep, slow squats with a rise onto the toes', sets: 2, reps: '45 s', rest: '10 s' },
    },
    steps: ['Stand with feet wide, toes turned out.', 'Keep your back straight and lower your hips straight down.', 'Let your knees open out over your toes.', 'Press back up and squeeze your glutes at the top.'],
    cues: ['Knees follow the toes', 'Chest up, back straight', 'Go only as low as feels good'],
    mistakes: ['Knees caving in', 'Leaning forward'],
    breathing: 'Breathe in going down, out coming up.',
  },
  {
    id: 'horsestance', name: 'Horseback stance', emoji: '🐎', group: 'mobility', muscles: 'Thighs, glutes, hips, core', equipment: 'None',
    log: { type: 'mobility', sec: true },
    levels: {
      beginner: { variant: 'High stance, shorter hold', sets: 1, reps: '20 s', rest: '15 s' },
      intermediate: { variant: 'Half-squat hold', sets: 1, reps: '30–45 s', rest: '15 s' },
      advanced: { variant: 'Low hold', sets: 2, reps: '45–60 s', rest: '15 s' },
    },
    steps: ['Stand with feet about twice shoulder-width apart, toes forward or slightly out.', 'Sink into a half squat, like sitting on a horse.', 'Keep your back straight and your hands together in front of your chest.', 'Hold still and breathe.'],
    cues: ['Knees pushed out over the toes', 'Tall spine, tailbone down', 'Relax your shoulders'],
    mistakes: ['Knees caving in', 'Leaning forward', 'Holding your breath'],
    breathing: 'Slow, deep breaths through the hold.',
  },
]

// How each exercise helps, in plain words
const WHY = {
  lymphhops: 'Gentle bouncing that wakes the whole body up and gets the blood moving, with very little impact.',
  bodywave: 'Moves your spine one section at a time, which loosens a stiff back and chest.',
  trunktwist: 'Loosens the spine and waist, and the arm swings relax tight shoulders.',
  armwave: 'Moves every joint of the arm gently, from shoulder to fingertips.',
  deadarms: 'Shakes out tension in the shoulders and arms, the opposite of tensing up.',
  golfswing: 'Turns the hips and spine together, which keeps you easy to twist and reach.',
  march: 'Warms up the hips and legs and gently raises your heart rate.',
  balletsquat: 'Works the inner thighs and glutes and opens the hips.',
  horsestance: 'A martial-arts hold that builds leg strength and steadiness without moving.',
  squat: 'Builds the legs and glutes you use to stand, climb and carry. Big muscles, so it burns more than most moves.',
  goblet: 'A squat with load: stronger legs and core, and it teaches you to stay upright.',
  lunge: 'Works one leg at a time, which evens out strength and improves balance.',
  rdl: 'Strengthens hamstrings, glutes and lower back, the muscles that protect your back when you lift things.',
  bridge: 'Wakes up the glutes after long sitting and takes pressure off the lower back.',
  pushup: 'Chest, shoulders, arms and core in one move.',
  press: 'Builds chest and arm strength with more load than a push-up allows.',
  shoulder: 'Stronger shoulders for anything overhead, from shelves to luggage.',
  row: 'Balances out pushing and desk time: a stronger upper back and better posture.',
  curl: 'Stronger arms for carrying and pulling.',
  hang: 'Builds grip, opens up the shoulders and gently stretches the spine.',
  plank: 'Teaches your core to hold your spine steady, which protects your back in every other lift.',
  deadbug: 'Trains the deep core without straining your neck or back.',
  jacks: 'Raises your heart rate fast. A simple warm-up or calorie burner.',
  burpee: 'Whole body and heart in one move: the most calories per minute here.',
  stepup: 'Stair-climbing strength for each leg, and kind on the knees when you control the way down.',
  calf: 'Stronger calves and ankles for walking, running and balance.',
  wallsit: 'Builds leg endurance with no movement at the knee, so it suits sore or stiff knees.',
  sumo: 'A wide squat that adds the inner thighs and glutes.',
  dip: 'Works the back of the arms using only a chair.',
  triceps: 'Firms and strengthens the back of the upper arm.',
  lateral: 'Builds the side of the shoulder, which broadens the shoulders and helps posture.',
  bentrow: 'A strong upper back to balance pushing work and sitting.',
  superman: 'Strengthens the muscles along your spine, good after long hours sitting.',
  pullup: 'The biggest upper-body pull there is: back, arms and grip together.',
  crunch: 'Targets the front abs directly.',
  sideplank: 'Strengthens the sides of your waist and hips, which steadies the spine.',
  legraise: 'Works the lower abs and teaches you to keep your back flat.',
  birddog: 'Builds balance and a steady lower back. A staple for back care.',
  climbers: 'Cardio and core together, with no jumping.',
  highknees: 'Running on the spot: raises your heart rate quickly in very little space.',
  trapdl: 'The easiest heavy lift to learn: big leg and back muscles with your arms simply hanging by your sides.',
  splitsquat: 'One leg at a time with the back foot raised: lots of leg work with little weight, and it evens out left and right.',
  jumpsquat: 'Adds power and a burst of effort to the squat, so your heart works as hard as your legs.',
  cossack: 'Strength and mobility in one: works each leg through a deep side-to-side range, good for hips and knees.',
  pistol: 'Builds single-leg strength and balance with no weights, the bodyweight answer to heavy squats.',
  slbridge: 'Each glute works on its own, which evens out the sides and supports your lower back.',
  diamond: 'Puts more of the push on your triceps, building arm strength with no equipment.',
  decline: 'Raising your feet puts more of your weight on your arms and shifts the work to the upper chest.',
  pikepush: 'Trains the shoulders by pressing with your own body, the stepping stone to harder bodyweight presses.',
  bardip: 'One of the best bodyweight moves for chest and triceps. You lift almost all your weight.',
  invrow: 'The pulling partner to the push-up: upper back and arms, scaled by how upright you are.',
  ytw: 'Wakes up the small muscles between your shoulder blades for better posture and healthier shoulders.',
  hollow: 'The base position of calisthenics: a strong, braced middle that makes every other move steadier.',
  hangknee: 'Strong lower abs and a stronger grip at the same time.',
  lsit: 'Abs, arms and shoulders all working to hold you up. A short hold goes a long way.',
  taps: 'Trains your core to stay still while your body moves, which carries over to everyday lifting and carrying.',
  skaters: 'Gets your heart rate up with side-to-side movement, which also builds balance and knee control.',
  bearcrawl: 'Works the whole body at once and gets you breathing hard, with no jumping.',
  inclinepush: 'A push-up you can scale with the height of the bench. Chest and arms without any lifting overhead.',
  pushplus: 'Trains the muscle that holds the shoulder blade flat on the ribs, which steadies the whole shoulder.',
  cablepress: 'Pushes straight forward one arm at a time, so a weaker side gets its own work and can’t hide.',
  chestrow: 'The bench holds your body still, so all the work goes to the upper back. Kind on the lower back too.',
  cablerow: 'One arm at a time: a weaker side gets its own work, and the back muscles that hold good posture get stronger.',
  pulldown: 'Builds the big back muscles behind a pull-up, with a weight you can choose.',
  scappull: 'Teaches the shoulders to sit down and stay stable while hanging, and builds grip.',
  suitcase: 'A weight on one side makes your core work hard to keep you straight. Grip and shoulders get stronger too.',
  farmer: 'Carrying heavy things well: grip, shoulders, core and legs together, with no lifting at all.',
  extrot: 'Strengthens the small rotator cuff muscles that keep the shoulder joint centred and healthy.',
  hammer: 'Builds the biceps and forearms with an easy grip on the wrists.',
  pushdown: 'Strengthens the back of the arm with the elbows by your sides, nothing overhead.',
  chestfly: 'Works the chest through a wide arc, a different angle from pressing.',
  shoulderm: 'Builds the shoulders with the machine guiding the path, so you only have to push.',
  sideext: 'Strengthens the small rotator cuff muscles that keep the shoulder joint centred. Lying down keeps the rest of the body out of it.',
}
for (const e of EXERCISES) e.why = WHY[e.id]

export const exerciseById = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))

// Your own version of an exercise, kept in profile.exTweaks[id]: { level, sets, reps }.
// Anything not set follows your overall level.
export const levelFor = (ex, level, tweaks) => tweaks?.[ex.id]?.level ?? level
export function doseFor(ex, level, tweaks) {
  const t = tweaks?.[ex.id], L = ex.levels[t?.level ?? level]
  return t ? { ...L, ...(+t.sets > 0 ? { sets: +t.sets } : {}), ...(t.reps ? { reps: String(t.reps) } : {}) } : L
}

// Starting weight range for a person (per dumbbell). null = bodyweight at this level.
export function weightRange(ex, sex, level) {
  const r = ex.kg?.[sex === 'f' ? 'f' : 'm']?.[level]
  return r && r[1] > 0 ? r : null
}

// Ready-made plans. Each session uses the user's level for sets and reps.
export const PLANS = [
  {
    id: 'start', name: 'Start here', emoji: '🌱', days: 3, mins: 25, level: 'Beginner friendly', kit: 'none', focus: 'general',
    blurb: 'Full body, three days a week. Learn the basic moves with bodyweight before adding weight.',
    why: 'Learning the moves first makes every later workout safer and more effective. Three short sessions a week are enough to start building strength.',
    next: 'After 4 to 6 weeks, move to No equipment or Full body dumbbell.',
    sessions: [
      { name: 'Session A', items: ['squat', 'pushup', 'bridge', 'plank'] },
      { name: 'Session B', items: ['lunge', 'deadbug', 'jacks', 'birddog'] },
    ],
  },
  {
    id: 'home', name: 'No equipment', emoji: '🏠', days: 3, mins: 30, level: 'All levels', kit: 'none', focus: 'general',
    blurb: 'Everything at home, no gym needed. Your level decides the version of each move.',
    why: 'Trains the whole body with no kit, so nothing stops you starting. Keeping your muscles working while you eat less means more of the weight you lose is fat.',
    next: 'When the advanced versions feel easy, add dumbbells with Full body dumbbell.',
    sessions: [
      { name: 'Legs and core', items: ['squat', 'lunge', 'stepup', 'deadbug', 'plank'] },
      { name: 'Upper body and cardio', items: ['pushup', 'dip', 'superman', 'jacks', 'sideplank'] },
    ],
  },
  {
    id: 'cali', name: 'Calisthenics basics', emoji: '🤸', days: 3, mins: 30, level: 'Beginner friendly', kit: 'none', focus: 'strength',
    blurb: 'Bodyweight strength, the calisthenics way: push, pull, legs and core. All you need is a sturdy table for rows.',
    why: 'Calisthenics builds real strength with your own body, and every move has an easier and a harder version, so it grows with you. Pushing and pulling in the same plan keeps your shoulders balanced.',
    next: 'When the advanced versions feel easy, move to Calisthenics with a bar.',
    sessions: [
      { name: 'Session A', items: ['squat', 'pushup', 'invrow', 'hollow'] },
      { name: 'Session B', items: ['cossack', 'dip', 'ytw', 'slbridge', 'taps'] },
    ],
  },
  {
    id: 'calibar', name: 'Calisthenics with a bar', emoji: '🧗', days: 3, mins: 40, level: 'Intermediate', kit: 'bar', focus: 'strength',
    blurb: 'For a park or a pull-up bar: dips, pull-ups, rows, one-leg squats and a conditioning day. Three sessions that rotate.',
    why: 'Bars let you pull and dip your whole bodyweight, the moves calisthenics is known for. Splitting push, pull and legs gives each a full session and time to recover.',
    next: 'Work toward the advanced versions: full pull-ups, full dips and pistol squats.',
    sessions: [
      { name: 'Push and legs', items: ['decline', 'bardip', 'pikepush', 'pistol', 'lsit'] },
      { name: 'Pull and core', items: ['pullup', 'invrow', 'scappull', 'hangknee', 'hollow'] },
      { name: 'Legs and conditioning', items: ['jumpsquat', 'cossack', 'slbridge', 'bearcrawl', 'skaters'] },
    ],
  },
  {
    id: 'flow', name: 'Morning loosen-up', emoji: '🌊', days: 5, mins: 10, level: 'All levels', kit: 'none', focus: 'mobility', mobility: true,
    blurb: 'Nine gentle moves, about 10 minutes: bounce, wave, twist and squat. Good on its own, or as a warm-up before any workout.',
    why: 'Moving every joint gently wakes the body up, loosens stiffness from sitting and gets the blood flowing. It’s easy enough to do most days.',
    next: 'Keep it as your warm-up, and add a strength plan on the other days.',
    sessions: [
      { name: 'The flow', items: ['lymphhops', 'bodywave', 'trunktwist', 'armwave', 'deadarms', 'golfswing', 'march', 'balletsquat', 'horsestance'] },
    ],
  },
  {
    id: 'full', name: 'Full body dumbbell', emoji: '💪', days: 3, mins: 35, level: 'All levels', kit: 'dumbbells', focus: 'strength',
    blurb: 'Every major muscle, three days a week, with a pair of dumbbells. Three sessions that rotate.',
    why: 'Working each muscle three times a week is a well-proven way to build strength, and to hold on to muscle while losing weight.',
    next: 'After 8 to 12 weeks, split it up with Dumbbell strength for more work per muscle.',
    sessions: [
      { name: 'Session A', items: ['goblet', 'press', 'bentrow', 'plank'] },
      { name: 'Session B', items: ['rdl', 'shoulder', 'row', 'deadbug'] },
      { name: 'Session C', items: ['sumo', 'pushup', 'curl', 'sideplank'] },
    ],
  },
  {
    id: 'dumbbell', name: 'Dumbbell strength', emoji: '🏋️', days: 4, mins: 40, level: 'Intermediate', kit: 'dumbbells', focus: 'strength',
    blurb: 'Upper and lower days, twice each a week. Build strength with a pair of dumbbells.',
    why: 'Four sessions with added weight build the most strength here. More muscle slightly raises what you burn at rest and shapes how weight loss looks.',
    next: 'Keep adding 1–2 kg whenever you reach the top of the rep range on every set.',
    sessions: [
      { name: 'Lower body', items: ['goblet', 'rdl', 'lunge', 'calf', 'plank'] },
      { name: 'Upper body', items: ['press', 'row', 'shoulder', 'curl', 'triceps'] },
    ],
  },
  {
    id: 'burn', name: 'Quick burn', emoji: '⚡', days: 3, mins: 20, level: 'All levels', kit: 'none', focus: 'time', circuit: true,
    blurb: 'A circuit: one move after another, rest 1 minute after each round. 15–25 minutes, good on busy days.',
    why: 'Short and sweaty. Keeping your heart rate up burns the most calories in the least time.',
    next: 'Pair it with a strength plan on other days to keep your muscles too.',
    sessions: [{ name: 'Circuit', items: ['jacks', 'squat', 'pushup', 'burpee', 'plank'] }],
  },
  {
    id: 'cardio', name: 'Cardio mix', emoji: '🔥', days: 3, mins: 20, level: 'All levels', kit: 'none', focus: 'fatloss', circuit: true,
    blurb: 'Two circuits that swap cardio moves with strength moves. No kit, little space.',
    why: 'Alternating cardio and strength keeps your heart rate up the whole time, so each session burns more, while the strength moves look after your muscles.',
    next: 'Add a round, or shorten the rests, as it gets easier.',
    sessions: [
      { name: 'Circuit A', items: ['highknees', 'squat', 'climbers', 'pushup', 'jacks'] },
      { name: 'Circuit B', items: ['stepup', 'burpee', 'crunch', 'highknees', 'plank'] },
    ],
  },
  {
    id: 'core', name: 'Core and posture', emoji: '🧘', days: 3, mins: 20, level: 'All levels', kit: 'none', focus: 'core',
    blurb: 'Short sessions for a stronger middle and back. Good alongside desk work.',
    why: 'A stronger middle and back support your spine and posture, and make every other exercise feel steadier.',
    next: 'Use it on its own, or as a 15-minute add-on after another plan.',
    sessions: [
      { name: 'Front and sides', items: ['deadbug', 'crunch', 'sideplank', 'plank'] },
      { name: 'Back and hips', items: ['birddog', 'superman', 'bridge', 'legraise'] },
    ],
  },
  {
    id: 'arms', name: 'Arms and shoulders', emoji: '🦾', days: 2, mins: 25, level: 'Intermediate', kit: 'dumbbells', focus: 'strength',
    blurb: 'Two short sessions for arms, shoulders and upper back.',
    why: 'Extra work for arms, shoulders and upper back. Best added on top of a full-body plan, not instead of one.',
    next: 'Keep your full-body sessions as the base.',
    sessions: [
      { name: 'Push', items: ['shoulder', 'lateral', 'triceps', 'dip'] },
      { name: 'Pull', items: ['bentrow', 'curl', 'row', 'superman'] },
    ],
  },
]

// Your sessions for a plan: the plan's own, or the ones you changed (trainPlan.sessions).
// trainPlan.at is the next session when you've done them out of order; otherwise it rotates.
export function mySessions(plan, tp) { return tp?.id === plan?.id && tp?.sessions?.length ? tp.sessions : plan?.sessions ?? [] }
export function nextSessionIndex(plan, tp) { const n = mySessions(plan, tp).length || 1; return (tp?.at ?? tp?.done ?? 0) % n }
export const exerciseWords = (ex) => `${ex.name} ${ex.muscles ?? ''} ${ex.equipment ?? ''} ${ex.group ?? ''} ${EX_WORDS[ex.id] ?? ''}`.toLowerCase()

// Which days to train, for a number of sessions a week (rest days in between where possible)
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const TRAIN_DAYS = { 2: ['Mon', 'Thu'], 3: ['Mon', 'Wed', 'Fri'], 4: ['Mon', 'Tue', 'Thu', 'Fri'], 5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'] }

// The plan that fits what you have, how often you can train and what you're after.
// prefs: { kit: 'none' | 'dumbbells' | 'bar', days: 2..5, focus: 'fatloss' | 'strength' | 'core' | 'time' }
export function recommendPlan(prefs, level, goalMode) {
  const kit = prefs?.kit ?? 'none', days = +prefs?.days || 3
  const focus = prefs?.focus ?? (goalMode === 'maintain' ? 'strength' : 'fatloss')
  let id, reason
  if (focus === 'core') { id = 'core'; reason = 'You chose core and posture, and it needs no equipment.' }
  else if (focus === 'time') { id = 'burn'; reason = 'You’re short on time: this is the shortest session here, and it needs no equipment.' }
  else if (kit === 'bar') { id = level === 'beginner' ? 'cali' : 'calibar'; reason = level === 'beginner' ? 'You have a bar, and you’re starting out: learn the calisthenics basics first, with rows under a table or low bar.' : `You have a bar and ${days} days a week: push, pull and legs, calisthenics style.` }
  else if (level === 'beginner' && kit === 'none') { id = 'start'; reason = 'You’re starting out with no equipment, so learn the basic moves first.' }
  else if (kit === 'dumbbells') {
    if (days >= 4 && level !== 'beginner') { id = 'dumbbell'; reason = `You have dumbbells and ${days} days a week, enough to split upper and lower body.` }
    else { id = 'full'; reason = `You have dumbbells and ${days} days a week. Full-body sessions make the most of that${level === 'beginner' ? ', starting light' : ''}.` }
  }
  else if (focus === 'fatloss') { id = 'cardio'; reason = 'No equipment and a fat-loss goal: circuits burn the most per session, with strength moves mixed in.' }
  else { id = 'home'; reason = 'No equipment: this builds strength with bodyweight alone.' }
  const plan = PLANS.find((p) => p.id === id)
  // a second, lighter plan that pairs well, when there are days to spare
  const extra = days >= 4 && id !== 'dumbbell' ? PLANS.find((p) => p.id === (id === 'core' ? 'home' : 'core')) : null
  return { plan, reason, focus, kit, days: Math.max(2, Math.min(5, days)), extra }
}

const secs = (txt) => { const n = parseInt(txt, 10) || 0; return /min/.test(txt) ? n * 60 : n }

// Estimated minutes for an exercise at a level, rests included.
export function exerciseMinutes(ex, level, tweaks) {
  const L = doseFor(ex, level, tweaks)
  const each = /each/.test(L.reps) ? 2 : 1
  const work = ex.log.sec ? secs(L.reps) : (parseInt(L.reps, 10) || 10) * 3 * each
  return (L.sets * (work + secs(L.rest))) / 60
}

// Turn an exercise into a Deposits entry. Strength moves count the whole time
// including rests (how the Compendium rates resistance training); cardio moves keep their own value.
export function toWorkout(ex, level, kg, tweaks) {
  const L = doseFor(ex, level, tweaks)
  const w = ex.group !== 'cardio' && kg > 0 && ex.kg ? ` @ ${kgText({ ex: ex.id }, kg)}` : ''
  if (ex.group === 'mobility') return { type: 'mobility', min: Math.max(1, Math.round(exerciseMinutes(ex, level, tweaks))), label: ex.name, note: `${L.sets > 1 ? `${L.sets} × ` : ''}${L.reps}` }
  if (ex.group === 'cardio') {
    const each = /each/.test(L.reps) ? 2 : 1
    return { type: ex.log.type, sets: L.sets, reps: (parseInt(L.reps, 10) || 10) * each, label: ex.name }
  }
  // to a tenth of a minute, the same as your routine, so one set isn't rounded up or down to whole minutes
  return { type: 'strength', min: Math.max(0.5, Math.round(exerciseMinutes(ex, level, tweaks) * 10) / 10), label: ex.name, note: `${L.sets} × ${L.reps}${w}` }
}

// A whole session as one Deposits entry, with a 5-minute warm-up.
// Circuits rest only between rounds, so they use fixed lengths per level.
const CIRCUIT_MIN = { beginner: 15, intermediate: 20, advanced: 25 }
export function toSession(plan, session, level, tweaks) {
  const mins = plan.circuit ? CIRCUIT_MIN[level] : Math.round((plan.mobility ? 0 : 5) + session.items.reduce((a, id) => a + exerciseMinutes(exerciseById[id], level, tweaks), 0))
  return { type: plan.circuit ? 'circuit' : plan.mobility ? 'mobility' : 'strength', min: mins, label: `${plan.name}: ${session.name}`, note: `${session.items.length} exercises · ${mins} min` }
}

// ───────── Your own exercises and your routine ─────────
// Effort levels use Compendium of Physical Activities values:
// calisthenics light 2.8, moderate 3.8; vigorous resistance training 6.0; vigorous calisthenics 8.0.
export const EFFORTS = [
  { id: 'light', label: 'Light', met: 2.8, hint: 'Stretching, mobility, easy bodyweight moves' },
  { id: 'moderate', label: 'Moderate', met: 3.8, hint: 'Most dumbbell and bodyweight exercises' },
  { id: 'hard', label: 'Hard', met: 6.0, hint: 'Heavy lifting or short rests; you’re out of breath' },
  { id: 'cardio', label: 'Very hard', met: 8.0, hint: 'Fast cardio like burpees, skipping, sprints' },
]
const REST_MET = 3.0 // catching your breath between hard sets: the body is still working well above rest
const MODERATE_MET = 3.8

// A routine item from a library exercise at your level.
export function routineFromExercise(ex, level, kg, tweaks) {
  const L = doseFor(ex, level, tweaks)
  const n = parseInt(L.reps, 10) || 10
  const met = ex.group === 'cardio' ? (WORKOUTS.find((w) => w.id === ex.log.type)?.met ?? 8) : ex.group === 'mobility' ? 2.8 : 3.5
  return {
    id: `r${Date.now().toString(36)}`, ex: ex.id, name: ex.name, emoji: ex.emoji,
    kind: ex.log.sec ? 'time' : 'reps', sets: L.sets, reps: ex.log.sec ? undefined : n, sec: ex.log.sec ? n : undefined,
    each: /each/.test(L.reps) || undefined, kg: ex.kg && kg > 0 ? +kg : undefined, rest: secs(L.rest) || 60, met,
  }
}
// How a weight is meant, so nobody has to guess what number to type:
//   pair   two dumbbells: the weight of ONE, as printed on it ("10 kg each", 20 kg in total)
//   one    a single dumbbell or kettlebell: the number printed on it
//   bar    a bar: the bar and its plates together ("60 kg total")
//   stack  a machine or cable: the number on the pin
//   single anything else of your own: the total you lift
// Library moves know which they are; your own say so when you make them (c.pair).
const WEIGHT_KIND = { trapdl: 'bar', cablepress: 'stack', cablerow: 'stack', pulldown: 'stack', pushdown: 'stack', chestfly: 'stack', shoulderm: 'stack' }
export function weightKind(it) {
  if (!it) return 'single'
  const ex = exerciseById[it.ex ?? it.id]
  if (it.pair != null) return it.pair ? 'pair' : ex?.kg ? (WEIGHT_KIND[ex.id] ?? 'one') : 'single'
  if (!ex?.kg) return 'single'
  return WEIGHT_KIND[ex.id] ?? (ex.one ? 'one' : 'pair')
}
const kgNum = (n) => String(Math.round(n * 100) / 100)
export const WEIGHT_WORDS = {
  pair: { label: 'Weight of each dumbbell', tail: ' each', unit: 'kg each', hint: (kg) => `Two dumbbells: type the number printed on one.${kg > 0 ? ` ${kgNum(kg)} kg each is ${kgNum(kg * 2)} kg in total.` : ''}` },
  one: { label: 'Dumbbell weight', tail: '', unit: 'kg', hint: () => 'One dumbbell or kettlebell: the number printed on it.' },
  bar: { label: 'Total on the bar', tail: ' total', unit: 'kg total', hint: () => 'The bar and its plates added together.' },
  stack: { label: 'Weight on the machine', tail: '', unit: 'kg', hint: () => 'The number next to the pin on the weight stack.' },
  single: { label: 'Weight', tail: '', unit: 'kg', hint: () => 'The total you lift.' },
}
export function isPair(it) { return weightKind(it) === 'pair' }
export const kgText = (it, kg = it?.kg) => (kg ? `${kg} kg${WEIGHT_WORDS[weightKind(it)].tail}` : '')
export const kgLabel = (it) => WEIGHT_WORDS[weightKind(it)].label
export const kgHint = (it, kg = it?.kg) => WEIGHT_WORDS[weightKind(it)].hint(+kg || 0)
export const kgUnit = (it) => WEIGHT_WORDS[weightKind(it)].unit

export function routineFromCustom(c) {
  return { id: `r${Date.now().toString(36)}`, ex: c.id, name: c.name, emoji: c.emoji ?? '✅', kind: c.kind, sets: +c.sets || 3, reps: c.kind === 'reps' ? (+c.reps || 10) : undefined, sec: c.kind === 'time' ? (+c.sec || 30) : undefined, kg: c.weighted ? (c.kg != null ? +c.kg : 5) : undefined, pair: c.weighted && c.pair != null ? !!c.pair : undefined, rest: 60, met: c.met }
}

// Minutes and effort for a routine item. Up to moderate effort the whole time counts at that
// level, rests included (how the Compendium rates weight training). For harder efforts only the
// working time counts at the high level and the rests count as recovery (3 MET), and the result
// is never lower than moderate effort for the same sets.
export function routineWorkout(item) {
  const sets = +item.sets || 1
  const work = sets * (item.kind === 'time' ? (+item.sec || 0) : (+item.reps || 0) * 3 * (item.each ? 2 : 1))
  const rest = sets * (+item.rest || 60)
  const total = work + rest
  // a harder effort never counts for less than the same sets done at moderate effort
  const met = item.met <= MODERATE_MET ? item.met : total > 0 ? Math.max(MODERATE_MET, (item.met * work + REST_MET * rest) / total) : item.met
  const dose = item.kind === 'time' ? `${sets} × ${item.sec} s` : `${sets} × ${item.reps}${item.each ? ' each side' : ''}`
  // `item` keeps the sets/reps/kg so the logged workout can be edited later
  const keep = Object.fromEntries(Object.entries({ name: item.name, emoji: item.emoji, kind: item.kind, sets, reps: item.reps, sec: item.sec, kg: item.kg, pair: item.pair, ex: item.ex, each: item.each, rest: item.rest, met: item.met }).filter(([, v]) => v !== undefined && v !== null))
  return { type: 'custom', rid: item.id, min: Math.round((total / 60) * 10) / 10, met: Math.round(met * 100) / 100, label: item.name, note: `${dose}${item.kg ? ` @ ${kgText(item)}` : ''}`, item: keep }
}

// ---------- Your workouts + exercise search (used by "Log a workout") ----------
export const doseOf = (it) => (it.kind === 'time' ? `${it.sets} × ${it.sec} s` : `${it.sets} × ${it.reps}${it.each ? ' each side' : ''}`) + (it.kg ? ` · ${kgText(it)}` : '')

// Your routine first, then your own exercises that aren't in it
export function myWorkouts(profile, todaysWorkouts = []) {
  const routine = profile.routine ?? []
  return [
    ...routine.map((it) => ({ key: it.id, item: it, done: todaysWorkouts.some((w) => w.rid === it.id) })),
    ...(profile.customEx ?? []).filter((c) => !routine.some((r) => r.ex === c.id)).map((c) => ({ key: c.id, item: { ...routineFromCustom(c), id: undefined } })),
  ].map((m) => ({ ...m, dose: doseOf(m.item) }))
}

// Extra words people type for each exercise or activity
const EX_WORDS = {
  lymphhops: 'bounce rebound shake lymph warm up mobility', bodywave: 'wave roll spine dance mobility', trunktwist: 'twist rotation spine waist mobility',
  armwave: 'wave shoulder arm mobility', deadarms: 'shake loose relax shoulders mobility', golfswing: 'swing rotation twist hips mobility',
  march: 'marching on the spot knees warm up', balletsquat: 'plie sumo squat wide inner thigh', horsestance: 'horse stance horse riding stance qigong kung fu hold squat',
  squat: 'squats legs thighs', goblet: 'squat dumbbell legs', lunge: 'lunges legs', rdl: 'deadlift hamstrings', bridge: 'glute hips bum',
  pushup: 'push ups press up chest', press: 'bench chest dumbbell', shoulder: 'overhead press arms', row: 'back dumbbell', curl: 'biceps arms dumbbell bicep',
  hang: 'bar grip', plank: 'core abs', deadbug: 'core abs', jacks: 'jumping cardio', burpee: 'burpees cardio',
  stepup: 'step ups stairs legs', calf: 'calves raises ankles', wallsit: 'wall squat hold legs', sumo: 'wide squat inner thigh dumbbell', dip: 'dips triceps chair bench arms',
  triceps: 'tricep extension arms dumbbell', lateral: 'side raise shoulders dumbbell', bentrow: 'row back dumbbell', superman: 'back extension lower back', pullup: 'pull ups chin up bar back',
  crunch: 'crunches abs sit ups', sideplank: 'obliques core abs', legraise: 'leg raises lower abs', birddog: 'core back balance', climbers: 'mountain climber cardio core', highknees: 'running on the spot cardio',
  jumpsquat: 'jumping squats plyometric legs cardio calisthenics', cossack: 'side squat lateral mobility legs calisthenics', pistol: 'one leg single leg squat calisthenics',
  slbridge: 'glute bridge one leg hip thrust bum', diamond: 'close grip push up triceps calisthenics', decline: 'push up feet raised elevated calisthenics',
  pikepush: 'shoulder push up handstand calisthenics', bardip: 'dips parallel bars triceps chest calisthenics park', invrow: 'australian row table row back calisthenics',
  ytw: 'y t w posture rear delts upper back floor', hollow: 'hollow body hold abs core calisthenics gymnastics', hangknee: 'hanging leg raise abs bar calisthenics',
  lsit: 'l sit tuck parallettes core calisthenics', taps: 'shoulder tap plank core anti rotation', skaters: 'skater hops lateral jumps cardio', bearcrawl: 'crawl animal flow cardio core',
  trapdl: 'hex bar deadlift legs back gym', splitsquat: 'bulgarian lunge rear foot elevated legs', inclinepush: 'push ups press up chest bench', pushplus: 'serratus shoulder blade winging scapula',
  cablepress: 'cable chest press one arm single gym', chestrow: 'incline row back dumbbell seal row', cablerow: 'cable row back one arm single gym', pulldown: 'lat pull down back machine gym',
  scappull: 'scap pull ups scapula hang bar shoulder', suitcase: 'one arm carry walk grip core', farmer: 'farmers walk carry grip', extrot: 'external rotation rotator cuff band shoulder',
  hammer: 'hammer curls biceps arms dumbbell', pushdown: 'triceps pushdown cable rope arms',
  chestfly: 'pec deck fly flye chest machine cable', shoulderm: 'shoulder press machine overhead seated', sideext: 'external rotation rotator cuff side lying dumbbell shoulder',
}
const ACT_WORDS = {
  cycling: 'bike spin cycle', swim: 'swimming pool', padel: 'tennis squash badminton', football: 'soccer futsal', stairs: 'steps climb',
  yoga: 'stretch stretching pilates mobility', rope: 'skipping jump rope', hiit: 'interval tabata', strength: 'gym weights lifting', circuit: 'class bootcamp',
  custom: 'other workout', walk: 'walking stroll', run: 'running jog jogging', treadmill: 'incline walk',
}

// One searchable list: yours, the exercise library (sets × reps), and activities (minutes)
// A partner's saved workouts, minus the ones you already have
export function partnerWorkouts(partner, mine) {
  const have = new Set(mine.map((m) => m.item.name?.toLowerCase()))
  const out = []
  for (const id of partner?.partners ?? []) {
    const sh = partner.shares?.[id]
    for (const w of sh?.workouts ?? []) {
      const k = String(w.name ?? '').toLowerCase()
      if (!k || have.has(k) || !(+w.met > 0) || !(+w.sets > 0)) continue
      have.add(k)
      const item = { ...w, sets: +w.sets, emoji: w.emoji || '💪' }
      out.push({ key: `p-${id}-${k}`, kind: 'lib', from: sh.name, item, dose: doseOf(item), words: `${w.name} ${EX_WORDS[w.ex] ?? ''}` })
    }
  }
  return out
}

export function exerciseIndex(profile, mine, WORKOUT_TYPES, theirs = []) {
  const level = profile.level ?? 'beginner'
  const lifts = profile.lifts ?? {}
  const tweaks = profile.exTweaks
  const kgFor = (ex) => lifts[ex.id] ?? weightRange(ex, profile.sex, levelFor(ex, level, tweaks))?.[0] ?? 0
  const lib = EXERCISES.filter((ex) => ex.levels && ex.log).map((ex) => {
    const item = { ...routineFromExercise(ex, level, kgFor(ex), tweaks), id: undefined }
    return { key: 'x' + ex.id, kind: 'lib', item, dose: doseOf(item), words: `${ex.name} ${ex.muscles ?? ''} ${ex.equipment ?? ''} ${ex.group ?? ''} ${EX_WORDS[ex.id] ?? ''}`, logType: ex.log.type }
  })
  const libTypes = new Set(lib.map((l) => l.logType))
  const acts = WORKOUT_TYPES.filter((w) => !libTypes.has(w.id)).map((w) => ({ key: 'a' + w.id, kind: 'act', type: w.id, item: { name: w.label, emoji: w.emoji }, dose: w.kind === 'min' ? 'minutes' : w.kind === 'sec' ? 'seconds' : 'reps', words: `${w.label} ${ACT_WORDS[w.id] ?? ''}` }))
  const yours = mine.map((m) => ({ ...m, kind: 'mine', words: m.item.name }))
  return [...yours, ...theirs, ...lib.filter((l) => !theirs.some((t) => t.item.name === l.item.name)), ...acts]
}

const nrm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
export function searchExercises(q, index) {
  const t = nrm(q)
  if (!t) return []
  const words = t.split(' ').map((w) => w.replace(/s$/, ''))
  return index
    .map((e) => {
      const name = nrm(e.item.name)
      const all = `${name} ${nrm(e.words)}`
      if (!words.every((w) => all.includes(w))) return null
      const score = (name.startsWith(t) ? 100 : name.includes(t) ? 60 : words.every((w) => name.includes(w)) ? 40 : 10) + (e.kind === 'mine' ? 30 : e.from ? 20 : 0)
      return { ...e, score }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
}

// Doing the same exercise again (same reps, seconds and weight): its sets add up on one line.
export const sameDose = (a, b) => !!a && !!b && a.kind === b.kind && (a.name ?? '').toLowerCase() === (b.name ?? '').toLowerCase() && (+a.reps || 0) === (+b.reps || 0) && (+a.sec || 0) === (+b.sec || 0) && (+a.kg || 0) === (+b.kg || 0) && !!a.each === !!b.each
export function withMoreSets(w, it, n) {
  return { ...routineWorkout({ ...it, name: it.name ?? w.label, sets: Math.min(20, (+it.sets || 1) + n) }), id: w.id, rid: w.rid }
}

// Everything a partner has shared: their routine and own exercises, whether I have it too,
// and whether they did it today.
export function partnerExercises(partner, mine, today) {
  const have = new Set(mine.map((m) => m.item.name?.toLowerCase()))
  const out = []
  for (const id of partner?.partners ?? []) {
    const sh = partner.shares?.[id]
    if (!sh) continue
    const fresh = sh.day === today
    const did = fresh ? (sh.did ?? []) : []
    const wins = fresh ? (sh.wins ?? []).filter((w) => String(w.id).startsWith('w-')).map((w) => String(w.t ?? '').toLowerCase()) : []
    const list = []
    const seen = new Set()
    for (const w of sh.workouts ?? []) {
      const k = String(w.name ?? '').toLowerCase()
      if (!k || seen.has(k) || !(+w.met > 0) || !(+w.sets > 0)) continue
      seen.add(k)
      const item = { ...w, sets: +w.sets, emoji: w.emoji || '💪' }
      const d = did.find((x) => String(x.n).toLowerCase() === k)
      list.push({ key: `p-${id}-${k}`, kind: 'lib', from: sh.name, item, dose: doseOf(item), mine: have.has(k), today: d ? d.d || 'done' : wins.some((t) => t.includes(k)) ? 'done' : '' })
    }
    // things they did today that aren't in their saved list (a run, a class)
    const extra = did.filter((x) => !seen.has(String(x.n).toLowerCase())).map((x) => ({ name: x.n, d: x.d }))
    if (list.length || extra.length) out.push({ id, name: sh.name, list, extra, fresh })
  }
  return out
}
