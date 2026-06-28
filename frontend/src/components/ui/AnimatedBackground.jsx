const AnimatedBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
    <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-200/30 rounded-full blur-3xl animate-pulse" />
    <div className="absolute top-1/2 -left-40 w-96 h-96 bg-violet-200/20 rounded-full blur-3xl animate-pulse [animation-delay:1s]" />
    <div className="absolute -bottom-20 right-1/3 w-72 h-72 bg-blue-200/25 rounded-full blur-3xl animate-pulse [animation-delay:2s]" />
  </div>
);

export default AnimatedBackground;
