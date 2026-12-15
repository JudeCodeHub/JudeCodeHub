// days: chronologically sorted [{ date: 'YYYY-MM-DD', count: number }]
export function computeStreaks(days) {
  let longest = { len: 0, start: null, end: null };
  let run = 0;
  let runStart = null;
  let runDays = [];
  let longestDays = [];

  for (const d of days) {
    if (d.count > 0) {
      if (run === 0) runStart = d.date;
      run++;
      runDays.push(d.date);
      if (run > longest.len) {
        longest = { len: run, start: runStart, end: d.date };
        longestDays = [...runDays];
      }
    } else {
      run = 0;
      runDays = [];
    }
  }

  let currentLen = 0;
  let currentStart = null;
  let currentEnd = null;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      currentLen++;
      currentStart = days[i].date;
      if (!currentEnd) currentEnd = days[i].date;
    } else break;
  }

  return {
    longest: { ...longest, days: longestDays },
    current: { len: currentLen, start: currentStart, end: currentEnd },
  };
}
