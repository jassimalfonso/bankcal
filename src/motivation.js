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
  { text: 'Slow and steady wins the race.', by: 'Aesop' },
  { text: 'Rome wasn’t built in a day.', by: 'Proverb' },
  { text: 'Well begun is half done.', by: 'Greek proverb' },
  { text: 'Many a little makes a mickle.', by: 'Scottish proverb' },
  { text: 'Constant dripping hollows out a stone.', by: 'Latin proverb' },
  { text: 'Little strokes fell great oaks.', by: 'Benjamin Franklin' },
  { text: 'Diligence is the mother of good luck.', by: 'Benjamin Franklin' },
  { text: 'Great things are done by a series of small things brought together.', by: 'Vincent van Gogh' },
  { text: 'Nothing great was ever achieved without enthusiasm.', by: 'Ralph Waldo Emerson' },
  { text: 'The man who moves a mountain begins by carrying away small stones.', by: 'Chinese proverb' },
  { text: 'Patience is bitter, but its fruit is sweet.', by: 'Proverb' },
  // BankCal's own lines (no author shown)
  { text: 'Small steps still count as steps.', by: '' },
  { text: 'You showed up. That’s the hard part done.', by: '' },
  { text: 'One good choice is enough to start a good day.', by: '' },
  { text: 'Progress is quiet. Keep listening for it.', by: '' },
  { text: 'Today doesn’t have to be perfect to be good.', by: '' },
  { text: 'Drink some water. Future you says thanks.', by: '' },
  { text: 'A short walk beats a long excuse.', by: '' },
  { text: 'You’re building something, one ordinary day at a time.', by: '' },
  { text: 'Slow progress is still progress.', by: '' },
  { text: 'Be the person your buddy thinks you are.', by: '' },
  { text: 'Consistency beats intensity, every week of the year.', by: '' },
  { text: 'Your pace is the right pace.', by: '' },
  { text: 'The scale tells one small part of the story.', by: '' },
  { text: 'Look how far you’ve come, not only how far is left.', by: '' },
  { text: 'Kind to yourself and still moving forward: both are allowed.', by: '' },
  { text: 'A good day is made of small, boring, brilliant choices.', by: '' },
  { text: 'You don’t need a fresh start. You need the next step.', by: '' },
  { text: 'Rest is part of the plan.', by: '' },
  { text: 'Habits do the heavy lifting so willpower doesn’t have to.', by: '' },
  { text: 'Logging it is already a win.', by: '' },
  { text: 'Do it for the you who wakes up tomorrow.', by: '' },
  { text: 'Food is fuel, and also joy. Both count.', by: '' },
  { text: 'Nobody ever regretted a glass of water and a short walk.', by: '' },
  { text: 'A little better than last month is a lot better than giving up.', by: '' },
  { text: 'Sleep is a superpower. Use it tonight.', by: '' },
  { text: 'Bodies change slowly, then suddenly.', by: '' },
  { text: 'Your streak started with one day. So does everything.', by: '' },
  { text: 'Show up on the dull days. That’s where the change happens.', by: '' },
  { text: 'There’s no finish line today, only a next step.', by: '' },
  { text: 'You’re doing better than you think.', by: '' },
  { text: 'Easy does it. Easy keeps doing it.', by: '' },
  { text: 'The best plan is the one you’ll still follow in June.', by: '' },
  { text: 'Vegetables: surprisingly good once you get to know them.', by: '' },
  { text: 'A calm day is a successful day.', by: '' },
  { text: 'Every meal is a new page.', by: '' },
  { text: 'Good things take as long as they take.', by: '' },
  { text: 'You can’t rush a sunrise either.', by: '' },
  { text: 'Strong is a habit.', by: '' },
  { text: 'Move a little. Then a little more, if you feel like it.', by: '' },
  { text: 'What you do most days matters more than what you do some days.', by: '' },
  { text: 'Patience looks a lot like nothing happening, until it doesn’t.', by: '' },
  { text: 'Aim for steady, not spotless.', by: '' },
  { text: 'Treat yourself like someone you’re looking after.', by: '' },
  { text: 'One day at a time is still the fastest way through.', by: '' },
  { text: 'Your future self is quietly cheering.', by: '' },
  { text: 'The stairs are free. Just saying.', by: '' },
  { text: 'Energy comes back to those who spend it.', by: '' },
  { text: 'Celebrate the small stuff. It’s most of the stuff.', by: '' },
  { text: 'You’ve done hard things before. This is just a Thursday.', by: '' },
  { text: 'Keep it simple: eat well, move a bit, sleep enough.', by: '' },
  { text: 'Trust the boring basics.', by: '' },
  { text: 'Change is a slow cooker, not a microwave.', by: '' },
  { text: 'Every step counts, including the ones to the fridge and back.', by: '' },
  { text: 'Feeling good is a fine reason to keep going.', by: '' },
  { text: 'Notice one thing your body did well today.', by: '' },
  { text: 'Hunger is information, not an emergency.', by: '' },
  { text: 'Breakfast, lunch, dinner: three chances to be kind to yourself.', by: '' },
  { text: 'The goal is a life you like living on the way there.', by: '' },
  { text: 'Steady wins. It always has.', by: '' },
  { text: 'Do today’s bit. Leave tomorrow’s for tomorrow.', by: '' },
  { text: 'You are allowed to enjoy this.', by: '' },
  { text: 'A deep breath is a decent place to begin.', by: '' },
  { text: 'Your buddy believes in you. Your buddy also believes in snacks.', by: '' },
  { text: 'Keep going. You’re closer than yesterday.', by: '' },
  { text: 'Little wins pile up when you’re not looking.', by: '' },
  { text: 'Tired is not the same as stuck.', by: '' },
  { text: 'Take the walk. Thoughts sort themselves out at walking speed.', by: '' },
  { text: 'Nothing dramatic needed today. Just the usual good stuff.', by: '' },
  { text: 'Momentum is built on easy days.', by: '' },
  { text: 'The person who started is proud of the person who continued.', by: '' },
  { text: 'Make the next choice a kind one.', by: '' },
  { text: 'It’s a long game. You’re playing it well.', by: '' },
  { text: 'Stretch. Sip. Smile. Carry on.', by: '' },
  { text: 'Good sleep makes tomorrow’s choices easier.', by: '' },
  { text: 'Some days you fly, some days you stroll. Both go forward.', by: '' },
  { text: 'You don’t have to feel motivated. You only have to begin.', by: '' },
  { text: 'There’s no behind. There’s only where you are.', by: '' },
  { text: 'Health is a thousand small yeses.', by: '' },
  { text: 'Eat the rainbow. The real one, not the sweets. Mostly.', by: '' },
  { text: 'Whatever today brings, you’ve handled days before.', by: '' },
  { text: 'A plan you enjoy beats a perfect plan you dread.', by: '' },
  { text: 'Be patient with the mirror. It reports late.', by: '' },
  { text: 'Today’s effort is tomorrow’s easier.', by: '' },
  { text: 'Keep the promises you make to yourself, especially the small ones.', by: '' },
  { text: 'Enjoy your food. Slowly, if you can.', by: '' },
  { text: 'You’re not starting over. You’re carrying on.', by: '' },
  { text: 'Fresh air is underrated.', by: '' },
  { text: 'Quiet consistency is loud in the long run.', by: '' },
  { text: 'Walk like you’ve got somewhere good to be.', by: '' },
  { text: 'A good routine is a gift you keep opening.', by: '' },
  { text: 'Enough is a lovely amount.', by: '' },
  { text: 'Go gently, but go.', by: '' },
  { text: 'Your body is on your team.', by: '' },
  { text: 'Trust the process. It’s working even when it’s quiet.', by: '' },
  { text: 'One more glass of water never hurt anyone’s day.', by: '' },
  { text: 'Showing up counts double on days you didn’t feel like it.', by: '' },
  { text: 'Better, not perfect.', by: '' },
  { text: 'Look after today, and the weeks look after themselves.', by: '' },
  { text: 'You’re allowed to be proud of small things.', by: '' },
  { text: 'Keep it light. Keep it going.', by: '' },
]

export const GOOD_DAY = [
  { text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin' },
  { text: 'Small daily improvements over time lead to stunning results.', by: 'Robin Sharma' },
  { text: 'Motivation is what gets you started. Habit is what keeps you going.', by: 'Jim Ryun' },
  { text: 'That’s a good day in the bank.', by: '' },
  { text: 'Nicely done. Quietly brilliant.', by: '' },
  { text: 'Another solid day. They add up.', by: '' },
  { text: 'Today went well. Sleep on that.', by: '' },
  { text: 'Tidy work. See you tomorrow.', by: '' },
  { text: 'A good day, start to finish.', by: '' },
  { text: 'You and your buddy make a good team.', by: '' },
  { text: 'Days like this are how it happens.', by: '' },
  { text: 'Well played today.', by: '' },
  { text: 'That’s how it’s done. Rest up.', by: '' },
  { text: 'Smooth day. Keep that feeling.', by: '' },
  { text: 'One more good day on the pile.', by: '' },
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
// A different line each day. Days are numbered, so nothing repeats until the list has gone round.
export const pickBy = (list, key) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key))
  const n = m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : [...String(key)].reduce((a, c) => a + c.charCodeAt(0), 0)
  return list[n % list.length]
}

// Well over budget: the buddy is in a full anime food coma
export const FOOD_COMA = [
  '{name} has entered a food coma. Do not disturb 😵‍💫',
  'Legendary appetite unlocked. {name} needs a lie-down.',
  'That was a feast for the history books. No regrets.',
  '{name} is so full it can’t even judge you. Not that it would.',
]

// The line under the ring: several ways to say each thing, so it doesn't read the same every day
export const RING_LINES = {
  full: ['Full tank. {name} is ready for the day.', 'A fresh budget, all yours.', '{name} is up and ready when you are.', 'Clean slate. What’s first?', 'New day, full balance. Enjoy it.', '{name} says good morning. Breakfast?', 'Everything’s topped up. Off you go.'],
  light: ['{name} is feeling light. Keep it going.', 'Plenty left. Nice and easy.', 'Cruising. {name} approves.', 'Lots of room still. No rush.', 'Good start. {name} is humming along.', 'Comfortably on track.', 'So far, so smooth.'],
  half: ['Past halfway. {name} is pacing nicely.', 'Over the hump, and well paced.', 'Half the budget, well spent.', 'Steady as you go. {name} is content.', 'Right on rhythm for the day.', 'Halfway there and looking good.', 'Nicely balanced so far.'],
  low: ['Running on fumes 😅 {name} votes for something light next.', 'Nearly there 😅 Something small would fit nicely.', 'The tank’s getting low 😅 {name} suggests a light one.', 'Last little bit 😅 Make it a good one.', 'Almost spent 😅 {name} is eyeing the salad.', 'Just a little left 😅 Go light and you’re golden.'],
}

// The day's motivation: walks the whole list in a shuffled order that's different on every phone,
// so no line comes back until all the others have had their day. The day's pick is remembered.
export function dailyMotivation(dayKey, list = MOTIVATION, store = typeof localStorage !== 'undefined' ? localStorage : null) {
  const K = 'bankcal:motive'
  try {
    let st = JSON.parse(store?.getItem(K) || 'null')
    if (st?.day === dayKey && list[st.order?.[st.at]]) return list[st.order[st.at]]
    if (!st || !Array.isArray(st.order) || st.n !== list.length || st.at + 1 >= st.order.length) {
      const last = st?.order?.[st.at]
      const order = list.map((_, i) => i)
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
      if (order[0] === last && order.length > 1) [order[0], order[1]] = [order[1], order[0]] // never the same line two days running
      st = { order, at: -1, n: list.length }
    }
    st = { ...st, at: st.at + 1, day: dayKey }
    store?.setItem(K, JSON.stringify(st))
    return list[st.order[st.at]]
  } catch { return pickBy(list, dayKey) }
}

