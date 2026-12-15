import { buildCard, escapeXml, sampleBadge } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { round, decoRow, popKeyframes, popStyle } from '../squares.mjs';

const WIDTH = 630;
const HEIGHT = 372;
const BLOCK = 20;
const GAP_Y = 4;
const MAX_BLOCKS = 7;

export async function renderStats({ config, theme, data }) {
  const metrics = [
    { label: 'COMMITS', value: data.commits },
    { label: 'PRS', value: data.pullRequests },
    { label: 'ISSUES', value: data.issues },
    { label: 'STARS', value: data.stars },
    { label: 'REPOS', value: data.repos },
  ];

  const maxLog = Math.max(...metrics.map((m) => Math.log10(m.value + 1)), 0.0001);
  const towerW = 72;
  const gapX = (WIDTH - 2 * 44 - towerW * metrics.length) / (metrics.length - 1);
  const baseY = HEIGHT - 112;

  const fontCSS = await embedFontFamily(metrics.map((m) => m.label + m.value).join('') + 'STATSSAMPLEDATA');

  let body = `<text x="44" y="42" font-size="24" class="text bold">STATS</text>`;
  const decoEndX = WIDTH - 44 - (data.sample ? 118 + 16 : 0);
  body += decoRow(theme, { endX: decoEndX, n: 14 });
  if (data.sample) body += sampleBadge(theme, WIDTH - 44 - 118, 18);

  let globalIdx = 0;
  metrics.forEach((m, mi) => {
    const x = 44 + mi * (towerW + gapX);
    const logV = Math.log10(m.value + 1);
    const blocks = Math.max(1, Math.round((logV / maxLog) * MAX_BLOCKS));
    const shadeRamp = theme.squares;

    for (let b = 0; b < blocks; b++) {
      const y = baseY - (b + 1) * (BLOCK + GAP_Y);
      const shade = shadeRamp[Math.min(shadeRamp.length - 1, Math.floor((b / Math.max(1, blocks - 1)) * (shadeRamp.length - 1)))];
      const delay = globalIdx * 55;
      globalIdx++;
      body += `<rect class="blk" x="${round(x)}" y="${round(y)}" width="${towerW}" height="${BLOCK}" rx="5" fill="${shade}" style="animation-delay:${delay}ms"/>`;
    }

    const topY = baseY - blocks * (BLOCK + GAP_Y) - 14;
    body += `<g class="blk" style="animation-delay:${globalIdx * 55}ms">` +
      `<text x="${round(x + towerW / 2)}" y="${round(topY)}" font-size="22" text-anchor="middle" class="text bold">${m.value.toLocaleString()}</text>` +
      `</g>`;
    body += `<text x="${round(x + towerW / 2)}" y="${baseY + 20}" font-size="11" text-anchor="middle" class="text-sec">${m.label}</text>`;
  });

  const styleExtra = `
@keyframes drop{0%{opacity:0;transform:translateY(-36px)}4%{opacity:1;transform:translateY(0)}93%{opacity:1;transform:translateY(0)}97%{opacity:0;transform:translateY(-36px)}100%{opacity:0;transform:translateY(-36px)}}
.blk{opacity:0;transform-box:fill-box;transform-origin:center;animation:drop 12s cubic-bezier(.2,.8,.3,1) infinite backwards}
@media (prefers-reduced-motion:reduce){.blk{animation:none;opacity:1;transform:none}}
${popKeyframes({ name: 'decoPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'sq', duration: 10, keyframeName: 'decoPop' })}
`;

  return buildCard({
    width: WIDTH,
    height: HEIGHT,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — stats`,
    corners: {},
  });
}
