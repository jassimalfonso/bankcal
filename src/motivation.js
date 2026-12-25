const fmt = (n) => Math.round(n).toLocaleString('en-US')

// Short, well-known motivational sayings with their usual attribution.
// One shows each day on the morning card; the close-day screen picks from
// the "good" or "bounce back" lists.
// Newest lines, shown first
const FRESH = [
  { text: 'The most wasted of all days is one without laughter.', by: 'Nicolas Chamfort', t: 'joy' },
  { text: 'A merry heart goes all the day.', by: 'William Shakespeare', t: 'joy' },
  { text: 'A cheerful look makes a dish a feast.', by: 'George Herbert', t: 'joy' },
  { text: 'There is no sincerer love than the love of food.', by: 'George Bernard Shaw', t: 'joy' },
  { text: 'One cannot think well, love well, sleep well, if one has not dined well.', by: 'Virginia Woolf', t: 'joy' },
  { text: 'Laughter is brightest where food is best.', by: 'Irish proverb', t: 'joy' },
  { text: 'Very little is needed to make a happy life.', by: 'Marcus Aurelius', t: 'joy' },
  { text: 'Happiness depends upon ourselves.', by: 'Aristotle', t: 'joy' },
  { text: 'Rest is not idleness.', by: 'John Lubbock', t: 'calm' },
  { text: 'Sleep is that golden chain that ties health and our bodies together.', by: 'Thomas Dekker', t: 'calm' },
  { text: 'Adopt the pace of nature: her secret is patience.', by: 'Ralph Waldo Emerson', t: 'calm' },
  { text: 'Finish each day and be done with it. You have done what you could.', by: 'Ralph Waldo Emerson', t: 'calm' },
  { text: 'Take rest; a field that has rested gives a bountiful crop.', by: 'Ovid', t: 'calm' },
  { text: 'Nature does not hurry, yet everything is accomplished.', by: 'Lao Tzu', t: 'calm' },
  { text: 'A good laugh and a long sleep are the two best cures for anything.', by: 'Irish proverb', t: 'calm' },
  { text: 'Smile, breathe and go slowly.', by: 'Thich Nhat Hanh', t: 'calm' },
  { text: 'Feelings come and go like clouds in a windy sky.', by: 'Thich Nhat Hanh', t: 'calm' },
  { text: 'Simplify, simplify.', by: 'Henry David Thoreau', t: 'calm' },
  { text: 'Fortune favours the bold.', by: 'Virgil', t: 'brave' },
  { text: 'Life shrinks or expands in proportion to one’s courage.', by: 'Anaïs Nin', t: 'brave' },
  { text: 'You must do the thing you think you cannot do.', by: 'Eleanor Roosevelt', t: 'brave' },
  { text: 'Why not go out on a limb? That’s where the fruit is.', by: 'Frank Scully', t: 'brave' },
  { text: 'A ship in harbour is safe, but that is not what ships are built for.', by: 'John A. Shedd', t: 'brave' },
  { text: 'A smooth sea never made a skilled sailor.', by: 'English proverb', t: 'brave' },
  { text: 'I am not afraid of storms, for I am learning how to sail my ship.', by: 'Louisa May Alcott', t: 'brave' },
  { text: 'Habang may buhay, may pag-asa. (While there’s life, there’s hope.)', by: 'Filipino proverb', t: 'brave' },
  { text: 'I am still learning.', by: 'Francisco Goya', t: 'learn' },
  { text: 'No great thing is created suddenly.', by: 'Epictetus', t: 'learn' },
  { text: 'Life can only be understood backwards; but it must be lived forwards.', by: 'Søren Kierkegaard', t: 'learn' },
  { text: 'Trust yourself. You know more than you think you do.', by: 'Benjamin Spock', t: 'learn' },
  { text: 'Better bend than break.', by: 'Scottish proverb', t: 'learn' },
  { text: 'The creation of a thousand forests is in one acorn.', by: 'Ralph Waldo Emerson', t: 'learn' },
  { text: 'To be beautiful means to be yourself.', by: 'Thich Nhat Hanh', t: 'learn' },
  { text: 'Daig ng maagap ang masipag. (Being early beats working hard.)', by: 'Filipino proverb', t: 'learn' },
  { text: 'No act of kindness, no matter how small, is ever wasted.', by: 'Aesop', t: 'kind' },
  { text: 'If you want to go fast, go alone. If you want to go far, go together.', by: 'African proverb', t: 'kind' },
  { text: 'Alone we can do so little; together we can do so much.', by: 'Helen Keller', t: 'kind' },
  { text: 'Wherever there is a human being, there is an opportunity for a kindness.', by: 'Seneca', t: 'kind' },
  { text: 'Gratitude is not only the greatest of virtues, but the parent of all the others.', by: 'Cicero', t: 'kind' },
  { text: 'Act well your part; there all the honour lies.', by: 'Alexander Pope', t: 'kind' },
  { text: 'Begin at once to live, and count each separate day as a separate life.', by: 'Seneca', t: 'today' },
  { text: 'How we spend our days is, of course, how we spend our lives.', by: 'Annie Dillard', t: 'today' },
  { text: 'With the new day comes new strength and new thoughts.', by: 'Eleanor Roosevelt', t: 'today' },
  { text: 'Write it on your heart that every day is the best day in the year.', by: 'Ralph Waldo Emerson', t: 'today' },
  { text: 'The sun is new each day.', by: 'Heraclitus', t: 'today' },
  { text: 'No man ever steps in the same river twice.', by: 'Heraclitus', t: 'today' },
  { text: 'Every day may not be good, but there is something good in every day.', by: 'Alice Morse Earle', t: 'today' },
  { text: 'Nothing is worth more than this day.', by: 'Johann Wolfgang von Goethe', t: 'today' },
  { text: 'An early-morning walk is a blessing for the whole day.', by: 'Henry David Thoreau', t: 'walk' },
  { text: 'In every walk with nature one receives far more than he seeks.', by: 'John Muir', t: 'walk' },
  { text: 'Solvitur ambulando. (It is solved by walking.)', by: 'Latin saying', t: 'walk' },
  { text: 'All truly great thoughts are conceived while walking.', by: 'Friedrich Nietzsche', t: 'walk' },
  { text: 'After dinner sit a while, after supper walk a mile.', by: 'English proverb', t: 'walk' },
  { text: 'The moment my legs begin to move, my thoughts begin to flow.', by: 'Henry David Thoreau', t: 'walk' },
  { text: 'Garlic makes everything better, including Tuesdays.', by: '', t: 'food' },
  { text: 'Eat something crunchy today. It’s cheaper than therapy.', by: '', t: 'food' },
  { text: 'Sinigang fixes most things. Scientists are catching up.', by: '', t: 'food' },
  { text: 'A sandwich cut in triangles tastes better. {name} has done the research.', by: '', t: 'food' },
  { text: 'Hummus is a vegetable if you believe hard enough. Bring carrots anyway.', by: '', t: 'food' },
  { text: 'Put on one song and tidy up until it ends. Sneaky cardio.', by: '', t: 'move' },
  { text: 'Take the long way back from the water cooler.', by: '', t: 'move' },
  { text: 'Your chair will still be there in five minutes. Go for a wander.', by: '', t: 'move' },
  { text: 'Heroes stretch. {name} read that somewhere.', by: '', t: 'move' },
  { text: 'The phone sleeps in the other room. You sleep in this one.', by: '', t: 'rest' },
  { text: 'An early night is self-care that costs nothing and has no queue.', by: '', t: 'rest' },
  { text: 'Nobody has ever written “I wish I’d scrolled more” in a journal.', by: '', t: 'rest' },
  { text: 'Trees don’t check their height every morning.', by: '', t: 'patience' },
  { text: '{name} thinks you’re doing better than you think you are.', by: '', t: 'patience' },
  { text: 'Bread takes time to rise. So do people.', by: '', t: 'patience' },
  { text: 'Some progress is invisible. Wi-Fi is too, and we trust that.', by: '', t: 'patience' },
]
export const MOTIVATION = [
  ...FRESH,
  { text: 'The journey of a thousand miles begins with one step.', by: 'Lao Tzu', t: 'start' },
  { text: 'Well begun is half done.', by: 'Aristotle', t: 'start' },
  { text: 'Begin, be bold, and venture to be wise.', by: 'Horace', t: 'start' },
  { text: 'Do what you can, with what you have, where you are.', by: 'Theodore Roosevelt', t: 'start' },
  { text: 'A year from now you may wish you had started today.', by: 'Karen Lamb', t: 'start' },
  { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', by: 'Chinese proverb', t: 'start' },
  { text: 'You miss 100% of the shots you don’t take.', by: 'Wayne Gretzky', t: 'start' },
  { text: 'First say to yourself what you would be; and then do what you have to do.', by: 'Epictetus', t: 'start' },
  { text: 'Knowing is not enough; we must apply. Willing is not enough; we must do.', by: 'Johann Wolfgang von Goethe', t: 'start' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin', t: 'start' },
  { text: 'Nothing will work unless you do.', by: 'Maya Angelou', t: 'start' },
  { text: 'The future depends on what you do today.', by: 'Mahatma Gandhi', t: 'start' },
  { text: 'Lost time is never found again.', by: 'Benjamin Franklin', t: 'start' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', by: 'Confucius', t: 'steady' },
  { text: 'Dripping water hollows out stone, not through force but through persistence.', by: 'Ovid', t: 'steady' },
  { text: 'Great works are performed not by strength but by perseverance.', by: 'Samuel Johnson', t: 'steady' },
  { text: 'Perseverance is not a long race; it is many short races one after the other.', by: 'Walter Elliot', t: 'steady' },
  { text: 'Fall seven times, stand up eight.', by: 'Japanese proverb', t: 'steady' },
  { text: 'I am a slow walker, but I never walk back.', by: 'Abraham Lincoln', t: 'steady' },
  { text: 'Slow and steady wins the race.', by: 'Aesop', t: 'steady' },
  { text: 'Little by little, a little becomes a lot.', by: 'Tanzanian proverb', t: 'steady' },
  { text: 'The man who moves a mountain begins by carrying away small stones.', by: 'Chinese proverb', t: 'steady' },
  { text: 'Never give up, for that is just the place and time that the tide will turn.', by: 'Harriet Beecher Stowe', t: 'steady' },
  { text: 'Don’t watch the clock; do what it does. Keep going.', by: 'Sam Levenson', t: 'steady' },
  { text: 'The best way out is always through.', by: 'Robert Frost', t: 'steady' },
  { text: 'Life is like riding a bicycle. To keep your balance, you must keep moving.', by: 'Albert Einstein', t: 'steady' },
  { text: 'Kapag may tiyaga, may nilaga. (Where there is patience, there is stew.)', by: 'Filipino proverb', t: 'steady' },
  { text: 'Patience is bitter, but its fruit is sweet.', by: 'Proverb', t: 'steady' },
  { text: 'Champions keep playing until they get it right.', by: 'Billie Jean King', t: 'steady' },
  { text: 'Great things are done by a series of small things brought together.', by: 'Vincent van Gogh', t: 'steady' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant', t: 'habit' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier', t: 'habit' },
  { text: 'Motivation is what gets you started. Habit is what keeps you going.', by: 'Jim Ryun', t: 'habit' },
  { text: 'Discipline is the bridge between goals and accomplishment.', by: 'Jim Rohn', t: 'habit' },
  { text: 'You will never change your life until you change something you do daily.', by: 'John C. Maxwell', t: 'habit' },
  { text: 'Every action you take is a vote for the type of person you wish to become.', by: 'James Clear', t: 'habit' },
  { text: 'You do not rise to the level of your goals. You fall to the level of your systems.', by: 'James Clear', t: 'habit' },
  { text: 'Make each day your masterpiece.', by: 'John Wooden', t: 'habit' },
  { text: 'Don’t count the days. Make the days count.', by: 'Muhammad Ali', t: 'habit' },
  { text: 'The difference between ordinary and extraordinary is that little extra.', by: 'Jimmy Johnson', t: 'habit' },
  { text: 'Diligence is the mother of good luck.', by: 'Benjamin Franklin', t: 'habit' },
  { text: 'To improve is to change; to be perfect is to change often.', by: 'Winston Churchill', t: 'habit' },
  { text: 'Hard work beats talent when talent doesn’t work hard.', by: 'Tim Notke', t: 'habit' },
  { text: 'Waste no more time arguing about what a good man should be. Be one.', by: 'Marcus Aurelius', t: 'mind' },
  { text: 'The impediment to action advances action. What stands in the way becomes the way.', by: 'Marcus Aurelius', t: 'mind' },
  { text: 'No man is free who is not master of himself.', by: 'Epictetus', t: 'mind' },
  { text: 'Rule your mind or it will rule you.', by: 'Horace', t: 'mind' },
  { text: 'It is not that we have a short time to live, but that we waste a lot of it.', by: 'Seneca', t: 'mind' },
  { text: 'He who has a why to live can bear almost any how.', by: 'Friedrich Nietzsche', t: 'mind' },
  { text: 'Strength does not come from physical capacity. It comes from an indomitable will.', by: 'Mahatma Gandhi', t: 'mind' },
  { text: 'Whether you think you can, or you think you can’t, you’re right.', by: 'Henry Ford', t: 'mind' },
  { text: 'Act as if what you do makes a difference. It does.', by: 'William James', t: 'mind' },
  { text: 'Do not let what you cannot do interfere with what you can do.', by: 'John Wooden', t: 'mind' },
  { text: 'Nothing great was ever achieved without enthusiasm.', by: 'Ralph Waldo Emerson', t: 'mind' },
  { text: 'Self-control is strength. Calmness is mastery.', by: 'James Allen', t: 'mind' },
  { text: 'To conquer oneself is a greater victory than to conquer thousands in battle.', by: 'The Dhammapada', t: 'mind' },
  { text: 'Take care of your body. It’s the only place you have to live.', by: 'Jim Rohn', t: 'health' },
  { text: 'The greatest wealth is health.', by: 'Virgil', t: 'health' },
  { text: 'Walking is man’s best medicine.', by: 'Hippocrates', t: 'health' },
  { text: 'He who has health has hope, and he who has hope has everything.', by: 'Arabic proverb', t: 'health' },
  { text: 'The groundwork of all happiness is health.', by: 'Leigh Hunt', t: 'health' },
  { text: 'Early to bed and early to rise makes a man healthy, wealthy and wise.', by: 'Benjamin Franklin', t: 'health' },
  { text: 'An ounce of prevention is worth a pound of cure.', by: 'Benjamin Franklin', t: 'health' },
  // BankCal’s own lines (no author shown). {name} is the buddy.
  { text: 'Eat the cake at the party. Log the cake. Enjoy the cake. That’s the whole system.', by: '', t: 'food' },
  { text: 'Nobody ever finished a walk and said “well, that was a mistake.”', by: '', t: 'move' },
  { text: 'Protein at breakfast is a favour to 4 pm you.', by: '', t: 'food' },
  { text: 'Your body keeps the receipts for sleep. Pay it tonight.', by: '', t: 'rest' },
  { text: 'The fridge light is not a sunrise. Go back to bed.', by: '', t: 'rest' },
  { text: 'A banana is fast food. Technically.', by: '', t: 'food' },
  { text: 'You can’t out-run your fork, but you can out-walk a bad mood.', by: '', t: 'move' },
  { text: 'Water first. Then decide if you’re hungry or just bored.', by: '', t: 'food' },
  { text: 'Rice is not the enemy. The third scoop is negotiable.', by: '', t: 'food' },
  { text: 'The best workout is the one that happens. Even the 10-minute one.', by: '', t: 'move' },
  { text: 'Hungry at 10 pm? Breakfast is only a sleep away.', by: '', t: 'rest' },
  { text: 'You’re not “being good” or “being bad”. You’re just eating. Relax.', by: '', t: 'food' },
  { text: 'Take the stairs once today. Your legs love a surprise.', by: '', t: 'move' },
  { text: 'A 10-minute walk after dinner does more than it has any right to.', by: '', t: 'move' },
  { text: 'One plate, sitting down, no phone. Food tastes better when you notice it.', by: '', t: 'food' },
  { text: 'A frappé is a dessert wearing a coffee costume. Allowed. Just know what you ordered.', by: '', t: 'food' },
  { text: 'Muscles are built while you sleep. That’s not lazy, that’s efficient.', by: '', t: 'rest' },
  { text: 'Weigh the rice once. You’ll never guess wrong again.', by: '', t: 'food' },
  { text: 'The scale weighs your dinner, your water and your mood. Give it a week before you believe it.', by: '', t: 'patience' },
  { text: 'Future you opens the fridge tomorrow. Leave them something good.', by: '', t: 'food' },
  { text: 'If you’re going to snack, put it on a plate. Bags have no bottom.', by: '', t: 'food' },
  { text: 'Shawarma days happen. So do salad days. The average is what counts.', by: '', t: 'patience' },
  { text: 'Friday brunch is a marathon, not a sprint. Pace yourself and enjoy it.', by: '', t: 'food' },
  { text: 'Karak is a hug in a cup. Count it, then enjoy it.', by: '', t: 'food' },
  { text: 'Too hot outside? Mall laps count. So do the stairs at home.', by: '', t: 'move' },
  { text: 'Dates are nature’s sweets. Two is a snack. Ten is a decision.', by: '', t: 'food' },
  { text: 'Adobo and rice is not a setback. It’s dinner.', by: '', t: 'food' },
  { text: 'Food isn’t a prize and moving isn’t a punishment. Both are just good for you.', by: '', t: 'move' },
  { text: 'A short night makes everything look like a snack. Go easy on yourself today.', by: '', t: 'rest' },
  { text: 'Chew slowly. Your stomach texts your brain on a very slow connection.', by: '', t: 'food' },
  { text: 'Logging the “oops” foods is the real flex.', by: '', t: 'food' },
  { text: 'Carrying the groceries is a farmer’s walk with snacks at the end.', by: '', t: 'move' },
  { text: 'Dance while the rice cooks. Nobody’s watching. Probably.', by: '', t: 'move' },
  { text: 'You have never once regretted a workout. Check the records.', by: '', t: 'move' },
  { text: 'Change is a slow cooker, not a microwave.', by: '', t: 'patience' },
  { text: 'Every step counts, including the ones to the fridge and back.', by: '', t: 'move' },
  { text: 'Be patient with the mirror. It reports late.', by: '', t: 'move' },
  { text: 'Vegetables: surprisingly good once you get to know them.', by: '', t: 'food' },
  { text: '{name} believes in you. {name} also believes in snacks.', by: '', t: 'food' },
  { text: 'Take the walk. Thoughts sort themselves out at walking speed.', by: '', t: 'move' },
  { text: 'The best plan is the one you’ll still be following in June.', by: '', t: 'patience' },
  { text: 'Habits do the heavy lifting so willpower doesn’t have to.', by: '', t: 'patience' },
  { text: 'The person who started is proud of the person who continued.', by: '', t: 'patience' },
  { text: 'Cook once, eat twice. Tomorrow’s lunch is already sorted.', by: '', t: 'food' },
  { text: 'Sauces count. So does the joy they bring. Log both. (Only one has a field.)', by: '', t: 'food' },
  { text: 'Soup is a hug you can eat, and it fills you up for very little.', by: '', t: 'food' },
  { text: 'Fruit in the bowl gets eaten. Fruit in the drawer gets forgotten.', by: '', t: 'food' },
  { text: 'Bedtime is a meal plan too: tired people eat more the next day.', by: '', t: 'rest' },
  { text: 'Park a little further away. Free steps, free parking drama.', by: '', t: 'move' },
  { text: 'You are allowed to leave food on the plate. The plate won’t mind.', by: '', t: 'food' },
  { text: 'Breakfast like you mean it. Lunch like you planned it. Dinner like you enjoyed it.', by: '', t: 'patience' },
  { text: 'The gym doesn’t check your outfit. Go anyway.', by: '', t: 'move' },
  { text: 'Sip the coffee before you sweeten it. You might already like it.', by: '', t: 'food' },
  { text: 'A handful of nuts is a snack. The jar is a lifestyle.', by: '', t: 'food' },
  { text: 'Leftovers are a gift from yesterday’s you.', by: '', t: 'food' },
  { text: 'Yawning at 3 pm? Try water and a short walk before the vending machine.', by: '', t: 'move' },
  { text: 'Keep the fruit where you can see it, and the biscuits where you need a chair to reach them.', by: '', t: 'food' },
  { text: 'Grilled, baked or air-fried: same chicken, lighter landing.', by: '', t: 'food' },
  { text: 'A week is seven tries. You only need most of them.', by: '', t: 'patience' },
  { text: 'Morning sunlight helps you sleep at night. Step outside for five minutes.', by: '', t: 'rest' },
  { text: 'The hardest rep is putting your shoes on.', by: '', t: 'move' },
  { text: 'Share the dessert. Half the sugar, double the fun.', by: '', t: 'food' },
  { text: 'Ordering in? Pick the thing you love and add something green.', by: '', t: 'food' },
  { text: 'Your knees like every kilo you put down. They told {name}.', by: '', t: 'patience' },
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
  if (moved > 0 && net >= 0) return say(['On budget and you moved. That’s the double.', 'You ate well and you moved today. {name} can’t think of anything to add.', 'Food sorted, body moved. A complete day.', 'Good food, good movement, good night.', 'Ate well, moved well. Sleep will finish the job.', 'You looked after yourself today, twice.', 'Budget kept, muscles used. {name} is taking notes.', 'A day with movement in it is a day well spent.', 'Tick, and tick. Feet up now.', 'That’s what a strong day looks like from the inside: pretty ordinary.', '{name} has filed today under “excellent”.'])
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

// Keeps a shuffled order from feeling samey: the same theme never lands two days running, a
// quote and one of BankCal's own lines take turns where they can, and an author isn't heard
// from twice within a fortnight. Greedy: for each day, take the first line left that fits.
export function spread(order, list) {
  const left = [...order], out = []
  while (left.length) {
    const prev = list[out.at(-1)], recent = out.slice(-14).map((i) => list[i]?.by).filter(Boolean)
    const fits = (i, strict) => { const x = list[i]; return (!prev || !x.t || x.t !== prev.t) && !(x.by && recent.includes(x.by)) && (!strict || !prev || !!x.by !== !!prev.by) }
    let k = left.findIndex((i) => fits(i, true))
    if (k < 0) k = left.findIndex((i) => fits(i, false))
    out.push(left.splice(Math.max(0, k), 1)[0])
  }
  return out
}

// The day's motivation goes by the date alone, so your phone and your computer always agree, and an
// app update can't start the list over. The order is mixed once (the same mix everywhere): newest
// lines first, then the rest, and nothing comes back until every line has had its day.
const WORDS_FROM = Date.UTC(2026, 11, 25) / 86400000
const mix = (ids, seed) => { let x = seed; const r = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648); const o = [...ids]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] } return o }
let motiveOrder = null
export function dailyMotivation(dayKey) {
  motiveOrder ??= [
    ...spread(mix(FRESH.map((_, i) => i), 11), MOTIVATION),
    ...spread(mix(MOTIVATION.slice(FRESH.length).map((_, i) => i + FRESH.length), 23), MOTIVATION),
  ]
  const n = motiveOrder.length, d = dayNum(dayKey) - WORDS_FROM
  return MOTIVATION[motiveOrder[((d % n) + n) % n]]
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
  const one = (list) => list[n % list.length] // for the one-off moments
  const done = (text) => ({ text: text.replaceAll('{name}', f.name || 'Your buddy'), by: '', personal: true })
  // moments that only come once: these always get the morning
  if (f.daysIn >= 1 && f.daysIn <= 3) return done(one([`Day ${f.daysIn}. The only job this week is to log what you eat. That’s it.`, `Day ${f.daysIn}. No rules to learn yet: eat normally, log it, see what you notice.`]))
  if (f.away >= 3) return done(one(['Good to see you. No catching up needed: today is just today.', '{name} kept your seat warm. Nothing to make up for, just carry on from here.']))
  if (STREAK_MARKS.includes(f.streakDays)) return done(one([`${f.streakDays} days in a row on budget. {name} has started bragging about you.`, `${f.streakDays} days in a row. At this point it’s just who you are.`]))
  if ([7, 30, 50, 100, 150, 200, 365].includes(f.daysIn)) return done(`Day ${f.daysIn} with {name}. You’ve logged on ${f.daysLogged} of them. That’s the habit that does the work.`)
  if (f.goalLeft > 0 && f.goalLeft <= 1) return done(`Only ${kg1(f.goalLeft)} kg to your goal. You can see it from here.`)
  // everything else takes turns: each fact brings several wordings, and moves on to the next one
  // every time its turn comes round, so the same sentence is weeks apart
  const c = []
  const s = f.streakDays, y = f.yNet
  if (s >= 2) c.push([`${s} days in a row on budget. Today could be ${s + 1}.`, `You’re on a ${s}-day run. {name} is quietly impressed.`, `${s} in a row and counting. Same again today?`, `${s} good days, back to back. Look at you.`, `The streak stands at ${s}. {name} is keeping the scoreboard dusted.`, `${s} days running. It’s starting to look easy.`])
  if (y != null && y >= 90) c.push([`Yesterday closed ${fmt(y)} kcal under budget. That’s about ${under(TREATS, y)} left in the bank.`, `You finished yesterday with ${fmt(y)} kcal to spare. Nicely judged.`, `${fmt(y)} kcal still in the bank when yesterday ended. Smooth.`, `Yesterday had room for ${under(TREATS, y)} and you didn’t need it.`, `Yesterday: done, dusted, and ${fmt(y)} kcal to the good.`])
  else if (y != null && y >= 0) c.push(['Yesterday landed right on budget. Neatly done.', 'You spent yesterday’s budget almost to the calorie. Precision work.', 'Yesterday came in right on the line. {name} did a slow clap.'])
  else if (y != null) c.push(['Yesterday was a well-fed day. Today’s budget is brand new and doesn’t know a thing about it.', 'Fresh budget, clean slate. Yesterday has already forgotten itself.', '{name} enjoyed yesterday. Today is a normal day, and normal days are the whole plan.', 'Yesterday was tasty. Today is Today. Carry on.'])
  if (f.ySteps >= 8000) c.push([`${fmt(f.ySteps)} steps yesterday. Your shoes would like a word of thanks.`, `You walked ${fmt(f.ySteps)} steps yesterday. That’s roughly ${Math.round(f.ySteps / 1300)} km on foot.`, `${fmt(f.ySteps)} steps yesterday. {name} got tired reading that.`, `Yesterday’s walk: about ${Math.round(f.ySteps / 1300)} km. No petrol used.`])
  if (f.yWorkouts > 0) c.push(['You trained yesterday. Whatever feels a bit sore today is proof.', 'Yesterday’s workout is still working for you this morning. Muscles rebuild while you rest.', 'You moved yesterday, and your body kept the souvenir.', 'Yesterday you trained. Today you get to feel smug about it.', 'Muscles worked yesterday, muscles growing today. Eat some protein.'])
  if (f.weekLogged >= 4 && f.weekWithin >= f.weekLogged - 1) c.push([`${f.weekWithin} of your last ${f.weekLogged} logged days on budget. That’s a pattern, not luck.`, `This week: ${f.weekWithin} days out of ${f.weekLogged} on budget. Whatever you’re doing, keep doing it.`, `${f.weekWithin} out of ${f.weekLogged} this week. {name} would frame that.`, `A ${f.weekWithin}-out-of-${f.weekLogged} week. Quietly excellent.`])
  if (f.weekWorkouts >= 3) c.push([`${f.weekWorkouts} workouts in the last week. Strong is becoming a habit.`, `${f.weekWorkouts} workouts this week. {name} is getting tired just watching.`, `${f.weekWorkouts} workouts in seven days. Future you says thanks.`, `Your week had ${f.weekWorkouts} workouts in it. That’s more than most calendars manage.`])
  if (f.lostKg >= 0.5) c.push([`${kg1(f.lostKg)} kg down since you started. That’s like putting down ${under(CARRIED, f.lostKg)}.`, `You’re carrying ${kg1(f.lostKg)} kg less than when you started. Your knees have noticed.`, `${kg1(f.lostKg)} kg lighter than day one. Every staircase agrees.`, `Since you started: ${kg1(f.lostKg)} kg down, and still enjoying your food. That’s the good way to do it.`])
  if (f.goalPct >= 25 && f.goalPct < 100) c.push([`${f.goalPct}% of the way to your goal. ${f.goalPct >= 75 ? 'The home stretch.' : f.goalPct >= 50 ? 'More behind you than ahead.' : 'A proper chunk already done.'}`, `Goal progress: ${f.goalPct}%. {name} is colouring in the bar.`])
  if (f.trainToday) c.push(['It’s one of your training days. Even the short version counts.', 'Training day. Ten minutes is a real workout. So is the full session.', 'Training day. {name} has already warmed up by watching you.', 'A workout is on the plan today. Put the shoes where you’ll trip over them.'])
  if (f.weekday === 5) c.push(['It’s Friday. Enjoy the weekend food, log it anyway, and let the week’s average do its job.', 'Friday. The week did its thing, now let the weekend do its thing.', 'Friday already. Something nice for dinner?'])
  if (f.weekday === 1) c.push(['Monday. Nothing to fix from the weekend. Just a normal breakfast and off you go.', 'Monday. Start small: water, breakfast, one good decision.', 'It’s Monday, and {name} is weirdly cheerful about it.'])
  if (!c.length) return null
  const i = n % (c.length + 1) // the last turn is a quiet one: just the quote
  if (i >= c.length) return null
  const list = c[i]
  return done(list[Math.floor(n / (c.length + 1)) % list.length])
}

// ───────── Lines that do some work ─────────
// The line under the ring isn't decoration: it reads the day so far (the time, what's logged,
// what's left, steps, training) and says the most useful true thing, with real numbers.
// It changes through the day. Never a telling-off: a bigger day keeps its light lines.
const LIGHT_IDEAS = [[400, 'a proper plate: grilled chicken, rice and veg'], [250, 'eggs on toast or a bowl of soup'], [150, 'yoghurt and fruit'], [80, 'a banana or a boiled egg'], [0, 'a cup of tea']]
const ideaFor = (kcal) => (LIGHT_IDEAS.find(([n]) => kcal >= n) ?? LIGHT_IDEAS.at(-1))[1] // never fails, even on a number that isn't one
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
    if (hour < 16) return say(['Nothing logged yet. If you’ve eaten, add it now while you remember what it was.', '{name} hasn’t seen any food today. Had breakfast? Pop it in.', 'Your log is a blank page so far. What was breakfast?', '{name} is listening. What have you had so far?', 'Still empty here. One quick entry gets it rolling.'])
    return say([`The whole ${fmt(budget)} is still here. Add what you’ve had today and {name} will do the maths.`, 'A quiet log today. Even a rough entry beats a blank page.', 'Nothing in the log yet. A best guess is good enough.', '{name} missed today’s menu. Fill it in?', 'Busy day? Add the big things and call it done.'])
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
  if (kind === 'deposit') return one(['Tonight’s sleep just got better.', '{name} felt that one.', 'Done is better than perfect. And that’s done.', 'That’s one for the body and one for the mood.', 'Your heart says thanks. Literally.', 'Logged. Go and drink some water.', 'Nice one. {name} did a little spin.', 'Banked. Feels good, doesn’t it?'])
  if (kind !== 'spend' || left == null || !budget) return ''
  if (left < 0) return one(['A bigger day. No big deal.', '{name} enjoyed that too.'])
  if (left < budget * 0.15) return `Enough left for ${ideaFor(left)}.`
  if (kcal >= budget * 0.45) return one(['A proper feast. Go lighter on the next one and you’re fine.', 'Big one. Plenty of day left to balance it.'])
  if (hour < 11) return `About ${fmt(round10(left * 0.45))} for lunch and ${fmt(round10(left * 0.55))} for dinner.`
  if (hour < 17) return left > budget * 0.45 ? 'Plenty left for dinner.' : `Dinner idea: ${ideaFor(left * 0.9)}.`
  return left > budget * 0.25 ? 'Still room if you’re hungry later.' : 'Nicely judged for the evening.'
}
