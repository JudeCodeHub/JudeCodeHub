import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.join(__dirname, '..', '..', 'node_modules', '@fontsource', 'jetbrains-mono', 'files');

const baseCache = new Map();

async function loadBase(weight) {
  const key = String(weight);
  if (!baseCache.has(key)) {
    const file = path.join(FONT_DIR, `jetbrains-mono-latin-${weight}-normal.woff2`);
    baseCache.set(key, await readFile(file));
  }
  return baseCache.get(key);
}

// Subsets JetBrains Mono down to only the characters actually used in `text`,
// and returns a ready-to-inline @font-face CSS block (base64 woff2).
export async function embedFont(text, { weight = 400, family = 'JBM' } = {}) {
  const chars = [...new Set(Array.from(text))].join('') || ' ';
  const base = await loadBase(weight);
  const subset = await subsetFont(base, chars, { targetFormat: 'woff2' });
  const b64 = subset.toString('base64');
  return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${b64}) format('woff2');font-weight:${weight};font-style:normal}`;
}

// Embeds both a regular and bold cut of the font for the given text and returns combined CSS.
export async function embedFontFamily(text, family = 'JBM') {
  const [regular, bold] = await Promise.all([
    embedFont(text, { weight: 400, family }),
    embedFont(text, { weight: 700, family: `${family}-Bold` }),
  ]);
  return regular + bold;
}
