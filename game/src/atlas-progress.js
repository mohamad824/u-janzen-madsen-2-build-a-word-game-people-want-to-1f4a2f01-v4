// Atlas progress: what survives between visits. Finished constellations
// are never lost by restarting; only an explicit "erase atlas" clears them.
const KEY = 'starspell-atlas-v1';

export function freshProgress() {
  return {
    done: {},          // index -> { score, stars, bonus: [words], multiplier }
    score: 0,
    bestChain: 1,
    chainLength: 0,    // chain carried into the next constellation
    submits: 0,
    correctSubmits: 0,
    current: 0,        // next constellation to chart
  };
}

export function loadProgress(storage) {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw);
    return { ...freshProgress(), ...parsed, done: parsed.done ?? {} };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(storage, progress) {
  try { storage.setItem(KEY, JSON.stringify(progress)); } catch { /* private mode: play on */ }
}

export function eraseProgress(storage) {
  try { storage.removeItem(KEY); } catch { /* nothing to erase */ }
  return freshProgress();
}

export function totals(progress, totalConstellations) {
  const entries = Object.values(progress.done);
  const charted = entries.length;
  const bonusFound = entries.reduce((n, e) => n + (e.bonus?.length ?? 0), 0);
  const stars = entries.reduce((n, e) => n + (e.stars ?? 0), 0);
  return {
    charted,
    of: totalConstellations,
    bonusFound,
    stars,
    starsOf: totalConstellations * 3,
    bestChain: progress.bestChain,
    score: progress.score,
    accuracy: progress.submits > 0
      ? Math.round((progress.correctSubmits / progress.submits) * 100)
      : 100,
    complete: charted >= totalConstellations,
  };
}

// Record an ignited constellation and advance the chart pointer to the
// first uncharted constellation, preserving everything already finished.
export function recordIgnition(progress, index, result, totalConstellations) {
  const done = { ...progress.done, [index]: result };
  let current = index + 1;
  while (current < totalConstellations && done[current]) current += 1;
  if (current >= totalConstellations) {
    current = 0;
    while (current < totalConstellations && done[current]) current += 1;
  }
  return {
    ...progress,
    done,
    score: progress.score + result.score,
    bestChain: Math.max(progress.bestChain, result.multiplier),
    chainLength: result.chainLength,
    current,
  };
}
