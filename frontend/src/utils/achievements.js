import { ACHIEVEMENTS } from '../constants/task';
import { computeStreak } from './streak';

export const computeAchievements = (tasks, dashboard) => {
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const created = tasks.length;
  const { currentStreak } = computeStreak(tasks);
  const overdue = tasks.filter(
    (t) => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date()
  ).length;
  const weeklyScore = dashboard?.weeklyProductivityScore ?? 0;

  const unlocked = [];

  ACHIEVEMENTS.forEach((a) => {
    let earned = false;
    switch (a.type) {
      case 'created':
        earned = created >= a.threshold;
        break;
      case 'completed':
        earned = completed >= a.threshold;
        break;
      case 'streak':
        earned = currentStreak >= a.threshold;
        break;
      case 'score':
        earned = weeklyScore >= a.threshold;
        break;
      case 'overdue':
        earned = overdue === 0 && tasks.length > 0;
        break;
      case 'perfect_week':
        earned = (dashboard?.weeklyGoalProgress ?? 0) >= 100;
        break;
      default:
        break;
    }
    unlocked.push({ ...a, earned, progress: earned ? 100 : 0 });
  });

  return unlocked;
};
