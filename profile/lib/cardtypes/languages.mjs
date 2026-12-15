import { buildCard, escapeXml, sampleBadge } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, round, rippleDelay, popKeyframes, popStyle, decoRow } from '../squares.mjs';

const WIDTH = 630;
const HEIGHT = 372;
const GRID = 10;
const CELL = 22;
const GAP = 3;

function allocateSquares(languages) {
  // Largest-remainder method so the 100 squares always sum exactly to 100.
  const raw = languages.map((l) => l.percent);
  const floors = raw.map(Math.floor);
  let used = floors.reduce((a, b) => a + b, 0);
  const remainders = raw.map((v, i) => ({ i, r: v - floors[i] })).sort((a, b) => b.r - a.r);
  let k = 0;
  while (used < 100 && k < remainders.length) {
    floors[remainders[k].i]++;
    used++;
    k++;
  }
  return floors;
}

export async function renderLanguages({ config, theme, data }) {
  const languages = data.languages.slice(0, 8);
  const counts = allocateSquares(languages);

  const gridX = 44;
  const gridY = 92;
  const fontCSS = await embedFontFamily(
    'LANGUAGESSAMPLEDATA' + languages.map((l) => l.name + Math.round(l.percent) + '%').join(''),
  );

  let body = `<text x="44" y="42" font-size="24" class="text bold">LANGUAGES</text>`;
  const decoEndX = WIDTH - 44 - (data.sample ? 118 + 16 : 0);
  body += decoRow(theme, { endX: decoEndX, n: 10 });
  if (data.sample) body += sampleBadge(theme, WIDTH - 44 - 118, 18);

  // build a flat sequence of which language owns each of the 100 cells
  const owner = [];
  counts.forEach((c, i) => { for (let n = 0; n < c; n++) owner.push(i); });
  while (owner.length < 100) owner.push(counts.length - 1);

  let idx = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const langIdx = owner[idx];
      const lang = languages[langIdx];
      const delay = rippleDelay(idx, 100, 1000);
      body += sq(gridX + c * (CELL + GAP), gridY + r * (CELL + GAP), CELL, lang.color, { delay });
      idx++;
    }
  }

  const legendX = gridX + GRID * (CELL + GAP) + 34;
  let legendY = gridY + 6;
  languages.forEach((l, i) => {
    const delay = rippleDelay(i, languages.length, 900);
    body += `<g class="sq" style="animation-delay:${round(delay)}ms">` +
      `<rect x="${legendX}" y="${legendY - 10}" width="14" height="14" rx="4" fill="${l.color}"/>` +
      `<text x="${legendX + 22}" y="${legendY - 2}" font-size="13" class="text">${escapeXml(l.name)}</text>` +
      `<text x="${WIDTH - 44}" y="${legendY - 2}" font-size="13" text-anchor="end" class="text-sec">${Math.round(l.percent)}%</text>` +
      `</g>`;
    legendY += 27;
  });

  const styleExtra = `
${popKeyframes({ name: 'langPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'sq', duration: 11, keyframeName: 'langPop' })}
`;

  return buildCard({
    width: WIDTH,
    height: HEIGHT,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — languages`,
    corners: {},
  });
}
