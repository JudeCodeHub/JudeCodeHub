#!/usr/bin/env node
// Renders every profile card, light and dark, into profile/cards/, then
// writes README.md referencing them with <picture>/prefers-color-scheme.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { buildAvatarImageDataUri } from './lib/avatar.mjs';
import { computeStreaks } from './lib/streak.mjs';
import { buildSampleData } from './lib/sampleData.mjs';
import { renderHeader } from './lib/cardtypes/header.mjs';
import { renderAbout } from './lib/cardtypes/about.mjs';
import { renderStack } from './lib/cardtypes/stack.mjs';
import { renderStats } from './lib/cardtypes/stats.mjs';
import { renderLanguages } from './lib/cardtypes/languages.mjs';
import { renderStreak } from './lib/cardtypes/streak.mjs';
import { renderProjectsHeading, renderProjectCard } from './lib/cardtypes/projects.mjs';
import { renderLinkCard } from './lib/cardtypes/links.mjs';
import { renderFooter } from './lib/cardtypes/footer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const CARDS_DIR = path.join(__dirname, 'cards');

async function fileExists(p) {
  try { await access(p); return true; } catch { return false; }
}

function assertValidSvg(svg, name) {
  if (!svg.trim().startsWith('<svg')) throw new Error(`${name}: does not start with <svg`);
  const opens = (svg.match(/<svg[ >]/g) || []).length;
  const closes = (svg.match(/<\/svg>/g) || []).length;
  if (opens !== 1 || closes !== 1) throw new Error(`${name}: malformed <svg> tag count (${opens}/${closes})`);
  // crude but effective: every opening tag not self-closed must have a matching close
  const tagRe = /<\/?([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  const attrRe = /([a-zA-Z_:][\w:.-]*)\s*=\s*"/g;
  const stack = [];
  let m;
  while ((m = tagRe.exec(svg))) {
    const [full, tag, attrsStr, selfClose] = m;
    if (!full.startsWith('</')) {
      const seen = new Set();
      let am;
      attrRe.lastIndex = 0;
      while ((am = attrRe.exec(attrsStr))) {
        if (seen.has(am[1])) throw new Error(`${name}: duplicate attribute "${am[1]}" on <${tag}>`);
        seen.add(am[1]);
      }
    }
    if (full.startsWith('<!')) continue;
    if (full.startsWith('</')) {
      const top = stack.pop();
      if (top !== tag) throw new Error(`${name}: mismatched closing tag </${tag}>, expected </${top}>`);
    } else if (!selfClose && !full.endsWith('/>')) {
      stack.push(tag);
    }
  }
  if (stack.length) throw new Error(`${name}: unclosed tag(s): ${stack.join(', ')}`);
}

async function writeSvg(name, svg) {
  assertValidSvg(svg, name);
  await writeFile(path.join(CARDS_DIR, name), svg, 'utf8');
}

async function main() {
  const config = JSON.parse(await readFile(path.join(__dirname, 'config.json'), 'utf8'));
  const dataPath = path.join(__dirname, 'data', 'github.json');
  let data;
  if (await fileExists(dataPath)) {
    data = JSON.parse(await readFile(dataPath, 'utf8'));
    data.sample = false;
  } else {
    console.log('No fetched data found — rendering with sample data.');
    data = buildSampleData();
  }
  data.streaks = computeStreaks(data.calendar);

  await mkdir(CARDS_DIR, { recursive: true });

  const avatarPath = path.join(ROOT, config.avatarFile || 'avatar.jpg');
  const avatarDataUri = await buildAvatarImageDataUri(avatarPath, { size: 600 });

  const themes = { light: config.colors.light, dark: config.colors.dark };

  for (const [variant, theme] of Object.entries(themes)) {
    await writeSvg(`header-${variant}.svg`, await renderHeader({ config, theme, avatarDataUri, variant }));
    await writeSvg(`about-${variant}.svg`, await renderAbout({ config, theme }));
    await writeSvg(`stack-${variant}.svg`, await renderStack({ config, theme }));
    await writeSvg(`stats-${variant}.svg`, await renderStats({ config, theme, data }));
    await writeSvg(`languages-${variant}.svg`, await renderLanguages({ config, theme, data }));
    await writeSvg(`streak-${variant}.svg`, await renderStreak({ config, theme, data }));
    await writeSvg(`projects-heading-${variant}.svg`, await renderProjectsHeading({ config, theme }));
    for (let i = 0; i < config.projects.length; i++) {
      const svg = await renderProjectCard({ config, theme, project: config.projects[i] });
      await writeSvg(`project-${i}-${variant}.svg`, svg);
    }
    for (let i = 0; i < config.links.length; i++) {
      const svg = await renderLinkCard({ config, theme, link: config.links[i] });
      await writeSvg(`link-${i}-${variant}.svg`, svg);
    }
    await writeSvg(`footer-${variant}.svg`, await renderFooter({ config, theme }));
  }

  await writeReadme(config);
  console.log('Rendered all cards into profile/cards/ and wrote README.md.');
}

// Light-mode only: a plain <img>, no <picture>/<source> dark-mode switching.
// align="left" floats the image out of the normal inline flow, so it carries
// no line-height/descender gap underneath it — GitHub strips style="" from
// our HTML entirely, so this (plain, pre-CSS era) attribute is what survives.
function imgRaw(name, alt, widthPercent) {
  return `<img align="left" src="profile/cards/${name}-light.svg" alt="${alt}" width="${widthPercent}%">`;
}

// A bare <img> gets auto-wrapped by GitHub in its own special "view raw
// file" link, and that auto-generated link renders as a forced block,
// breaking side-by-side floats — an author-provided anchor to the same
// target avoids that. Only for images that aren't already inside our own
// <a> (project/link cards supply their own and use imgRaw directly).
function img(name, alt, widthPercent) {
  const src = `profile/cards/${name}-light.svg`;
  return `<a href="${src}">${imgRaw(name, alt, widthPercent)}</a>`;
}

// Every section's floated image(s) are followed by <br clear="all">, which
// forces the next row to start below them with zero gap. No style attribute
// is used anywhere here because GitHub's README sanitizer strips it.
function row(contentHtml) {
  return `${contentHtml}<br clear="all">`;
}

async function writeReadme(config) {
  const header = img('header', `${config.name} — ${config.role}, ${config.location}`, 100);
  const about = img('about', `${config.name} — recent activity`, 100);
  const stack = img('stack', `${config.name} — tech stack`, 100);
  const stats = img('stats', `${config.name} — GitHub stats`, 50);
  const languages = img('languages', `${config.name} — top languages`, 50);
  const streak = img('streak', `${config.name} — contribution streak`, 100);
  const projectsHeading = img('projects-heading', 'Projects', 100);

  const projectCards = config.projects.map((p, i) =>
    `<a href="${p.repo}" target="_blank" rel="noopener noreferrer">${imgRaw(`project-${i}`, `${p.name} — ${p.description}`, 50)}</a>`).join('');

  const linkCards = config.links.map((l, i) =>
    `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${imgRaw(`link-${i}`, l.label, 25)}</a>`).join('');

  const footer = img('footer', 'git push origin main', 100);

  // left-aligned, not centered: every row's leftover width (if any) trails on
  // the right, so every row starts flush at the exact same left edge.
  const readme = `<div align="left">` +
    row(header) +
    row(about) +
    row(stack) +
    row(stats + languages) +
    row(streak) +
    row(projectsHeading) +
    row(projectCards) +
    row(linkCards) +
    row(footer) +
    `</div>\n`;

  await writeFile(path.join(ROOT, 'README.md'), readme, 'utf8');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
