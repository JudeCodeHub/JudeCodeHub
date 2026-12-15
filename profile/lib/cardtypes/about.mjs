import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, popKeyframes, popStyle, round } from '../squares.mjs';
import { hashHex } from '../color.mjs';

const WIDTH = 1280;
const TOP_PAD = 56;
const ROW_GAP = 40;
const DESC_LINE_H = 20;
const DESC_MAX_CHARS = 108;

function wrap(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines;
}

export async function renderAbout({ config, theme }) {
  const commits = config.about;
  const wrapped = commits.map((c) => wrap(c.message, DESC_MAX_CHARS));
  const rowHeights = wrapped.map((lines) => 24 + lines.length * DESC_LINE_H + ROW_GAP);
  const rowStarts = [];
  let cursor = TOP_PAD;
  rowHeights.forEach((h) => { rowStarts.push(cursor); cursor += h; });
  const height = cursor + 16;

  const allText = commits.map((c) => c.message + c.date).join('') + 'HEAD -> main' + 'about.gitlog';
  const fontCSS = await embedFontFamily(allText);

  const graphX = 64;
  const textX = 108;
  const windowMs = 1800;

  let body = '';
  commits.forEach((c, i) => {
    const y = rowStarts[i];
    const delay = (i / Math.max(1, commits.length - 1)) * windowMs;
    const hash = hashHex(c.message + c.date, 7);

    // connecting graph segment above this node (down from the previous one)
    if (i > 0) {
      const gapH = y - rowStarts[i - 1];
      const segDelay = delay - windowMs / commits.length * 0.6;
      const segCount = Math.max(3, Math.round(gapH / 18));
      for (let s = 0; s < segCount; s++) {
        const sy = y - gapH + 10 + s * ((gapH - 20) / segCount);
        body += sq(graphX - 3, sy, 6, theme.squares[1], {
          cls: 'node', delay: Math.max(0, segDelay) + s * 40, opacity: 0.85,
        });
      }
    }

    body += sq(graphX - 8, y - 8, 16, theme.squares[3], { cls: 'node', delay });

    const headBadge = i === 0
      ? `<tspan class="bold" fill="${theme.squares[3]}"> (HEAD -&gt; main)</tspan>`
      : '';

    const descLines = wrapped[i];

    body += `<g class="node" style="animation-delay:${round(delay)}ms">` +
      `<text x="${textX}" y="${y + 1}" font-size="16"><tspan class="text-sec">${hash}</tspan>${headBadge}</text>` +
      descLines.map((line, li) => `<text x="${textX}" y="${y + 24 + li * DESC_LINE_H}" font-size="15" class="text">${escapeXml(line)}</text>`).join('') +
      `<text x="${WIDTH - 56}" y="${y + 1}" font-size="13" text-anchor="end" class="text-sec">${escapeXml(c.date)}</text>` +
      `</g>`;
  });

  const styleExtra = `
${popKeyframes({ name: 'logPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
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
