/* Kosmia, Living Universe v2: the words of the prototype. Everything here is sample writing, and the screens say so.
   Which pack a day receives is decided by the real sky (see day() in app.js): the natal planet that today's sky touches,
   or, when nothing touches the chart, the element of the sign the Moon is in. One pack is one whole day: card, horoscope,
   Whisper, intentions, quest and evening question all speak about the same thing. */
(function (G) {
'use strict';

const PACKS = {
 Sun: {word: 'VITALITY', title: 'Room to be yourself', line: 'Notice where you feel most like yourself today, and give that a little more room.',
  body: 'The traditional symbolism of this sky points at identity: what you show, and what you hold back to keep the peace. Nothing needs to be proved today. It may simply be a good day to act from what is true for you.',
  whisper: 'You do not have to earn your place in the day. You are already in it.',
  intents: ['Be fully myself in one conversation', 'Do one thing only because I enjoy it', 'Say what I think, kindly', 'Rest without earning it'],
  quest: ['One true thing', 'At some point today, choose the option you really prefer in something small: the route, the meal, the music. Notice how it feels to choose it.'],
  ask: 'Where did you feel most like yourself today?'},
 Moon: {word: 'TENDERNESS', title: 'What you need', line: 'Your feelings may sit closer to the surface today. Treat them as information, not as orders.',
  body: 'Tradition links this sky with needs, memory and what soothes. A feeling can be listened to without being obeyed. Ask what it is asking for, and see whether something small would answer it.',
  whisper: 'A feeling is a visitor. You can offer it a chair without handing it the house.',
  intents: ['Be gentle with myself', 'Ask for what I need', 'Make my home feel kinder', 'Let a feeling pass before I act'],
  quest: ['Name it once', 'When a strong feeling arrives today, name it silently in one word. Then take one slow breath before you do anything else.'],
  ask: 'What did you need today, and did you let yourself have it?'},
 Mercury: {word: 'CLARITY', title: 'Say it simply', line: 'A conversation wants more clarity today. Fewer words may carry it further.',
  body: 'Tradition links this sky with thinking and speech. Much of what troubles a day is not the event but the story told about it. Check one story today: is it what happened, or what you added?',
  whisper: 'Most of what weighs on us is not the thing, but what we tell ourselves about the thing.',
  intents: ['Listen before I answer', 'Say one thing plainly', 'Ask instead of assuming', 'Reply only when I am calm'],
  quest: ['The plain version', 'Take one thing that bothers you today and describe it as plain fact, with no adjectives. Notice what is left.'],
  ask: 'Which conversation went differently because of how you listened?'},
 Venus: {word: 'AFFECTION', title: 'What you value', line: 'Warmth comes more easily today. Spend it on what you truly value.',
  body: 'Tradition links this sky with affection, taste and worth. It is a good day to notice what you find beautiful, and who puts you at ease. Appreciation said aloud costs little and is rarely forgotten.',
  whisper: 'What you appreciate grows. What you only mean to appreciate stays where it is.',
  intents: ['Tell someone what I value in them', 'Make space for joy', 'Choose beauty over hurry, once', 'Receive a kindness without deflecting it'],
  quest: ['Say it aloud', 'Express appreciation to one person today, in a sentence that names exactly what you are thankful for.'],
  ask: 'What did you find beautiful today?'},
 Mars: {word: 'COURAGE', title: 'Energy with a direction', line: 'There is more drive in the day than usual. Give it one clear task before it picks its own.',
  body: 'Tradition links this sky with action, desire and temper. Energy without a direction turns into irritation. Choose one thing you have been putting off and begin it badly: beginning is the part that asks for courage.',
  whisper: 'You cannot choose what the day brings. You can always choose the next small act.',
  intents: ['Begin before I feel ready', 'Act with patience', 'Move my body', 'Say no once, without apology'],
  quest: ['The first five minutes', 'Pick the task you have been avoiding and give it five honest minutes. You may stop after that. Notice whether you want to.'],
  ask: 'Where did your energy go today, and is that where you wanted it?'},
 Jupiter: {word: 'HORIZON', title: 'A wider view', line: 'The day favours a longer view. Something that looked like a wall may turn out to be a door.',
  body: 'Tradition links this sky with growth, trust and opportunity. It is easier today to see what could go well. Let that generosity reach your plans, and also the people who are slower than you would like.',
  whisper: 'Enough is a decision, and it can be made today.',
  intents: ['Notice what is already good', 'Learn one new thing', 'Be generous with my time', 'Say yes to one invitation'],
  quest: ['Count three', 'Before the day ends, name three things that went right and that you had no hand in.'],
  ask: 'What felt generous about today?'},
 Saturn: {word: 'STEADINESS', title: 'A quieter strength', line: 'Focus on what you can influence, and let the rest unfold.',
  body: 'Tradition links this sky with limits, time and responsibility. Consider where you are spending energy on things you cannot control. Not everything requires your intervention, and a small commitment kept is worth more than a large one imagined.',
  whisper: 'Some things are up to you and some are not. Peace begins with telling them apart.',
  intents: ['Focus on what I can influence', 'Act with patience', 'Keep one small promise', 'Protect my peace'],
  quest: ['The art of letting go', 'Notice one situation today that is beyond your influence. Choose one small response that is within it.'],
  ask: 'What did you let go of today? What would you like to carry into tomorrow?'},
 Uranus: {word: 'FREEDOM', title: 'A different way', line: 'Routine may feel tight today. A small change of method could be all that is needed.',
  body: 'Tradition links this sky with change, freedom and surprise. Restlessness is often a request for a little more room, not for a new life. Change one small habit and watch what it loosens.',
  whisper: 'You are allowed to do a familiar thing in an unfamiliar way.',
  intents: ['Do one thing differently', 'Welcome an interruption', 'Question one habit', 'Let someone surprise me'],
  quest: ['Another route', 'Do one ordinary thing in a new way today: another route, another order, another seat. Notice what you see.'],
  ask: 'What surprised you today?'},
 Neptune: {word: 'STILLNESS', title: 'Soft focus', line: 'The day is better for feeling than for deciding. Let the large choices wait until the water clears.',
  body: 'Tradition links this sky with dreams, compassion and illusion. Imagination is strong and the edges are soft. It is a kind day for music, rest and gentleness, and a poor one for reading small print.',
  whisper: 'Not everything unclear is a problem. Some things have simply not finished arriving.',
  intents: ['Ten minutes without a screen', 'Be kind without being asked', 'Leave one decision for tomorrow', 'Make space for quiet'],
  quest: ['Ten quiet minutes', 'Spend ten minutes today without distraction: no phone, no task. Let your attention rest on whatever is there.'],
  ask: 'What did you notice today that you usually miss?'},
 Pluto: {word: 'RENEWAL', title: 'What is ready to end', line: 'Something old is asking to be put down. You need not force it; only stop holding it up.',
  body: 'Tradition links this sky with endings, depth and renewal. Strong feelings may pass through, and they are usually about something older than today. Let one thing be finished, however small.',
  whisper: 'What you stop carrying does not vanish. It simply stops being yours to hold.',
  intents: ['Finish one thing and call it finished', 'Tell myself the truth about one thing', 'Forgive a small thing', 'Clear one corner'],
  quest: ['One thing down', 'Choose one thing to end today: an open tab, a grudge, a task you will never do. Cross it out on purpose.'],
  ask: 'What are you ready to stop carrying?'},
 Fire: {word: 'SPARK', title: 'A day that wants to begin', line: 'The mood is quick and willing. Start something small.',
  body: 'Tradition reads a Moon in a fire sign as warmth and impatience together. Use the first and forgive the second.',
  whisper: 'Begin small, but begin.',
  intents: ['Begin before I feel ready', 'Make space for joy', 'Act with patience', 'Encourage someone'],
  quest: ['Start one thing', 'Begin one small thing you have been postponing. Five minutes is enough.'],
  ask: 'What did you begin today?'},
 Earth: {word: 'GROUND', title: 'Slow and real', line: 'The mood is practical. Tend to something you can touch.',
  body: 'Tradition reads a Moon in an earth sign as a wish for what is solid: food, order, a finished task. Small repairs count.',
  whisper: 'Look after the small things, and the day looks after itself.',
  intents: ['Do one thing slowly', 'Finish one small task', 'Notice what is already good', 'Protect my peace'],
  quest: ['With your hands', 'Do one thing slowly and with your hands today: cook, mend, water, tidy. Give it your whole attention.'],
  ask: 'What did you take care of today?'},
 Air: {word: 'BREATH', title: 'Room to think', line: 'The mood is curious and sociable. A good conversation is close by.',
  body: 'Tradition reads a Moon in an air sign as a need for words and for distance: to talk something through, or to see it from further away.',
  whisper: 'Step back one pace. Most things look different from there.',
  intents: ['Listen before I answer', 'Ask a real question', 'Say one thing plainly', 'Make space for joy'],
  quest: ['One real question', 'Ask someone a question today whose answer you do not already know, and listen to all of it.'],
  ask: 'What did you learn from someone today?'},
 Water: {word: 'DEPTH', title: 'Closer to the heart', line: 'The mood is tender. Go gently, with yourself first.',
  body: 'Tradition reads a Moon in a water sign as feeling close to the surface. It is a good day for care, memory and quiet company.',
  whisper: 'Be as patient with yourself as you would be with a friend.',
  intents: ['Be gentle with myself', 'Ask for what I need', 'Protect my peace', 'Reach out to someone I miss'],
  quest: ['A message sent', 'Send one short message to someone you have been thinking of. It needs no reason.'],
  ask: 'What moved you today?'}
};

const MOODS = ['Calm', 'Grateful', 'Tired', 'Unsettled', 'Hopeful'];

/* The eight phases, in order from the New Moon. */
const PHASE = [
 ['New Moon', 'The sky is dark and the cycle begins. Tradition reads it as a time to name what you would like to grow.'],
 ['Waxing Crescent', 'A first thin light. Tradition reads it as the moment an intention meets its first small step.'],
 ['First Quarter', 'Half lit and growing. Tradition reads it as the moment to choose, and to act.'],
 ['Waxing Gibbous', 'Nearly full. Tradition reads it as a time to adjust and refine, not to start again.'],
 ['Full Moon', 'Fully lit. Tradition reads it as a time to see what has come of your efforts, and to recognise it.'],
 ['Waning Gibbous', 'The light begins to lessen. Tradition reads it as a time to share what you have learned.'],
 ['Last Quarter', 'Half lit and fading. Tradition reads it as a time to let go of what did not work.'],
 ['Waning Crescent', 'A last thin light. Tradition reads it as a time to rest before the next beginning.']
];

/* The Lunar Journey: four stages of one cycle. [key, event in the sky, title, invitation, question] */
const LUNAR = [
 ['new', 'new_moon', 'New Moon', 'Choose an intention', 'What would you like to grow in this cycle?'],
 ['waxing', 'first_quarter', 'First Quarter', 'Explore meaningful action', 'What one step could you take now?'],
 ['full', 'full_moon', 'Full Moon', 'Recognise progress', 'What has grown since the New Moon, however small?'],
 ['waning', 'last_quarter', 'Last Quarter', 'Reflect and release', 'What are you ready to put down?']
];

/* Soul Portrait: a chapter belongs to a planet, and its questions are offered once that planet has been explored.
   q = [chapter, question] in the existing question bank (public/new/bank.js); answers keep the bank's own names. */
const CHAPTERS = [
 {id: 'sun', t: 'My strengths and fulfilment', planet: 'Sun', q: [[0, 0], [4, 0], [0, 9]]},
 {id: 'moon', t: 'My emotional world', planet: 'Moon', q: [[1, 0], [1, 11], [4, 3]]},
 {id: 'mercury', t: 'My communication style', planet: 'Mercury', q: [[0, 4], [3, 5], [3, 6]]},
 {id: 'venus', t: 'My values and relationships', planet: 'Venus', q: [[3, 1], [3, 0], [2, 5]]},
 {id: 'mars', t: 'My courage and drive', planet: 'Mars', q: [[0, 6], [2, 12], [0, 1]]},
 {id: 'jupiter', t: 'My aspirations', planet: 'Jupiter', q: [[2, 2], [4, 11], [2, 0]]},
 {id: 'saturn', t: 'My direction', planet: 'Saturn', q: [[1, 6], [2, 9], [2, 8]]},
 {id: 'outer', t: 'My recurring themes', planet: 'Uranus', also: ['Neptune', 'Pluto'], q: [[3, 8], [4, 5], [1, 12]]}
];

const PREMIUM = {
 free: ['The daily card, Whisper, intention, quest and evening reflection', 'Your birth chart and all ten planets, with a short reading of each', 'The calendar of the sky and the Moon', 'A daily tarot card, one-card and three-card readings', 'With an account: your day, your portrait and a few answers from Kassandra each day, written for your own chart', 'A morning reminder, and invitations to compare charts', 'Every star, your whole collection and your journal'],
 plus: ['The full daily reading by area of life, with the transits behind it', 'Houses and aspects in depth', 'Detailed personal transits', 'Deeper relationship readings', 'Longer tarot spreads and more of Kassandra', 'Journal summaries and deeper Soul Portrait chapters'],
 never: 'Stars you have earned, your own journal and the cards you have found are never behind payment.'
};

G.KV2 = {PACKS, MOODS, PHASE, LUNAR, CHAPTERS, PREMIUM};
})(typeof globalThis !== 'undefined' ? globalThis : this);
