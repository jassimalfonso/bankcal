const fmt = (n) => Math.round(n).toLocaleString('en-US')

// Short, well-known motivational sayings with their usual attribution.
// One shows each day on the morning card; the close-day screen picks from
// the "good" or "bounce back" lists.
export const MOTIVATION = [
  { text: 'The journey of a thousand miles begins with one step.', by: 'Lao Tzu' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin' },
  { text: 'Little by little, one travels far.', by: 'Spanish proverb' },
  { text: 'Take care of your body. It’s the only place you have to live.', by: 'Jim Rohn' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', by: 'Chinese proverb' },
  { text: 'Motivation is what gets you started. Habit is what keeps you going.', by: 'Jim Ryun' },
  { text: 'A year from now you may wish you had started today.', by: 'Karen Lamb' },
  { text: 'Start where you are. Use what you have. Do what you can.', by: 'Arthur Ashe' },
  { text: 'Nothing will work unless you do.', by: 'Maya Angelou' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant' },
  { text: 'Great things are done by a series of small things brought together.', by: 'Vincent van Gogh' },
  { text: 'The man who moves a mountain begins by carrying away small stones.', by: 'Chinese proverb' },
  { text: 'Constant dripping hollows out a stone.', by: 'Latin proverb' },
  { text: 'Patience is bitter, but its fruit is sweet.', by: 'Proverb' },
  // BankCal’s own lines (no author shown). {name} is the buddy.
  { text: 'Eat the cake at the party. Log the cake. Enjoy the cake. That’s the whole system.', by: '' },
  { text: 'Nobody ever finished a walk and said “well, that was a mistake.”', by: '' },
  { text: 'Protein at breakfast is a favour to 4 pm you.', by: '' },
  { text: 'Your body keeps the receipts for sleep. Pay it tonight.', by: '' },
  { text: 'The fridge light is not a sunrise. Go back to bed.', by: '' },
  { text: 'A banana is fast food. Technically.', by: '' },
  { text: 'You can’t out-run your fork, but you can out-walk a bad mood.', by: '' },
  { text: 'Water first. Then decide if you’re hungry or just bored.', by: '' },
  { text: 'Rice is not the enemy. The third scoop is negotiable.', by: '' },
  { text: 'The best workout is the one that happens. Even the 10-minute one.', by: '' },
  { text: 'Hungry at 10 pm? Breakfast is only a sleep away.', by: '' },
  { text: 'Put the fork down between bites. Old trick. Still works.', by: '' },
  { text: 'You’re not “being good” or “being bad”. You’re just eating. Relax.', by: '' },
  { text: 'Half the plate vegetables, the other half whatever makes you happy.', by: '' },
  { text: 'Take the stairs once today. Your legs love a surprise.', by: '' },
  { text: 'A 10-minute walk after dinner does more than it has any right to.', by: '' },
  { text: 'One plate, sitting down, no phone. Food tastes better when you notice it.', by: '' },
  { text: 'A frappé is a dessert wearing a coffee costume. Allowed. Just know what you ordered.', by: '' },
  { text: 'Muscles are built while you sleep. That’s not lazy, that’s efficient.', by: '' },
  { text: 'Weigh the rice once. You’ll never guess wrong again.', by: '' },
  { text: 'The scale weighs your dinner, your water and your mood. Give it a week before you believe it.', by: '' },
  { text: 'Future you opens the fridge tomorrow. Leave them something good.', by: '' },
  { text: 'If you’re going to snack, put it on a plate. Bags have no bottom.', by: '' },
  { text: 'Shawarma days happen. So do salad days. The average is what counts.', by: '' },
  { text: 'Friday brunch is a marathon, not a sprint. Pace yourself and enjoy it.', by: '' },
  { text: 'Karak is a hug in a cup. Count it, then enjoy it.', by: '' },
  { text: 'Too hot outside? Mall laps count. So do the stairs at home.', by: '' },
  { text: 'Dates are nature’s sweets. Two is a snack. Ten is a decision.', by: '' },
  { text: 'Adobo and rice is not a setback. It’s dinner.', by: '' },
  { text: 'Food isn’t a prize and moving isn’t a punishment. Both are just good for you.', by: '' },
  { text: 'Drink water like it’s your job. Clock in.', by: '' },
  { text: 'A short night makes everything look like a snack. Go easy on yourself today.', by: '' },
  { text: 'Chew slowly. Your stomach texts your brain on a very slow connection.', by: '' },
  { text: 'Five minutes of stretching is still stretching.', by: '' },
  { text: 'Logging the “oops” foods is the real flex.', by: '' },
  { text: 'Don’t compare your week two with someone else’s year two.', by: '' },
  { text: 'You can’t ruin a day. There’s only ever the next meal.', by: '' },
  { text: 'Motivation is a visitor. Routine lives here.', by: '' },
  { text: 'Carrying the groceries is a farmer’s walk with snacks at the end.', by: '' },
  { text: 'Dance while the rice cooks. Nobody’s watching. Probably.', by: '' },
  { text: 'Hunger comes in waves. Have a glass of water and see if this one passes.', by: '' },
  { text: 'You have never once regretted a workout. Check the records.', by: '' },
  { text: 'Walking is free, legal and available immediately.', by: '' },
  { text: 'Small plate, big flavour.', by: '' },
  { text: 'A short walk beats a long excuse.', by: '' },
  { text: 'Change is a slow cooker, not a microwave.', by: '' },
  { text: 'Every step counts, including the ones to the fridge and back.', by: '' },
  { text: 'Hunger is information, not an emergency.', by: '' },
  { text: 'Be patient with the mirror. It reports late.', by: '' },
  { text: 'The stairs are free. Just saying.', by: '' },
  { text: 'Vegetables: surprisingly good once you get to know them.', by: '' },
  { text: '{name} believes in you. {name} also believes in snacks.', by: '' },
  { text: 'Take the walk. Thoughts sort themselves out at walking speed.', by: '' },
  { text: 'Eat the rainbow. The real one, not the sweets. Mostly.', by: '' },
  { text: 'A plan you enjoy beats a perfect plan you dread.', by: '' },
  { text: 'Food is fuel, and also joy. Both count.', by: '' },
  { text: 'The best plan is the one you’ll still be following in June.', by: '' },
  { text: 'You don’t need a fresh start. You need the next step.', by: '' },
  { text: 'Rest is part of the plan.', by: '' },
  { text: 'Habits do the heavy lifting so willpower doesn’t have to.', by: '' },
  { text: 'Bodies change slowly, then suddenly.', by: '' },
  { text: 'You can’t rush a sunrise either.', by: '' },
  { text: 'Treat yourself like someone you’re looking after.', by: '' },
  { text: 'You don’t have to feel motivated. You only have to begin.', by: '' },
  { text: 'There’s no behind. There’s only where you are.', by: '' },
  { text: 'Tired is not the same as stuck.', by: '' },
  { text: 'The person who started is proud of the person who continued.', by: '' },
  { text: 'Kind to yourself and still moving forward: both are allowed.', by: '' },
  { text: 'Today doesn’t have to be perfect to be good.', by: '' },
  { text: 'Logging it is already a win.', by: '' },
  { text: 'The scale tells one small part of the story.', by: '' },
  { text: 'A little better than last month is a lot better than giving up.', by: '' },
  { text: 'Patience looks a lot like nothing happening, until it doesn’t.', by: '' },
  { text: 'Stretch. Sip. Smile. Carry on.', by: '' },
  { text: 'You’re not starting over. You’re carrying on.', by: '' },
  { text: 'Your body is on your team.', by: '' },
  { text: 'The goal is a life you like living on the way there.', by: '' },
  { text: 'Nothing dramatic needed today. Just the usual good stuff.', by: '' },
  { text: 'Cook once, eat twice. Tomorrow’s lunch is already sorted.', by: '' },
  { text: 'Sauces count. So does the joy they bring. Log both. (Only one has a field.)', by: '' },
  { text: 'Stand up and stretch. Right now is fine. {name} will wait.', by: '' },
  { text: 'Soup is a hug you can eat, and it fills you up for very little.', by: '' },
  { text: 'Fruit in the bowl gets eaten. Fruit in the drawer gets forgotten.', by: '' },
  { text: 'Nobody plans a perfect week. Plan a decent Tuesday.', by: '' },
  { text: 'Bedtime is a meal plan too: tired people eat more the next day.', by: '' },
  { text: 'Park a little further away. Free steps, free parking drama.', by: '' },
  { text: 'You are allowed to leave food on the plate. The plate won’t mind.', by: '' },
  { text: 'Slow weeks still count. The body keeps working when the scale doesn’t show it.', by: '' },
  { text: 'Order what you actually want, then enjoy every bite of it.', by: '' },
  { text: 'Taste it properly. The first three bites are the best ones anyway.', by: '' },
  { text: 'Breakfast like you mean it. Lunch like you planned it. Dinner like you enjoyed it.', by: '' },
  { text: 'The gym doesn’t check your outfit. Go anyway.', by: '' },
  { text: 'Sip the coffee before you sweeten it. You might already like it.', by: '' },
  { text: 'A handful of nuts is a snack. The jar is a lifestyle.', by: '' },
  { text: 'Your phone has a step counter. Surprise it today.', by: '' },
  { text: 'Leftovers are a gift from yesterday’s you.', by: '' },
  { text: 'Yawning at 3 pm? Try water and a short walk before the vending machine.', by: '' },
  { text: 'Eating slowly is the cheapest upgrade a meal can get.', by: '' },
  { text: 'Keep the fruit where you can see it, and the biscuits where you need a chair to reach them.', by: '' },
  { text: 'One glass of water before each meal. Simple. Oddly effective.', by: '' },
  { text: 'Stretch like a cat that has nowhere to be.', by: '' },
  { text: 'Grilled, baked or air-fried: same chicken, lighter landing.', by: '' },
  { text: 'You’re allowed a favourite food. You’re allowed it this week, too.', by: '' },
  { text: 'A week is seven tries. You only need most of them.', by: '' },
  { text: 'Morning sunlight helps you sleep at night. Step outside for five minutes.', by: '' },
  { text: 'The hardest rep is putting your shoes on.', by: '' },
  { text: 'Share the dessert. Half the sugar, double the fun.', by: '' },
  { text: 'Ordering in? Pick the thing you love and add something green.', by: '' },
  { text: 'Your knees like every kilo you put down. They told {name}.', by: '' },
  { text: 'Salad is better with something crunchy on top. So is life.', by: '' },
]

export const GOOD_DAY = [
  { text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin' },
  { text: 'That’s a good day in the bank. Sleep on it. Literally.', by: '' },
  { text: 'Ate well, stayed in budget, still had fun. That’s the trick, and you just did it.', by: '' },
  { text: 'Today you were the person you were hoping to be this morning.', by: '' },
  { text: 'Tidy work. {name} is doing a tiny victory lap.', by: '' },
  { text: 'One more good day on the pile. The pile is getting tall.', by: '' },
  { text: 'Days like this are exactly how it happens.', by: '' },
  { text: 'Nothing fancy, nothing forced. Just a good day done.', by: '' },
  { text: 'Kitchen’s closed, budget’s safe, {name} is proud. Good night.', by: '' },
  { text: 'You made a hundred small choices today. Enough of them were good ones.', by: '' },
  { text: 'That’s a wrap. Tomorrow’s budget is already warming up.', by: '' },
]

// A line for closing the day on budget that fits what actually happened today
const STREAK_MARKS = [3, 5, 7, 10, 14, 21, 30, 50, 75, 100, 150, 200, 365]
export function goodDayLine({ net = 0, budget = 0, moved = 0, streakDays = 0, week = null, name = 'Your buddy' }, dayKey) {
  const say = (list) => ({ text: pickBy(list, dayKey).replaceAll('{name}', name), by: '' })
  if (STREAK_MARKS.includes(streakDays)) return say([`${streakDays} days in a row. That’s not luck any more, that’s you.`, `${streakDays} in a row. {name} is telling everyone.`])
  if (budget > 0 && net > budget * 0.4) return say(['Lots left in the bank today. Make sure you’re eating enough: tomorrow, enjoy your full budget.', 'A very light day. Fine once in a while, but your budget is there to be used. Eat well tomorrow.'])
  if (moved > 0 && net >= 0) return say(['On budget and you moved. That’s the double.', 'You ate well and you moved today. {name} can’t think of anything to add.', 'Food sorted, body moved. A complete day.'])
  if (net < 60) return say(['Landed it with almost nothing to spare. Precision work.', 'Right on the line. A perfectly spent budget is a thing of beauty.'])
  if (week?.days >= 5 && week.net > 0) return say([`Another one on budget, and your week is ${fmt(week.net)} kcal under. Tidy.`, `Good day, good week: ${fmt(week.net)} kcal under across the last ${week.days} days.`])
  const q = pickBy(GOOD_DAY, dayKey)
  return { ...q, text: q.text.replaceAll('{name}', name) }
}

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


// ───────── A line about you ─────────
// The morning words react to what you've actually been doing: your streak, yesterday, your week,
// your weight so far. Facts take turns day by day, with the day's saying getting a turn as well,
// so it never reads the same two mornings running. Never mentions a miss: a bigger day is just a
// fresh budget. Returns null when it's the saying's turn (or there's nothing to say yet).
const TREATS = [[90, 'a banana'], [140, 'a can of cola'], [230, 'a chocolate bar'], [300, 'a slice of pizza'], [450, 'a shawarma'], [550, 'a burger']]
const CARRIED = [[0.5, 'a football'], [1, 'a litre of water'], [2, 'a laptop'], [3, 'a big bag of rice'], [5, 'a 5-litre water jug'], [7, 'a bowling ball'], [10, 'a packed carry-on bag'], [15, 'a mountain bike']]
const under = (table, v) => table.filter(([n]) => n <= v).at(-1)?.[1]
const kg1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '')
export function personalLine(f, dayKey) {
  if (!f) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dayKey))
  const n = m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : 0
  const one = (list) => list[n % list.length]
  const done = (text) => ({ text: text.replaceAll('{name}', f.name || 'Your buddy'), by: '', personal: true })
  // moments that only come once: these always get the morning
  if (f.daysIn >= 1 && f.daysIn <= 3) return done(one([`Day ${f.daysIn}. The only job this week is to log what you eat. That’s it.`, `Day ${f.daysIn}. No rules to learn yet: eat normally, log it, see what you notice.`]))
  if (f.away >= 3) return done(one(['Good to see you. No catching up needed: today is just today.', '{name} kept your seat warm. Nothing to make up for, just carry on from here.']))
  if (STREAK_MARKS.includes(f.streakDays)) return done(one([`${f.streakDays} days in a row on budget. {name} has started bragging about you.`, `${f.streakDays} days in a row. At this point it’s just who you are.`]))
  if ([7, 30, 50, 100, 150, 200, 365].includes(f.daysIn)) return done(`Day ${f.daysIn} with {name}. You’ve logged on ${f.daysLogged} of them. That’s the habit that does the work.`)
  if (f.goalLeft > 0 && f.goalLeft <= 1) return done(`Only ${kg1(f.goalLeft)} kg to your goal. You can see it from here.`)
  // everything else takes turns
  const c = []
  if (f.streakDays >= 2) c.push(one([`${f.streakDays} days in a row on budget. Today could be ${f.streakDays + 1}.`, `You’re on a ${f.streakDays}-day run. {name} is quietly impressed.`, `${f.streakDays} in a row and counting. Same again today?`]))
  if (f.yNet != null && f.yNet >= 90) c.push(one([`Yesterday closed ${fmt(f.yNet)} kcal under budget. That’s about ${under(TREATS, f.yNet)} left in the bank.`, `You finished yesterday with ${fmt(f.yNet)} kcal to spare. Nicely judged.`]))
  else if (f.yNet != null && f.yNet >= 0) c.push(one(['Yesterday landed right on budget. Neatly done.', 'You spent yesterday’s budget almost to the calorie. Precision work.']))
  else if (f.yNet != null) c.push(one(['Yesterday was a well-fed day. Today’s budget is brand new and doesn’t know a thing about it.', 'Fresh budget, clean slate. Yesterday has already forgotten itself.', '{name} enjoyed yesterday. Today is a normal day, and normal days are the whole plan.']))
  if (f.ySteps >= 8000) c.push(one([`${fmt(f.ySteps)} steps yesterday. Your shoes would like a word of thanks.`, `You walked ${fmt(f.ySteps)} steps yesterday. That’s roughly ${Math.round(f.ySteps / 1300)} km on foot.`]))
  if (f.yWorkouts > 0) c.push(one(['You trained yesterday. Whatever feels a bit sore today is proof.', 'Yesterday’s workout is still working for you this morning. Muscles rebuild while you rest.']))
  if (f.weekLogged >= 4 && f.weekWithin >= f.weekLogged - 1) c.push(one([`${f.weekWithin} of your last ${f.weekLogged} logged days on budget. That’s a pattern, not luck.`, `This week: ${f.weekWithin} days out of ${f.weekLogged} on budget. Whatever you’re doing, keep doing it.`]))
  if (f.weekWorkouts >= 3) c.push(one([`${f.weekWorkouts} workouts in the last week. Strong is becoming a habit.`, `${f.weekWorkouts} workouts this week. {name} is getting tired just watching.`]))
  if (f.lostKg >= 0.5) c.push(one([`${kg1(f.lostKg)} kg down since you started. That’s like putting down ${under(CARRIED, f.lostKg)}.`, `You’re carrying ${kg1(f.lostKg)} kg less than when you started. Your knees have noticed.`]))
  if (f.goalPct >= 25 && f.goalPct < 100) c.push(`${f.goalPct}% of the way to your goal. ${f.goalPct >= 75 ? 'The home stretch.' : f.goalPct >= 50 ? 'More behind you than ahead.' : 'A proper chunk already done.'}`)
  if (f.trainToday) c.push(one(['It’s one of your training days. Even the short version counts.', 'Training day. Ten minutes is a real workout. So is the full session.']))
  if (f.weekday === 5) c.push('It’s Friday. Enjoy the weekend food, log it anyway, and let the week’s average do its job.')
  if (f.weekday === 1) c.push('Monday. Nothing to fix from the weekend. Just a normal breakfast and off you go.')
  if (!c.length) return null
  const i = n % (c.length + 1) // the last turn belongs to the day's saying
  return i < c.length ? done(c[i]) : null
}

// ───────── Lines that do some work ─────────
// The line under the ring isn't decoration: it reads the day so far (the time, what's logged,
// what's left, steps, training) and says the most useful true thing, with real numbers.
// It changes through the day. Never a telling-off: a bigger day keeps its light lines.
const LIGHT_IDEAS = [[400, 'a proper plate: grilled chicken, rice and veg'], [250, 'eggs on toast or a bowl of soup'], [150, 'yoghurt and fruit'], [80, 'a banana or a boiled egg'], [0, 'a cup of tea']]
const ideaFor = (kcal) => LIGHT_IDEAS.find(([n]) => kcal >= n)[1]
const dayNum = (dayKey) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dayKey)); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : 0 }
const round10 = (n) => Math.round(n / 10) * 10

export function ringLine(c, dayKey) {
  const { name = 'Your buddy', budget, spent = 0, week = null, hour = 12, meals = [], steps = 0, stepsGoal = 8000, burned = 0, workouts = 0, closed = false } = c
  if (budget == null) return `${name} is asleep until you set a daily budget.`
  const left = budget - spent, n = dayNum(dayKey)
  const say = (list) => list[(n + Math.floor(hour / 4)) % list.length].replaceAll('{name}', name)
  // above budget is no big deal: a light line, plus the week for perspective
  if (left < 0) return `${pickBy(left < -0.3 * budget ? FOOD_COMA : BIG_DAY, dayKey).replaceAll('{name}', name)}${week?.days > 1 && week.net >= 0 ? ` Your week is still ${fmt(week.net)} kcal under.` : ''}`
  if (closed) return say([`Day closed with ${fmt(left)} kcal in the bank. {name} is off duty.`, `All done for today, ${fmt(left)} kcal to spare. See you in the morning.`])
  const has = (m) => meals.includes(m)
  if (spent === 0) {
    if (hour < 11) return pickBy(RING_LINES.full, dayKey).replaceAll('{name}', name)
    if (hour < 16) return say(['Nothing logged yet. If you’ve eaten, add it now while you remember what it was.', '{name} hasn’t seen any food today. Had breakfast? Pop it in.'])
    return say([`The whole ${fmt(budget)} is still here. Add what you’ve had today and {name} will do the maths.`, 'A quiet log today. Even a rough entry beats a blank page.'])
  }
  const c2 = []
  const share = left / budget
  if (share < 0.15) {
    c2.push(`${fmt(left)} kcal left 😅 That’s ${ideaFor(left)}.`)
  } else {
    // what's left, split over the meals still to come
    if (hour < 11 && !has('lunch') && !has('dinner')) c2.push(`${fmt(left)} left for lunch and dinner: about ${fmt(round10(left * 0.45))} and ${fmt(round10(left * 0.55))}.`)
    else if (hour < 17 && !has('dinner')) c2.push(share > 0.45 ? `${fmt(left)} left for dinner and a snack. Comfortable.` : `${fmt(left)} left for dinner. That’s ${ideaFor(left)}.`)
    else if (hour >= 17 && hour < 21 && !has('dinner')) c2.push(share > 0.4 ? `Plenty for dinner: ${fmt(left)} kcal. Eat properly, you’ve got the room.` : `${fmt(left)} kcal for dinner. That’s ${ideaFor(left)}.`)
    else if (hour >= 21) c2.push(share > 0.35 ? `${fmt(left)} kcal still unspent. If you’re hungry, eat. If not, close the day and bank it.` : `Kitchen’s nearly closed with ${fmt(left)} to spare. Close the day whenever you’re ready.`)
    if (!c2.length) c2.push(pickBy(share < 0.5 ? RING_LINES.half : RING_LINES.light, dayKey)) // nothing specific to say: a friendly one
  }
  if (burned >= 80) c2.push(workouts > 0 ? `You trained today: ${fmt(burned)} kcal moved. {name} felt that.` : `${fmt(burned)} kcal burned just by moving around today.`)
  if (hour >= 14 && hour < 22 && steps >= stepsGoal * 0.6 && steps < stepsGoal) c2.push(`${fmt(stepsGoal - steps)} steps to your ${fmt(stepsGoal)}. About ${Math.max(1, Math.round((stepsGoal - steps) / 110))} minutes of walking.`)
  if (week?.days >= 3 && week.net > 0 && hour >= 12) c2.push(`Your week is ${fmt(week.net)} kcal under so far. Today is adding to it.`)
  return say(c2)
}

// One more line on the slip that pops up after logging: what that entry means for the rest of the day
export function afterLog({ kind, left = null, budget = null, kcal = 0, hour = 12, steps = 0, name = 'Your buddy' }, key = 0) {
  const one = (list) => list[Math.abs(Math.round(key)) % list.length].replaceAll('{name}', name)
  if (kind === 'steps') return steps > 0 ? `About ${(steps / 1300).toFixed(1)} km on foot today.` : ''
  if (kind === 'deposit') return one(['Tonight’s sleep just got better.', '{name} felt that one.', 'Done is better than perfect. And that’s done.', 'That’s one for the body and one for the mood.'])
  if (kind !== 'spend' || left == null || !budget) return ''
  if (left < 0) return one(['A bigger day. No big deal.', '{name} enjoyed that too.'])
  if (left < budget * 0.15) return `Enough left for ${ideaFor(left)}.`
  if (kcal >= budget * 0.45) return one(['A proper feast. Go lighter on the next one and you’re fine.', 'Big one. Plenty of day left to balance it.'])
  if (hour < 11) return `About ${fmt(round10(left * 0.45))} for lunch and ${fmt(round10(left * 0.55))} for dinner.`
  if (hour < 17) return left > budget * 0.45 ? 'Plenty left for dinner.' : `Dinner idea: ${ideaFor(left * 0.9)}.`
  return left > budget * 0.25 ? 'Still room if you’re hungry later.' : 'Nicely judged for the evening.'
}
