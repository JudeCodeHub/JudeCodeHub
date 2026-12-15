import { buildCard, escapeXml } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, round, rippleDelay, popKeyframes, popStyle } from '../squares.mjs';

const FULL_W = 1280;
const HALF_W = 630;
const HEADING_H = 76;
const CARD_H = 260;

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

// Monospace font => justify by padding extra spaces between words so every
// line but the last reaches exactly maxChars characters wide.
function justify(line, maxChars) {
  const words = line.split(' ').filter(Boolean);
  if (words.length <= 1) return line;
  const letters = words.reduce((n, w) => n + w.length, 0);
  const gaps = words.length - 1;
  const totalSpaces = maxChars - letters;
  if (totalSpaces <= gaps) return line;
  const base = Math.floor(totalSpaces / gaps);
  let extra = totalSpaces - base * gaps;
  let out = words[0];
  for (let i = 1; i < words.length; i++) {
    const spaces = base + (i <= extra ? 1 : 0);
    out += ' '.repeat(spaces) + words[i];
  }
  return out;
}

export async function renderProjectsHeading({ config, theme }) {
  const fontCSS = await embedFontFamily('PROJECTS');
  const n = 24;
  let deco = '';
  for (let i = 0; i < n; i++) {
    const delay = rippleDelay(i, n, 900);
    deco += sq(FULL_W - 44 - (n - i) * 20, 34, 12, theme.squares[i % theme.squares.length], { delay });
  }
  const body = `<text x="36" y="56" font-size="24" class="text bold">PROJECTS</text>${deco}`;
  const styleExtra = `
${popKeyframes({ name: 'decoPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'sq', duration: 10, keyframeName: 'decoPop' })}
`;
  return buildCard({ width: FULL_W, height: HEADING_H, theme, fontCSS, styleExtra, body, title: `${config.name} — projects` });
}

export async function renderProjectCard({ config, theme, project }) {
  const descLines = wrap(project.description, 62).slice(0, 5);
  const fontCSS = await embedFontFamily(
    project.name + project.language + project.tags.join('') + descLines.join(''),
  );

  const pad = 36;
  let body = '';

  body += `<text class="fade text bold" style="animation-delay:0ms" x="${pad}" y="46" font-size="19">${escapeXml(project.name)}</text>`;

  descLines.forEach((line, i) => {
    const delay = rippleDelay(i, descLines.length, 900) + 200;
    const isLast = i === descLines.length - 1;
    const text = isLast ? line : justify(line, 62);
    body += `<text class="fade text-sec" xml:space="preserve" style="animation-delay:${round(delay)}ms" x="${pad}" y="${80 + i * 22}" font-size="14">${escapeXml(text)}</text>`;
  });

  // language + tags all sit in one consistent row of pill badges
  const tagRowY = 80 + descLines.length * 22 + 36;
  let tagX = pad;

  const langW = project.language.length * 7.5 + 24;
  body += `<g class="pop" style="animation-delay:300ms">` +
    `<rect x="${round(tagX)}" y="${tagRowY - 16}" width="${round(langW)}" height="26" rx="7" fill="${theme.border}"/>` +
    `<text x="${round(tagX + langW / 2)}" y="${tagRowY - 2}" font-size="12" text-anchor="middle" class="text-sec">${escapeXml(project.language)}</text>` +
    `</g>`;
  tagX += langW + 10;

  project.tags.forEach((tag, i) => {
    const w = tag.length * 7.5 + 24;
    const delay = 500 + i * 160;
    body += `<g class="pop" style="animation-delay:${delay}ms">` +
      `<rect x="${round(tagX)}" y="${tagRowY - 16}" width="${round(w)}" height="26" rx="7" fill="${theme.border}"/>` +
      `<text x="${round(tagX + w / 2)}" y="${tagRowY - 2}" font-size="12" text-anchor="middle" class="text-sec">${escapeXml(tag)}</text>` +
      `</g>`;
    tagX += w + 10;
  });

  const styleExtra = `
${popKeyframes({ name: 'projPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'pop', duration: 11, keyframeName: 'projPop' })}
@keyframes projFade{0%{opacity:0}3%{opacity:1}93%{opacity:1}97%{opacity:0}100%{opacity:0}}
.fade{opacity:0;animation:projFade 11s cubic-bezier(.2,.8,.3,1) infinite backwards}
@media (prefers-reduced-motion:reduce){.fade{animation:none;opacity:1}}
`;

  return buildCard({
    width: HALF_W,
    height: CARD_H,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${project.name} — ${project.description}`,
  });
}

export const PROJECTS_SIZES = { headingHeight: HEADING_H, cardWidth: HALF_W, cardHeight: CARD_H, fullWidth: FULL_W };
