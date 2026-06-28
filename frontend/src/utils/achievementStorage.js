const STORAGE_KEY = 'taskflow_shown_achievements';

export const getShownAchievementIds = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

export const markAchievementsShown = (ids) => {
  if (!ids.length) return;
  const current = getShownAchievementIds() ?? new Set();
  ids.forEach((id) => current.add(id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...current]));
};

/** Seed storage on first visit so existing unlocks never replay notifications. */
export const seedShownAchievements = (earnedIds) => {
  if (localStorage.getItem(STORAGE_KEY) !== null) return false;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(earnedIds));
  return true;
};

export const hasAchievementStorage = () => localStorage.getItem(STORAGE_KEY) !== null;
