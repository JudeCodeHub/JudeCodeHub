import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { round, rippleDelay, decoRow, popKeyframes, popStyle } from '../squares.mjs';
import { getIcon, iconMarkup } from '../icons.mjs';

const WIDTH = 1280;
const PER_ROW = 8;
const PAD = 40;
const GAP = 16;

export async function renderStack({ config, theme }) {
  const items = config.stack.map((slug) => ({ slug, title: getIcon(slug)?.title || slug }));
  const rows = Math.ceil(items.length / PER_ROW);
  const tileW = (WIDTH - PAD * 2 - GAP * (PER_ROW - 1)) / PER_ROW;
  const tileH = 112;
  const height = PAD * 2 + rows * tileH + (rows - 1) * GAP + 34;

  const allText = items.map((i) => i.title).join('') + 'STACK';
  const fontCSS = await embedFontFamily(allText);

  let body = `<text x="${PAD}" y="34" font-size="24" class="text bold">STACK</text>`;
  body += decoRow(theme, { endX: WIDTH - 44 });
  const windowMs = 900;

  items.forEach((item, i) => {
    const col = i % PER_ROW;
    const row = Math.floor(i / PER_ROW);
    const x = PAD + col * (tileW + GAP);
    const y = PAD + 44 + row * (tileH + GAP);
    const delay = rippleDelay(i, items.length, windowMs);
    const cx = x + tileW / 2;
    const cy = y + tileH / 2;

    body += `<g class="tile" style="animation-delay:${round(delay)}ms;transform-origin:${round(cx)}px ${round(cy)}px">` +
      `<rect x="${round(x)}" y="${round(y)}" width="${round(tileW)}" height="${round(tileH)}" rx="14" fill="none" stroke="${theme.border}" stroke-width="2"/>` +
      `<g transform="translate(${round(cx - 16)},${round(y + 18)})">${iconMarkup(item.slug, 32, theme.squares[4])}</g>` +
      `<text x="${round(cx)}" y="${round(y + tileH - 20)}" font-size="13" text-anchor="middle" class="text">${escapeXml(item.title)}</text>` +
      `</g>`;
  });

  const styleExtra = `
@keyframes flipIn{0%{opacity:0;transform:scaleX(0)}4%{opacity:1;transform:scaleX(1)}93%{opacity:1;transform:scaleX(1)}97%{opacity:0;transform:scaleX(0)}100%{opacity:0;transform:scaleX(0)}}
.tile{opacity:0;animation:flipIn 12s cubic-bezier(.2,.8,.3,1) infinite backwards}
@media (prefers-reduced-motion:reduce){.tile{animation:none;opacity:1}}
${popKeyframes({ name: 'decoPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'sq', duration: 10, keyframeName: 'decoPop' })}
`;

  return buildCard({
    width: WIDTH,
    height,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — stack`,
    corners: {},
  });
}
