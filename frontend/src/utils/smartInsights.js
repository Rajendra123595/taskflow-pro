import { getLocalDateString } from './taskHelpers';

export const generateSmartInsights = (tasks, dashboard) => {
  const insights = [];
  const now = new Date();
  const today = getLocalDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toLocaleDateString('en-CA');

  const highPriority = tasks.filter(
    (t) => t.priority === 'high' && t.status !== 'completed' && !t.isArchived
  );
  const overdue = tasks.filter(
    (t) =>
      t.dueDate &&
      t.status !== 'completed' &&
      !t.isArchived &&
      new Date(t.dueDate) < now
  );
  const noDueDate = tasks.filter(
    (t) => !t.dueDate && t.status !== 'completed' && !t.isArchived
  );

  tasks.forEach((task) => {
    if (task.status === 'completed' || task.isArchived) return;
    if (task.dueDate) {
      const dueStr = new Date(task.dueDate).toLocaleDateString('en-CA');
      if (dueStr === tomorrowStr && task.priority !== 'high') {
        insights.push({
          id: `priority-${task._id}`,
          type: 'suggestion',
          taskId: task._id,
          message: `"${task.title}" is due tomorrow — consider setting High priority.`,
          action: 'Set High Priority',
        });
      }
    }
  });

  overdue.forEach((task) => {
    insights.push({
      id: `overdue-${task._id}`,
      type: 'warning',
      taskId: task._id,
      message: `"${task.title}" is overdue and needs attention.`,
      action: 'View Task',
    });
  });

  noDueDate.slice(0, 3).forEach((task) => {
    insights.push({
      id: `nodue-${task._id}`,
      type: 'reminder',
      taskId: task._id,
      message: `"${task.title}" has no due date — add one to stay on track.`,
      action: 'Add Due Date',
    });
  });

  if (highPriority.length >= 5) {
    insights.push({
      id: 'productivity-warning',
      type: 'warning',
      message: `You have ${highPriority.length} high-priority tasks. Consider rescheduling or delegating.`,
      action: 'Review Tasks',
    });
  }

  const recentlyCompleted = tasks.filter((t) => {
    if (!t.completedAt) return false;
    const hours = (now - new Date(t.completedAt)) / 3600000;
    return hours < 2;
  });

  recentlyCompleted.forEach((task) => {
    const hours = Math.round((new Date(task.completedAt) - new Date(task.createdAt)) / 3600000);
    if (hours < 24) {
      insights.push({
        id: `fast-${task._id}`,
        type: 'achievement',
        taskId: task._id,
        message: `Great job! You completed "${task.title}" in ${hours || '<1'} hour(s).`,
        action: 'Celebrate',
      });
    }
  });

  if (dashboard?.weeklyProductivityScore >= 80) {
    insights.push({
      id: 'high-productivity',
      type: 'achievement',
      message: 'Your weekly productivity score is excellent! Keep the momentum going.',
    });
  }

  return insights.slice(0, 8);
};
