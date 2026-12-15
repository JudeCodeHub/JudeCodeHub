import { buildCard, escapeXml, sampleBadge } from '../card.mjs';
import { embedFontFamily } from '../font.mjs';
import { sq, round, rippleDelay, popKeyframes, popStyle, decoRow } from '../squares.mjs';

const WIDTH = 1280;
const HEIGHT = 400;
const CELL = 13;
const GAP = 4;

function toWeeks(days) {
  const weeks = [];
  let week = new Array(7).fill(null);
  for (const d of days) {
    const dow = new Date(d.date + 'T00:00:00Z').getUTCDay();
    if (dow === 0 && week.some((x) => x)) {
      weeks.push(week);
      week = new Array(7).fill(null);
    }
    week[dow] = d;
  }
  weeks.push(week);
  return weeks;
}

function levelFor(count, max) {
  if (count === 0) return 0;
  const t = Math.min(1, count / Math.max(1, max));
  return 1 + Math.min(3, Math.floor(t * 4));
}

export async function renderStreak({ config, theme, data }) {
  const weeks = toWeeks(data.calendar);
  const maxCount = Math.max(1, ...data.calendar.map((d) => d.count));
  const longestSet = new Set(data.streaks.longest.days);

  const graphX = 44;
  const graphY = 80;
  const graphW = weeks.length * (CELL + GAP);

  const fontCSS = await embedFontFamily(
    'STREAKSAMPLEDATATOTALCONTRIBUTIONSCURRENTLONGEST' +
    String(data.totalContributions) + String(data.streaks.current.len) + String(data.streaks.longest.len) +
    String(data.streaks.current.start) + String(data.streaks.current.end) +
    String(data.streaks.longest.start) + String(data.streaks.longest.end),
  );

  let body = `<text x="44" y="42" font-size="24" class="text bold">STREAK</text>`;
  const decoEndX = WIDTH - 44 - (data.sample ? 118 + 16 : 0);
  body += decoRow(theme, { endX: decoEndX, n: 24 });
  if (data.sample) body += sampleBadge(theme, WIDTH - 44 - 118, 18);

  let dayIndex = 0;
  const totalDays = data.calendar.length;
  weeks.forEach((week, wi) => {
    week.forEach((d, dow) => {
      if (!d) return;
      const x = graphX + wi * (CELL + GAP);
      const y = graphY + dow * (CELL + GAP);
      const level = levelFor(d.count, maxCount);
      const color = level === 0 ? theme.border : theme.squares[level - 1];
      const delay = rippleDelay(dayIndex, totalDays, 1500);
      body += sq(x, y, CELL, color, { delay, rx: 3 });
      dayIndex++;
    });
  });

  // highlight the longest streak, one day at a time, on top of the base graph
  let hi = 0;
  const longestDelayWindow = 1000;
  weeks.forEach((week, wi) => {
    week.forEach((d, dow) => {
      if (!d || !longestSet.has(d.date)) return;
      const x = graphX + wi * (CELL + GAP);
      const y = graphY + dow * (CELL + GAP);
      const delay = rippleDelay(hi, Math.max(1, longestSet.size), longestDelayWindow) + 1200;
      hi++;
      body += `<rect class="hl" x="${round(x - 2)}" y="${round(y - 2)}" width="${CELL + 4}" height="${CELL + 4}" rx="4" fill="none" stroke="${theme.squares[4]}" stroke-width="2.5" style="animation-delay:${round(delay)}ms"/>`;
    });
  });

  const statsY = graphY + 7 * (CELL + GAP) + 50;
  const statBlocks = [
    ['TOTAL CONTRIBUTIONS', data.totalContributions.toLocaleString()],
    ['CURRENT STREAK', `${data.streaks.current.len} day${data.streaks.current.len === 1 ? '' : 's'}${data.streaks.current.start ? `  (${data.streaks.current.start} → ${data.streaks.current.end})` : ''}`],
    ['LONGEST STREAK', `${data.streaks.longest.len} day${data.streaks.longest.len === 1 ? '' : 's'}${data.streaks.longest.start ? `  (${data.streaks.longest.start} → ${data.streaks.longest.end})` : ''}`],
  ];
  const colW = (WIDTH - 88) / 3;
  statBlocks.forEach(([label, value], i) => {
    const x = 44 + i * colW;
    body += `<text x="${x}" y="${statsY}" font-size="12" letter-spacing="1" class="text-sec">${escapeXml(label)}</text>`;
    body += `<text x="${x}" y="${statsY + 28}" font-size="20" class="text bold">${escapeXml(value)}</text>`;
  });

  const styleExtra = `
${popKeyframes({ name: 'calPop', buildEnd: 3, holdEnd: 93, clearEnd: 97 })}
${popStyle({ cls: 'sq', duration: 13, keyframeName: 'calPop' })}
@keyframes hlPulse{0%{opacity:0}3%{opacity:1}93%{opacity:1}97%{opacity:0}100%{opacity:0}}
.hl{opacity:0;animation:hlPulse 13s ease-in-out infinite backwards}
@media (prefers-reduced-motion:reduce){.hl{animation:none;opacity:1}}
`;

  return buildCard({
    width: WIDTH,
    height: HEIGHT,
    theme,
    fontCSS,
    styleExtra,
    body,
    title: `${config.name} — contribution streak`,
  });
}
