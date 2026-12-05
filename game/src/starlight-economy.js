// Starlight economy: the single source of truth for every number the
// game shows. The how-to-play screen prints these same values.
export const RULES = {
  startStarlight: 100,
  wrongSubmitCost: 10,
  hintNextStar: 10,
  hintVowels: 15,
  hintLengthClue: 5,
  bonusWordGain: 4,
  refillPointCost: 150,
  refillTo: 100,
  pointsPerLetter: 10,
  bonusWordPoints: 20,
  starThresholds: [55, 30], // >=55 -> 3 stars, >=30 -> 2 stars, else 1
};

export function starsFor(starlightLeft) {
  if (starlightLeft >= RULES.starThresholds[0]) return 3;
  if (starlightLeft >= RULES.starThresholds[1]) return 2;
  return 1;
}

export function wordPoints(word) {
  return word.length * RULES.pointsPerLetter;
}

// Score for one ignited constellation: word points times the chain
// multiplier, plus the starlight left shining, plus bonus-word points.
export function constellationScore({ word, multiplier, starlightLeft, bonusFound }) {
  const base = wordPoints(word);
  const chained = base * multiplier;
  const starlightBonus = Math.max(0, starlightLeft);
  const bonusPoints = bonusFound * RULES.bonusWordPoints;
  return { base, chained, starlightBonus, bonusPoints, total: chained + starlightBonus + bonusPoints };
}

export function accuracyPercent(correctSubmits, totalSubmits) {
  if (totalSubmits <= 0) return 100;
  return Math.round((correctSubmits / totalSubmits) * 100);
}
