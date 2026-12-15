import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, round, rippleDelay, popKeyframes, popStyle } from '../squares.mjs';

const WIDTH = 1280;
const HEIGHT = 200;

export async function renderFooter({ config, theme }) {
  const fontCSS = await embedFontFamily('$ git push origin mainEverything up-to-date' + config.username);

  const barX = 44;
  const barY = 104;
  const barW = WIDTH - 88;
  const n = 48;
  const cellW = (barW - (n - 1) * 4) / n;

  let bar = '';
  for (let i = 0; i < n; i++) {
    const delay = rippleDelay(i, n, 900);
    bar += sq(barX + i * (cellW + 4), barY, cellW, theme.squares[2 + (i % 3 === 0 ? 1 : 0)], { delay, rx: 3 });
  }

  const doneDelay = 2900;

  const body = `
<text x="${barX}" y="56" font-size="18" class="text-sec">$</text>
<text x="${barX + 22}" y="56" font-size="18" class="text bold">git push origin main</text>
${bar}
<g class="pop" style="animation-delay:${doneDelay}ms">
  <text x="${barX}" y="${barY + 46}" font-size="15" class="text-sec">Everything up-to-date</text>
</g>
`;

  const styleExtra = `
${popKeyframes({ name: 'barPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'sq', duration: 12, keyframeName: 'barPop' })}
${popKeyframes({ name: 'donePop', buildEnd: 3, holdEnd: 94, clearEnd: 98 })}
${popStyle({ cls: 'pop', duration: 12, keyframeName: 'donePop' })}
`;

  return buildCard({
    width: WIDTH,
    height: HEIGHT,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — git push origin main`,
    corners: { bl: true, br: true },
  });
}

export const FOOTER_SIZE = { width: WIDTH, height: HEIGHT };
