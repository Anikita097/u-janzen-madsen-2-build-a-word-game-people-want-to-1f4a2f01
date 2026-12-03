// main.js wires SPOONER! together: a fresh game from a seed, the clock, the
// keyboard shortcuts, and the screenshot scenes behind ?shot=.
import { SpoonerGame, SCREEN_OVER, SCREEN_PLAY } from './game.js';
import { render, renderTimer } from './render.js';
import { stageShot } from './shots.js';
import { mulberry32, seedFromQuery } from './random.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = seedFromQuery(window.location.search);
const random = mulberry32(seed);

const game = new SpoonerGame(random);
let ui = { peek: null, swapHint: null, howtoOpen: false };

function resetUi() {
  ui = { peek: null, swapHint: null, howtoOpen: false };
}
let shotMode = false;

function draw() {
  render(game, ui);
  bind();
  const input = document.getElementById('guess-input');
  if (input && game.screen === SCREEN_PLAY && !game.roundOver) input.focus();
}

function bind() {
  const start = document.getElementById('btn-start');
  if (start) start.addEventListener('click', () => { resetUi(); game.start(); draw(); });

  const again = document.getElementById('btn-again');
  if (again) again.addEventListener('click', () => window.location.reload());

  const next = document.getElementById('btn-next');
  if (next) next.addEventListener('click', () => { resetUi(); game.nextRound(); draw(); });

  const peek = document.getElementById('btn-peek');
  if (peek) peek.addEventListener('click', () => {
    const letters = game.usePeek();
    if (letters) { ui.peek = letters; draw(); }
  });

  const swap = document.getElementById('btn-swap');
  if (swap) swap.addEventListener('click', () => {
    const sounds = game.useSwapHint();
    if (sounds) { ui.swapHint = sounds; draw(); }
  });

  const howto = document.getElementById('btn-howto');
  if (howto) howto.addEventListener('click', () => {
    ui.howtoOpen = !ui.howtoOpen;
    draw();
    if (ui.howtoOpen) document.querySelector('.round-card .howto')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  const form = document.getElementById('guess-form');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.getElementById('guess-input');
    if (!input || input.value.trim() === '') return;
    game.submitGuess(input.value);
    draw();
  });
}

// The clock: one tick a second while a round runs. In a screenshot scene the
// clock is frozen, so the frame never changes between load and capture.
setInterval(() => {
  if (shotMode) return;
  const before = game.timeLeft;
  game.tick(1);
  if (game.timeLeft !== before) {
    renderTimer(game);
    if (game.roundOver) draw();
  }
}, 1000);

// Keyboard shortcuts, live during play: P peeks, S names the swapping sounds.
document.addEventListener('keydown', (event) => {
  if (game.screen !== SCREEN_PLAY || game.roundOver || shotMode) return;
  const key = event.key.toLowerCase();
  if (key === 'p' && document.activeElement?.id !== 'guess-input') {
    const letters = game.usePeek();
    if (letters) { ui.peek = letters; draw(); }
  }
  if (key === 's' && document.activeElement?.id !== 'guess-input') {
    const sounds = game.useSwapHint();
    if (sounds) { ui.swapHint = sounds; draw(); }
  }
});

if (shot) {
  // A screenshot scene: stage the game, freeze the clock, and tell the
  // capture script the frame is ready.
  shotMode = true;
  ui = stageShot(shot, game);
  draw();
  window.__shotReady = true;
} else {
  draw();
  window.__shotReady = true;
}
