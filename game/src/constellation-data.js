// The twenty chartable constellations of Starspell. Every word, figure,
// clue and fact here is original to this game. Words form a chain: each
// constellation's word begins with the letter the previous word ended on,
// which is what makes the gold chain star possible.
export const REGIONS = [
  'Dawn Shallows', 'Ember Vale', 'Storm Reach', 'Velvet Deep', 'Crown Expanse',
];

// pts: chart positions (0..100) of the word's stars, in spelling order.
// The figure is drawn through these points, so the spelling path and the
// constellation's picture are the same line.
export const CONSTELLATIONS = [
  { word: 'COMET', figure: 'Kessa the Far-Tail', category: 'Sky Visitor',
    clue: 'An icy traveller dragging a glowing tail.',
    extra: 'It returns on a schedule older than any calendar.',
    fact: "Sky-charters say Kessa's tail points home for lost sailors.",
    decoys: 'ASR', bonus: ['COME', 'CORE', 'STAR', 'COST'],
    pts: [[15,70],[30,58],[45,48],[62,40],[80,30]], decoyPts: [[24,84],[56,66],[70,58]] },
  { word: 'TURTLE', figure: 'Marrow the Slow Dome', category: 'Slow Creature',
    clue: 'It carries its house and outlives us all.',
    extra: 'Slow and steady wins its race.',
    fact: 'Marrow carries a garden of tiny moons on her shell.',
    decoys: 'AIN', bonus: ['TRUE', 'LATE', 'RAIN', 'TUNE'],
    pts: [[18,62],[30,45],[48,38],[66,42],[78,55],[84,68]], decoyPts: [[26,78],[52,64],[72,76]] },
  { word: 'EMBER', figure: 'Fenn the Last Spark', category: "Fire's Child",
    clue: 'A coal that refuses to go dark.',
    extra: 'Blow gently and it wakes.',
    fact: 'Fenn glows brightest on the coldest nights of the year.',
    decoys: 'AST', bonus: ['BEAM', 'BEAR', 'STAR', 'TEAM'],
    pts: [[25,75],[38,55],[50,68],[60,42],[74,60]], decoyPts: [[18,44],[64,78],[84,40]] },
  { word: 'RABBIT', figure: 'Pell the Long-Ear', category: 'Meadow Hopper',
    clue: 'Long ears, quick feet, endless appetite for clover.',
    extra: 'It thumps a warning with one hind foot.',
    fact: 'Pell hears wishes whispered three valleys away.',
    decoys: 'ESL', bonus: ['STABLE', 'TRAIL', 'LIBRA', 'BEST'],
    pts: [[30,78],[38,40],[52,30],[62,48],[58,72],[74,66]], decoyPts: [[18,58],[80,36],[44,86]] },
  { word: 'TEMPLE', figure: 'The Sunken Shrine', category: 'Sacred Place',
    clue: 'Stone steps climb to a quiet, holy roof.',
    extra: 'Candles burn there day and night.',
    fact: 'Its bell rings only when the sky is perfectly still.',
    decoys: 'ARS', bonus: ['MAPLE', 'SPEAR', 'PLATES', 'MASTER'],
    pts: [[18,72],[30,50],[50,34],[70,50],[82,72],[50,80]], decoyPts: [[36,68],[64,66],[50,54]] },
  { word: 'EAGLE', figure: 'Sorrel the High Wing', category: 'Sky Hunter',
    clue: 'Sharp eyes ride the highest wind.',
    extra: 'Its nest sits on the tallest cliff.',
    fact: 'Sorrel circles once for every storm she outruns.',
    decoys: 'RST', bonus: ['LARGE', 'GLARE', 'LEAST', 'STAGE'],
    pts: [[14,55],[32,38],[52,30],[72,38],[86,55]], decoyPts: [[26,70],[50,58],[74,68]] },
  { word: 'ELDER', figure: 'Grandmother Root', category: 'Ancient One',
    clue: 'The oldest voice in the grove.',
    extra: 'Everyone asks her before deciding.',
    fact: 'Her roots are said to hold the whole sky in place.',
    decoys: 'AST', bonus: ['LEAST', 'DEALT', 'STARED', 'LATER'],
    pts: [[50,82],[48,60],[34,44],[56,36],[70,50]], decoyPts: [[24,66],[78,68],[62,82]] },
  { word: 'RIVER', figure: 'The Silver Current', category: 'Waterway',
    clue: 'It runs to the sea without ever walking.',
    extra: 'Bridges leap over it; boats ride it.',
    fact: 'It flows uphill, carrying starlight to dry worlds.',
    decoys: 'AST', bonus: ['VISTA', 'STARE', 'ARRIVES', 'RARE'],
    pts: [[14,60],[30,42],[48,58],[66,40],[84,56]], decoyPts: [[22,78],[56,76],[80,74]] },
  { word: 'ROCKET', figure: 'Bram the Upstart', category: 'Sky Machine',
    clue: 'It rides fire to leave the ground behind.',
    extra: 'Three, two, one — hold on tight.',
    fact: 'Bram launched himself to prove the sky was reachable.',
    decoys: 'ASL', bonus: ['LOCKET', 'CASTLE', 'ROCKETS', 'SCALE'],
    pts: [[30,80],[42,58],[52,36],[64,22],[72,44],[66,70]], decoyPts: [[18,52],[84,64],[46,84]] },
  { word: 'TIGER', figure: 'Vex the Stripe-King', category: 'Wild Cat',
    clue: 'Stripes hide it in tall grass.',
    extra: 'Its roar shakes the jungle leaves.',
    fact: 'Each stripe is a river he once leapt in one bound.',
    decoys: 'ASL', bonus: ['TRAILS', 'LARGE', 'STARE', 'GRIT'],
    pts: [[20,62],[34,44],[52,36],[70,44],[82,60]], decoyPts: [[28,78],[52,62],[76,76]] },
  { word: 'RAINBOW', figure: 'The Sevenfold Arch', category: 'Sky Bow',
    clue: 'Rain and sun build it together.',
    extra: 'Seven colours bend across the sky.',
    fact: 'Walkers who cross it arrive younger than they left.',
    decoys: 'EST', bonus: ['BRAIN', 'BROWN', 'WORST', 'RAIN'],
    pts: [[14,72],[26,48],[42,34],[58,30],[74,38],[86,54],[88,72]], decoyPts: [[34,66],[58,56],[76,68]] },
  { word: 'WALNUT', figure: 'The Cracked Vault', category: 'Hard Seed',
    clue: 'A wrinkled treasure inside a green shell.',
    extra: 'Crack it open for the brain-shaped prize.',
    fact: 'Inside it sleeps a second, smaller sky.',
    decoys: 'ERS', bonus: ['RESULT', 'LATER', 'WASTE', 'TUNES'],
    pts: [[34,66],[30,46],[46,32],[64,36],[72,54],[58,70]], decoyPts: [[20,30],[80,30],[48,54]] },
  { word: 'THUNDER', figure: 'The Sky-Splitter', category: 'Storm Voice',
    clue: 'Lightning speaks, and this answers.',
    extra: 'Count the seconds to find the storm.',
    fact: 'Its crack is where rain learns to fall.',
    decoys: 'ASL', bonus: ['SLANTED', 'HUNTER', 'UNDER', 'SAND'],
    pts: [[56,14],[40,42],[54,44],[38,72],[58,74],[44,92],[66,60]], decoyPts: [[24,24],[80,30],[78,84]] },
  { word: 'RIBBON', figure: 'Lace of the Deep', category: 'Cloth Strip',
    clue: 'It ties a gift shut with a bow.',
    extra: 'Winners wear it; parcels wear it too.',
    fact: 'It ties two drifting worlds together, gently.',
    decoys: 'AES', bonus: ['BARON', 'BARONS', 'BORNE', 'BRAIN'],
    pts: [[20,58],[36,38],[54,48],[48,66],[66,72],[80,52]], decoyPts: [[28,76],[72,30],[60,84]] },
  { word: 'NEBULA', figure: 'The Dreaming Cloud', category: 'Star Cloud',
    clue: 'A fog where new suns are born.',
    extra: 'Telescopes find it glowing faintly.',
    fact: 'New stars are dreamed here before they are born.',
    decoys: 'RST', bonus: ['RESULT', 'BLAST', 'LUNAR', 'BUSTER'],
    pts: [[50,50],[36,38],[24,52],[36,68],[54,74],[70,60]], decoyPts: [[64,32],[82,44],[30,84]] },
  { word: 'ANCHOR', figure: 'The World-Holder', category: "Ship's Grip",
    clue: 'It holds a ship fast against the tide.',
    extra: 'Drop it, and the voyage pauses.',
    fact: 'Ships of the void moor here between voyages.',
    decoys: 'EST', bonus: ['SECTOR', 'CHART', 'STONE', 'COAST'],
    pts: [[50,18],[50,40],[34,56],[50,74],[66,56],[82,70]], decoyPts: [[28,30],[72,28],[62,84]] },
  { word: 'ROOSTER', figure: 'Corin the Dawn-Crier', category: 'Dawn Bird',
    clue: 'It announces morning before the sun does.',
    extra: 'Cock-a-doodle-doo at first light.',
    fact: 'Corin crows the sun up one minute earlier each spring.',
    decoys: 'ALN', bonus: ['ANTLERS', 'SOLAR', 'STORE', 'ALONE'],
    pts: [[26,66],[34,44],[48,30],[62,38],[74,28],[80,48],[70,66]], decoyPts: [[18,36],[52,58],[84,72]] },
  { word: 'RIDDLE', figure: 'The Question Mark', category: 'Puzzle',
    clue: 'A question that hides its own answer.',
    extra: 'The sphinx loved asking these.',
    fact: 'No one has answered it; that is why it shines.',
    decoys: 'AST', bonus: ['STARED', 'TRAILS', 'SADDLE', 'DIET'],
    pts: [[38,30],[56,22],[70,36],[58,52],[50,66],[50,82]], decoyPts: [[24,54],[78,62],[34,74]] },
  { word: 'ECLIPSE', figure: 'The Veiled Eye', category: 'Shadow Crossing',
    clue: 'The moon steps in front of the sun.',
    extra: 'Day turns to dusk for a few minutes.',
    fact: 'It blinks once a century, and tides hold their breath.',
    decoys: 'ART', bonus: ['CASTLE', 'PRICE', 'SPIRAL', 'REPLICA'],
    pts: [[66,18],[44,26],[32,46],[40,68],[60,80],[78,70],[84,48]], decoyPts: [[56,50],[24,74],[88,28]] },
  { word: 'EMBLEM', figure: 'The Atlas Seal', category: 'Badge',
    clue: 'A sign that stands for who you are.',
    extra: 'It flies on flags and shields.',
    fact: 'Chart it, and the whole sky signs your name.',
    decoys: 'ARS', bonus: ['MARBLE', 'BLAME', 'SEAL', 'RAMBLE'],
    pts: [[50,16],[72,26],[76,52],[62,76],[38,76],[24,52]], decoyPts: [[50,48],[30,28],[72,84]] },
];

export function regionOf(index) {
  return REGIONS[Math.min(4, Math.floor(index / 4))];
}

// Build the star list for a constellation: word stars first (in spelling
// order), then decoy stars. The first word star is the gold chain star
// whenever a chain is alive.
export function starsOf(c) {
  const stars = c.pts.map(([x, y], i) => ({ letter: c.word[i], x, y, wordIndex: i }));
  [...c.decoys].forEach((letter, i) => {
    const [x, y] = c.decoyPts[i];
    stars.push({ letter, x, y, wordIndex: -1 });
  });
  return stars;
}

export function spellableFrom(word, letters) {
  const pool = [...letters];
  for (const ch of word) {
    const at = pool.indexOf(ch);
    if (at < 0) return false;
    pool.splice(at, 1);
  }
  return true;
}
