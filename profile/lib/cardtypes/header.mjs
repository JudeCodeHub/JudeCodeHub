import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, popKeyframes, popStyle, rippleDelay, round } from '../squares.mjs';
import { hashFloat } from '../color.mjs';
import { textCells } from '../pixelfont.mjs';

const WIDTH = 1280;
const HEIGHT = 420;

export async function renderHeader({ config, theme, avatarDataUri, variant }) {
  const text = `${config.name}${config.role}${config.location}`;
  const fontCSS = await embedFontFamily(text + 'JBM');

  // --- left: the real photo, untouched, just cropped to a rounded square ---
  const avSize = 344;
  const avX = 46;
  const avY = (HEIGHT - avSize) / 2;
  const avClip = `avclip${variant}`;

  const avatarBody = `
<defs><clipPath id="${avClip}"><rect x="${avX}" y="${avY}" width="${avSize}" height="${avSize}" rx="18"/></clipPath></defs>
<image href="${avatarDataUri}" x="${avX}" y="${avY}" width="${avSize}" height="${avSize}" clip-path="url(#${avClip})" preserveAspectRatio="xMidYMid slice"/>
`;

  // --- right: name spelled in squares over a contribution-graph noise field ---
  const { cells, cols, rows } = textCells(config.name);
  const rightX = avX + avSize + 54;
  const rightW = WIDTH - rightX - 46;
  const cell = Math.max(10, Math.min(26, Math.floor(rightW / cols), 30));
  const gridW = cell * cols;
  const gridH = cell * rows;
  const gridX = rightX;
  const gridY = 92;

  // noise field spans the same area, slightly wider
  const noiseCols = Math.ceil(gridW / cell);
  const noiseRows = Math.ceil((gridH + cell * 2) / cell);
  let noiseBody = '';
  for (let r = 0; r < noiseRows; r++) {
    for (let c = 0; c < noiseCols; c++) {
      const h = hashFloat(`${variant}-noise-${r}-${c}`);
      if (h < 0.4) continue;
      const shadeIdx = h < 0.7 ? 0 : 1;
      noiseBody += sq(gridX + c * cell, gridY - cell + r * cell, cell - 2, theme.squares[shadeIdx], {
        opacity: 0.55,
      });
    }
  }

  const litSet = new Set(cells.map((p) => `${p.col},${p.row}`));
  let nameBody = '';
  cells.forEach((p, i) => {
    const delay = rippleDelay(p.col, cols, 1200) + rippleDelay(p.row, rows, 300, 0);
    nameBody += sq(gridX + p.col * cell, gridY + p.row * cell, cell - 2, theme.squares[4], {
      cls: 'nm', delay,
    });
  });

  const roleY = gridY + gridH + 44;
  const locY = roleY + 30;

  const body = `
${avatarBody}
${noiseBody}
${nameBody}
<text x="${gridX}" y="${roleY}" font-size="19" class="text bold">${escapeXml(config.role)}</text>
<text x="${gridX}" y="${locY}" font-size="15" class="text-sec">${escapeXml(config.location)}</text>
`;

  const styleExtra = `
${popKeyframes({ name: 'nmPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'nm', duration: 11, keyframeName: 'nmPop' })}
`;

  return buildCard({
    width: WIDTH,
    height: HEIGHT,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — ${config.role}, ${config.location}`,
    corners: { tl: true, tr: true },
  });
}

export const HEADER_SIZE = { width: WIDTH, height: HEIGHT };
