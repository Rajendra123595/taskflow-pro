import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { triggerConfetti } from '../utils/confetti';
import {
  getShownAchievementIds,
  markAchievementsShown,
  seedShownAchievements,
} from '../utils/achievementStorage';

/**
 * Notify and celebrate only achievements not previously recorded in localStorage.
 * Waits until `ready` so we don't treat a loading empty state as "all new".
 */
export const useAchievementNotifications = (achievements, ready = true) => {
  const seededRef = useRef(false);

  useEffect(() => {
    if (!ready) return;

    const earned = achievements.filter((a) => a.earned);
    const earnedIds = earned.map((a) => a.id);

    const shown = getShownAchievementIds();

    if (shown === null && !seededRef.current) {
      seedShownAchievements(earnedIds);
      seededRef.current = true;
      return;
    }

    if (shown === null) return;

    const newlyUnlocked = earned.filter((a) => !shown.has(a.id));
    if (newlyUnlocked.length === 0) return;

    newlyUnlocked.forEach((a) => {
      toast.success(`Achievement unlocked: ${a.title}! ${a.icon}`, {
        id: `achievement-${a.id}`,
      });
    });

    triggerConfetti();
    markAchievementsShown(newlyUnlocked.map((a) => a.id));
  }, [achievements, ready]);
};
