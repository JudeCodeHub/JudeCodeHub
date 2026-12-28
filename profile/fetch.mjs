#!/usr/bin/env node
// Fetches real public GitHub data for the profile cards via the GraphQL API
// and writes it to profile/data/github.json. Never invents numbers: if there
// is no GITHUB_TOKEN, it prints a message and exits cleanly (render.mjs then
// falls back to clearly-labelled sample data).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

if (!token) {
  console.log('No GITHUB_TOKEN found in the environment — skipping live data fetch. ' +
    'render.mjs will use sample data instead.');
  process.exit(0);
}

const config = JSON.parse(await readFile(path.join(__dirname, 'config.json'), 'utf8'));
const login = config.username;

const query = `
query($login: String!) {
  user(login: $login) {
    name
    createdAt
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount weekday }
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        name
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: {
    Authorization: `bearer ${token}`,
    'Content-Type': 'application/json',
    'User-Agent': 'profile-card-generator',
  },
  body: JSON.stringify({ query, variables: { login } }),
});

if (!res.ok) {
  console.log(`GitHub GraphQL request failed (${res.status}) — skipping live data fetch.`);
  process.exit(0);
}

const json = await res.json();
if (json.errors) {
  console.log('GitHub GraphQL returned errors — skipping live data fetch:', JSON.stringify(json.errors));
  process.exit(0);
}

const user = json.data.user;

// contributionsCollection only ever covers one year at a time (defaulting to
// the trailing 12 months), so the calendar's totalContributions is NOT an
// all-time count. To get the real all-time total, ask once per account-year
// (createdAt's year through this year) and sum them, aliasing each year's
// range into one GraphQL request.
const createdYear = new Date(user.createdAt).getUTCFullYear();
const thisYear = new Date().getUTCFullYear();
let allTimeContributions = user.contributionsCollection.contributionCalendar.totalContributions;
if (createdYear < thisYear) {
  const now = new Date();
  const yearFields = [];
  for (let y = createdYear; y <= thisYear; y++) {
    const from = new Date(Date.UTC(y, 0, 1)).toISOString();
    const to = (y === thisYear ? now : new Date(Date.UTC(y + 1, 0, 1))).toISOString();
    yearFields.push(`y${y}: contributionsCollection(from: "${from}", to: "${to}") { contributionCalendar { totalContributions } }`);
  }
  const yearsQuery = `query($login: String!) { user(login: $login) { ${yearFields.join(' ')} } }`;
  const yearsRes = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-card-generator',
    },
    body: JSON.stringify({ query: yearsQuery, variables: { login } }),
  });
  if (yearsRes.ok) {
    const yearsJson = await yearsRes.json();
    if (!yearsJson.errors) {
      const yearsUser = yearsJson.data.user;
      allTimeContributions = Object.values(yearsUser)
        .reduce((sum, yc) => sum + yc.contributionCalendar.totalContributions, 0);
    }
  }
}

const repos = user.repositories.nodes;
const stars = repos.reduce((sum, r) => sum + r.stargazerCount, 0);

const languageTotals = new Map();
for (const repo of repos) {
  for (const edge of repo.languages.edges) {
    const key = edge.node.name;
    const prev = languageTotals.get(key) || { size: 0, color: edge.node.color };
    prev.size += edge.size;
    languageTotals.set(key, prev);
  }
}
const totalLangSize = [...languageTotals.values()].reduce((s, v) => s + v.size, 0) || 1;
const languages = [...languageTotals.entries()]
  .map(([name, v]) => ({ name, color: v.color, percent: (v.size / totalLangSize) * 100 }))
  .sort((a, b) => b.percent - a.percent);

// Flatten the calendar into a chronological list of { date, count } to let
// render.mjs compute current/longest streak itself.
const days = user.contributionsCollection.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .map((d) => ({ date: d.date, count: d.contributionCount }))
  .sort((a, b) => a.date.localeCompare(b.date));

const data = {
  fetchedAt: new Date().toISOString(),
  followers: user.followers.totalCount,
  totalContributions: allTimeContributions,
  commits: user.contributionsCollection.totalCommitContributions,
  pullRequests: user.contributionsCollection.totalPullRequestContributions,
  issues: user.contributionsCollection.totalIssueContributions,
  repos: user.repositories.totalCount,
  stars,
  languages,
  calendar: days,
};

await mkdir(path.join(__dirname, 'data'), { recursive: true });
await writeFile(path.join(__dirname, 'data', 'github.json'), JSON.stringify(data, null, 2));
console.log(`Wrote profile/data/github.json (${days.length} calendar days, ${languages.length} languages).`);
