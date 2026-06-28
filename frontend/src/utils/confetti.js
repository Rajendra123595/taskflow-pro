export const triggerConfetti = async () => {
  try {
    const confetti = (await import('canvas-confetti')).default;
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#4F46E5', '#22C55E', '#F59E0B', '#EF4444'],
    });
  } catch {
    // confetti is optional enhancement
  }
};
