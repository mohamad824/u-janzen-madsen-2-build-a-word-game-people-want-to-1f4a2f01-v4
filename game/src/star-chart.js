// The star chart: one constellation's stars on the sky, the player's
// glowing spelling path, hint glows, and — once ignited — the figure
// drawn through the word stars with its name beneath.
const W = 640;
const H = 520;

function px(star) {
  return [40 + (star.x / 100) * (W - 80), 30 + (star.y / 100) * (H - 70)];
}

function starShape(cx, cy, r, fill, stroke) {
  // Four-point sparkle star, drawn as a path so it scales crisply.
  const k = r * 0.28;
  const d = `M${cx} ${cy - r} L${cx + k} ${cy - k} L${cx + r} ${cy} L${cx + k} ${cy + k} L${cx} ${cy + r} L${cx - k} ${cy + k} L${cx - r} ${cy} L${cx - k} ${cy - k} Z`;
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
}

export function chartSvg({ stars, path, goldIndex, hintIndex, vowelHint, ignited, figureName }) {
  const pts = stars.map(px);
  const wordPts = stars.filter((s) => s.wordIndex >= 0).sort((a, b) => a.wordIndex - b.wordIndex).map(px);
  let figure = '';
  if (ignited) {
    const line = wordPts.map(([x, y]) => `${x},${y}`).join(' ');
    const close = `${wordPts[wordPts.length - 1][0]},${wordPts[wordPts.length - 1][1]} ${wordPts[0][0]},${wordPts[0][1]}`;
    const cx = wordPts.reduce((n, p) => n + p[0], 0) / wordPts.length;
    const cy = wordPts.reduce((n, p) => n + p[1], 0) / wordPts.length;
    figure = `<polyline points="${line}" fill="none" stroke="#ffd97a" stroke-width="7" stroke-linejoin="round" opacity="0.3"/>
      <polyline points="${line}" fill="none" stroke="#ffe9a8" stroke-width="3" stroke-linejoin="round"/>
      <polyline points="${close}" fill="none" stroke="#ffd97a" stroke-width="2" stroke-dasharray="6 5" opacity="0.85"/>
      <circle cx="${cx}" cy="${cy}" r="4" fill="#fff3c4"/>
      <text x="${cx}" y="${H - 8}" text-anchor="middle" class="figure-name">${figureName}</text>`;
  }
  let pathLine = '';
  if (!ignited && path.length > 1) {
    const line = path.map((i) => `${pts[i][0]},${pts[i][1]}`).join(' ');
    pathLine = `<polyline points="${line}" fill="none" stroke="#7fd4ff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" opacity="0.28"/>
      <polyline points="${line}" fill="none" stroke="#bfe9ff" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  const starEls = stars.map((s, i) => {
    const [x, y] = pts[i];
    const inPath = path.includes(i);
    const isGold = i === goldIndex;
    const isHint = i === hintIndex;
    const vowelGlow = vowelHint && 'AEIOU'.includes(s.letter) && s.wordIndex >= 0;
    const r = isGold ? 32 : inPath ? 29 : 26;
    const fill = isGold ? '#ffd24d' : inPath ? '#9fdcff' : '#e8efff';
    const stroke = isGold ? '#fff3c4' : inPath ? '#dff4ff' : '#9db4e8';
    const glow = isHint || vowelGlow
      ? `<circle cx="${x}" cy="${y}" r="${r + 13}" fill="none" stroke="#ff9de2" stroke-width="3" opacity="0.9"><animate attributeName="r" values="${r + 9};${r + 16};${r + 9}" dur="1.2s" repeatCount="indefinite"/></circle>`
      : '';
    const halo = isGold ? `<circle cx="${x}" cy="${y}" r="${r + 10}" fill="#ffd24d" opacity="0.22"/>` : '';
    const order = inPath ? `<text x="${x + r - 2}" y="${y - r + 6}" class="star-order">${path.indexOf(i) + 1}</text>` : '';
    return `<g class="star-hit" data-star="${i}" role="button" aria-label="Star ${s.letter}">
      ${halo}${glow}${starShape(x, y, r, fill, stroke)}
      <circle cx="${x}" cy="${y}" r="34" fill="transparent"/>
      <text x="${x}" y="${y + 9}" text-anchor="middle" class="star-letter">${s.letter}</text>${order}</g>`;
  }).join('');
  return `<svg id="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Star chart">${figure}${pathLine}${starEls}</svg>`;
}
