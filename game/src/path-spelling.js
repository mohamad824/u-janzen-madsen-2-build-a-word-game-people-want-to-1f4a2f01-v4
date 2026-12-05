// Path spelling: turning star taps and typed letters into a candidate
// word, and judging a submit against the target and the bonus list.
export function pathWord(stars, path) {
  return path.map((i) => stars[i].letter).join('');
}

// Pick the star a typed letter should light: the gold star first when it
// matches and the path is empty, then word stars in spelling order,
// then any unused matching star.
export function starForTypedLetter(stars, path, letter, goldIndex) {
  const used = new Set(path);
  const wanted = letter.toUpperCase();
  if (path.length === 0 && goldIndex >= 0 && stars[goldIndex].letter === wanted) return goldIndex;
  let best = -1;
  stars.forEach((s, i) => {
    if (used.has(i) || s.letter !== wanted) return;
    if (best < 0) { best = i; return; }
    const rank = (x) => (x.wordIndex >= 0 ? x.wordIndex : 100);
    if (rank(s) < rank(stars[best])) best = i;
  });
  return best;
}

export function judgeSubmit(spelled, constellation, foundBonus) {
  const word = spelled.toUpperCase();
  if (word === constellation.word) return { kind: 'target' };
  if (constellation.bonus.includes(word)) {
    return foundBonus.includes(word) ? { kind: 'bonus-repeat' } : { kind: 'bonus', word };
  }
  return { kind: 'wrong' };
}

// Named feedback for a wrong submit: what was spelled, what the sky
// needed, and the first place they part ways.
export function wrongFeedback(spelled, constellation) {
  const target = constellation.word;
  let part = 0;
  while (part < Math.min(spelled.length, target.length) && spelled[part] === target[part]) part += 1;
  const where = part >= target.length
    ? 'the word runs long'
    : `letter ${part + 1} should be ${target[part]}, not ${spelled[part] ?? 'nothing'}`;
  return `You spelled ${spelled || '(nothing)'} — the chart needs ${target.length} letters; ${where}.`;
}
