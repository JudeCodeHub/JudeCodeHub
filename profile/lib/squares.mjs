// Shared helpers for building square/grid based SVG content with CSS-only loop animation.

export function sq(x, y, size, fill, { rx = Math.max(1, size * 0.22), delay = 0, cls = 'sq', opacity = 1, extra = '' } = {}) {
  const style = delay ? ` style="animation-delay:${Math.round(delay)}ms"` : '';
  return `<rect class="${cls}" x="${round(x)}" y="${round(y)}" width="${round(size)}" height="${round(size)}" rx="${round(rx)}" fill="${fill}" opacity="${opacity}"${style}${extra ? ` ${extra}` : ''}/>`;
}

export function round(n) {
  return Math.round(n * 100) / 100;
}

// One shared keyframes definition used by every popping square/element in a card.
export function popKeyframes({ name = 'popIn', buildEnd = 3, holdEnd = 93, clearEnd = 97 } = {}) {
  return `@keyframes ${name}{0%{opacity:0;transform:scale(.35)}${buildEnd}%{opacity:1;transform:scale(1)}${holdEnd}%{opacity:1;transform:scale(1)}${clearEnd}%{opacity:0;transform:scale(.35)}100%{opacity:0;transform:scale(.35)}}`;
}

// Base CSS class driving the pop animation + reduced-motion fallback.
export function popStyle({ cls = 'sq', duration = 12, keyframeName = 'popIn', easing = 'cubic-bezier(.2,.8,.3,1)' } = {}) {
  return `.${cls}{opacity:0;transform-box:fill-box;transform-origin:center;animation:${keyframeName} ${duration}s ${easing} infinite backwards}` +
    `@media (prefers-reduced-motion:reduce){.${cls}{animation:none;opacity:1;transform:none}}`;
}

// Evenly-ish distributed delay for index i of n across a build window (ms), with slight jitter via hash.
export function rippleDelay(i, n, windowMs = 900, jitter = 0) {
  const base = n <= 1 ? 0 : (i / (n - 1)) * windowMs;
  return base + jitter;
}

// A row of small ripple-animated squares ending at endX, used as a decorative
// flourish next to a card's section heading (matches the Projects heading style).
export function decoRow(theme, { endX, n = 24, y = 34, size = 12, pitch = 20, windowMs = 900 } = {}) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const delay = rippleDelay(i, n, windowMs);
    out += sq(endX - (n - i) * pitch, y, size, theme.squares[i % theme.squares.length], { delay });
  }
  return out;
}

export function escapeXml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  }[c]));
}
