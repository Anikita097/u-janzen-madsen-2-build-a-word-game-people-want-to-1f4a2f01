// SpoonerGame: the rules, the score and the round flow. It knows nothing about the
// page; render.js draws whatever state this hands it.
import {
  MAX_ATTEMPTS, PEEK_COST, ROUND_SECONDS, ROUNDS_PER_GAME, START_LIVES,
  SWAP_HINT_COST, dealRounds, normalize, splitWords,
} from './data.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const ROUND_POINTS = 100;
export const FIRST_TRY_BONUS = 30;
export const SECOND_TRY_BONUS = 15;
export const STREAK_AT = 3;
export const STREAK_MULTIPLIER = 1.5;

/** One guess, judged word by word against the swapped phrase. */
export function judgeGuess(card, guessText) {
  const want = splitWords(card.b);
  const got = splitWords(guessText);
  const words = want.map((word, i) => ({
    word: got[i] ?? '',
    expected: word,
    correct: got[i] === word,
  }));
  const solved = got.length === want.length && words.every((w) => w.correct);
  return { words, solved, wordCount: want.length };
}

export class SpoonerGame {
  constructor(random) {
    this.random = random;
    this.screen = SCREEN_TITLE;
    this.rounds = dealRounds(random);
    this.roundIndex = 0;
    this.score = 0;
    this.lives = START_LIVES;
    this.streak = 0;
    this.bestStreak = 0;
    this.solved = 0;
    this.failed = 0;
    this.guessesMade = 0;
    this.guessesRight = 0;
    this.attempts = 0;
    this.timeLeft = ROUND_SECONDS;
    this.timerOn = false;
    this.peekUsed = false;
    this.swapHintUsed = false;
    this.lastGuess = null;
    this.lastPoints = 0;
    this.roundOver = false;
    this.roundWon = false;
    this.history = [];
    this.message = '';
  }

  get card() {
    return this.rounds[this.roundIndex];
  }

  get roundNumber() {
    return this.roundIndex + 1;
  }

  get totalRounds() {
    return ROUNDS_PER_GAME;
  }

  start() {
    this.screen = SCREEN_PLAY;
    this.beginRound();
  }

  beginRound() {
    this.attempts = 0;
    this.timeLeft = ROUND_SECONDS;
    this.timerOn = true;
    this.peekUsed = false;
    this.swapHintUsed = false;
    this.lastGuess = null;
    this.lastPoints = 0;
    this.roundOver = false;
    this.roundWon = false;
    this.message = 'Swap the two coloured sounds, then type the new phrase.';
  }

  tick(seconds) {
    if (!this.timerOn || this.screen !== SCREEN_PLAY || this.roundOver) return;
    this.timeLeft = Math.max(0, this.timeLeft - seconds);
    if (this.timeLeft <= 0) this.loseRound('Time ran out!');
  }

  /** The Peek hint: reveal the first letter of each swapped word. Costs points. */
  usePeek() {
    if (this.roundOver || this.peekUsed || this.screen !== SCREEN_PLAY) return null;
    this.peekUsed = true;
    this.score = Math.max(0, this.score - PEEK_COST);
    const words = splitWords(this.card.b);
    const [i, j] = this.card.swap;
    return { [i]: words[i][0], [j]: words[j][0] };
  }

  /** The Swap hint: name the two sounds that trade places. Costs points. */
  useSwapHint() {
    if (this.roundOver || this.swapHintUsed || this.screen !== SCREEN_PLAY) return null;
    this.swapHintUsed = true;
    this.score = Math.max(0, this.score - SWAP_HINT_COST);
    return this.card.sounds;
  }

  submitGuess(guessText) {
    if (this.screen !== SCREEN_PLAY || this.roundOver) return null;
    if (normalize(guessText) === '') return null;
    this.guessesMade += 1;
    this.attempts += 1;
    const judged = judgeGuess(this.card, guessText);
    this.lastGuess = judged;
    if (judged.solved) {
      this.guessesRight += 1;
      return this.winRound();
    }
    if (this.attempts >= MAX_ATTEMPTS) {
      this.loseRound(`Out of guesses — it was “${this.card.b}”.`);
    } else {
      this.message = `Not quite — ${MAX_ATTEMPTS - this.attempts} ${MAX_ATTEMPTS - this.attempts === 1 ? 'guess' : 'guesses'} left. Green words are right.`;
    }
    return judged;
  }

  winRound() {
    this.roundOver = true;
    this.roundWon = true;
    this.timerOn = false;
    this.solved += 1;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const timeBonus = Math.round(this.timeLeft);
    const tryBonus = this.attempts === 1 ? FIRST_TRY_BONUS : this.attempts === 2 ? SECOND_TRY_BONUS : 0;
    let points = ROUND_POINTS + timeBonus + tryBonus;
    if (this.streak >= STREAK_AT) points = Math.round(points * STREAK_MULTIPLIER);
    this.lastPoints = points;
    this.score += points;
    this.message = `Spooned it! +${points} points${this.streak >= STREAK_AT ? ' — streak ×1.5!' : ''}`;
    this.history.push({ ...this.card, won: true, points });
    return this.lastGuess;
  }

  loseRound(reason) {
    this.roundOver = true;
    this.roundWon = false;
    this.timerOn = false;
    this.failed += 1;
    this.lives -= 1;
    this.streak = 0;
    this.message = reason;
    this.history.push({ ...this.card, won: false, points: 0 });
  }

  nextRound() {
    if (this.roundIndex + 1 >= this.totalRounds || this.lives <= 0) {
      this.screen = SCREEN_OVER;
      this.timerOn = false;
      return;
    }
    this.roundIndex += 1;
    this.beginRound();
  }

  get over() {
    return this.screen === SCREEN_OVER;
  }

  get accuracy() {
    return this.guessesMade === 0 ? 0 : Math.round((this.guessesRight / this.guessesMade) * 100);
  }
}
