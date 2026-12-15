import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { round, popKeyframes, popStyle } from '../squares.mjs';
import { iconMarkup } from '../icons.mjs';

const WIDTH = 290;
const HEIGHT = 100;

export async function renderLinkCard({ config, theme, link }) {
  const fontCSS = await embedFontFamily(link.label);
  const iconSize = 28;
  const iconX = 36;
  const textX = iconX + iconSize + 20;

  const body = `
<g class="pop" style="animation-delay:0ms">
  <g transform="translate(${iconX},${round(HEIGHT / 2 - iconSize / 2)})">${iconMarkup(link.icon, iconSize, theme.squares[4])}</g>
  <text x="${textX}" y="${round(HEIGHT / 2)}" font-size="16" class="text bold">${escapeXml(link.label)}</text>
</g>`;

  const styleExtra = `
${popKeyframes({ name: 'linkPop', buildEnd: 10, holdEnd: 76, clearEnd: 90 })}
${popStyle({ cls: 'pop', duration: 10, keyframeName: 'linkPop' })}
`;

  return buildCard({
    width: WIDTH,
    height: HEIGHT,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${link.label} — ${config.name}`,
    radius: 18,
  });
}

export const LINK_SIZE = { width: WIDTH, height: HEIGHT };
