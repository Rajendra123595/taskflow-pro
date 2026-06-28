const ALLOWED_TASK_FIELDS = [
  'title',
  'description',
  'notes',
  'status',
  'priority',
  'category',
  'dueDate',
  'tags',
  'checklist',
  'attachments',
  'isFavorite',
  'isPinned',
  'isArchived',
  'pomodoroSessions',
];

const VALID_STATUS = ['pending', 'in-progress', 'review', 'completed'];
const VALID_PRIORITY = ['low', 'medium', 'high'];
const VALID_SORT = [
  'newest',
  'oldest',
  'due-date',
  'priority',
  'completion',
  'alphabetical',
  'completion-date',
  'updated-date',
  'pinned-first',
  'favorites-first',
];

const pickTaskFields = (body) => {
  const picked = {};
  for (const key of ALLOWED_TASK_FIELDS) {
    if (body[key] !== undefined) {
      picked[key] = body[key];
    }
  }
  return picked;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (page, limit, defaultLimit = 9) => {
  const parsedPage = parseInt(page, 10);
  const parsedLimit = parseInt(limit, 10);
  const pageNum = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limitNum = Number.isFinite(parsedLimit)
    ? Math.min(100, Math.max(1, parsedLimit))
    : defaultLimit;
  return { pageNum, limitNum, skip: (pageNum - 1) * limitNum };
};

const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const startOfWeek = (date = new Date()) => {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d;
};

module.exports = {
  ALLOWED_TASK_FIELDS,
  VALID_STATUS,
  VALID_PRIORITY,
  VALID_SORT,
  pickTaskFields,
  escapeRegex,
  parsePagination,
  startOfDay,
  endOfDay,
  addDays,
  startOfWeek,
};
