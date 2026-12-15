import { escapeXml } from './squares.mjs';

export { escapeXml };

export function buildCard({ width, height, theme, fontCSS, styleExtra = '', body, title, radius = 22 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${escapeXml(title)}</title>
<defs>
<clipPath id="clip"><rect width="${width}" height="${height}" rx="${radius}"/></clipPath>
<style>
${fontCSS}
svg{font-family:'JBM','JBM-Bold',monospace}
text{dominant-baseline:middle}
.bg{fill:${theme.bg}}
.border{fill:none;stroke:${theme.border};stroke-width:2}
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
<rect class="border" x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${radius}"/>
</svg>`;
}

export function sampleBadge(theme, x, y) {
  return `<g transform="translate(${x},${y})">` +
    `<rect width="118" height="24" rx="12" fill="${theme.border}"/>` +
    `<text x="59" y="13" text-anchor="middle" font-size="10" letter-spacing="1" class="text-sec bold">SAMPLE DATA</text>` +
    `</g>`;
}
