// The screenshot scenes behind ?shot=start|play|solve|end. Each one plays the real
// game forward from a fresh deal, so every frame is what a short game really
// looks like — and the same seed always gives the same frame.
import { SCREEN_OVER } from './game.js';
import { splitWords } from './data.js';

/**
 * Set `game` to the named scene and return the transient UI the renderer needs
 * (peek letters, swap hint) for that frame.
 */
export function stageShot(name, game) {
  const ui = { peek: null, swapHint: null, howtoOpen: false };
  if (name === 'play') {
    game.start();
    // Round 4 in progress: one guess already made — the first word wrong, the
    // rest right — so the feedback chips, the attempts counter and a peek all show.
    game.roundIndex = 3;
    game.beginRound();
    game.score = 340;
    game.streak = 2;
    game.timeLeft = 37;
    const target = splitWords(game.card.b);
    game.submitGuess(`zzz ${target.slice(1).join(' ')}`);
    ui.peek = game.usePeek();
    return ui;
  }
  if (name === 'solve') {
    game.start();
    game.roundIndex = 5;
    game.beginRound();
    game.score = 512;
    game.streak = 3;
    game.timeLeft = 41;
    game.submitGuess(game.card.b);
    return ui;
  }
  if (name === 'end') {
    game.start();
    // Win the three warm-up rounds, then lose the next three on purpose: the
    // third loss spends the last life, so the game ends for real, with a real
    // score, a real best streak and a real history of six rounds.
    for (let round = 0; round < 6; round += 1) {
      if (round < 3) {
        game.submitGuess(game.card.b);
      } else {
        game.submitGuess('zzz zzz zzz');
        game.submitGuess('yyy yyy yyy');
        game.submitGuess('xxx xxx xxx');
      }
      if (game.over) break;
      game.nextRound();
    }
    game.screen = SCREEN_OVER;
    game.timerOn = false;
    return ui;
  }
  // Any other name is the title screen, with its how-to-play panel.
  return ui;
}
