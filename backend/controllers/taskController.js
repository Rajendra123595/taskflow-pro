const Task = require('../models/Task');
const { sendPaginated, sendSuccess } = require('../utils/apiResponse');
const { ACTIVITY_TYPES, buildActivityEntry, detectChanges } = require('../utils/activityLogger');
const {
  pickTaskFields,
  escapeRegex,
  parsePagination,
  VALID_STATUS,
  VALID_PRIORITY,
  VALID_SORT,
  startOfDay,
  endOfDay,
  addDays,
  startOfWeek,
} = require('../utils/sanitize');

const buildSortStage = (sortBy) => {
  switch (sortBy) {
    case 'oldest':
      return { createdAt: 1 };
    case 'due-date':
      return { dueDate: 1, createdAt: -1 };
    case 'priority':
      return { priorityOrder: -1, createdAt: -1 };
    case 'completion':
    case 'completion-date':
      return { statusOrder: 1, completedAt: -1 };
    case 'alphabetical':
      return { title: 1 };
    case 'updated-date':
      return { updatedAt: -1 };
    case 'pinned-first':
      return { isPinned: -1, createdAt: -1 };
    case 'favorites-first':
      return { isFavorite: -1, createdAt: -1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
};

const needsAggregation = (sortBy) =>
  ['priority', 'completion', 'completion-date'].includes(sortBy);

const buildFilter = (query) => {
  const {
    search,
    status,
    priority,
    category,
    tag,
    archived,
    favorite,
    pinned,
    dueToday,
    dueTomorrow,
    overdue,
    completedToday,
    completedThisWeek,
  } = query;

  const filter = {};
  const now = startOfDay();
  const tomorrow = startOfDay(addDays(now, 1));
  const dayAfterTomorrow = startOfDay(addDays(now, 2));

  if (archived === 'true') {
    filter.isArchived = true;
  } else {
    filter.isArchived = { $ne: true };
  }

  if (search && typeof search === 'string') {
    const trimmed = search.trim().slice(0, 100);
    if (trimmed) {
      const safe = escapeRegex(trimmed);
      filter.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { notes: { $regex: safe, $options: 'i' } },
        { 'tags.name': { $regex: safe, $options: 'i' } },
      ];
    }
  }

  if (status && VALID_STATUS.includes(status)) filter.status = status;
  if (priority && VALID_PRIORITY.includes(priority)) filter.priority = priority;
  if (category && typeof category === 'string') filter.category = category.trim().slice(0, 50);
  if (tag && typeof tag === 'string') filter['tags.name'] = tag.trim();
  if (favorite === 'true') filter.isFavorite = true;
  if (pinned === 'true') filter.isPinned = true;

  if (dueToday === 'true') {
    filter.dueDate = { $gte: now, $lte: endOfDay(now) };
    filter.status = { $ne: 'completed' };
  }
  if (dueTomorrow === 'true') {
    filter.dueDate = { $gte: tomorrow, $lt: dayAfterTomorrow };
    filter.status = { $ne: 'completed' };
  }
  if (overdue === 'true') {
    filter.dueDate = { $lt: now, $ne: null };
    filter.status = { $ne: 'completed' };
  }
  if (completedToday === 'true') {
    filter.completedAt = { $gte: now, $lte: endOfDay(now) };
  }
  if (completedThisWeek === 'true') {
    filter.completedAt = { $gte: startOfWeek(now) };
  }

  return filter;
};

const queryTasks = async (filter, sortBy, skip, limitNum) => {
  if (needsAggregation(sortBy)) {
    const pipeline = [
      { $match: filter },
      {
        $addFields: {
          priorityOrder: {
            $switch: {
              branches: [
                { case: { $eq: ['$priority', 'high'] }, then: 3 },
                { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                { case: { $eq: ['$priority', 'low'] }, then: 1 },
              ],
              default: 0,
            },
          },
          statusOrder: {
            $switch: {
              branches: [
                { case: { $eq: ['$status', 'pending'] }, then: 1 },
                { case: { $eq: ['$status', 'in-progress'] }, then: 2 },
                { case: { $eq: ['$status', 'review'] }, then: 3 },
                { case: { $eq: ['$status', 'completed'] }, then: 4 },
              ],
              default: 0,
            },
          },
        },
      },
      { $sort: buildSortStage(sortBy) },
      { $skip: skip },
      { $limit: limitNum },
      { $project: { priorityOrder: 0, statusOrder: 0 } },
    ];
    return Task.aggregate(pipeline);
  }
  return Task.find(filter).sort(buildSortStage(sortBy)).skip(skip).limit(limitNum).lean();
};

const getTasks = async (req, res, next) => {
  try {
    const sortBy = VALID_SORT.includes(req.query.sortBy) ? req.query.sortBy : 'newest';
    const filter = buildFilter(req.query);
    const all = req.query.all === 'true';
    const { pageNum, limitNum, skip } = parsePagination(
      req.query.page,
      all ? 500 : req.query.limit,
      all ? 500 : 9
    );

    const [tasks, total] = await Promise.all([
      queryTasks(filter, sortBy, skip, limitNum),
      Task.countDocuments(filter),
    ]);

    sendPaginated(res, tasks, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (error) {
    next(error);
  }
};

const getTaskStats = async (req, res, next) => {
  try {
    const now = startOfDay();
    const tomorrow = endOfDay(addDays(now, 1));
    const activeFilter = { status: { $in: ['pending', 'in-progress', 'review'] }, isArchived: { $ne: true } };

    const [total, completed, active, overdue, recentTasks, upcomingDeadlines, todayTasks] =
      await Promise.all([
        Task.countDocuments({ isArchived: { $ne: true } }),
        Task.countDocuments({ status: 'completed', isArchived: { $ne: true } }),
        Task.countDocuments(activeFilter),
        Task.countDocuments({
          status: { $ne: 'completed' },
          dueDate: { $lt: now, $ne: null },
          isArchived: { $ne: true },
        }),
        Task.find({ isArchived: { $ne: true } }).sort({ updatedAt: -1 }).limit(5).lean(),
        Task.find({
          status: { $ne: 'completed' },
          dueDate: { $gte: now, $ne: null },
          isArchived: { $ne: true },
        })
          .sort({ dueDate: 1 })
          .limit(5)
          .lean(),
        Task.find({
          status: { $ne: 'completed' },
          dueDate: { $gte: now, $lte: tomorrow },
          isArchived: { $ne: true },
        })
          .sort({ dueDate: 1 })
          .limit(10)
          .lean(),
      ]);

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    sendSuccess(res, {
      total,
      completed,
      active,
      pending: active,
      overdue,
      completionRate,
      recentTasks,
      upcomingDeadlines,
      todayTasks,
    });
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const now = startOfDay();
    const weekStart = startOfWeek(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const baseFilter = { isArchived: { $ne: true } };

    const allTasks = await Task.find(baseFilter).lean();
    const completedTasks = allTasks.filter((t) => t.status === 'completed');
    const activeTasks = allTasks.filter((t) => t.status !== 'completed');
    const total = allTasks.length;
    const completed = completedTasks.length;
    const overdue = activeTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now
    ).length;

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const pendingRate = total > 0 ? Math.round((activeTasks.length / total) * 100) : 0;
    const overdueRate = total > 0 ? Math.round((overdue / total) * 100) : 0;

    const weeklyCompleted = completedTasks.filter(
      (t) => t.completedAt && new Date(t.completedAt) >= weekStart
    ).length;
    const weeklyGoal = 10;
    const dailyGoal = 3;
    const todayCompleted = completedTasks.filter(
      (t) => t.completedAt && new Date(t.completedAt) >= now
    ).length;

    const completionTimes = completedTasks
      .filter((t) => t.completedAt && t.createdAt)
      .map((t) => (new Date(t.completedAt) - new Date(t.createdAt)) / 3600000);
    const avgCompletionHours =
      completionTimes.length > 0
        ? Math.round(completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length)
        : 0;

    const weeklyProductivityScore = Math.min(
      100,
      Math.round((weeklyCompleted / weeklyGoal) * 100)
    );

    const statusDistribution = VALID_STATUS.map((s) => ({
      name: s,
      value: allTasks.filter((t) => t.status === s).length,
    })).filter((s) => s.value > 0);

    const categoryMap = {};
    allTasks.forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + 1;
    });
    const categoryDistribution = Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value,
    }));

    const priorityDistribution = VALID_PRIORITY.map((p) => ({
      name: p,
      value: allTasks.filter((t) => t.priority === p).length,
    }));

    const weeklyChart = [];
    for (let i = 6; i >= 0; i--) {
      const day = startOfDay(addDays(now, -i));
      const dayEnd = endOfDay(day);
      const count = completedTasks.filter(
        (t) => t.completedAt && new Date(t.completedAt) >= day && new Date(t.completedAt) <= dayEnd
      ).length;
      weeklyChart.push({
        day: day.toLocaleDateString('en-US', { weekday: 'short' }),
        completed: count,
      });
    }

    const monthlyChart = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const dEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const count = completedTasks.filter(
        (t) => t.completedAt && new Date(t.completedAt) >= d && new Date(t.completedAt) <= dEnd
      ).length;
      monthlyChart.push({
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        tasks: count,
      });
    }

    const heatmap = [];
    for (let i = 364; i >= 0; i--) {
      const day = startOfDay(addDays(now, -i));
      const dayEnd = endOfDay(day);
      const count = completedTasks.filter(
        (t) => t.completedAt && new Date(t.completedAt) >= day && new Date(t.completedAt) <= dayEnd
      ).length;
      heatmap.push({ date: day.toISOString().split('T')[0], count });
    }

    sendSuccess(res, {
      total,
      completed,
      active: activeTasks.length,
      overdue,
      completionRate,
      pendingRate,
      overdueRate,
      weeklyProductivityScore,
      dailyGoalProgress: Math.min(100, Math.round((todayCompleted / dailyGoal) * 100)),
      weeklyGoalProgress: Math.min(100, Math.round((weeklyCompleted / weeklyGoal) * 100)),
      todayCompleted,
      weeklyCompleted,
      avgCompletionHours,
      statusDistribution,
      categoryDistribution,
      priorityDistribution,
      weeklyChart,
      monthlyChart,
      heatmap,
      focusTasks: activeTasks
        .filter(
          (t) =>
            t.priority === 'high' ||
            (t.dueDate && new Date(t.dueDate) <= endOfDay(now)) ||
            (t.dueDate && new Date(t.dueDate) < now)
        )
        .slice(0, 8),
    });
  } catch (error) {
    next(error);
  }
};

const getProductivity = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const weekStart = startOfWeek(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const tasks = await Task.find({ isArchived: false }).lean();
    const completedTasks = tasks.filter((t) => t.status === 'completed');

    const workSessions = tasks.flatMap((t) =>
      (t.pomodoroSessions || [])
        .filter((s) => s.type === 'work')
        .map((s) => ({ ...s, taskId: t._id, taskTitle: t.title }))
    );

    const todaySessions = workSessions.filter((s) => new Date(s.completedAt) >= todayStart);
    const weeklySessions = workSessions.filter((s) => new Date(s.completedAt) >= weekStart);
    const totalFocusMinutes = workSessions.reduce((sum, s) => sum + (s.duration || 25), 0);
    const avgFocusMinutes =
      workSessions.length > 0 ? Math.round(totalFocusMinutes / workSessions.length) : 0;

    const weeklyCompleted = completedTasks.filter(
      (t) => t.completedAt && new Date(t.completedAt) >= weekStart
    ).length;
    const monthlyCompleted = completedTasks.filter(
      (t) => t.completedAt && new Date(t.completedAt) >= monthStart
    ).length;

    const dayCounts = {};
    completedTasks.forEach((t) => {
      if (!t.completedAt) return;
      const day = new Date(t.completedAt).toLocaleDateString('en-US', { weekday: 'long' });
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    const mostProductiveDay =
      Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    const categoryCounts = {};
    tasks.forEach((t) => {
      categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
    });
    const mostUsedCategory =
      Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'General';

    const priorityDistribution = VALID_PRIORITY.map((p) => ({
      name: p,
      value: tasks.filter((t) => t.priority === p).length,
    }));

    const velocityChart = [];
    for (let i = 6; i >= 0; i--) {
      const day = startOfDay(addDays(now, -i));
      const dayEnd = endOfDay(day);
      const count = completedTasks.filter(
        (t) => t.completedAt && new Date(t.completedAt) >= day && new Date(t.completedAt) <= dayEnd
      ).length;
      velocityChart.push({
        day: day.toLocaleDateString('en-US', { weekday: 'short' }),
        completed: count,
      });
    }

    const pomodoroHistory = workSessions
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 20);

    const heatmap = [];
    for (let i = 27; i >= 0; i--) {
      const day = startOfDay(addDays(now, -i));
      const dayEnd = endOfDay(day);
      const count = completedTasks.filter(
        (t) => t.completedAt && new Date(t.completedAt) >= day && new Date(t.completedAt) <= dayEnd
      ).length;
      heatmap.push({ date: day.toISOString().split('T')[0], count });
    }

    sendSuccess(res, {
      weeklyCompleted,
      monthlyCompleted,
      avgFocusMinutes,
      totalFocusMinutes,
      todaySessions: todaySessions.length,
      weeklySessions: weeklySessions.length,
      totalSessions: workSessions.length,
      mostProductiveDay,
      mostUsedCategory,
      priorityDistribution,
      velocityChart,
      pomodoroHistory,
      heatmap,
    });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const taskData = pickTaskFields(req.body);
    if (taskData.dueDate === '') taskData.dueDate = null;

    if (taskData.status === 'completed') {
      taskData.completedAt = new Date();
    } else {
      taskData.completedAt = null;
    }

    taskData.activityLog = [
      buildActivityEntry(ACTIVITY_TYPES.CREATED, 'Task created'),
    ];

    const task = await Task.create(taskData);
    sendSuccess(res, task, 201);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const updates = pickTaskFields(req.body);
    if (updates.dueDate === '') updates.dueDate = null;

    if ('status' in updates) {
      if (updates.status === 'completed') {
        updates.completedAt = new Date();
      } else {
        updates.completedAt = null;
      }
    }

    if ('isArchived' in updates) {
      updates.archivedAt = updates.isArchived ? new Date() : null;
    }

    const activities = detectChanges(existing, updates);
    if (activities.length === 0 && Object.keys(updates).length > 0) {
      activities.push(buildActivityEntry(ACTIVITY_TYPES.UPDATED, 'Task updated'));
    }

    const updateQuery = { $set: updates };
    if (activities.length > 0) {
      updateQuery.$push = { activityLog: { $each: activities } };
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updateQuery, {
      new: true,
      runValidators: true,
    });

    sendSuccess(res, task);
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const permanent = req.query.permanent === 'true';
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (permanent || task.isArchived) {
      await Task.findByIdAndDelete(req.params.id);
      return sendSuccess(res, { message: 'Task permanently deleted' });
    }

    task.isArchived = true;
    task.archivedAt = new Date();
    task.activityLog.push(buildActivityEntry(ACTIVITY_TYPES.ARCHIVED, 'Task archived'));
    await task.save();

    sendSuccess(res, { message: 'Task archived successfully' });
  } catch (error) {
    next(error);
  }
};

const duplicateTask = async (req, res, next) => {
  try {
    const source = await Task.findById(req.params.id).lean();
    if (!source) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { _id, createdAt, updatedAt, completedAt, archivedAt, activityLog, pomodoroSessions, dueDate, ...rest } = source;
    const duplicate = await Task.create({
      ...rest,
      title: `${source.title} (Copy)`.slice(0, 80),
      status: 'pending',
      dueDate: null,
      completedAt: null,
      isArchived: false,
      archivedAt: null,
      isPinned: false,
      pomodoroSessions: [],
      activityLog: [
        buildActivityEntry(ACTIVITY_TYPES.DUPLICATED, `Duplicated from "${source.title}"`),
      ],
    });

    sendSuccess(res, duplicate, 201);
  } catch (error) {
    next(error);
  }
};

const restoreTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        $set: { isArchived: false, archivedAt: null },
        $push: {
          activityLog: buildActivityEntry(ACTIVITY_TYPES.RESTORED, 'Task restored from archive'),
        },
      },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    sendSuccess(res, task);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskStats,
  getDashboard,
  getProductivity,
  createTask,
  updateTask,
  deleteTask,
  duplicateTask,
  restoreTask,
};
