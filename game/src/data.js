// The spoonerism deck: every round shows `a` (the plain phrase) and a clue for `b`
// (the phrase after swapping the first sounds of the two words at `swap`).
// `sounds` names the two first sounds that trade places, for the Swap hint.
// Each pair was checked by hand: swapping the two sounds in `a` really gives `b`.
export const DECK = [
  // ---- easy: short two-word swaps ----
  { a: 'a blushing crow', b: 'a crushing blow', clue: 'a heavy hit', level: 1, swap: [1, 2], sounds: ['bl', 'cr'] },
  { a: 'a lack of pies', b: 'a pack of lies', clue: 'a bundle of fibs', level: 1, swap: [1, 3], sounds: ['l', 'p'] },
  { a: 'a hot dog', b: 'a dot hog', clue: 'a spotted pig', level: 1, swap: [1, 2], sounds: ['h', 'd'] },
  { a: 'a bad day', b: 'a dad bay', clue: "a father's inlet", level: 1, swap: [1, 2], sounds: ['b', 'd'] },
  { a: 'a cat nap', b: 'a nat cap', clue: "a gnat's little hat", level: 1, swap: [1, 2], sounds: ['c', 'n'] },
  { a: 'a car wash', b: 'a war cash', clue: 'battle money', level: 1, swap: [1, 2], sounds: ['c', 'w'] },
  { a: 'a jelly bean', b: 'a belly jean', clue: 'trousers for a big tummy', level: 1, swap: [1, 2], sounds: ['j', 'b'] },
  { a: 'a tea party', b: 'a pea tarty', clue: 'a little green tart', level: 1, swap: [1, 2], sounds: ['t', 'p'] },
  { a: 'a dog house', b: 'a hog douse', clue: "a pig's soaking", level: 1, swap: [1, 2], sounds: ['d', 'h'] },
  { a: 'a light rain', b: 'a right lane', clue: 'the correct road', level: 1, swap: [1, 2], sounds: ['l', 'r'], phonetic: true },
  { a: 'a black cat', b: 'a clack bat', clue: 'a noisy flying mammal', level: 1, swap: [1, 2], sounds: ['b', 'c'] },
  { a: 'a mad hatter', b: 'a had matter', clue: 'an old issue', level: 1, swap: [1, 2], sounds: ['m', 'h'] },
  { a: 'a sea shell', b: 'a she sell', clue: "a woman's sale", level: 1, swap: [1, 2], sounds: ['s', 'sh'], phonetic: true },
  { a: 'a moon light', b: 'a loon might', clue: "a crazy bird's power", level: 1, swap: [1, 2], sounds: ['m', 'l'] },
  { a: 'a post man', b: 'a most pan', clue: 'the biggest frying pan', level: 1, swap: [1, 2], sounds: ['p', 'm'] },
  { a: 'a fire man', b: 'a mire fan', clue: 'a muddy admirer', level: 1, swap: [1, 2], sounds: ['f', 'm'] },
  { a: 'a door bell', b: 'a bore dell', clue: 'a tedious little valley', level: 1, swap: [1, 2], sounds: ['d', 'b'], phonetic: true },
  { a: 'a day camp', b: 'a cay damp', clue: 'a wet little island', level: 1, swap: [1, 2], sounds: ['d', 'c'] },
  // ---- medium: compounds and three-word phrases ----
  { a: 'a cook book', b: 'a book cook', clue: 'a chef who reads', level: 2, swap: [1, 2], sounds: ['c', 'b'] },
  { a: 'a day trip', b: 'a tray dip', clue: "a platter's sauce", level: 2, swap: [1, 2], sounds: ['d', 'tr'] },
  { a: 'a road trip', b: 'a toad rip', clue: "a frog's tear", level: 2, swap: [1, 2], sounds: ['r', 't'], phonetic: true },
  { a: 'a salt mine', b: 'a malt sine', clue: "a brewer's curve", level: 2, swap: [1, 2], sounds: ['s', 'm'] },
  { a: 'a time line', b: 'a lime tine', clue: 'a citrus prong', level: 2, swap: [1, 2], sounds: ['t', 'l'] },
  { a: 'a white line', b: 'a light wine', clue: 'a pale drink', level: 2, swap: [1, 2], sounds: ['wh', 'l'], phonetic: true },
  { a: 'a fine line', b: 'a line fine', clue: 'a penalty for crossing', level: 2, swap: [1, 2], sounds: ['f', 'l'] },
  { a: 'a foot ball', b: 'a boot fall', clue: "a shoe's tumble", level: 2, swap: [1, 2], sounds: ['f', 'b'] },
  { a: 'a gold ball', b: 'a bold gall', clue: 'a brave nerve', level: 2, swap: [1, 2], sounds: ['g', 'b'] },
  { a: 'a hair ball', b: 'a bare hall', clue: 'an empty corridor', level: 2, swap: [1, 2], sounds: ['h', 'b'], phonetic: true },
  { a: 'a gum ball', b: 'a bum gall', clue: "a tramp's nerve", level: 2, swap: [1, 2], sounds: ['g', 'b'] },
  { a: 'a pin ball', b: 'a bin pall', clue: "a container's gloom", level: 2, swap: [1, 2], sounds: ['p', 'b'] },
  { a: 'a wild fire', b: 'a filed wire', clue: 'a sorted cable', level: 2, swap: [1, 2], sounds: ['w', 'f'], phonetic: true },
  { a: 'a short cut', b: 'a court shut', clue: 'a closed tribunal', level: 2, swap: [1, 2], sounds: ['sh', 'c'], phonetic: true },
  { a: 'a meat ball', b: 'a beat mall', clue: 'a rhythm shopping centre', level: 2, swap: [1, 2], sounds: ['m', 'b'] },
  { a: 'a dead line', b: 'a lead dine', clue: 'a metal meal', level: 2, swap: [1, 2], sounds: ['d', 'l'] },
  { a: 'a flock of bats', b: 'a block of fats', clue: 'a chunk of grease', level: 2, swap: [1, 3], sounds: ['f', 'b'] },
  { a: 'a town drain', b: 'a down train', clue: 'a southbound locomotive', level: 2, swap: [1, 2], sounds: ['t', 'd'] },
  { a: 'a bad salad', b: 'a sad ballad', clue: 'a sorrowful song', level: 2, swap: [1, 2], sounds: ['b', 's'], phonetic: true },
  { a: 'a brave knight', b: 'a knave bright', clue: 'a clever rogue', level: 2, swap: [1, 2], sounds: ['br', 'kn'] },
  { a: 'a light house', b: 'a height louse', clue: 'a tall little pest', level: 2, swap: [1, 2], sounds: ['l', 'h'], phonetic: true },
  { a: 'a sharp tack', b: 'a tarp shack', clue: 'a canvas hut', level: 2, swap: [1, 2], sounds: ['sh', 't'] },
  { a: 'a runny nose', b: 'a nunny rose', clue: "a sister's flower", level: 2, swap: [1, 2], sounds: ['r', 'n'] },
  { a: 'a top hat', b: 'a hop tat', clue: 'a bouncing tattoo', level: 2, swap: [1, 2], sounds: ['t', 'h'] },
  { a: 'a cat flap', b: 'a fat clap', clue: 'a chubby round of applause', level: 2, swap: [1, 2], sounds: ['c', 'f'] },
  { a: 'a book case', b: 'a cook base', clue: "a chef's foundation", level: 2, swap: [1, 2], sounds: ['b', 'c'] },
  { a: 'a basket case', b: 'a casket base', clue: "a coffin's bottom", level: 2, swap: [1, 2], sounds: ['b', 'c'] },
  { a: 'a note book', b: 'a bote nook', clue: "a boat's quiet corner", level: 2, swap: [1, 2], sounds: ['n', 'b'] },
  { a: 'a lap top', b: 'a tap lop', clue: "a faucet's chop", level: 2, swap: [1, 2], sounds: ['l', 't'] },
  { a: 'a dinner time', b: 'a tinner dime', clue: "a can-maker's coin", level: 2, swap: [1, 2], sounds: ['d', 't'] },
  // ---- hard: long phrases, the classics ----
  { a: 'the lord is a loving shepherd', b: 'the lord is a shoving leopard', clue: 'a pushing big cat', level: 3, swap: [4, 5], sounds: ['l', 'sh'], phonetic: true },
  { a: 'a nosey little cook', b: 'a cosey little nook', clue: 'a snug little corner', level: 3, swap: [1, 3], sounds: ['n', 'c'] },
  { a: "it's roaring with pain", b: "it's pouring with rain", clue: 'heavy weather', level: 3, swap: [1, 3], sounds: ['r', 'p'], phonetic: true },
  { a: 'you have hissed my mystery lectures', b: 'you have missed my history lectures', clue: 'you skipped class', level: 3, swap: [2, 4], sounds: ['h', 'm'], phonetic: true },
  { a: 'our queer old dean', b: 'our dear old queen', clue: 'the beloved monarch', level: 3, swap: [1, 3], sounds: ['qu', 'd'], phonetic: true },
  { a: 'wave the sails', b: 'save the wails', clue: 'rescue the cries', level: 3, swap: [0, 2], sounds: ['w', 's'] },
  { a: 'fighting a liar', b: 'lighting a fire', clue: 'starting a blaze', level: 3, swap: [0, 2], sounds: ['f', 'l'], phonetic: true },
  { a: 'a head start', b: 'a stead hart', clue: 'a firm old deer', level: 3, swap: [1, 2], sounds: ['h', 'st'] },
  { a: 'a spare tire', b: 'a tare spire', clue: 'a weighty tower', level: 3, swap: [1, 2], sounds: ['sp', 't'] },
  { a: 'a fast lane', b: 'a last fane', clue: 'a final little temple', level: 3, swap: [1, 2], sounds: ['f', 'l'] },
];

export const ROUNDS_PER_GAME = 10;
export const ROUND_SECONDS = 60;
export const MAX_ATTEMPTS = 3;
export const START_LIVES = 3;
export const PEEK_COST = 30;
export const SWAP_HINT_COST = 20;

/** A game's 10 rounds: 3 easy, 4 medium, 3 hard, shuffled inside each tier. */
export function dealRounds(random) {
  const pick = (level, count) => {
    const pool = DECK.filter((card) => card.level === level);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
  };
  return [...pick(1, 3), ...pick(2, 4), ...pick(3, 3)];
}

/** Forgiving compare: lowercase, no punctuation, single spaces. */
export function normalize(text) {
  return text.toLowerCase().replace(/[''.]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function splitWords(text) {
  return normalize(text).split(' ').filter(Boolean);
}
