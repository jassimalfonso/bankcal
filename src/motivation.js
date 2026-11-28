// Short, well-known motivational sayings with their usual attribution.
// One shows each day on the morning card; the close-day screen picks from
// the "good" or "bounce back" lists.
export const MOTIVATION = [
  { text: 'The journey of a thousand miles begins with one step.', by: 'Lao Tzu' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin' },
  { text: 'Little by little, one travels far.', by: 'Spanish proverb' },
  { text: 'Discipline is the bridge between goals and accomplishment.', by: 'Jim Rohn' },
  { text: 'Take care of your body. It’s the only place you have to live.', by: 'Jim Rohn' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', by: 'Chinese proverb' },
  { text: 'Motivation is what gets you started. Habit is what keeps you going.', by: 'Jim Ryun' },
  { text: 'Don’t watch the clock; do what it does. Keep going.', by: 'Sam Levenson' },
  { text: 'A year from now you may wish you had started today.', by: 'Karen Lamb' },
  { text: 'He who has health has hope; and he who has hope has everything.', by: 'Arabian proverb' },
  { text: 'Patience is the key to relief.', by: 'Arabic proverb' },
  { text: 'Start where you are. Use what you have. Do what you can.', by: 'Arthur Ashe' },
  { text: 'You don’t have to be great to start, but you have to start to be great.', by: 'Zig Ziglar' },
  { text: 'Nothing will work unless you do.', by: 'Maya Angelou' },
  { text: 'Small daily improvements over time lead to stunning results.', by: 'Robin Sharma' },
  { text: 'Do something today that your future self will thank you for.', by: 'Sean Patrick Flanery' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant' },
  { text: 'Energy and persistence conquer all things.', by: 'Benjamin Franklin' },
]

export const GOOD_DAY = [
  { text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin' },
  { text: 'Small daily improvements over time lead to stunning results.', by: 'Robin Sharma' },
  { text: 'Motivation is what gets you started. Habit is what keeps you going.', by: 'Jim Ryun' },
]

export const BOUNCE_BACK = [
  { text: 'Patience is the key to relief.', by: 'Arabic proverb' },
  { text: 'Start where you are. Use what you have. Do what you can.', by: 'Arthur Ashe' },
]

// A day above budget is no big deal, so the app says so with a smile. One line per day, picked
// by the date so it stays the same all day. {name} is the buddy.
export const BIG_DAY = [
  'Big appetite day. {name} fully approves 😋',
  'Plot twist: you were hungry. No big deal.',
  '{name} is in a happy food coma. Worth it.',
  'The budget was more of a suggestion today. Fine by {name}.',
  'Tank’s full, and then some. Carry on 🚀',
  'Some days are snack days. This was one.',
  '{name} saw nothing. Delicious nothing 🤫',
  'Extra fuel on board. Tomorrow’s a normal day.',
]
export const BIG_DAY_TITLES = ['That was a feast day 🍝', 'Big day. No biggie 😋', 'Well fed and done for the day 🌙', 'A proper appetite today 🍽️']
export const pickBy = (list, key) => list[[...String(key)].reduce((a, c) => a + c.charCodeAt(0), 0) % list.length]

// Well over budget: the buddy is in a full anime food coma
export const FOOD_COMA = [
  '{name} has entered a food coma. Do not disturb 😵‍💫',
  'Legendary appetite unlocked. {name} needs a lie-down.',
  'That was a feast for the history books. No regrets.',
  '{name} is so full it can’t even judge you. Not that it would.',
]
