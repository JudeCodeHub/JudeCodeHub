export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = h.length === 3
    ? h.split('').map((c) => c + c).join('')
    : h;
  const num = parseInt(n, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

export function lerpColor(a, b, t) {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  return rgbToHex(ra.map((v, i) => v + (rb[i] - v) * t));
}

// Build a ramp of `steps` colors across a list of hex stops (evenly spaced).
export function ramp(stops, steps) {
  if (steps <= 1) return [stops[0]];
  const out = [];
  const segments = stops.length - 1;
  for (let i = 0; i < steps; i++) {
    const t = (i / (steps - 1)) * segments;
    const seg = Math.min(Math.floor(t), segments - 1);
    const localT = t - seg;
    out.push(lerpColor(stops[seg], stops[seg + 1], localT));
  }
  return out;
}

// Simple deterministic string hash -> 0..1 float
export function hashFloat(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

export function hashHex(str, len = 7) {
  let h1 = 2166136261;
  let h2 = 33554467;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  const combined = ((h1 >>> 0).toString(16) + (h2 >>> 0).toString(16)).padEnd(len, '0');
  return combined.slice(0, len);
}
