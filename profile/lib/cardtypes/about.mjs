import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, popKeyframes, popStyle, round } from '../squares.mjs';
import { hashHex } from '../color.mjs';

const WIDTH = 1280;
const ROW_H = 72;
const TOP_PAD = 56;

export async function renderAbout({ config, theme }) {
  const commits = config.about;
  const height = TOP_PAD + commits.length * ROW_H + 40;

  const allText = commits.map((c) => c.message + c.date).join('') + 'HEAD -> main' + 'about.gitlog';
  const fontCSS = await embedFontFamily(allText);

  const graphX = 64;
  const textX = 108;
  const windowMs = 7000;

  let body = '';
  commits.forEach((c, i) => {
    const y = TOP_PAD + i * ROW_H;
    const delay = (i / Math.max(1, commits.length - 1)) * windowMs;
    const hash = hashHex(c.message + c.date, 7);

    // connecting graph segment above this node (down from the previous one)
    if (i > 0) {
      const segDelay = delay - windowMs / commits.length * 0.6;
      for (let s = 0; s < 4; s++) {
        const sy = y - ROW_H + 10 + s * ((ROW_H - 20) / 4);
        body += sq(graphX - 3, sy, 6, theme.squares[1], {
          cls: 'node', delay: Math.max(0, segDelay) + s * 40, opacity: 0.85,
        });
      }
    }

    body += sq(graphX - 8, y - 8, 16, theme.squares[3], { cls: 'node', delay });

    const headBadge = i === 0
      ? `<tspan class="bold" fill="${theme.squares[3]}"> (HEAD -&gt; main)</tspan>`
      : '';

    const maxChars = 112;
    const display = c.message.length > maxChars ? c.message.slice(0, maxChars - 1) + '…' : c.message;

    body += `<g class="node" style="animation-delay:${round(delay)}ms">` +
      `<text x="${textX}" y="${y + 1}" font-size="16"><tspan class="text-sec">${hash}</tspan>${headBadge}</text>` +
      `<text x="${textX}" y="${y + 24}" font-size="15" class="text">${escapeXml(display)}</text>` +
      `<text x="${WIDTH - 56}" y="${y + 1}" font-size="13" text-anchor="end" class="text-sec">${escapeXml(c.date)}</text>` +
      `</g>`;
  });

  const styleExtra = `
${popKeyframes({ name: 'logPop', buildEnd: 8, holdEnd: 74, clearEnd: 90 })}
${popStyle({ cls: 'node', duration: 10, keyframeName: 'logPop' })}
`;

  return buildCard({
    width: WIDTH,
    height,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — git log --graph`,
  });
}
