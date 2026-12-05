// The night sky itself: a deep navy gradient, two depths of starfield,
// a soft milky-way band and a dark horizon silhouette. Generated once
// from a fixed seed so every visit (and every screenshot) sees the
// same sky. Kept deliberately flat in colour so renders stay light.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skySvg(width = 1280, height = 800) {
  const rnd = seeded(20261205);
  const far = [];
  const near = [];
  for (let i = 0; i < 85; i += 1) {
    far.push(`<circle cx="${(rnd() * width).toFixed(1)}" cy="${(rnd() * height * 0.86).toFixed(1)}" r="${(0.6 + rnd() * 0.9).toFixed(2)}" fill="#8fa8d8" opacity="${(0.25 + rnd() * 0.4).toFixed(2)}"/>`);
  }
  for (let i = 0; i < 36; i += 1) {
    const x = (rnd() * width).toFixed(1);
    const y = (rnd() * height * 0.82).toFixed(1);
    const r = (1.4 + rnd() * 1.3).toFixed(2);
    near.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#dbe7ff" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`);
    if (rnd() > 0.86) {
      near.push(`<path d="M${x} ${Number(y) - 7} L${x} ${Number(y) + 7} M${Number(x) - 7} ${y} L${Number(x) + 7} ${y}" stroke="#cfe0ff" stroke-width="1" opacity="0.5"/>`);
    }
  }
  // Milky-way band: a diagonal wash of clustered faint stars.
  const band = [];
  for (let i = 0; i < 64; i += 1) {
    const t = rnd();
    const x = width * (0.08 + t * 0.84);
    const y = height * (0.62 - t * 0.5) + (rnd() - 0.5) * 90;
    band.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.7 + rnd() * 1.6).toFixed(2)}" fill="#b9c9ee" opacity="${(0.18 + rnd() * 0.35).toFixed(2)}"/>`);
  }
  return `<svg class="sky" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#060b24"/><stop offset="0.55" stop-color="#0a1434"/><stop offset="1" stop-color="#12204d"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#eef3ff" stop-opacity="0.9"/><stop offset="0.35" stop-color="#c9d8f8" stop-opacity="0.28"/><stop offset="1" stop-color="#c9d8f8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#skyGrad)"/>
  <path d="M${width * 0.02} ${height * 0.78} L${width * 0.98} ${height * 0.06}" stroke="#aebfe8" stroke-width="120" stroke-linecap="round" opacity="0.07"/>
  ${band.join('')}
  ${far.join('')}
  ${near.join('')}
  <circle cx="${width * 0.885}" cy="${height * 0.14}" r="86" fill="url(#moonGlow)"/>
  <circle cx="${width * 0.885}" cy="${height * 0.14}" r="26" fill="#eef3ff"/>
  <circle cx="${width * 0.875}" cy="${height * 0.125}" r="5" fill="#d3def4"/>
  <circle cx="${width * 0.898}" cy="${height * 0.16}" r="3.5" fill="#d3def4"/>
  <path d="M0 ${height * 0.94} L${width * 0.16} ${height * 0.9} L${width * 0.3} ${height * 0.93} L${width * 0.47} ${height * 0.885} L${width * 0.62} ${height * 0.925} L${width * 0.78} ${height * 0.895} L${width} ${height * 0.935} L${width} ${height} L0 ${height} Z" fill="#04071a"/>
  <path d="M${width * 0.06} ${height * 0.925} l7 -22 l7 22 Z M${width * 0.55} ${height * 0.9} l8 -26 l8 26 Z M${width * 0.83} ${height * 0.915} l6 -18 l6 18 Z" fill="#04071a"/>
</svg>`;
}

// A tiny lit figure for the atlas: the constellation's own star points,
// shrunk into a 100x100 cell.
export function miniFigureSvg(constellation, lit) {
  const pts = constellation.pts;
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const close = `${pts[pts.length - 1][0]},${pts[pts.length - 1][1]} ${pts[0][0]},${pts[0][1]}`;
  const stroke = lit ? '#ffd97a' : '#33406e';
  const fill = lit ? '#fff3c4' : '#232f57';
  const dots = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${fill}"/>`).join('');
  return `<svg viewBox="0 0 100 100" class="mini-figure" aria-hidden="true"><polyline points="${line}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/><polyline points="${close}" fill="none" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.75"/>${dots}</svg>`;
}
