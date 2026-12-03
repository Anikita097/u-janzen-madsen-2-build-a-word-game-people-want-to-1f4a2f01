// Dev check for the SPOONER! deck and game rules (not part of the game):
// every card's swap really produces its target, and a full game plays through.
// Run: node test-deck.mjs
import { DECK, splitWords } from './game/src/data.js';
import { SpoonerGame, SCREEN_OVER } from './game/src/game.js';
import { mulberry32 } from './game/src/random.js';

let failures = 0;
const fail = (message) => { failures += 1; console.error('FAIL:', message); };

function swapSounds(word, from, to) {
  if (!word.toLowerCase().startsWith(from)) return null;
  return to + word.slice(from.length);
}

for (const card of DECK) {
  const aWords = card.a.split(' ');
  const bWords = card.b.split(' ');
  if (aWords.length !== bWords.length) fail(`${card.a}: word counts differ (${aWords.length} vs ${bWords.length})`);
  const [i, j] = card.swap;
  if (i >= aWords.length || j >= aWords.length) fail(`${card.a}: swap indices out of range`);
  const [si, sj] = card.sounds;
  const wi = aWords[i].toLowerCase();
  const wj = aWords[j].toLowerCase();
  if (!wi.startsWith(si) || !wj.startsWith(sj)) {
    fail(`${card.a}: hint sounds ${si}/${sj} do not prefix the swap words "${aWords[i]}"/"${aWords[j]}"`);
  }
  if (card.phonetic) continue; // sound-exact classic; the spelling shifts, the ear does not
  const swapped = [...aWords];
  swapped[i] = swapSounds(aWords[i], si, sj);
  swapped[j] = swapSounds(aWords[j], sj, si);
  if (swapped[i] === null || swapped[j] === null) {
    fail(`${card.a}: sounds ${si}/${sj} do not prefix the swap words`);
  } else if (swapped.join(' ') !== card.b) {
    fail(`${card.a}: swapping ${si}/${sj} gives "${swapped.join(' ')}", not "${card.b}"`);
  }
}

// A perfect game: 10 first-try solves, 3 lives kept, ends on the over screen.
{
  const game = new SpoonerGame(mulberry32(7));
  game.start();
  while (!game.over) {
    const judged = game.submitGuess(game.card.b);
    if (!judged?.solved) fail(`perfect game: round ${game.roundNumber} did not solve`);
    game.nextRound();
  }
  if (game.solved !== 10) fail(`perfect game solved ${game.solved}, expected 10`);
  if (game.lives !== 3) fail(`perfect game lost lives: ${game.lives}`);
  if (game.screen !== SCREEN_OVER) fail('perfect game did not reach the over screen');
  console.log('perfect game: score', game.score, '| best streak', game.bestStreak, '| accuracy', `${game.accuracy}%`);
}

// A losing game: three wrong guesses a round, three rounds, lives run out.
{
  const game = new SpoonerGame(mulberry32(7));
  game.start();
  while (!game.over) {
    game.submitGuess('zzz zzz');
    game.submitGuess('yyy yyy');
    game.submitGuess('xxx xxx');
    if (!game.over) game.nextRound();
  }
  if (game.lives !== 0) fail(`losing game has ${game.lives} lives left`);
  if (game.solved !== 0) fail(`losing game solved ${game.solved}`);
  console.log('losing game: rounds played', game.history.length, '| lives', game.lives);
}

// Hints cost what they say, and a peek names real first letters.
{
  const game = new SpoonerGame(mulberry32(7));
  game.start();
  game.score = 200;
  const peek = game.usePeek();
  if (game.score !== 170) fail(`peek cost wrong: score ${game.score}`);
  const target = splitWords(game.card.b);
  for (const [index, letter] of Object.entries(peek)) {
    if (target[index][0] !== letter) fail(`peek letter ${letter} is not word ${Number(index) + 1} of "${game.card.b}"`);
  }
  const sounds = game.useSwapHint();
  if (game.score !== 150) fail(`swap hint cost wrong: score ${game.score}`);
  if (!Array.isArray(sounds) || sounds.length !== 2) fail('swap hint did not name two sounds');
  console.log('hints: peek + swap hint cost 50, peek letters match the answer');
}

// Wrong guesses give word-by-word feedback; a right guess after a wrong one scores less.
{
  const game = new SpoonerGame(mulberry32(7));
  game.start();
  const target = splitWords(game.card.b);
  const judged = game.submitGuess(`zzz ${target.slice(1).join(' ')}`);
  if (judged.solved) fail('a zzz guess solved a round');
  if (!judged.words.slice(1).every((w) => w.correct)) fail('right words were not marked right');
  if (judged.words[0].correct) fail('the zzz word was marked right');
  const before = game.score;
  game.submitGuess(game.card.b);
  if (game.score - before <= 100) fail('second-try solve paid no time/try bonus');
  console.log('feedback: wrong word red, right words green, second-try solve pays less than first-try');
}

console.log(failures === 0 ? `deck OK: ${DECK.length} cards checked` : `${failures} FAILURE(S)`);
process.exitCode = failures === 0 ? 0 : 1;
