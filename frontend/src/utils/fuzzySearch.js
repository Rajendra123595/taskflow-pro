const normalize = (str) => (str || '').toLowerCase().trim();

export const fuzzyMatch = (query, text) => {
  const q = normalize(query);
  const t = normalize(text);
  if (!q) return true;
  if (t.includes(q)) return true;

  let qi = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++;
  }
  return qi === q.length;
};

export const searchTasks = (tasks, query) => {
  const q = normalize(query);
  if (!q) return [];

  return tasks
    .filter((task) => {
      if (fuzzyMatch(q, task.title)) return true;
      if (fuzzyMatch(q, task.description)) return true;
      if (fuzzyMatch(q, task.notes)) return true;
      if (fuzzyMatch(q, task.category)) return true;
      if (task.tags?.some((tag) => fuzzyMatch(q, tag.name))) return true;
      if (task.checklist?.some((item) => fuzzyMatch(q, item.text))) return true;
      return false;
    })
    .slice(0, 12);
};
