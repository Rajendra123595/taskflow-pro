const dayKey = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

export const computeStreak = (tasks) => {
  const completedDays = new Set(
    tasks
      .filter((t) => t.completedAt)
      .map((t) => dayKey(t.completedAt))
  );

  if (completedDays.size === 0) return { currentStreak: 0, longestStreak: 0 };

  const sortedDays = [...completedDays].sort();
  let longest = 1;
  let current = 0;
  let streak = 1;

  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = (curr - prev) / 86400000;
    if (diff === 1) {
      streak += 1;
      longest = Math.max(longest, streak);
    } else {
      streak = 1;
    }
  }

  const today = dayKey(new Date());
  const yesterday = dayKey(new Date(Date.now() - 86400000));

  if (completedDays.has(today)) {
    current = 1;
    let d = new Date();
    while (true) {
      d.setDate(d.getDate() - 1);
      const key = dayKey(d);
      if (completedDays.has(key)) current += 1;
      else break;
    }
  } else if (completedDays.has(yesterday)) {
    current = 1;
    let d = new Date(Date.now() - 86400000);
    while (true) {
      d.setDate(d.getDate() - 1);
      const key = dayKey(d);
      if (completedDays.has(key)) current += 1;
      else break;
    }
  }

  return { currentStreak: current, longestStreak: Math.max(longest, current) };
};

export const getHeatmapLevel = (count) => {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
};
