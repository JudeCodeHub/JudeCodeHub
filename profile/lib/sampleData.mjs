import { hashFloat } from './color.mjs';

// Deterministic placeholder data used only when no GITHUB_TOKEN / fetched data
// is available. Cards built from this always carry a visible "Sample data" badge.
export function buildSampleData() {
  const today = new Date();
  const days = [];
  for (let i = 370; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    const weekday = d.getDay();
    const base = hashFloat(date);
    const weekdayBoost = weekday === 0 || weekday === 6 ? 0.55 : 1;
    // Carve out one clean ~9-day streak near the end so the streak card has something to highlight.
    const inStreak = i >= 14 && i <= 22;
    const active = inStreak || base < 0.62 * weekdayBoost;
    const count = active ? Math.max(1, Math.round(base * 9 * weekdayBoost)) : 0;
    days.push({ date, count });
  }

  const languages = [
    { name: 'TypeScript', color: '#3178c6' },
    { name: 'JavaScript', color: '#f1e05a' },
    { name: 'Python', color: '#3572A5' },
    { name: 'Java', color: '#b07219' },
    { name: 'HCL', color: '#844FBA' },
    { name: 'Shell', color: '#89e051' },
    { name: 'Dockerfile', color: '#384d54' },
    { name: 'Go', color: '#00ADD8' },
  ];
  const weights = [27, 21, 16, 13, 9, 6, 5, 3];
  const total = weights.reduce((a, b) => a + b, 0);
  const langData = languages.map((l, i) => ({ ...l, percent: (weights[i] / total) * 100 }));

  return {
    sample: true,
    followers: 42,
    totalContributions: days.reduce((s, d) => s + d.count, 0),
    commits: 612,
    pullRequests: 58,
    issues: 24,
    repos: 19,
    stars: 37,
    languages: langData,
    calendar: days,
  };
}
