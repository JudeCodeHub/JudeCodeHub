import * as simpleIcons from 'simple-icons';

// simple-icons keys are `si` + PascalCase(slug)
function toKey(slug) {
  return 'si' + slug[0].toUpperCase() + slug.slice(1);
}

// A handful of brands simple-icons no longer ships (trademark takedowns) get a
// small hand-drawn line icon instead, per spec: "draw a simple line icon".
const FALLBACKS = {
  java: {
    title: 'Java',
    hex: 'E1141A',
    draw: (size, color) => `
      <g fill="none" stroke="${color}" stroke-width="${size * 0.07}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${size * 0.22} ${size * 0.4} h${size * 0.4} v${size * 0.22} a${size * 0.2} ${size * 0.2} 0 0 1-${size * 0.2} ${size * 0.2} a${size * 0.2} ${size * 0.2} 0 0 1-${size * 0.2}-${size * 0.2}z"/>
        <path d="M${size * 0.62} ${size * 0.44} q${size * 0.18} 0 ${size * 0.18} ${size * 0.11} q0 ${size * 0.11}-${size * 0.18} ${size * 0.11}"/>
        <path d="M${size * 0.34} ${size * 0.14} q${size * 0.08}-${size * 0.08} 0-${size * 0.14}" stroke-width="${size * 0.055}"/>
        <path d="M${size * 0.46} ${size * 0.12} q${size * 0.08}-${size * 0.08} 0-${size * 0.14}" stroke-width="${size * 0.055}"/>
      </g>`,
  },
  amazonaws: {
    title: 'AWS',
    hex: 'E1141A',
    draw: (size, color) => `
      <g fill="none" stroke="${color}" stroke-width="${size * 0.08}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${size * 0.18} ${size * 0.58} a${size * 0.16} ${size * 0.16} 0 0 1 0-${size * 0.22} a${size * 0.2} ${size * 0.2} 0 0 1 ${size * 0.38}-${size * 0.08} a${size * 0.14} ${size * 0.14} 0 0 1 ${size * 0.2} ${size * 0.2} a${size * 0.15} ${size * 0.15} 0 0 1-${size * 0.04} ${size * 0.3} h-${size * 0.5} a${size * 0.16} ${size * 0.16} 0 0 1-${size * 0.04}-${size * 0.2}z"/>
        <path d="M${size * 0.3} ${size * 0.74} q${size * 0.2} ${size * 0.12} ${size * 0.4} 0"/>
      </g>`,
  },
  linkedin: {
    title: 'LinkedIn',
    hex: 'E1141A',
    draw: (size, color) => `
      <g fill="none" stroke="${color}" stroke-width="${size * 0.09}" stroke-linecap="round" stroke-linejoin="round">
        <rect x="${size * 0.12}" y="${size * 0.12}" width="${size * 0.76}" height="${size * 0.76}" rx="${size * 0.14}"/>
        <line x1="${size * 0.3}" y1="${size * 0.42}" x2="${size * 0.3}" y2="${size * 0.68}"/>
        <circle cx="${size * 0.3}" cy="${size * 0.3}" r="${size * 0.02}" fill="${color}"/>
        <path d="M${size * 0.46} ${size * 0.68} v-${size * 0.16} a${size * 0.1} ${size * 0.1} 0 0 1 ${size * 0.2} 0 v${size * 0.16}"/>
        <line x1="${size * 0.46}" y1="${size * 0.42}" x2="${size * 0.46}" y2="${size * 0.68}"/>
      </g>`,
  },
};

export function getIcon(slug) {
  const key = toKey(slug);
  const icon = simpleIcons[key];
  if (icon) return { title: icon.title, hex: icon.hex, path: icon.path };
  return FALLBACKS[slug] || null;
}

// Renders a square icon glyph centered in a `size`x`size` box using `color`.
export function iconMarkup(slug, size, color) {
  const key = toKey(slug);
  const icon = simpleIcons[key];
  if (icon) {
    const scale = size / 24;
    return `<g transform="scale(${round(scale)})"><path d="${icon.path}" fill="${color}"/></g>`;
  }
  const fb = FALLBACKS[slug];
  if (fb) return fb.draw(size, color);
  // generic fallback: a simple rounded square outline with a dot
  return `<g fill="none" stroke="${color}" stroke-width="${size * 0.08}"><rect x="${size * 0.15}" y="${size * 0.15}" width="${size * 0.7}" height="${size * 0.7}" rx="${size * 0.12}"/></g>`;
}

export function iconTitle(slug) {
  const icon = getIcon(slug);
  return icon ? icon.title : slug;
}

function round(n) {
  return Math.round(n * 1000) / 1000;
}
