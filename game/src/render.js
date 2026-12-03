// render.js draws every screen of SPOONER! into #app: the title with its
// how-to-play panel, the round in progress, and the end of the game.
// The screens carry the rules, the controls and the wordplay, so a screenshot
// of any one of them explains the game on its own.
import { ROUND_SECONDS, splitWords } from './data.js';
import { SCREEN_OVER, SCREEN_PLAY } from './game.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function hearts(lives) {
  return '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
}

/** The phrase with its two swap words picked out in the game's two colours. */
function phraseHtml(card) {
  const words = splitWords(card.a);
  const [i, j] = card.swap;
  return words
    .map((word, index) => {
      if (index === i) return `<span class="swap-a">${esc(word)}</span>`;
      if (index === j) return `<span class="swap-b">${esc(word)}</span>`;
      return `<span class="plain-word">${esc(word)}</span>`;
    })
    .join(' ');
}

function hud(game) {
  return `
  <div class="hud">
    <div class="hud-item"><span class="hud-label">ROUND</span><span class="hud-value">${game.roundNumber} / ${game.totalRounds}</span></div>
    <div class="hud-item"><span class="hud-label">SCORE</span><span class="hud-value" id="score-value">${game.score}</span></div>
    <div class="hud-item"><span class="hud-label">LIVES</span><span class="hud-value lives">${hearts(game.lives)}</span></div>
    <div class="hud-item"><span class="hud-label">STREAK</span><span class="hud-value">×${game.streak}</span></div>
  </div>`;
}

function timerBar(game) {
  const pct = Math.max(0, Math.min(100, (game.timeLeft / ROUND_SECONDS) * 100));
  const low = game.timeLeft <= 10 ? ' low' : '';
  return `
  <div class="timer${low}">
    <div class="timer-fill" id="timer-fill" style="width:${pct}%"></div>
    <span class="timer-text" id="timer-text">${Math.ceil(game.timeLeft)}s</span>
  </div>`;
}

function howToPlayHtml() {
  return `
  <section class="howto">
    <h2>How to play</h2>
    <p class="howto-lede">A <strong>spoonerism</strong> swaps the first sounds of two words — and the meaning flips with them.</p>
    <div class="howto-example">
      <div class="howto-line"><span class="swap-a">BLUSHING</span> <span class="swap-b">CROW</span></div>
      <div class="howto-arrow">⇄ swap the first sounds ⇄</div>
      <div class="howto-line"><span class="swap-b">CRUSHING</span> <span class="swap-a">BLOW</span></div>
      <div class="howto-clue">…which means “a heavy hit”.</div>
    </div>
    <ol class="howto-steps">
      <li>Read the phrase. The two <span class="swap-a">coloured</span> <span class="swap-b">words</span> are the ones to swap.</li>
      <li>The clue tells you what the swapped phrase means.</li>
      <li>Type the new phrase and press <kbd>Enter</kbd> — 3 guesses and 60 seconds a round.</li>
      <li>Green words are right. Solve fast and in a row: streaks of 3+ pay ×1.5.</li>
    </ol>
    <p class="howto-controls"><strong>Controls:</strong> type + <kbd>Enter</kbd> to guess · <kbd>P</kbd> peek first letters (−30) · <kbd>S</kbd> name the swapping sounds (−20) · <kbd>H</kbd> how to play</p>
  </section>`;
}

function titleHtml(game) {
  return `
  <div class="screen screen-title">
    <header class="title-block">
      <div class="title-kicker">THE SWAP-THE-SOUNDS WORD GAME</div>
      <h1 class="title">SPOONER<span class="title-bang">!</span></h1>
      <p class="tagline">Swap the sounds, flip the phrase.</p>
      <p class="title-sub">10 rounds · 3 lives · 60 seconds a round · 58 hand-checked spoonerisms</p>
    </header>
    ${howToPlayHtml()}
    <div class="title-actions">
      <button class="btn btn-big" id="btn-start" type="button">▶ Start swapping</button>
    </div>
    <p class="footnote">No install, no network — just you, the words, and the sounds they trade.</p>
  </div>`;
}

function guessChips(game, ui) {
  const judged = game.lastGuess;
  if (!judged) return '';
  const chips = judged.words
    .map((w) => {
      const cls = w.correct ? 'chip-right' : 'chip-wrong';
      const shown = w.word === '' ? '·' : esc(w.word);
      return `<span class="chip ${cls}">${shown}</span>`;
    })
    .join('');
  const verdict = judged.solved
    ? `<span class="verdict verdict-good">Solved! +${game.lastPoints} points</span>`
    : `<span class="verdict verdict-bad">${esc(game.message)}</span>`;
  return `<div class="guess-row">${chips}</div><div class="verdict-row">${verdict}</div>`;
}

function peekHtml(game, ui) {
  if (!ui.peek) return '';
  const words = splitWords(game.card.b);
  const bits = Object.entries(ui.peek)
    .map(([index, letter]) => `word ${Number(index) + 1} starts with “${esc(letter.toUpperCase())}”`)
    .join(' · ');
  return `<p class="hint-line">🔍 Peek: ${bits} <span class="hint-cost">(−30)</span></p>`;
}

function swapHintHtml(game, ui) {
  if (!ui.swapHint) return '';
  const [a, b] = ui.swapHint;
  return `<p class="hint-line">🔀 The sounds that trade places: <strong>${esc(a.toUpperCase())}-</strong> ⇄ <strong>${esc(b.toUpperCase())}-</strong> <span class="hint-cost">(−20)</span></p>`;
}

function playHtml(game, ui) {
  const card = game.card;
  const wordCount = splitWords(card.b).length;
  const over = game.roundOver;
  const nextLabel = game.lives <= 0 || game.roundNumber >= game.totalRounds ? 'See my score →' : 'Next round →';
  return `
  <div class="screen screen-play">
    ${hud(game)}
    ${timerBar(game)}
    <div class="round-card">
      <div class="round-kicker">ROUND ${game.roundNumber} OF ${game.totalRounds} · ${card.level === 1 ? 'WARM-UP' : card.level === 2 ? 'TRICKY' : 'BRAIN-BENDER'}</div>
      <p class="round-prompt">Swap the two coloured sounds:</p>
      <div class="phrase">${phraseHtml(card)}</div>
      <div class="clue-box">
        <span class="clue-label">IT MEANS</span>
        <span class="clue-text">“${esc(card.clue)}”</span>
      </div>
      <form id="guess-form" autocomplete="off">
        <input id="guess-input" type="text" placeholder="Type the swapped phrase — ${wordCount} words…" ${over ? 'disabled' : ''} aria-label="Your swapped phrase" />
        <button class="btn" id="btn-guess" type="submit" ${over ? 'disabled' : ''}>Guess ⏎</button>
      </form>
      <p class="guess-meta">${over ? '' : `Attempt ${game.attempts + 1} of 3 · ${wordCount} words · first-try +30`}</p>
      ${guessChips(game, ui)}
      ${peekHtml(game, ui)}
      ${swapHintHtml(game, ui)}
      ${over ? `<p class="answer-line">The answer: <strong>${esc(card.b)}</strong></p>` : ''}
      <div class="play-actions">
        ${over ? `<button class="btn btn-big" id="btn-next" type="button">${nextLabel}</button>` : `
        <button class="btn btn-ghost" id="btn-peek" type="button">🔍 Peek letters (−30)</button>
        <button class="btn btn-ghost" id="btn-swap" type="button">🔀 Swap sounds (−20)</button>
        <button class="btn btn-ghost" id="btn-howto" type="button">? How to play</button>`}
      </div>
      ${!over && !game.lastGuess ? `<p class="message">${esc(game.message)}</p>` : ''}
      ${ui.howtoOpen && !over ? howToPlayHtml() : ''}
    </div>
  </div>`;
}

function overHtml(game) {
  const rows = game.history
    .map((entry, i) => {
      const mark = entry.won ? '✓' : '✗';
      const cls = entry.won ? 'won' : 'lost';
      return `<li class="${cls}"><span class="hist-mark">${mark}</span><span class="hist-words">${esc(entry.a)} → <strong>${esc(entry.b)}</strong></span><span class="hist-points">${entry.won ? `+${entry.points}` : '—'}</span></li>`;
    })
    .join('');
  const headline = game.solved === game.totalRounds
    ? 'A perfect spooning!'
    : game.solved >= 7
      ? 'A silver tongue!'
      : game.solved >= 4
        ? 'Getting the hang of it!'
        : 'The sounds got away this time.';
  return `
  <div class="screen screen-over">
    <header class="title-block">
      <div class="title-kicker">GAME OVER</div>
      <h1 class="title title-small">${esc(headline)}</h1>
      <p class="tagline">You spooned <strong>${game.solved} of ${game.totalRounds}</strong> phrases.</p>
    </header>
    <div class="score-board">
      <div class="score-big">${game.score}</div>
      <div class="score-label">POINTS</div>
      <div class="score-stats">
        <span>Best streak <strong>×${game.bestStreak}</strong></span>
        <span>Guesses right <strong>${game.accuracy}%</strong></span>
        <span>Rounds won <strong>${game.solved}/${game.totalRounds}</strong></span>
      </div>
    </div>
    <section class="history">
      <h2>Your spoonerisms</h2>
      <ol class="history-list">${rows}</ol>
    </section>
    <div class="title-actions">
      <button class="btn btn-big" id="btn-again" type="button">↻ Play again</button>
    </div>
    <p class="footnote">SPOONER! — swap the sounds, flip the phrase. A spoonerism game, 58 hand-checked pairs.</p>
  </div>`;
}

/** Draw the whole screen for the game's current state. */
export function render(game, ui) {
  const app = document.getElementById('app');
  if (game.screen === SCREEN_PLAY) app.innerHTML = playHtml(game, ui);
  else if (game.screen === SCREEN_OVER) app.innerHTML = overHtml(game);
  else app.innerHTML = titleHtml(game);
}

/** Update just the timer bar and the score, so the clock ticks without re-rendering. */
export function renderTimer(game) {
  const fill = document.getElementById('timer-fill');
  const text = document.getElementById('timer-text');
  const score = document.getElementById('score-value');
  if (fill) fill.style.width = `${Math.max(0, Math.min(100, (game.timeLeft / ROUND_SECONDS) * 100))}%`;
  if (text) text.textContent = `${Math.ceil(game.timeLeft)}s`;
  if (score) score.textContent = String(game.score);
  const timer = document.querySelector('.timer');
  if (timer) timer.classList.toggle('low', game.timeLeft <= 10);
}
