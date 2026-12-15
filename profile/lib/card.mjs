import { escapeXml } from './squares.mjs';

export { escapeXml };

// A rect path that is only rounded on the corners named true in `corners`;
// cards sit flush against each other with zero gap, so only the few corners
// on the true outside edge of the whole composed page (header's top, the
// footer's bottom) should ever be rounded — every other corner, including
// where cards touch side-by-side, must be perfectly square or a diamond
// sliver of background shows through at the seam.
function roundedRectPath(w, h, r, { tl = false, tr = false, br = false, bl = false } = {}) {
  const rtl = tl ? r : 0;
  const rtr = tr ? r : 0;
  const rbr = br ? r : 0;
  const rbl = bl ? r : 0;
  return [
    `M ${rtl} 0`,
    `L ${w - rtr} 0`,
    rtr ? `A ${rtr} ${rtr} 0 0 1 ${w} ${rtr}` : '',
    `L ${w} ${h - rbr}`,
    rbr ? `A ${rbr} ${rbr} 0 0 1 ${w - rbr} ${h}` : '',
    `L ${rbl} ${h}`,
    rbl ? `A ${rbl} ${rbl} 0 0 1 0 ${h - rbl}` : '',
    `L 0 ${rtl}`,
    rtl ? `A ${rtl} ${rtl} 0 0 1 ${rtl} 0` : '',
    'Z',
  ].filter(Boolean).join(' ');
}

export function buildCard({ width, height, theme, fontCSS, styleExtra = '', body, title, radius = 22, corners = {} }) {
  const path = roundedRectPath(width, height, radius, corners);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${escapeXml(title)}</title>
<defs>
<clipPath id="clip"><path d="${path}"/></clipPath>
<style>
${fontCSS}
svg{font-family:'JBM','JBM-Bold',monospace}
text{dominant-baseline:middle}
.bg{fill:${theme.bg}}
.text{fill:${theme.text}}
.text-sec{fill:${theme.textSecondary}}
.bold{font-family:'JBM-Bold',monospace;font-weight:700}
${styleExtra}
</style>
</defs>
<g clip-path="url(#clip)">
<rect class="bg" width="${width}" height="${height}"/>
${body}
</g>
</svg>`;
}

export function sampleBadge(theme, x, y) {
  return `<g transform="translate(${x},${y})">` +
    `<rect width="118" height="24" rx="12" fill="${theme.border}"/>` +
    `<text x="59" y="13" text-anchor="middle" font-size="10" letter-spacing="1" class="text-sec bold">SAMPLE DATA</text>` +
    `</g>`;
}
