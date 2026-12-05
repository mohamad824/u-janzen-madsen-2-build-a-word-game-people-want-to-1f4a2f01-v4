// Starspell — Chart the Constellations.
// Spell each constellation's hidden word by connecting its lettered
// stars; the glowing path draws the figure. Chain from the gold star,
// spend starlight wisely, and chart all twenty constellations.
import { CONSTELLATIONS, regionOf, starsOf } from './constellation-data.js';
import { RULES, starsFor, constellationScore } from './starlight-economy.js';
import { nextChain, chainBadge, multiplierFor } from './chain-link.js';
import { pathWord, starForTypedLetter, judgeSubmit, wrongFeedback } from './path-spelling.js';
import { loadProgress, saveProgress, eraseProgress, totals, recordIgnition } from './atlas-progress.js';
import { skySvg, miniFigureSvg } from './sky-render.js';
import { chartSvg } from './star-chart.js';
import * as sfx from './sound-synth.js';

const TOTAL = CONSTELLATIONS.length;
const app = document.getElementById('app');
document.getElementById('sky-holder').innerHTML = skySvg();

let progress = loadProgress(localStorage);
let screen = 'menu';
let play = null;      // live constellation state
let lastResult = null; // ignition result for the complete screen

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function save() { saveProgress(localStorage, progress); }

// ---------- constellation setup ----------
function startConstellation(index, { keepChain = true } = {}) {
  const c = CONSTELLATIONS[index];
  const stars = starsOf(c);
  const chainLength = keepChain ? progress.chainLength : 0;
  play = {
    index,
    c,
    stars,
    path: [],
    starlight: RULES.startStarlight,
    bonusFound: [],
    hintIndex: -1,
    vowelHint: false,
    lengthHint: false,
    feedback: '',
    feedbackKind: '',
    chainLength,
    goldIndex: chainLength > 0 ? 0 : -1, // word star 0 carries the chain letter
    startedOnGold: null,
    ignited: false,
  };
  screen = 'play';
  render();
}

function currentMultiplier() {
  if (!play) return 1;
  if (play.chainLength === 0) return 1;
  // Before the path starts, the badge shows the multiplier at stake;
  // starting off the gold star drops it to x1 immediately.
  if (play.startedOnGold === false) return 1;
  return multiplierFor(play.chainLength + 1);
}

// ---------- play actions ----------
function tapStar(i) {
  if (!play || play.ignited) return;
  const at = play.path.indexOf(i);
  if (at >= 0) {
    play.path = play.path.slice(0, at);
    sfx.undoPluck();
  } else {
    if (play.path.length === 0) play.startedOnGold = i === play.goldIndex;
    play.path.push(i);
    sfx.starPluck(play.path.length - 1);
  }
  if (play.path.length === 0) play.startedOnGold = null;
  play.hintIndex = -1;
  render();
}

function typeLetter(letter) {
  if (!play || play.ignited) return;
  const i = starForTypedLetter(play.stars, play.path, letter, play.goldIndex);
  if (i >= 0) tapStar(i);
}

function undo() {
  if (!play || play.path.length === 0) return;
  play.path.pop();
  if (play.path.length === 0) play.startedOnGold = null;
  sfx.undoPluck();
  render();
}

function clearPath() {
  if (!play) return;
  play.path = [];
  play.startedOnGold = null;
  render();
}

function submit() {
  if (!play || play.ignited || play.path.length === 0) return;
  const spelled = pathWord(play.stars, play.path);
  const verdict = judgeSubmit(spelled, play.c, play.bonusFound);
  progress = { ...progress, submits: progress.submits + 1 };
  if (verdict.kind === 'target') {
    progress = { ...progress, correctSubmits: progress.correctSubmits + 1 };
    ignite();
    return;
  }
  if (verdict.kind === 'bonus') {
    progress = { ...progress, correctSubmits: progress.correctSubmits + 1 };
    play.bonusFound.push(verdict.word);
    play.starlight = Math.min(RULES.startStarlight, play.starlight + RULES.bonusWordGain);
    play.feedback = `Bonus word ${verdict.word} found! +${RULES.bonusWordGain} starlight. The constellation's word still waits.`;
    play.feedbackKind = 'good';
    play.path = [];
    play.startedOnGold = null;
    sfx.bonusChime();
  } else if (verdict.kind === 'bonus-repeat') {
    play.feedback = `${spelled} is already in your bonus list — find a new word or the constellation's own.`;
    play.feedbackKind = '';
    play.path = [];
    play.startedOnGold = null;
  } else {
    play.starlight = Math.max(0, play.starlight - RULES.wrongSubmitCost);
    play.feedback = `${wrongFeedback(spelled, play.c)} (-${RULES.wrongSubmitCost} starlight)`;
    play.feedbackKind = 'bad';
    play.path = [];
    play.startedOnGold = null;
    sfx.wrongThud();
    if (play.starlight <= 0) {
      play.feedback += ' Your starlight is spent — refill it or restart this constellation.';
    }
  }
  save();
  render();
}

function ignite() {
  const chain = nextChain({
    chainLength: play.chainLength,
    startedOnGold: play.startedOnGold === true,
    isFirst: play.chainLength === 0,
  });
  const score = constellationScore({
    word: play.c.word,
    multiplier: chain.multiplier,
    starlightLeft: play.starlight,
    bonusFound: play.bonusFound.length,
  });
  const stars = starsFor(play.starlight);
  lastResult = {
    index: play.index,
    word: play.c.word,
    figure: play.c.figure,
    fact: play.c.fact,
    score,
    stars,
    starlightLeft: play.starlight,
    bonusFound: [...play.bonusFound],
    multiplier: chain.multiplier,
    chainLength: chain.chainLength,
    broke: chain.broke,
    startedOnGold: play.startedOnGold === true,
  };
  play.ignited = true;
  const previous = progress.done[play.index];
  if (previous) progress = { ...progress, score: progress.score - previous.score };
  play.path = play.stars.map((s, i) => (s.wordIndex >= 0 ? i : -1)).filter((i) => i >= 0)
    .sort((a, b) => play.stars[a].wordIndex - play.stars[b].wordIndex);
  progress = recordIgnition(progress, play.index, {
    score: score.total, stars, bonus: [...play.bonusFound],
    multiplier: chain.multiplier, chainLength: chain.chainLength,
  }, TOTAL);
  save();
  sfx.igniteChord();
  if (chain.multiplier > 1) sfx.chainRise(chain.multiplier);
  screen = 'complete';
  render();
}

function useHint(kind) {
  if (!play || play.ignited) return;
  const cost = kind === 'next' ? RULES.hintNextStar : kind === 'vowels' ? RULES.hintVowels : RULES.hintLengthClue;
  if (play.starlight < cost) {
    play.feedback = `Not enough starlight for that hint (needs ${cost}). Refill or find a bonus word.`;
    play.feedbackKind = 'bad';
    render();
    return;
  }
  play.starlight -= cost;
  if (kind === 'next') {
    const spelled = pathWord(play.stars, play.path);
    const nextLetter = play.c.word[spelled.length];
    play.hintIndex = play.stars.findIndex((s, i) => s.wordIndex === spelled.length && !play.path.includes(i));
    play.feedback = nextLetter
      ? `Hint: the next star is ${nextLetter} — it glows pink on the chart. (-${cost} starlight)`
      : 'Your path already holds the whole word — press Submit!';
    play.feedbackKind = 'good';
  } else if (kind === 'vowels') {
    play.vowelHint = true;
    const vowels = [...play.c.word].filter((ch) => 'AEIOU'.includes(ch)).join(' ');
    play.feedback = `Hint: the word's vowels are ${vowels} — their stars glow pink. (-${cost} starlight)`;
    play.feedbackKind = 'good';
  } else {
    play.lengthHint = true;
    play.feedback = `Hint: the word has ${play.c.word.length} letters. ${play.c.extra} (-${cost} starlight)`;
    play.feedbackKind = 'good';
  }
  render();
}

function refill() {
  if (!play) return;
  const cost = Math.min(RULES.refillPointCost, progress.score);
  progress = { ...progress, score: progress.score - cost };
  play.starlight = RULES.refillTo;
  play.feedback = `Starlight refilled to ${RULES.refillTo} for ${cost} points.`;
  play.feedbackKind = 'good';
  save();
  render();
}

function restartConstellation() {
  if (!play) return;
  progress = { ...progress, chainLength: 0 };
  save();
  startConstellation(play.index, { keepChain: false });
  play.feedback = 'Constellation restarted with full starlight. The chain is broken — chart this one to start a new chain.';
  render();
}

// ---------- screens ----------
function hudHtml() {
  const t = totals(progress, TOTAL);
  return `<div class="hud">
    <div class="cell"><span>Constellation</span><b>${play ? play.index + 1 : t.charted} / ${TOTAL}</b></div>
    <div class="cell"><span>Region</span><b>${play ? esc(regionOf(play.index)) : 'Atlas'}</b></div>
    <div class="chain-badge">${chainBadge(currentMultiplier())}</div>
    <div class="cell"><span>Starlight ${play ? play.starlight : RULES.startStarlight}</span>
      <div class="meter ${play && play.starlight <= 25 ? 'low' : ''}"><div style="width:${play ? play.starlight : 100}%"></div></div></div>
    <div class="cell"><span>Score</span><b>${progress.score}</b></div>
    <div class="cell"><span>Charted</span><b>${t.charted}/${TOTAL}</b></div>
  </div>`;
}

function menuHtml() {
  const t = totals(progress, TOTAL);
  const next = CONSTELLATIONS[progress.current];
  return `<h1 class="title">STARSPELL</h1>
  <p class="subtitle">Chart the Constellations</p>
  <p class="twist">Spell the word. Draw the constellation. Chain the sky.</p>
  <div class="menu-col">
    <button class="btn primary" data-act="play">${t.charted === 0 ? 'Begin Charting' : t.complete ? 'Revisit the Sky' : `Continue — Constellation ${progress.current + 1}: ${esc(next.figure)}`}</button>
    <button class="btn" data-act="howto">How to Play</button>
    <button class="btn" data-act="atlas">The Atlas (${t.charted}/${TOTAL} charted)</button>
    ${t.complete ? '<button class="btn" data-act="exhibition">Completed Atlas Exhibition</button>' : ''}
    <p class="menu-stats">Score <b>${t.score}</b> · Stars <b>${t.stars}/${t.starsOf}</b> · Bonus words <b>${t.bonusFound}</b><br>
    Best chain <b>x${t.bestChain}</b> · Accuracy <b>${t.accuracy}%</b></p>
    <button class="btn small" data-act="erase">Erase atlas and start over</button>
  </div>`;
}

function howtoHtml() {
  const R = RULES;
  return `<h2 class="screen-title">How to Play Starspell</h2>
  <div class="panel howto">
    <p><b>The twist:</b> in Starspell the word <i>is</i> the picture. Every constellation hides one word of 5–8 letters. Connect its lettered stars in spelling order and the glowing path literally draws the constellation — spell it right and the figure ignites with its name and story.</p>
    <div class="cols">
      <div>
        <h3>Spelling a constellation</h3>
        <ul>
          <li>Read the clue card: a category and a one-line riddle.</li>
          <li>Click or tap stars in order — or just type the letters. The path glows as it grows; word slots fill beneath the chart.</li>
          <li>Click the last star again, press <kbd>Backspace</kbd>, or use Undo to step back. <kbd>Esc</kbd> clears the path.</li>
          <li>Press <kbd>Enter</kbd> or Submit to judge your word.</li>
          <li>Extra real words hidden in the same stars are <b>bonus words</b>: each one found is named on screen and restores +${R.bonusWordGain} starlight.</li>
        </ul>
        <h3>The gold chain star</h3>
        <p>Each constellation begins at the previous one's final star — that shared star glows <span class="gold">gold</span>. Start your path on the gold star and the chain grows: <span class="gold">CHAIN x2, x3, x4, up to x5</span>, multiplying your word points. Start anywhere else and the chain breaks back to x1 — the game tells you when it happens.</p>
      </div>
      <div>
        <h3>Starlight</h3>
        <ul>
          <li>Every constellation starts with ${R.startStarlight} starlight.</li>
          <li>A wrong submit costs ${R.wrongSubmitCost} — and names what you spelled versus what the chart needed.</li>
          <li>Hints: next star ${R.hintNextStar} · vowels ${R.hintVowels} · length + extra clue ${R.hintLengthClue}.</li>
          <li>Refill starlight to ${R.refillTo} for ${R.refillPointCost} points, or restart the constellation (the chain breaks).</li>
          <li>Finish with ${R.starThresholds[0]}+ starlight for 3 stars, ${R.starThresholds[1]}+ for 2 stars, else 1 star.</li>
        </ul>
        <h3>Scoring &amp; the Atlas</h3>
        <p>Word points are ${R.pointsPerLetter} per letter, multiplied by your chain, plus your remaining starlight, plus ${R.bonusWordPoints} per bonus word. Chart all 20 constellations across 5 sky regions to complete the Atlas — progress is saved on this device, and restarting a constellation never erases finished ones.</p>
      </div>
    </div>
    <div class="footer-row"><button class="btn primary" data-act="play">Start Charting</button><button class="btn" data-act="menu">Back to Menu</button></div>
  </div>`;
}

function playHtml() {
  const c = play.c;
  const spelled = pathWord(play.stars, play.path);
  const slots = [...c.word].map((_, i) => {
    const ch = spelled[i] ?? '';
    const gold = i === 0 && play.goldIndex >= 0;
    return `<div class="slot ${ch ? 'filled' : ''} ${gold ? 'gold-slot' : ''}">${esc(ch)}</div>`;
  }).join('');
  const goldNote = play.goldIndex >= 0
    ? `<p class="gold-note">The gold star carries the chain from the last constellation. Start there to grow your chain to x${Math.min(5, play.chainLength + 1)}.</p>`
    : '<p class="gold-note">Chart this constellation to light the first link of a chain.</p>';
  const chainNote = play.startedOnGold === false && play.goldIndex >= 0
    ? '<p class="gold-note">You did not start on the gold star — submitting now breaks the chain to x1. Clear the path to try again.</p>'
    : '';
  const bonusLine = play.bonusFound.length
    ? `<p class="bonus-line">Bonus words found: <b>${play.bonusFound.map(esc).join(', ')}</b> (${play.bonusFound.length} of ${c.bonus.length} hidden)</p>`
    : `<p class="bonus-line">${c.bonus.length} bonus words hide in these stars — submit one to gain starlight.</p>`;
  const onChart = c.word.startsWith(spelled);
  const spellingLine = !spelled
    ? 'Tap stars or type letters to begin the path.'
    : onChart
      ? `Spelling: <b>${esc(spelled)}</b> — the path glows true, ${c.word.length - spelled.length} letter${c.word.length - spelled.length === 1 ? '' : 's'} to go.`
      : `Spelling: <b>${esc(spelled)}</b> — this path has drifted from the chart's word; undo or clear to return.`;
  return `${hudHtml()}
  <div class="play-grid">
    <div class="panel">${chartSvg({ stars: play.stars, path: play.path, goldIndex: play.goldIndex, hintIndex: play.hintIndex, vowelHint: play.vowelHint, ignited: false, figureName: c.figure })}</div>
    <div>
      <div class="panel clue-card">
        <div class="cat">${esc(c.category)} · Constellation ${play.index + 1} of ${TOTAL}</div>
        <div class="clue">${esc(c.clue)}</div>
        ${play.lengthHint ? `<div class="extra">${esc(c.extra)}</div>` : ''}
      </div>
      <div class="slots">${slots}</div>
      <p class="spelling-line">${spellingLine}</p>
      <p class="feedback ${play.feedbackKind}">${esc(play.feedback)}</p>
      <div class="controls">
        <button class="btn primary" data-act="submit" ${play.path.length ? '' : 'disabled'}>Submit Word</button>
        <button class="btn" data-act="undo" ${play.path.length ? '' : 'disabled'}>Undo</button>
        <button class="btn" data-act="clear" ${play.path.length ? '' : 'disabled'}>Clear Path</button>
      </div>
      <div class="hints">
        <button class="btn small" data-act="hint-next">Hint: Next Star (${RULES.hintNextStar})</button>
        <button class="btn small" data-act="hint-vowels">Hint: Vowels (${RULES.hintVowels})</button>
        <button class="btn small" data-act="hint-length">Hint: Length + Clue (${RULES.hintLengthClue})</button>
      </div>
      <div class="controls">
        <button class="btn small ${play.starlight <= 0 ? 'pulse' : ''}" data-act="refill">Refill Starlight (${RULES.refillPointCost} pts)</button>
        <button class="btn small" data-act="restart">Restart Constellation</button>
        <button class="btn small" data-act="menu">Menu</button>
      </div>
      ${goldNote}${chainNote}${bonusLine}
    </div>
  </div>`;
}

function completeHtml() {
  const r = lastResult;
  const t = totals(progress, TOTAL);
  const starRow = [1, 2, 3].map((n) => `<span class="${n <= r.stars ? '' : 'dim'}">★</span>`).join('');
  const chainLine = r.broke
    ? 'The chain broke — this word was not started on the gold star, so it scored at x1.'
    : r.multiplier > 1
      ? `Chain held from the gold star: ${chainBadge(r.multiplier)} applied.`
      : 'First link of a new chain — the next constellation starts on this word\'s final star.';
  return `<h2 class="screen-title">Constellation Ignited — ${esc(r.word)}</h2>
  <div class="complete-grid">
    <div class="panel">${chartSvg({ stars: play.stars, path: play.path, goldIndex: play.goldIndex, hintIndex: -1, vowelHint: false, ignited: true, figureName: r.figure })}</div>
    <div class="panel">
      <div class="stars-row">${starRow}</div>
      <p class="fact">“${esc(r.fact)}”</p>
      <div class="breakdown">
        Word points: ${r.word.length} letters × ${RULES.pointsPerLetter} = <b>${r.score.base}</b><br>
        Chain multiplier: <b>x${r.multiplier}</b> → <b>${r.score.chained}</b><br>
        Starlight bonus: <b>+${r.score.starlightBonus}</b> (${r.starlightLeft} left)<br>
        Bonus words: ${r.bonusFound.length ? `<b>${r.bonusFound.map(esc).join(', ')}</b>` : 'none'} → <b>+${r.score.bonusPoints}</b>
        <div class="total">Constellation score: ${r.score.total}</div>
      </div>
      <p class="gold-note">${esc(chainLine)}</p>
      <p class="bonus-line">Atlas: ${t.charted}/${TOTAL} charted · ${t.stars}/${t.starsOf} stars · total score ${t.score}</p>
      <div class="controls">
        ${t.complete
          ? '<button class="btn primary" data-act="exhibition">Open the Completed Atlas</button>'
          : `<button class="btn primary" data-act="next">Next Constellation (${progress.current + 1}/${TOTAL})</button>`}
        <button class="btn" data-act="atlas">View Atlas</button>
        <button class="btn" data-act="replay">Replay This One</button>
      </div>
    </div>
  </div>`;
}

function atlasHtml() {
  const t = totals(progress, TOTAL);
  let cells = '';
  CONSTELLATIONS.forEach((c, i) => {
    const done = progress.done[i];
    const meta = done
      ? `${'★'.repeat(done.stars)}${'☆'.repeat(3 - done.stars)} · ${done.score} pts`
      : 'uncharted';
    cells += `<div class="atlas-cell ${done ? 'lit' : ''}"><div class="region-tag">${esc(regionOf(i))}</div>${miniFigureSvg(c, !!done)}
      <div class="name">${done ? esc(c.figure) : `Constellation ${i + 1}`}</div>
      <div class="meta">${done ? esc(c.word) + ' · ' : ''}${meta}</div></div>`;
  });
  return `<h2 class="screen-title">The Starspell Atlas</h2>
  <div class="atlas-totals">
    <div class="cell">Charted <b>${t.charted}/${TOTAL}</b></div>
    <div class="cell">Stars <b>${t.stars}/${t.starsOf}</b></div>
    <div class="cell">Bonus words <b>${t.bonusFound}</b></div>
    <div class="cell">Best chain <b>x${t.bestChain}</b></div>
    <div class="cell">Accuracy <b>${t.accuracy}%</b></div>
    <div class="cell">Score <b>${t.score}</b></div>
  </div>
  <div class="atlas-grid">${cells}</div>
  <div class="footer-row">
    ${t.complete ? '<button class="btn primary" data-act="exhibition">Completed Atlas Exhibition</button>' : `<button class="btn primary" data-act="play">Chart Constellation ${progress.current + 1}</button>`}
    <button class="btn" data-act="menu">Back to Menu</button>
  </div>`;
}

function exhibitionHtml() {
  const t = totals(progress, TOTAL);
  const figures = CONSTELLATIONS.map((c, i) => {
    const done = progress.done[i];
    return `<div class="atlas-cell lit">${miniFigureSvg(c, true)}<div class="name">${esc(c.figure)}</div><div class="meta">${esc(c.word)} · ${done ? done.score : 0} pts</div></div>`;
  }).join('');
  return `<div class="exhibition">
    <h1 class="title">THE ATLAS IS COMPLETE</h1>
    <p class="subtitle">All twenty constellations charted — the whole sky signs your name.</p>
    <div class="panel" style="margin:16px auto; max-width:760px">
      <p class="grand">Grand score <b>${t.score}</b><br>
      Stars earned <b>${t.stars}/${t.starsOf}</b> · Bonus words found <b>${t.bonusFound}</b><br>
      Best chain <b>x${t.bestChain}</b> · Spelling accuracy <b>${t.accuracy}%</b></p>
    </div>
    <div class="atlas-grid">${figures}</div>
    <div class="footer-row">
      <button class="btn primary" data-act="play">Chart Again for Better Stars</button>
      <button class="btn" data-act="menu">Back to Menu</button>
    </div>
  </div>`;
}

function render() {
  if (screen === 'menu') app.innerHTML = menuHtml();
  else if (screen === 'howto') app.innerHTML = howtoHtml();
  else if (screen === 'play') app.innerHTML = playHtml();
  else if (screen === 'complete') app.innerHTML = completeHtml();
  else if (screen === 'atlas') app.innerHTML = atlasHtml();
  else if (screen === 'exhibition') app.innerHTML = exhibitionHtml();
  app.querySelectorAll('[data-act]').forEach((el) => el.addEventListener('click', () => act(el.dataset.act)));
  app.querySelectorAll('.star-hit').forEach((el) => el.addEventListener('click', () => tapStar(Number(el.dataset.star))));
}

function act(name) {
  if (name === 'play') startConstellation(progress.current);
  else if (name === 'howto') { screen = 'howto'; render(); }
  else if (name === 'menu') { screen = 'menu'; render(); }
  else if (name === 'atlas') { screen = 'atlas'; render(); }
  else if (name === 'exhibition') { screen = 'exhibition'; render(); }
  else if (name === 'submit') submit();
  else if (name === 'undo') undo();
  else if (name === 'clear') clearPath();
  else if (name === 'hint-next') useHint('next');
  else if (name === 'hint-vowels') useHint('vowels');
  else if (name === 'hint-length') useHint('length');
  else if (name === 'refill') refill();
  else if (name === 'restart') restartConstellation();
  else if (name === 'next') startConstellation(progress.current);
  else if (name === 'replay') startConstellation(lastResult.index, { keepChain: false });
  else if (name === 'erase') { progress = eraseProgress(localStorage); screen = 'menu'; render(); }
}

document.addEventListener('keydown', (e) => {
  if (screen !== 'play') return;
  if (e.key === 'Enter') { e.preventDefault(); submit(); }
  else if (e.key === 'Backspace') { e.preventDefault(); undo(); }
  else if (e.key === 'Escape') clearPath();
  else if (/^[a-zA-Z]$/.test(e.key)) typeLetter(e.key);
});

// ---------- deterministic screenshot states ----------
function applyShot(shot) {
  if (shot === 'cover') {
    // Constellation 7 (ELDER) mid-spell: gold star lit, path half-drawn,
    // CHAIN x3 on the badge, starlight partly spent, clue card showing.
    progress = {
      ...progress,
      score: 1240, chainLength: 2, bestChain: 3, submits: 14, correctSubmits: 12,
      done: {
        0: { score: 190, stars: 3, bonus: ['COME'], multiplier: 1, chainLength: 1 },
        1: { score: 230, stars: 3, bonus: ['TRUE'], multiplier: 2, chainLength: 2 },
        2: { score: 210, stars: 2, bonus: [], multiplier: 3, chainLength: 3 },
        3: { score: 260, stars: 3, bonus: ['BEST'], multiplier: 2, chainLength: 2 },
        4: { score: 180, stars: 2, bonus: [], multiplier: 1, chainLength: 1 },
        5: { score: 170, stars: 2, bonus: [], multiplier: 2, chainLength: 2 },
      },
      current: 6,
    };
    startConstellation(6);
    play.starlight = 72;
    play.bonusFound = ['DEALT'];
    play.feedback = 'Bonus word DEALT found! +4 starlight. The constellation\'s word still waits.';
    play.feedbackKind = 'good';
    // Spell E-L-D from the gold star: path indices of word stars 0,1,2.
    play.path = [0, 1, 2];
    play.startedOnGold = true;
    render();
  } else if (shot === 'howto') {
    screen = 'howto';
    render();
  } else if (shot === 'complete') {
    progress = { ...progress, score: 940, chainLength: 2, bestChain: 3, submits: 9, correctSubmits: 8, done: { 0: { score: 190, stars: 3, bonus: ['COME'], multiplier: 1, chainLength: 1 }, 1: { score: 230, stars: 3, bonus: ['TRUE'], multiplier: 2, chainLength: 2 }, 2: { score: 210, stars: 2, bonus: [], multiplier: 3, chainLength: 3 } }, current: 3 };
    startConstellation(3);
    play.starlight = 78;
    play.bonusFound = ['BEST', 'TRAIL'];
    play.startedOnGold = true;
    play.path = [0, 1, 2, 3, 4, 5];
    ignite();
  } else if (shot === 'atlas') {
    const done = {};
    CONSTELLATIONS.forEach((c, i) => {
      if (i < 12) done[i] = { score: 170 + i * 12, stars: i % 3 === 2 ? 2 : 3, bonus: c.bonus.slice(0, i % 3), multiplier: Math.min(5, 1 + (i % 4)), chainLength: 1 + (i % 4) };
    });
    progress = { ...progress, score: 2680, bestChain: 5, chainLength: 3, submits: 31, correctSubmits: 27, done, current: 12 };
    screen = 'atlas';
    render();
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
else render();
