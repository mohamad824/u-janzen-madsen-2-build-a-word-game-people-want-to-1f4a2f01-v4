// The chain: each constellation begins at the previous one's final star.
// That shared star glows gold. Starting the spelling path on the gold
// star keeps the chain alive and grows the multiplier (x2..x5); starting
// anywhere else breaks it back to x1, and the game says so on screen.
export const MAX_MULTIPLIER = 5;

export function multiplierFor(chainLength) {
  return Math.min(MAX_MULTIPLIER, Math.max(1, chainLength));
}

// chainLength counts consecutive chained constellations including the
// current one once it is ignited from its gold star.
export function nextChain({ chainLength, startedOnGold, isFirst }) {
  if (isFirst) return { chainLength: 1, multiplier: 1, broke: false };
  if (startedOnGold) {
    const grown = chainLength + 1;
    return { chainLength: grown, multiplier: multiplierFor(grown), broke: false };
  }
  return { chainLength: 1, multiplier: 1, broke: chainLength > 1 };
}

export function chainBadge(multiplier) {
  return `CHAIN x${multiplier}`;
}
