function digitalDetox(logs) {
  if (!Array.isArray(logs)) return false;
  if (logs.length <= 1) return true; // Trivially satisfies both rules

  // 1) Parse timestamps safely and normalize
  // We will:
  // - use the "YYYY-MM-DD" part directly for the day counter
  // - parse the time into UTC milliseconds to do consistent 4-hour comparisons
  const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;

  function parseToUtcMs(s) {
    // s: "YYYY-MM-DD HH:mm:ss"
    const [datePart, timePart] = s.split(" ");
    if (!datePart || !timePart) throw new Error("Bad log format: " + s);

    const [Y, M, D] = datePart.split("-").map(Number);
    const [h, m, sec] = timePart.split(":").map(Number);
    // Use Date.UTC for reliable, timezone-agnostic comparisons
    return Date.UTC(Y, (M || 1) - 1, D || 1, h || 0, m || 0, sec || 0);
  }

  // 2) Build an array of { day: 'YYYY-MM-DD', t: <utc ms> }
  const items = logs.map((s) => {
    const day = s.slice(0, 10); // "YYYY-MM-DD"
    const t = parseToUtcMs(s);
    return { day, t };
  });

  // 3) Sort by time
  items.sort((a, b) => a.t - b.t);

  // 4) Check adjacent 4-hour gaps
  for (let i = 1; i < items.length; i++) {
    if (items[i].t - items[i - 1].t < FOUR_HOURS_MS) {
      return false; // Two logins within 4 hours → violates rule #1
    }
  }

  // 5) Check per-day counts
  const dayCounts = new Map();
  for (const { day } of items) {
    const c = (dayCounts.get(day) || 0) + 1;
    if (c > 2) return false; // More than 2 on the same day → violates rule #2
    dayCounts.set(day, c);
  }

  return true;
}
