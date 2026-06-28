export const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getDailyQuote = () => {
  const quotes = [
    'Small steps every day lead to big results.',
    'Focus on progress, not perfection.',
    'Your future self will thank you for today\'s effort.',
    'Done is better than perfect.',
    'One task at a time builds momentum.',
    'Clarity comes from action.',
    'Organize your day, own your life.',
  ];
  const dayIndex = new Date().getDate() % quotes.length;
  return quotes[dayIndex];
};

export const formatClock = () =>
  new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
